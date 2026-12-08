from flask import Blueprint, request
from models import db, Schedule, format_Schedule, format_Schedule_Of_An_Employee
from sqlalchemy.exc import IntegrityError

scheduleAPI = Blueprint('schedule', __name__)


#have to add the foregin keys for Schedule
@scheduleAPI.route('/Schedule', methods = ['POST'])
def createSchedule():
    scheduleDescription = request.json

    scheduleObj = Schedule(date = scheduleDescription["date"],
                           startTime = scheduleDescription["startTime"],
                           endTime = scheduleDescription["endTime"])
    # employeeId = scheduleDescription["employeeId"]
    #creatorId = scheduleDescription["creatorId"] 
    #scheduleId = scheduleDescription["scheduleId"]

    formattedSchedule = format_Schedule(scheduleObj)

    db.session.add(scheduleObj)
    db.session.commit()

    return {"Schedule": formattedSchedule}

@scheduleAPI.route('/Schedule', methods = ['GET'])
def getAllSchedule():

    allSchedules = db.session.scalars(db.select(Schedule).order_by(Schedule.scheduleId)).all() 
    scheduleList = []
        
    for i in allSchedules: #this loops over and grabs all the employees that are in the database
        scheduleList.append(format_Schedule(i)) #this is the function that we create earlier in order to format the data
    
    return {"Schedule": scheduleList}

#get a specific employee based on their id and return there schedule
@scheduleAPI.route('/Schedule/<int:employeeId>', methods = ['GET'])
def getEmployeeSchedule(employeeId):

    employeeSchedule = db.session.scalars(db.select(Schedule).where(Schedule.employeeId == employeeId)).all()

    print(employeeSchedule)

    employeeScheduleList = []

    for i in employeeSchedule:
        employeeScheduleList.append(format_Schedule_Of_An_Employee(i))

    print(employeeScheduleList)

    return {"Schedule": employeeScheduleList}




