from flask import Blueprint, request
from models import db, timeRecord, format_Time_Record

timeRecordAPI = Blueprint('timeRecord', __name__)

#This will add a single Time Record to the database
@timeRecordAPI.route('/TimeRecord', methods = ['POST'])
def getTimeRecordGen():

    timeRecordDescription = request.json

    timeRecordObj = timeRecord(clockIn = timeRecordDescription["clockIn"],
                               clockOut = timeRecordDescription["clockOut"])
    # employeeId = timeRecordDescription["employeeId"]
    # approverId = timeRecordDescription["approverId"]
    # scheduleId = timeRecordDescription["scheduleId"]

    formatedTimeRecord = format_Time_Record(timeRecordObj)

    db.session.add(timeRecordObj)
    db.session.commit()

    return format_Time_Record(timeRecordObj)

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

    timeRecord = db.one_or_404(db.select(timeRecord).filter_by(employeeId = employeeId))

    formatedTimeRecord = format_Time_Record(timeRecord)

    return {"Employee Time": formatedTimeRecord}

