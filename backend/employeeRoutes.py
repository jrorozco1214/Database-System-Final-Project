from flask import Blueprint, request
from models import db, Employee, format_Employee, Department
from sqlalchemy.exc import IntegrityError
from werkzeug.security import generate_password_hash, check_password_hash


#-------------------IMPORTANT--------------
#FOR SOME OF THE FOREIGN KEYS WE MAY HAVE TO MAKE THEM NULL
#EX:
#In employee we have department, well we have to creat that department first and assignment
#a supervisor to that department
#-----------------------------------------

#Here is our blueprint to allow for our connection to main
employeeAPI = Blueprint('employee', __name__)

#adding the employee to the database
#the routes are the specific information that you will be receiving to the front end send off to the database
#if you use this route and you have to make sure that 
@employeeAPI.route('/Employee', methods = ['POST'])
def createEmployee():

    #------------------What Josh Matthews Coded-----------------------------------
    # # missing or messed up body becomes an empty {} dict opposed to throwing error
    # employeeDescription = request.get_json(silent=True) or {}

    # #you can do employeeDecritpion with request.get_json()

    # #make sure every required field is present and not blank
    # requiredFields = ["firstName", "lastName", "userName", "password"]

    # # walk through requiredFields array to collect any missing or blank required but missing fields 
    # missingFields = [field for field in requiredFields if not str(employeeDescription.get(field, "")).strip()]

    # # format any missing fields to present to us
    # if missingFields:
    #     return {"error": f"Missing required fields: {', '.join(missingFields)}"}, 400
    #--------------------------------------------------------------------------------

    employeeDescription = request.json #this is where the object is going

    employeeObj = Employee(firstName = employeeDescription["firstName"].strip(),
                        lastName = employeeDescription["lastName"].strip(),
                        userName = employeeDescription["userName"].strip(),

                        # Hashing the password, never store a password in plain text
                        # Note: No .strip() for pw's because this is standard protocol for pw guidelines
                        
                        password = employeeDescription["password"],
                        #password = generate_password_hash(employeeDescription["password"]),
                        hourlyRate = 0.0,
                        departmentId = employeeDescription["departmentId"])                   

    #---------------What Josh Matthews Coded-----------
    # try/except block to ensure all usernames are unique
    # try:
    #     db.session.add(employee)
    #     db.session.commit()
    # except IntegrityError:
    #     db.session.rollback()
    #     return {"error": "Username already taken"}, 409
    #---------------------------------------------------
    db.session.add(employeeObj)
    db.session.commit()
    return format_Employee(employeeObj)

#this will get an employee based on their employeeid
@employeeAPI.route('/Employee/<int:employeeId>', methods = ['GET'])
def getAEmployeeById(employeeId):

    employee = db.one_or_404(db.select(Employee).filter_by(employeeId = employeeId))
    formattedEmployee = format_Employee(employee)

    return {"Employees": formattedEmployee}

#This will get all the employees based in order from there id's 
@employeeAPI.route('/Employee', methods = ['GET'])
def getAllEmployees():

    allEmployees = db.session.scalars(db.select(Employee).order_by(Employee.employeeId)).all() 
    employeeList = []
    
    for i in allEmployees: #this loops over and grabs all the employees that are in the database
        employeeList.append(format_Employee(i)) #this is the function that we create earlier in order to format the data

    return {"Employees": employeeList}

@employeeAPI.route('/Employee/<string:userName>/<string:password>', methods = ['GET'])
def getAEmployeeUserNamePassword(userName, password):

    employee = db.session.execute(db.select(Employee).filter_by(userName = userName, password = password)).scalar_one_or_none()
    #employee = db.get_or_404(Employee, (employeeId, lastName))
    formattedEmployee = format_Employee(employee)

    return {"Single Employee": formattedEmployee}

#may want to change this to get a specific person based on first name and last that way it's easier to identify then just trial and error with id's
@employeeAPI.route('/Employee/<int:employeeId>/<string:lastName>', methods = ['GET'])
def getAEmployee(employeeId, lastName):


    employee = db.one_or_404(db.select(Employee).filter_by(employeeId = employeeId, lastName = lastName))
    #employee = db.get_or_404(Employee, (employeeId, lastName))
    formattedEmployee = format_Employee(employee)

    return {"Single Employee": formattedEmployee}

#verify a user's login credentials
@employeeAPI.route('/Employee/login', methods = ['POST'])
def login():
    loginInfo = request.get_json(silent=True) or {}
    userName = loginInfo.get("userName", "").strip()
    password = loginInfo.get("password", "")

    if not userName or not password:
        return {"error": "Username and password are required"}, 400

    employee = db.session.scalar(db.select(Employee).filter_by(userName = userName))

    if employee is None or not check_password_hash(employee.password, password):
        return {"error": "Invalid username or password"}, 401

    return {"employee": format_Employee(employee)}, 200

# Employees in every department this supervisor runs (no passwords in the response)
@employeeAPI.route('/Employee/supervisor/<int:supervisorId>', methods = ['GET'])
def getSupervisedEmployees(supervisorId):

    employees = db.session.scalars(
        db.select(Employee)
          .join(Department, Employee.departmentId == Department.departmentId)
          .where(Department.supervisorId == supervisorId)
          .order_by(Employee.lastName, Employee.firstName)
    ).all()

    return {"Employees": [
        {
            "employeeId": e.employeeId,
            "firstName": e.firstName,
            "lastName": e.lastName,
            "hourlyRate": e.hourlyRate,
            "departmentId": e.departmentId,
        }
        for e in employees
    ]}

# Supervisor changes one employee's hourly rate
@employeeAPI.route('/Employee/<int:employeeId>/hourlyRate', methods = ['PATCH'])
def updateHourlyRate(employeeId):

    data = request.get_json(silent = True) or {}
    supervisorId = data.get("supervisorId")
    
    if supervisorId is None:
        return {"error": "supervisorId is required"}, 400

    try:
        newRate = float(data.get("hourlyRate"))
    except (TypeError, ValueError):
        return {"error": "hourlyRate must be a number"}, 400
    if newRate < 0:
        return {"error": "hourlyRate cannot be negative"}, 400

    if employeeId == supervisorId:
        return {"error": "You cannot change your own rate"}, 403

    employee = db.get_or_404(Employee, employeeId)

    # Only the supervisor of this employee's department may change the rate
    supervisesEmployee = db.session.scalar(
        db.select(Department.departmentId)
          .where(Department.departmentId == employee.departmentId,
                 Department.supervisorId == supervisorId)
    )

    if supervisesEmployee is None:
        return {"error": "You can only change rates for employees in your department"}, 403

    employee.hourlyRate = newRate
    db.session.commit()

    return {"employeeId": employee.employeeId, "hourlyRate": employee.hourlyRate}