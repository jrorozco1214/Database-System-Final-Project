from flask import Blueprint, request
from models import db, timeRecord, format_Time_Record

timeRecordAPI = Blueprint('timeRecord', __name__)


@timeRecordAPI.route('/TimeRecord', methods = ['POST'])
def getTimeRecordGen():

    timeRecordDescription = request.json

    timeRecordObj = timeRecord(clockIn = timeRecordDescription["clockIn"],
                               clockOut = timeRecordDescription["clockOut"],
                               employeeId = timeRecordDescription["employeeId"])

    formatedTimeRecord = format_Time_Record(timeRecordObj)

    return {"Employee Time": formatedTimeRecord}

#this could be used in order to view a specific employeeId and used for hour history?
@timeRecordAPI.route('/TimeRecord/<int:employeeId>', methods = ['GET'])
def getTimeRecord(employeeId):

    timeRecord = db.one_or_404(db.select(timeRecord).filter_by(employeeId = employeeId))

    formatedTimeRecord = format_Time_Record(timeRecord)

    return {"Employee Time": formatedTimeRecord}

