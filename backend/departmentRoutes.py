from flask import Blueprint, request
from models import db, Department, format_Department,format_Department_Names, format_Department_Ids_Names

departmentAPI = Blueprint('department', __name__)

@departmentAPI.route('/Department', methods = ['POST'])
def createDepartment():

    departmentDescription = request.json

    #have to add the foregin key still
    departmentObj = Department(departmentName = departmentDescription["departmentName"])
    
    # supervisorId = departmentDescription["supervisorId"]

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
    
    return {"Department": departmentList}

#give you all the department names
@departmentAPI.route('/Department/departmentNames', methods = ['GET'])
def getAllDepartmentsNames():

    allDepartments = db.session.query(Department.departmentName).all()
    departmentNames = []

    for i in allDepartments:
        departmentNames.append(format_Department_Names(i))

    #print(departmentNames)
    return {"Department Names": departmentNames}

#give you the department names and their id's
@departmentAPI.route('/Department/departmentIds/departmentNames', methods = ['GET'])
def getAllDepartmentNamesNIds():

    allDepartments = db.session.query(
        Department.departmentId,
        Department.departmentName
        ).all()
    departmentNames = []

    for i in allDepartments:
        departmentNames.append(format_Department_Ids_Names(i))

    print("inside of this department ids and department names ")
    print(departmentNames)
    return {"Department Ids and Names": departmentNames}
