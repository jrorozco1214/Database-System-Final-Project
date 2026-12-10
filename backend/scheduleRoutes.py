from flask import Blueprint, request
from models import db, Schedule, format_Schedule, Employee, Department
from sqlalchemy.exc import IntegrityError
from sqlalchemy import or_, func, cast, Time

scheduleAPI = Blueprint('schedule', __name__)

# supervisesEmployee helper,, True if this supervisor runs the department the employee works in
def supervisesEmployee(supervisorId, employeeId):
    return db.session.scalar(
        db.select(Department.departmentId)
          .join(Employee, Employee.departmentId == Department.departmentId)
          .where(Employee.employeeId == employeeId,
                 Department.supervisorId == supervisorId)
    ) is not None

# hasOverlap helper,, True if the employee already has a shift that overlaps this time on this date
def hasOverlap(employeeId, date, startTime, endTime, ignoreScheduleId = None):
    query = db.select(Schedule.scheduleId).where(
        Schedule.employeeId == employeeId,
        Schedule.date == date,
        Schedule.startTime < endTime,    # existing shift starts before the new one ends
        Schedule.endTime > startTime,    # and ends after the new one starts
    )
    if ignoreScheduleId is not None:    # when editing, don't compare a shift to itself
        query = query.where(Schedule.scheduleId != ignoreScheduleId)
    return db.session.scalar(query) is not None

# Supervisor creates a shift for an employee in their department
@scheduleAPI.route('/Schedule', methods = ['POST'])
def createSchedule():

    data = request.get_json(silent = True) or {}

    required = ["employeeId", "creatorId", "date", "startTime", "endTime"]
    missing = [field for field in required if not data.get(field)]
    if missing:
        return {"error": f"Missing required fields: {', '.join(missing)}"}, 400

    if data["endTime"] <= data["startTime"]:
        return {"error": "End time must be after start time"}, 400

    if not supervisesEmployee(data["creatorId"], data["employeeId"]):
        return {"error": "You can only schedule employees in your department"}, 403

    if hasOverlap(data["employeeId"], data["date"], data["startTime"], data["endTime"]):
        return {"error": "This employee already has a shift during that time"}, 409

    scheduleObj = Schedule(date = data["date"],
                           startTime = data["startTime"],
                           endTime = data["endTime"],
                           employeeId = data["employeeId"],
                           creatorId = data["creatorId"])

    db.session.add(scheduleObj)
    db.session.commit()

    return {"Schedule": format_Schedule(scheduleObj)}, 201

@scheduleAPI.route('/Schedule', methods = ['GET'])
def getAllSchedule():

    allSchedules = db.session.scalars(db.select(Schedule).order_by(Schedule.scheduleId)).all() 
    scheduleList = []
        
    for i in allSchedules: #this loops over and grabs all the employees that are in the database
        scheduleList.append(format_Schedule(i)) #this is the function that we create earlier in order to format the data
    
    return {"Employees": scheduleList}

# All shifts for employees in the departments this supervisor runs
@scheduleAPI.route('/Schedule/supervisor/<int:supervisorId>', methods = ['GET'])
def getSupervisorSchedule(supervisorId):

    rows = db.session.execute(
        db.select(Schedule, Employee.firstName, Employee.lastName)
          .join(Employee, Schedule.employeeId == Employee.employeeId)   # explicit: Schedule has 2 FKs to Employee
          .join(Department, Employee.departmentId == Department.departmentId)
          .where(Department.supervisorId == supervisorId)
          .order_by(Schedule.date, Schedule.startTime)
    ).all()

    return {"Schedule": [
        {**format_Schedule(s), "firstName": first, "lastName": last}
        for s, first, last in rows
    ]}

# Supervisor edits a shift's date or times
@scheduleAPI.route('/Schedule/<int:scheduleId>', methods = ['PATCH'])
def updateSchedule(scheduleId):

    data = request.get_json(silent = True) or {}
    supervisorId = data.get("supervisorId")
    if supervisorId is None:
        return {"error": "supervisorId is required"}, 400

    shift = db.get_or_404(Schedule, scheduleId)
    if not supervisesEmployee(supervisorId, shift.employeeId):
        return {"error": "You can only edit shifts in your department"}, 403

    newDate = data.get("date", shift.date)
    newStart = data.get("startTime", shift.startTime)
    newEnd = data.get("endTime", shift.endTime)

    if newEnd <= newStart:
        return {"error": "End time must be after start time"}, 400
    if hasOverlap(shift.employeeId, newDate, newStart, newEnd, ignoreScheduleId = scheduleId):
        return {"error": "This employee already has a shift during that time"}, 409

    shift.date, shift.startTime, shift.endTime = newDate, newStart, newEnd
    db.session.commit()

    return {"Schedule": format_Schedule(shift)}

# Supervisor removes a shift
@scheduleAPI.route('/Schedule/<int:scheduleId>', methods = ['DELETE'])
def deleteSchedule(scheduleId):

    supervisorId = request.args.get("supervisorId", type = int)
    if supervisorId is None:
        return {"error": "supervisorId is required"}, 400

    shift = db.get_or_404(Schedule, scheduleId)
    if not supervisesEmployee(supervisorId, shift.employeeId):
        return {"error": "You can only delete shifts in your department"}, 403

    db.session.delete(shift)
    db.session.commit()

    return {"deleted": scheduleId}

# Shifts for everyone in the viewer's department: the one they work in,
# plus any they supervise (a supervisor may not belong to a department themselves)
# schema allows this since a Employee.departmentId has no NOT NULL and partial
# participation on the Employee side
@scheduleAPI.route('/Schedule/department/<int:employeeId>', methods = ['GET'])
def getDepartmentSchedule(employeeId):

    viewer = db.get_or_404(Employee, employeeId)

    # Subquery: departments this person supervises
    supervisedDepartments = db.select(Department.departmentId).where(Department.supervisorId == employeeId)

    # must be checked since supervisor can potentially not belong to a department
    # avoids sending all employees without a department
    conditions = [Employee.departmentId.in_(supervisedDepartments)]
    if viewer.departmentId is not None:
        conditions.append(Employee.departmentId == viewer.departmentId)

    rows = db.session.execute(
        db.select(Schedule, Employee.firstName, Employee.lastName)
          .join(Employee, Schedule.employeeId == Employee.employeeId)
          .where(or_(*conditions))
          .order_by(Schedule.date, Schedule.startTime)
    ).all()

    return {"Schedule": [
        {**format_Schedule(s), "firstName": first, "lastName": last}
        for s, first, last in rows
    ]}

# Report: scheduled coverage per day in the supervisor's department(s)
# GET /Reports/coverage/<supervisorId>?start=YYYY-MM-DD&end=YYYY-MM-DD
@scheduleAPI.route('/Reports/coverage/<int:supervisorId>', methods = ['GET'])
def reportScheduleCoverage(supervisorId):

    start = request.args.get("start")
    end = request.args.get("end")
    if not start or not end or end < start:
        return {"error": "start and end (YYYY-MM-DD) are required, and end must not be before start"}, 400

    # "HH:MM" text -> time, end - start -> interval, interval -> seconds -> hours
    shiftHours = func.extract('epoch', cast(Schedule.endTime, Time) - cast(Schedule.startTime, Time)) / 3600
    scheduledHours = func.sum(shiftHours).label("scheduledHours")

    rows = db.session.execute(
        db.select(Schedule.date,
                  func.count(Schedule.scheduleId).label("shifts"),
                  func.count(func.distinct(Schedule.employeeId)).label("employees"),
                  scheduledHours,
                  func.min(Schedule.startTime).label("firstStart"),
                  func.max(Schedule.endTime).label("lastEnd"))
          .join(Employee, Schedule.employeeId == Employee.employeeId)
          .join(Department, Employee.departmentId == Department.departmentId)
          .where(Department.supervisorId == supervisorId,
                 Schedule.date >= start,
                 Schedule.date <= end)
          .group_by(Schedule.date)
          .order_by(Schedule.date)
    ).all()

    return {"Report": [
        {
            "date": r.date,
            "shifts": r.shifts,
            "employees": r.employees,
            "scheduledHours": round(float(r.scheduledHours or 0), 2),
            "firstStart": r.firstStart,
            "lastEnd": r.lastEnd,
        }
        for r in rows
    ]}