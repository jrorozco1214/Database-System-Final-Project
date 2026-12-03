from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from employeeTestRoutes import employeeTestAPI
from employeeRoutes import employeeAPI
from timeRecordRoutes import timeRecordAPI
from scheduleRoutes import scheduleAPI
from departmentRoutes import departmentAPI
from requestTimeOffRoutes import requestTimeOffAPI
from models import db
from flask_cors import CORS
import os

app = Flask(__name__)

#database URI comes from backend/.env (see .env.example); app stops with a clear error if it's missing
# db_url = os.environ.get("DATABASE_URL")
# if not db_url:
#     raise RuntimeError(
#         "DATABASE_URL is not set. Copy backend/.env.example to a new backend/.env file "
#         "and fill in your database connection string."
#     )
# app.config["SQLALCHEMY_DATABASE_URI"] = db_url
app.config["SQLALCHEMY_DATABASE_URI"] = 'postgresql://postgres:Cosmo1921!@localhost:5432/Database_Project'
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False


db.init_app(app)
CORS(app)

#-------------blueprint route that is connected in employeeRoutes----------------
app.register_blueprint(employeeTestAPI)
app.register_blueprint(employeeAPI)
app.register_blueprint(timeRecordAPI)
app.register_blueprint(scheduleAPI)
app.register_blueprint(departmentAPI)
app.register_blueprint(requestTimeOffAPI)
#---------------------------------------------------

@app.route('/')
def test():
    return "hi" #this is used for the front to view?????

if __name__ == "__main__":
    app.debug = True
    app.run()


#-------HOW TO RUN------------
#HOW TO RUN FLASK
#1) have to cd into backend 
#2) run pipenv shell
#3) run flask run

#HOW TO RUN 
#1) cd into database-system-final
#2) do npm install
#3) do npm run dev



#to create your tables
#run flask shell
#from app import db
#iF NOT
#db.create_all()
#this will create all the tables

#to enter in the virutal environment you have to do pipenv shell

#have ot use asynv() in front end method
#have to use axios 
#want to useeffect for fetching our data 