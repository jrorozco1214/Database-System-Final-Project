from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from employeeTestRoutes import employeeTestAPI
from employeeRoutes import employeeAPI
from timeRecordRoutes import timeRecordAPI
from models import db
from flask_cors import CORS

app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = 'postgresql://postgres:Cosmo1921!@localhost:5432/Database Class'
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)
CORS(app)

#-------------blueprint route that is connected in employeeRoutes----------------
app.register_blueprint(employeeTestAPI)
app.register_blueprint(employeeAPI)
app.register_blueprint(timeRecordAPI)
#---------------------------------------------------

@app.route('/')
def test():
    return "hi" #this is used for the front to view?????

if __name__ == "__main__":
    app.debug = True
    app.run()


#to create your tables
#run flask shell
#from app import db
#db.create_all()
#this will create all the tables

#to enter in the virutal environment you have to do pipenv shell

#have ot use asynv() in front end method
#have to use axios 
#want to useeffect for fetching our data 