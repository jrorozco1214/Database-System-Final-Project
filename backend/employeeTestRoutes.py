from flask import Blueprint, request
from models import db, EmployeeTest, format_EmployeeTest


#----------------important-------------------------------
employeeTestAPI = Blueprint('employeeTest', __name__) #this is our route that will be connected to app.py
#the employeeTestAPI is used in place of the app routes
#--------------------------------------------------------

#--------------------------------Where the backend routes and functions start-------------------------------
#this is adding data to the database based on your object that you have created above
@employeeTestAPI.route('/EmployeeTest', methods = ['POST']) #the
def createEmployee():
    description = request.json #giving us the json object that is coming in and we want to pull off firstName and lastName
    print(type(description))
    print(type(description["firstName"]))
    employeeInfo = EmployeeTest(firstName = description["firstName"], lastName = description["lastName"]) #creating our object and passing firstname and lastName to the constructor
    db.session.add(employeeInfo)
    db.session.commit()
    return format_EmployeeTest(employeeInfo) #this is used for the front to view?????

#this will list all the employees in the database
@employeeTestAPI.route('/EmployeeTest', methods = ['GET']) #by default the method is equal to "GET" if you dont explicity say something
def getEmployees():
    allEmployees = db.session.scalars(db.select(EmployeeTest).order_by(EmployeeTest.employeeId)).all() 
    employeeList = []

    for i in allEmployees: #this loops over and grabs all the employees that are in the database
        employeeList.append(format_EmployeeTest(i)) #this is the function that we create earlier in order to format the data
    print("Made it to the end")
    
    return {"EmployeeTest": employeeList} #here it's returning a dictionary called EmployeeTest: with the list of all the Employees

#this will only get a single Employee
@employeeTestAPI.route('/EmployeeTest/<int:employeeId>', methods = ['GET']) #the <id> is being passed to the function getEmployeesId()
#when you are querying for a specific thing you have to be type specific
def getAEmployees(employeeId):

    #employee = db.one_or_404(db.select(EmployeeTest).filter_by(employeeId = employeeID))
    employee = db.get_or_404(EmployeeTest, employeeId)
    #employee = db.session.execute(db.select(EmployeeTest).filter_by(employeeId = employeeID)).scalar_one()
    #employee = EmployeeTest.query.filter_by(employeeId = employeeId).one() #the id from teh function will be teh EmployeeTest databaseID
    formatedEmployee = format_EmployeeTest(employee) #you have to format the employee because the obejct is not json serializiable

    return {"Single Employee": formatedEmployee}

#deleteing a single employee
@employeeTestAPI.route('/EmployeeTest/<int:employeeId>', methods = ['DELETE']) #the <id> is being passed to the function getEmployeesId()
def deleteAnEmployee(employeeId):

    employee = db.get_or_404(EmployeeTest, employeeId)
    db.session.delete(employee)
    db.session.commit()
    return "Employee has been deleted"

#update an employee information
@employeeTestAPI.route('/EmployeeTest/<int:employeeId>', methods = ['PUT'])
def updateEmployee(employeeId):

    employee = db.get_or_404(EmployeeTest, employeeId)

    employee.firstName = "Jack"
    employee.lastName = "Turner"
    db.session.commit()
    return f"Employee {employee.employeeId} has been updated"