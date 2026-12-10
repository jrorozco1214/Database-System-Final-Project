from flask import Blueprint, request
from datetime import date
from models import db, timeRecord, format_Time_Record, Employee, Department, requestTimeOff
from sqlalchemy.orm import aliased
from sqlalchemy import func

timeRecordAPI = Blueprint('timeRecord', __name__)

#This will add a single Time Record to the database
@timeRecordAPI.route('/TimeRecord', methods = ['POST'])
def getTimeRecordGen():

    timeRecordDescription = request.json
        
    # Look up the employee by primary key (unique) to read their current rate
    employee = db.get_or_404(Employee, timeRecordDescription["employeeId"])

    timeRecordObj = timeRecord(clockIn = timeRecordDescription["clockIn"],
                               clockOut = timeRecordDescription["clockOut"],
                               employeeId = timeRecordDescription["employeeId"],
                               status = "Pending", # every new entry will start pending
                               sessionRate = employee.hourlyRate) # lock in the current rate for each session
    
    # approverId and scheduleId will stay NULL until a supervisor acts
    
    # employeeId = timeRecordDescription["employeeId"]
    # approverId = timeRecordDescription["approverId"]
    # scheduleId = timeRecordDescription["scheduleId"]

    formatedTimeRecord = format_Time_Record(timeRecordObj)

    db.session.add(timeRecordObj)
    db.session.commit()

    return format_Time_Record(timeRecordObj), 201

#This will get all the Time Records 
@timeRecordAPI.route('/TimeRecord', methods = ['GET'])
def getAllTimeRecords():
    allTimeRecords = db.session.scalars(db.select(timeRecord).order_by(timeRecord.scheduleId)).all() 
    timeRecordList = []
        
    for i in allTimeRecords: #this loops over and grabs all the employees that are in the database
        timeRecordList.append(format_Time_Record(i)) #this is the function that we create earlier in order to format the data
    
    return {"Time Record": timeRecordList}

#this could be used in order to view a specific employeeId and used for hour history?
@timeRecordAPI.route('/TimeRecord/<int:employeeId>', methods = ['GET'])
def getTimeRecord(employeeId):

    # A second "copy" of Employee to look up the approver's name.
    # TimeRecord has two FKs to Employee (worker and approver), so the approver needs its own alias.
    Approver = aliased(Employee)

    rows = db.session.execute(
        db.select(timeRecord, Approver.firstName, Approver.lastName)
          .outerjoin(Approver, timeRecord.approverId == Approver.employeeId)   # LEFT JOIN: pending shifts have no approver yet
          .where(timeRecord.employeeId == employeeId)
          .order_by(timeRecord.clockIn.desc())   # newest shift first
    ).all()

    return {"Employee Time": [
        {
            **format_Time_Record(r),
            "approverName": f"{first} {last}" if first else None,
            "selfApproved": r.approverId is not None and r.approverId == r.employeeId,
        }
        for r, first, last in rows
    ]}

# Pending work hours for every employee in the departments this supervisor runs
@timeRecordAPI.route('/TimeRecord/pending/<int:supervisorId>', methods = ['GET'])
def getPendingTimeRecords(supervisorId):

    rows = db.session.execute(
        db.select(timeRecord, Employee.firstName, Employee.lastName)
          .join(Employee, timeRecord.employeeId == Employee.employeeId)   # explicit: TimeRecord has 2 FKs to Employee
          .join(Department, Employee.departmentId == Department.departmentId)
          .where(Department.supervisorId == supervisorId,
                 timeRecord.status == "Pending")
          .order_by(timeRecord.clockIn)
    ).all()

    return {"Pending": [
        {**format_Time_Record(r), "firstName": first, "lastName": last}
        for r, first, last in rows
    ]}

# Supervisor approves or denies one time record
@timeRecordAPI.route('/TimeRecord/<int:recordId>/status', methods = ['PATCH'])
def decideTimeRecord(recordId):

    data = request.json
    newStatus = data.get("status")
    if newStatus not in ("Approved", "Denied"):
        return {"error": "status must be Approved or Denied"}, 400

    record = db.get_or_404(timeRecord, recordId)          # lookup by primary key
    if record.status != "Pending":
        return {"error": f"Record already {record.status}"}, 409

    record.status = newStatus
    record.approverId = data.get("approverId")
    record.dateApproved = date.today().isoformat()
    db.session.commit()

    return format_Time_Record(record)

# Everything the pay graph needs for one employee: approved shifts and approved PTO,
# each with the rate locked in when it was created (sessionRate)
@timeRecordAPI.route('/Pay/<int:employeeId>', methods = ['GET'])
def getPayHistory(employeeId):

    employee = db.get_or_404(Employee, employeeId)

    shifts = db.session.scalars(
        db.select(timeRecord)
          .where(timeRecord.employeeId == employeeId,
                 timeRecord.status == "Approved")
          .order_by(timeRecord.clockIn)
    ).all()

    pto = db.session.scalars(
        db.select(requestTimeOff)
          .where(requestTimeOff.employeeId == employeeId,
                 requestTimeOff.status == "Approved")
          .order_by(requestTimeOff.startDate)
    ).all()

    # Records created before sessionRate existed fall back to the current rate
    def rateFor(record):
        return record.sessionRate if record.sessionRate is not None else employee.hourlyRate

    return {
        "currentRate": employee.hourlyRate,
        "shifts": [
            {
                "recordId": s.recordId,
                "clockIn": s.clockIn,      # Unix seconds; the frontend converts to a local date
                "clockOut": s.clockOut,
                "sessionRate": rateFor(s),
            }
            for s in shifts
        ],
        "pto": [
            {
                "requestId": p.requestId,
                "startDate": p.startDate,  # PTO pay is counted on its start date
                "hoursRequested": p.hoursRequested,
                "sessionRate": rateFor(p),
            }
            for p in pto
        ],
    }

# Report: approved hours and pay per employee in the supervisor's department(s) for a period
# GET /Reports/hours/<supervisorId>?from=<Unix seconds>&to=<Unix seconds>
@timeRecordAPI.route('/Reports/hours/<int:supervisorId>', methods = ['GET'])
def reportHoursAndPay(supervisorId):

    start = request.args.get("from", type = float)
    end = request.args.get("to", type = float)
    if start is None or end is None or end <= start:
        return {"error": "from and to (Unix seconds) are required, and to must be after from"}, 400

    hours = (timeRecord.clockOut - timeRecord.clockIn) / 3600          # hours per shift
    totalHours = func.sum(hours).label("totalHours")
    totalPay = func.sum(hours * timeRecord.sessionRate).label("totalPay")   # each shift at its own rate

    rows = db.session.execute(
        db.select(Employee.employeeId, Employee.firstName, Employee.lastName,
                  func.count(timeRecord.recordId).label("shifts"), totalHours, totalPay)
          .join(timeRecord, timeRecord.employeeId == Employee.employeeId)
          .join(Department, Employee.departmentId == Department.departmentId)
          .where(Department.supervisorId == supervisorId,
                 timeRecord.status == "Approved",
                 timeRecord.clockIn >= start,
                 timeRecord.clockIn < end)
          .group_by(Employee.employeeId, Employee.firstName, Employee.lastName)
          .order_by(totalPay.desc())
    ).all()

    return {"Report": [
        {
            "employeeId": r.employeeId,
            "name": f"{r.firstName} {r.lastName}",
            "shifts": r.shifts,
            "totalHours": round(float(r.totalHours), 2),
            "totalPay": round(float(r.totalPay or 0), 2),
        }
        for r in rows
    ]}