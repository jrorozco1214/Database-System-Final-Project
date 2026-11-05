from flask import Blueprint, request
from models import db, Employee, format_Employee

#Here is our blueprint to allow for our connection to main
employeeAPI = Blueprint('employee', __name__)

#adding the employee to the database
@employeeAPI.route('/Employee', methods = ['POST'])
def createEmployee():
    employeeDescription = request.json
    employee = Employee(firstName = employeeDescription["firstName"],
                        lastName = employeeDescription["lastName"],
                        userName = employeeDescription["userName"],
                        password = employeeDescription["password"],
                        hourlyRate = employeeDescription["hourlyRate"],
                        departmentId = employeeDescription["departmentId"])
    db.session.add(employee)
    db.session.commit()
    return format_Employee(employee)

#may want to change this to get a specific person based on first name and last that way it's easier to identify then just trial and error with id's
@employeeAPI.route('/Employee/<int:employeeId>/<string:lastName>', methods = ['GET'])
def getAEmployee(employeeId, lastName):

    employee = db.one_or_404(db.select(Employee).filter_by(employeeId = employeeId, lastName = lastName))
    #employee = db.get_or_404(Employee, (employeeId, lastName))
    formatedEmployee = format_Employee(employee)

    return {"Single Employee": formatedEmployee}