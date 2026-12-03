from flask import Blueprint, request
from models import db, requestTimeOff, format_Request_Time_Off
from datetime import date

requestTimeOffAPI = Blueprint('requestTimeOff', __name__)

#Still have to add foreigns keys
#this will add a single Request Time Off
@requestTimeOffAPI.route('/RequestTimeOff', methods = ['POST'])
def createRequestTimeOff():

    requestTimeOffDescription = request.json

    requestTimeOffObj = requestTimeOff(startDate = requestTimeOffDescription["startDate"],
                                       endDate = requestTimeOffDescription["endDate"],
                                       dateRequested = date.today().isoformat(),
                                       typeRequested = requestTimeOffDescription["typeRequested"],
                                       employeeId = requestTimeOffDescription["employeeId"],
                                       status = "Pending")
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