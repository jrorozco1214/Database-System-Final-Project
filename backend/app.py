from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = 'postgresql://postgres:Cosmo1921!@localhost:5432/Database Class'
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)

class EmployeeTest(db.Model): #this is where you will create the tables, the () allows for inheritance in the class
    employeeId = db.Column(db.Integer, primary_key=True)
    firstName = db.Column(db.String(50))
    lastName = db.Column(db.String(50))

    def __int__(self, firstName, lastName):
        self.firstName = firstName
        self.lastName = lastName

def format_EmployeeTest(employeeInfo): #python just assume the object type, we can specify the type of object to pass when doing these static object methods?
    return {

        "employeeId": employeeInfo.employeeId,
        "firstName": employeeInfo.firstName,
        "lastName": employeeInfo.lastName
    }

    #need a constructor in order to get everyone first name and last name because everyone is going to different
    #the constructor is specifically used to get the information to submit to hte database
    
    #each of the models needs to have a route method


#--------------------------------Where the backend routes and functions start-------------------------------
#this is adding data to the database based on your object that you have created above
@app.route('/EmployeeTest', methods = ['POST']) #the
def createEmployee():
    description = request.json #giving us the json object that is coming in and we want to pull off firstName and lastName
    print(type(description))
    print(type(description["firstName"]))
    employeeInfo = EmployeeTest(firstName = description["firstName"], lastName = description["lastName"]) #creating our object and passing firstname and lastName to the constructor
    db.session.add(employeeInfo)
    db.session.commit()
    return format_EmployeeTest(employeeInfo) #this is used for the front to view?????

#this will list all the employees in the database
@app.route('/EmployeeTest', methods = ['GET']) #by default the method is equal to "GET" if you dont explicity say something
def getEmployees():
    allEmployees = db.session.scalars(db.select(EmployeeTest).order_by(EmployeeTest.employeeId)).all() 
    employeeList = []

    for i in allEmployees: #this loops over and grabs all the employees that are in the database
        employeeList.append(format_EmployeeTest(i)) #this is the function that we create earlier in order to format the data
    print("Made it to the end")
    
    return {"EmployeeTest": employeeList} #here it's returning a dictionary called EmployeeTest: with the list of all the Employees

#this will only get a single Employee
@app.route('/EmployeeTest/<int:employeeId>', methods = ['GET']) #the <id> is being passed to the function getEmployeesId()
#when you are querying for a specific thing you have to be type specific
def getAEmployees(employeeId):

    #employee = db.one_or_404(db.select(EmployeeTest).filter_by(employeeId = employeeID))
    employee = db.get_or_404(EmployeeTest, employeeId)
    #employee = db.session.execute(db.select(EmployeeTest).filter_by(employeeId = employeeID)).scalar_one()
    #employee = EmployeeTest.query.filter_by(employeeId = employeeId).one() #the id from teh function will be teh EmployeeTest databaseID
    formatedEmployee = format_EmployeeTest(employee)

    return {"Single Employee": formatedEmployee}

#deleteing a single
@app.route('/EmployeeTest/<int:employeeId>', methods = ['DELETE']) #the <id> is being passed to the function getEmployeesId()
def deleteAnEmployee(employeeId):

    employee = db.get_or_404(EmployeeTest, employeeId)
    db.session.delete(employee)
    db.session.commit()
    return "Employee has been deleted"

#update an event
@app.route('/EmployeeTest/<int:employeeId>', methods = ['PUT'])
def updateEmployee(employeeId):

    employee = db.get_or_404(EmployeeTest, employeeId)

    employee.firstName = "Jack"
    employee.lastName = "Turner"
    db.session.commit()
    return f"Employee {employee.employeeId} has been updated"

@app.route('/') #the
def test():
    return "hi" #this is used for the front to view?????

if __name__ == "__main__":
    app.run()


#to create your tables
#run flask shell
#from app import db
#db.create_all()
#this will create all the tables

#have ot use asynv() in front end method
#have to use axios 
#want to useeffect for fetching our data 