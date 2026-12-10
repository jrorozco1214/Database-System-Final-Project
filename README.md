# Database-System-Final-Project
This project utilized React as the front-end, backend uses Python Flask with SQLALCHEMY, and the database uses PostgreSQL. These are set to change

## How to setup
1) Please make sure that you have **Node JS installed**, run `npm install` and it will give you all the packages and run `npm run dev` and now you can view webpage
2) Please make sure that you have a **Virutal Python Environment**, and **install Python Flask** by running `pip install Flask` and install **SQLALCHEMY** in order to allow for the endpoints to work properly by running `pip install sqlalchemy`
3) Please install **Axios** as this will allow for your request to be sent from the frontend to backend and vice versa `npm install axios`
4) Please download **PostgresSQL** and setup a locally hosted Database
5) In App.py, on line 23 please put in your credentials from your database setup
6) Run `flask python`, and run `from app import db`, and after run `db.create_all()` this will populate the database with the tables
7) How to run the overall program you will open two seperate terminals and run `npm run dev` and `flask run`, and this will allow you view the Frontend and run the Backend
8) Before you create an account you have to populate the Department Table with the Departments that you would like and the query would be:
``` INSERT INTO "Department" ("departmentName", "supervisorId")
VALUES
    ('Human Resources', NULL),
    ('Information Technology', NULL),
    ('Sales', NULL),
    ('Marketing', NULL);
```
9) And in order for a SuperVisor to be able to view the Supervisor Tabs when an account has been created a query would need to be made in order to assign that Supervisor to a Department and that would be: 
```
SELECT "Department"
SET "supervisorId" = 1
WHERE "deperatmentName" = 'Human Resources'
```
**REMINDER AN ACCOUNT NEEDS TO BE CREATED IN ORDER FOR THIS QUERY TO WORK**

