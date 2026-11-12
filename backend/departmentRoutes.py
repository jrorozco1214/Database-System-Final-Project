from flask import Blueprint, request
from models import db, Department, format_Department

departmentAPI = Blueprint('department', __name__)

@departmentAPI.route('/Department', methods = ['POST'])
def createDepartment():

    departmentDescription = request.json

    #have to add the foregin key still
    departmentObj = Department(departmentName = departmentDescription["departmentName"],
                               supervisorId = departmentDescription["supervisorId"])

    formatedDepartment = format_Department(departmentObj)

    db.session.add(departmentObj)
    db.session.commit()
    return {"Departments": formatedDepartment}

@departmentAPI.route('/Department', methods = ['GET'])
def getAllDepartments():

    allDepartments = db.session.scalars(db.select(Department).order_by(Department.departmentId)).all() 
    departmentList = []
        
    for i in allDepartments: #this loops over and grabs all the employees that are in the database
        departmentList.append(format_Department(i)) #this is the function that we create earlier in order to format the data
    
    return {"Employees": departmentList}