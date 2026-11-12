from flask import Blueprint, request
from models import db, requestTimeOff, format_Request_Time_Off

requestTimeOffAPI = Blueprint('requestTimeOff', __name__)

#Still have to add foreigns keys
#this will add a single Request Time Off
@requestTimeOffAPI.route('/RequestTimeOff', methods = ['POST'])
def createRequestTimeOff():

    requestTimeOffDescription = request.json

    requestTimeOffObj = requestTimeOff(startDate = requestTimeOffDescription["startDate"],
                                       endDate = requestTimeOffDescription["endDate"],
                                       dateRequested = requestTimeOffDescription["dateRequested"],
                                       typeRequested = requestTimeOffDescription["typeRequested"],
                                       dateDecided = requestTimeOffDescription["dateDecided"],
                                       status = requestTimeOffDescription["status"])
    #employeeId = requestTimeOffDescription["employeeId"],
    #approverId = requestTimeOffDescription["approverId"]
    
    formatedrequestTimeOff = format_Request_Time_Off(requestTimeOffObj)
    db.session.add(requestTimeOffObj)
    db.session.commit()
    return {"Requested Time Off": formatedrequestTimeOff}

#This will get all the requested timeoff based on the requestId
@requestTimeOffAPI.route('/RequestTimeOff', methods = ['GET'])
def getAllRequestedTimeOff():

    allRequestedTimeOff = db.session.scalars(db.select(requestTimeOff).order_by(requestTimeOff.requestId)).all() 
    requestedTimeOffList = []
        
    for i in allRequestedTimeOff: #this loops over and grabs all the employees that are in the database
        requestedTimeOffList.append(format_Request_Time_Off(i)) #this is the function that we create earlier in order to format the data
    
    return {"Employees": requestedTimeOffList}