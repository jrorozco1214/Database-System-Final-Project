from datetime import date
from flask import Blueprint, request
from models import db, requestTimeOff, format_Request_Time_Off, Employee, Department
from sqlalchemy.orm import aliased
from sqlalchemy import func

requestTimeOffAPI = Blueprint('requestTimeOff', __name__)

#Still have to add foreigns keys
#this will add a single Request Time Off
@requestTimeOffAPI.route('/RequestTimeOff', methods = ['POST'])
def createRequestTimeOff():

    requestTimeOffDescription = request.json

    # check if hours requested exists before accessing 
    hours = requestTimeOffDescription.get("hoursRequested")
    if hours is None or float(hours) <= 0:
        return {"error": "hoursRequested must be greater than 0"}, 400

    typeRequested = requestTimeOffDescription.get("typeRequested")
    if typeRequested not in ("Vacation", "Sick", "Personal"):
        return {"error": "typeRequested must be Vacation, Sick, or Personal"}, 400
    
    employee = db.get_or_404(Employee, requestTimeOffDescription["employeeId"])

    requestTimeOffObj = requestTimeOff(startDate = requestTimeOffDescription["startDate"],
                                       endDate = requestTimeOffDescription["endDate"],
                                       dateRequested = date.today().isoformat(),
                                       typeRequested = typeRequested,
                                       employeeId = requestTimeOffDescription["employeeId"],
                                       status = "Pending",
                                       hoursRequested = float(hours),
                                       sessionRate = employee.hourlyRate)
    
    # approverId / dateDecided stay NULL until a supervisor decides

    #employeeId = requestTimeOffDescription["employeeId"],
    #approverId = requestTimeOffDescription["approverId"]
    
    db.session.add(requestTimeOffObj)
    db.session.commit()

    return {"Requested Time Off": format_Request_Time_Off(requestTimeOffObj)}, 201

#This will get all the requested timeoff based on the requestId
@requestTimeOffAPI.route('/RequestTimeOff', methods = ['GET'])
def getAllRequestedTimeOff():

    allRequestedTimeOff = db.session.scalars(db.select(requestTimeOff).order_by(requestTimeOff.requestId)).all() 
    requestedTimeOffList = []
        
    for i in allRequestedTimeOff: #this loops over and grabs all the employees that are in the database
        requestedTimeOffList.append(format_Request_Time_Off(i)) #this is the function that we create earlier in order to format the data
    
    return {"Employees": requestedTimeOffList}

# Pending PTO requests for every employee in the departments this supervisor runs
@requestTimeOffAPI.route('/RequestTimeOff/pending/<int:supervisorId>', methods = ['GET'])
def getPendingTimeOff(supervisorId):

    rows = db.session.execute(
        db.select(requestTimeOff, Employee.firstName, Employee.lastName)
          .join(Employee, requestTimeOff.employeeId == Employee.employeeId)   # explicit: 2 FKs to Employee
          .join(Department, Employee.departmentId == Department.departmentId)
          .where(Department.supervisorId == supervisorId,
                 requestTimeOff.status == "Pending")
          .order_by(requestTimeOff.startDate)
    ).all()

    return {"Pending": [
        {**format_Request_Time_Off(r), "firstName": first, "lastName": last}
        for r, first, last in rows
    ]}

# Supervisor approves or denies one PTO request
@requestTimeOffAPI.route('/RequestTimeOff/<int:requestId>/status', methods = ['PATCH'])
def decideTimeOff(requestId):

    data = request.json
    newStatus = data.get("status")
    if newStatus not in ("Approved", "Denied"):
        return {"error": "status must be Approved or Denied"}, 400

    timeOff = db.get_or_404(requestTimeOff, requestId)
    if timeOff.status != "Pending":
        return {"error": f"Request already {timeOff.status}"}, 409

    timeOff.status = newStatus
    timeOff.approverId = data.get("approverId")
    timeOff.dateDecided = date.today().isoformat()
    db.session.commit()

    return format_Request_Time_Off(timeOff)

# One employee's PTO requests (all statuses), with who approved or denied each one
@requestTimeOffAPI.route('/RequestTimeOff/employee/<int:employeeId>', methods = ['GET'])
def getEmployeeTimeOff(employeeId):

    Approver = aliased(Employee)   # second copy of Employee for the approver's name

    rows = db.session.execute(
        db.select(requestTimeOff, Approver.firstName, Approver.lastName)
          .outerjoin(Approver, requestTimeOff.approverId == Approver.employeeId)   # LEFT JOIN: pending has no approver
          .where(requestTimeOff.employeeId == employeeId)
          .order_by(requestTimeOff.startDate.desc())
    ).all()

    return {"Time Off": [
        {
            **format_Request_Time_Off(r),
            "approverName": f"{first} {last}" if first else None,
            "selfApproved": r.approverId is not None and r.approverId == r.employeeId,
        }
        for r, first, last in rows
    ]}

# Report: time off per type in the supervisor's department(s), for one status
# GET /Reports/timeoff/<supervisorId>?status=Approved|Pending|Denied
@requestTimeOffAPI.route('/Reports/timeoff/<int:supervisorId>', methods = ['GET'])
def reportTimeOffByType(supervisorId):

    status = request.args.get("status", "Approved")
    if status not in ("Approved", "Pending", "Denied"):
        return {"error": "status must be Approved, Pending, or Denied"}, 400

    totalHours = func.sum(requestTimeOff.hoursRequested).label("totalHours")

    rows = db.session.execute(
        db.select(requestTimeOff.typeRequested,
                  func.count(requestTimeOff.requestId).label("requests"),
                  func.count(func.distinct(requestTimeOff.employeeId)).label("employees"),
                  totalHours,
                  func.avg(requestTimeOff.hoursRequested).label("avgHours"))
          .join(Employee, requestTimeOff.employeeId == Employee.employeeId)
          .join(Department, Employee.departmentId == Department.departmentId)
          .where(Department.supervisorId == supervisorId,
                 requestTimeOff.status == status)
          .group_by(requestTimeOff.typeRequested)
          .order_by(totalHours.desc())
    ).all()

    return {"Report": [
        {
            "type": r.typeRequested,
            "requests": r.requests,
            "employees": r.employees,
            "totalHours": round(float(r.totalHours or 0), 2),
            "avgHours": round(float(r.avgHours or 0), 2),
        }
        for r in rows
    ]}

# Employee cancels (deletes) their own time-off request while it is still Pending
# DELETE /RequestTimeOff/<requestId>?employeeId=<id>
@requestTimeOffAPI.route('/RequestTimeOff/<int:requestId>', methods = ['DELETE'])
def cancelTimeOff(requestId):

    employeeId = request.args.get("employeeId", type = int)
    if employeeId is None:
        return {"error": "employeeId is required"}, 400

    timeOff = db.get_or_404(requestTimeOff, requestId)

    if timeOff.employeeId != employeeId:
        return {"error": "You can only cancel your own requests"}, 403
    if timeOff.status != "Pending":
        return {"error": f"Only pending requests can be cancelled (this one is {timeOff.status})"}, 409

    db.session.delete(timeOff)
    db.session.commit()

    return {"deleted": requestId}