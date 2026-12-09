from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class EmployeeTest(db.Model): #this is where you will create the tables, the () allows for inheritance in the class
    employeeId = db.Column(db.Integer, primary_key=True)
    firstName = db.Column(db.String(50))
    lastName = db.Column(db.String(50))


    def __int__(self, firstName, lastName):
        self.firstName = firstName
        self.lastName = lastName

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
    hourlyRate = db.Column(db.Float)
    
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
        "hourlyRate": employeeInfo.hourlyRate,
        "password": employeeInfo.password,
        "departmentId": employeeInfo.departmentId #foreign key
    }

def fomat_Employee_Id_Name(employeeInfo):

    return {

        "employeeId": employeeInfo.employeeId,
        "firstName": employeeInfo.firstName,
        "lastName": employeeInfo.lastName,
    }
       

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

#jsonifying function for Time Record
def format_Time_Record(timeRecord):
    return{

        "recordId": timeRecord.recordId,
        "clockIn": timeRecord.clockIn,
        "clockOut": timeRecord.clockOut,
        "status": timeRecord.status,
        "dateApproved": timeRecord.dateApproved,
        "employeeId": timeRecord.employeeId, #foreign key
        "approvedId": timeRecord.approverId, #foreign key
        "scheduleId": timeRecord.scheduleId #foreign key
    }

class Schedule(db.Model):

    __tablename__ = "Schedule"
    scheduleId = db.Column(db.Integer, primary_key = True)
    date = db.Column(db.String(15))
    startTime = db.Column(db.String(15))
    endTime = db.Column(db.String(15))

    #foregin keys
    employeeId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    creatorId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId")) #I dont think we need this
    departmentId = db.Column(db.Integer, db.ForeignKey("Department.departmentId"))

#jsonifying function for Schedule
def format_Schedule(schedule):

    return {

        "scheduleId": schedule.scheduleId,
        "date": schedule.date,
        "startTime": schedule.startTime,
        "endTime": schedule.endTime,
        "employeeId": schedule.employeeId, #foreign key
        "creatorId": schedule.creatorId, #foreign key
        "departmentId": schedule.departmentId #foregin key
    }

def format_Schedule_Of_An_Employee(schedule):

    return {
            "scheduleId": schedule.scheduleId,
            "date": schedule.date,
            "startTime": schedule.startTime,
            "endTime": schedule.endTime,
            "employeeId": schedule.employeeId, #foreign key
            "creatorId": schedule.creatorId, #foreign key
            "departmentId": schedule.departmentId #foreign key
        }

def format_Schedule_Of_A_DepartmentId(schedule):

    return {
                "scheduleId": schedule.scheduleId,
                "date": schedule.date,
                "startTime": schedule.startTime,
                "endTime": schedule.endTime,
                "employeeId": schedule.employeeId, #foreign key
                "creatorId": schedule.creatorId, #foreign key
                "departmentId": schedule.departmentId #foreign key
            }


class Department(db.Model):

    __tablename__ = "Department"
    departmentId = db.Column(db.Integer, primary_key = True)
    departmentName = db.Column(db.String(50))
    
    #foreign key
    supervisorId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))

#jsonifying function for Department
def format_Department(department):
    return {

        "departmentId": department.departmentId,
        "departmentName": department.departmentName,
        "supervisorId": department.supervisorId #foreign key
    }

def format_Department_Names(department):
    return {

        "departmentName": department.departmentName
    }

#getting all the department names and ids
def format_Department_Ids_Names(department):
    return {

        "departmentId": department.departmentId,
        "departmentName": department.departmentName,
    }

#getting a single department id based on name
def format_Department_Id_Based_On_Name(department):
    return {
        "departmentId": department     
    }

class requestTimeOff(db.Model):

    __tablename__ = "RequestTimeOff"
    requestId = db.Column(db.Integer, primary_key = True)
    startDate = db.Column(db.String(15))
    endDate = db.Column(db.String(15))
    dateRequested = db.Column(db.String(15))
    typeRequested = db.Column(db.String(15))
    dateDecided = db.Column(db.String(15))
    status = db.Column(db.String(15))
    hoursRequested = db.Column(db.Float)

    #foreign keys
    employeeId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))
    approverId = db.Column(db.Integer, db.ForeignKey("Employee.employeeId"))

def format_Request_Time_Off(timeOff):
    return {

        "requestId": timeOff.requestId,
        "startDate": timeOff.startDate,
        "endDate": timeOff.endDate,
        "dateRequested": timeOff.dateRequested,
        "typeRequested": timeOff.typeRequested,
        "dateDecided": timeOff.dateDecided,
        "status": timeOff.status,
        "hoursRequested": timeOff.hoursRequested,
        "employeeId": timeOff.employeeId, #foreign key
        "approverId": timeOff.approverId #foreign key
    }