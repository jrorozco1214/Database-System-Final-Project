from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# converts dates/times to ISO (International Standardization Organization) form strings for JSON
# leaves None as None for an open clockOut that's created when you clockIn
def toIso(value):
    return value.isoformat() if value is not None else None

class EmployeeTest(db.Model): #this is where you will create the tables, the () allows for inheritance in the class
    employeeId = db.Column(db.Integer, primary_key=True)
    firstName = db.Column(db.String(50))
    lastName = db.Column(db.String(50))

def format_EmployeeTest(employeeInfo): #python just assume the object type, this will format your object for jsons in the database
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
    userName = db.Column(db.String(100), nullable=False, unique=True)
    password = db.Column(db.String(255), nullable=False)
    # floats have cumulative rounding errors, swapped to Numeric to store exactly 2 decimal places 
    hourlyRate = db.Column(db.Numeric(10,2))
    
    #foreign keys
    departmentId = db.Column(db.Integer, db.ForeignKey("Department.departmentId")) #db.ForeignKey('Department.departmentId'))

#jsonifying function for Employee
def format_Employee(employeeInfo): #this will serialize the information to a json

    ### took PW out of def format_Employee, never return a PW even if it's hashed
    ## especially since this dict is sent to the browser
    # "password": employeeInfo.password,
    return {

        "employeeId": employeeInfo.employeeId,
        "firstName": employeeInfo.firstName,
        "lastName": employeeInfo.lastName,
        "userName": employeeInfo.userName,
        # db.Numeric(10,2) converts to Decimal type which gets converted to a String,
        # Convert it to a float for computations, 
        # and the conditional is necessary to not pass None into float(None) = TypeError X
        "hourlyRate": float(employeeInfo.hourlyRate) if employeeInfo.hourlyRate is not None else None,
        "departmentId": employeeInfo.departmentId #foreign key
    }
       

class timeRecord(db.Model):

    __tablename__ = "TimeRecord"
    recordId = db.Column(db.Integer, primary_key = True)
    clockIn = db.Column(db.DateTime, nullable = False) 
    clockOut = db.Column(db.DateTime, nullable = True) # nullable = True to query who is currently clocked in by seeing which tuple is NULL
    status = db.Column(db.String(15)) # Pending / Approved / Rejected all fit in 15 chars
    dateApproved = db.Column(db.Date) 

    #foreign keys
    employeeId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    approverId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    scheduleId = db.Column(db.Integer, db.ForeignKey("Schedule.scheduleId"))

#jsonifying function for Time Record
def format_Time_Record(timeRecord):
    return{

        "recordId": timeRecord.recordId,
        "clockIn": toIso(timeRecord.clockIn),
        "clockOut": toIso(timeRecord.clockOut),
        "status": timeRecord.status,
        "dateApproved": toIso(timeRecord.dateApproved),
        "employeeId": timeRecord.employeeId, #foreign key
        "approverId": timeRecord.approverId, #foreign key
        "scheduleId": timeRecord.scheduleId #foreign key
    }

class Schedule(db.Model):

    __tablename__ = "Schedule"
    scheduleId = db.Column(db.Integer, primary_key = True)
    date = db.Column(db.Date)
    startTime = db.Column(db.Time)
    endTime = db.Column(db.Time)

    #foregin keys
    employeeId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    # we do need the creatorId it is the supervisor that creates the schedule "creates" in our ERD
    creatorId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId")) 

#jsonifying function for Schedule
def format_Schedule(schedule):
    return {

        "scheduleId": schedule.scheduleId,
        "date": toIso(schedule.date),
        "startTime": toIso(schedule.startTime),
        "endTime": toIso(schedule.endTime),
        "employeeId": schedule.employeeId, #foreign key
        "creatorId": schedule.creatorId #foreign key
    }

class Department(db.Model):

    __tablename__ = "Department"
    departmentId = db.Column(db.Integer, primary_key = True)
    # lengthened the characters in string from 15 to 100, a department can easily have over 15 characters
    # take out nullable = False if departments can be created without a name, otherwise this enforces a name
    departmentName = db.Column(db.String(100), nullable = False)
    
    #foreign key
    supervisorId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))

#jsonifying function for Department
def format_Department(department):
    return {

        "departmentId": department.departmentId,
        "departmentName": department.departmentName,
        "supervisorId": department.supervisorId #foreign key
    }

class requestTimeOff(db.Model):

    __tablename__ = "RequestTimeOff"
    requestId = db.Column(db.Integer, primary_key = True)
    startDate = db.Column(db.Date)
    endDate = db.Column(db.Date)
    dateRequested = db.Column(db.Date)
    typeRequested = db.Column(db.String(15))
    dateDecided = db.Column(db.Date)
    status = db.Column(db.String(15))

    #foreign keys
    employeeId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    approverId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))

def format_Request_Time_Off(timeOff):
    return {

        "requestId": timeOff.requestId,
        "startDate": toIso(timeOff.startDate),
        "endDate": toIso(timeOff.endDate),
        "dateRequested": toIso(timeOff.dateRequested),
        "typeRequested": timeOff.typeRequested,
        "dateDecided": toIso(timeOff.dateDecided),
        "status": timeOff.status,
        "employeeId": timeOff.employeeId, #foreign key
        "approverId": timeOff.approverId #foreign key
    }