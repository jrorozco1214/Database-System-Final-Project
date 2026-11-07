from flask import Blueprint, request
from models import db, Employee, format_Employee

#Here is our blueprint to allow for our connection to main
employeeAPI = Blueprint('employee', __name__)

#adding the employee to the database
#the routes are the specific information that you will be receiving to the front end send off to the database
#if you use this route and you have to make sure that 
@employeeAPI.route('/Employee', methods = ['POST'])
def createEmployee():
    employeeDescription = request.json #this is where the object is going
    employee = Employee(firstName = employeeDescription["firstName"],
                        lastName = employeeDescription["lastName"],
                        userName = employeeDescription["userName"],
                        password = employeeDescription["password"])
                        # hourlyRate = employeeDescription["hourlyRate"],
                        # departmentId = employeeDescription["departmentId"])
    db.session.add(employee)
    db.session.commit()
    return format_Employee(employee)

@employeeAPI.route('/Employee/<int:employeeId>', methods = ['GET'])
def getAEmployeeById(employeeId):

    employee = db.one_or_404(db.select(Employee).filter_by(employeeId = employeeId))
    format_Employee = format_Employee(employee)

    return {"Employees": format_Employee}


#may want to change this to get a specific person based on first name and last that way it's easier to identify then just trial and error with id's
@employeeAPI.route('/Employee/<int:employeeId>/<string:lastName>', methods = ['GET'])
def getAEmployee(employeeId, lastName):


    employee = db.one_or_404(db.select(Employee).filter_by(employeeId = employeeId, lastName = lastName))
    #employee = db.get_or_404(Employee, (employeeId, lastName))
    formatedEmployee = format_Employee(employee)

    return {"Single Employee": formatedEmployee}