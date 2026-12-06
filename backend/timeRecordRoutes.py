from flask import Blueprint, request
from datetime import date
from models import db, timeRecord, format_Time_Record, Employee, Department


timeRecordAPI = Blueprint('timeRecord', __name__)

#This will add a single Time Record to the database
@timeRecordAPI.route('/TimeRecord', methods = ['POST'])
def getTimeRecordGen():

    timeRecordDescription = request.json

    timeRecordObj = timeRecord(clockIn = timeRecordDescription["clockIn"],
                               clockOut = timeRecordDescription["clockOut"],
                               employeeId = timeRecordDescription["employeeId"],
                               status = "Pending") # every new entry will start pending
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

    # return every matching row opposed to just one, also previous "timeRecord" variable no longer used as locally in this function
    records = db.session.scalars(
        db.select(timeRecord)
          .filter_by(employeeId = employeeId)
          .order_by(timeRecord.clockIn.desc())   # newest shift first
    ).all()

    # loop through and return all time records 
    return {"Employee Time": [format_Time_Record(r) for r in records]}

# Pending work hours for every employee in the departments this supervisor runs
@timeRecordAPI.route('/TimeRecord/pending/<int:supervisorId>', methods = ['GET'])
def getPendingTimeRecords(supervisorId):

    rows = db.session.execute(
        db.select(timeRecord, Employee.firstName, Employee.lastName)
          .join(Employee, timeRecord.employeeId == Employee.employeeId)   # explicit: TimeRecord has 2 FKs to Employee
          .join(Department, Employee.departmentId == Department.departmentId)
          .where(Department.supervisorId == supervisorId,
                 timeRecord.status == "Pending",
                 timeRecord.employeeId != supervisorId)                  # no self-approval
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