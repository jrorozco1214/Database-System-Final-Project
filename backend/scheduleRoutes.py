from flask import Blueprint, request
from models import db, Schedule, format_Schedule
from sqlalchemy.exc import IntegrityError

scheduleAPI = Blueprint('schedule', __name__)


#have to add the foregin keys for Schedule
@scheduleAPI.route('/Schedule', methods = ['POST'])
def createSchedule():
    scheduleDescription = request.json

    scheduleObj = Schedule(date = scheduleDescription["date"],
                           startTime = scheduleDescription["startTime"],
                           endTime = scheduleDescription["endTime"])

    formattedSchedule = format_Schedule(scheduleObj)

    return {"Schedule": format_Schedule}

