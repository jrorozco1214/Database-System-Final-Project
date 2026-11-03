from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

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

#class for Employee Entity
class Employee(db.Model):

    __tablename__ = "Employee"
    employeeId = db.Column(db.Integer, primary_key=True)
    firstName = db.Column(db.String(50), nullable = False)
    lastName = db.Column(db.String(50), nullable = False)
    userName = db.Column(db.string(50), nullable=False)
    password = db.Column(db.String(50), nullable=False)
    hourlyRate = db.Column(db.Float, nullable=False)

    #departmentId = db.Column(db.Integer, db.ForeignKey('')) #will put the foreign key of the table name

class timeRecord(db.Model):

    __tablename__ = "TimeRecord"
    recordId = db.Column(db.Integer, primary_key = True)
    clockIn = db.Column(db.Float, nullable = False)
    clockOut = db.Column(db.Float, nullable = False)
    status = db.Column(db.String(15))
    dateApproved = db.Column(db.String(15))

    #foreign keys
    employeeId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    approverId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    scheduleId = db.Column(db.Integer, db.ForeignKey("Schedule.scheduleId"))

class Schedule(db.Model):

    __tablename__ = "Schedule"
    scheduleId = db.Column(db.Integer)
    date = db.Column(db.String(15))
    startTime = db.Column(db.String(15))
    endTime = db.Column(db.String(15))

    #foregin keys
    employeeId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    #creatorId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId")) I dont think we need this

class Department(db.Model):

    __tablename__ = "Department"
    departmentId = db.Column(db.Integer)
    departmentName = db.Column(db.String(15))
    
    #foreign key
    supervisorId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))


class requestTimeOff(db.Model):
    __tablename__ = "RequestTimeOff"
    requestId = db.Column(db.Integer)
    startDate = db.Column(db.String(15))
    endDate = db.Column(db.String(15))
    dateRequested = db.Column(db.String(15))
    typeRequested = db.Column(db.String(15))
    dateDecided = db.Column(db.String(15))
    status = db.Column(db.String(15))

    #foreign key
    employeeId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    approverId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))