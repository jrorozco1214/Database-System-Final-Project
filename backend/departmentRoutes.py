from flask import Blueprint, request
from models import db, Department, format_Department

departmentAPI = Blueprint('department', __name__)

@departmentAPI.route('/Department', methods = ['POST'])
def createDepartment():

    departmentDescription = request.json

    #have to add the foregin key still
    departmentObj = Department(departmentName = departmentDescription["departmentName"])

    formatedDepartment = format_Department(departmentObj)

    return {"Departments": format_Department}