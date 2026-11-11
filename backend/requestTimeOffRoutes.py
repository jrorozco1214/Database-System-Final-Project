from flask import Blueprint, request
from models import db, requestTimeOff, format_Request_Time_Off

requestTimeOffAPI = Blueprint('requestTimeOff', __name__)

#Still have to add foreigns keys
@requestTimeOffAPI.route('/requestTimeOff', methods = ['POST'])
def createRequestTimeOff():

    requestTimeOffDescription = request.json

    requestTimeOffObj = requestTimeOff(startDate = requestTimeOff["startDate"],
                                       endDate = requestTimeOff["endDate"],
                                       dateRequested = requestTimeOff["dateRequested"],
                                       typeRequested = requestTimeOff["typeRequested"],
                                       dateDecided = requestTimeOff["dateDecided"],
                                       status = requestTimeOff["status"])

    formatedrequestTimeOff = format_Request_Time_Off(requestTimeOffObj)

    return {"Requested Time Off": formatedrequestTimeOff}