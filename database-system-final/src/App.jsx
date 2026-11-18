import { useEffect, useState } from 'react';
import MainPage from './MainPage';
import CreateAccount from './CreateAccount';
import Login from './Login';
import EnterHours from './EnterHours';
import './App.css';

//--------------USED FOR BACKEND CALLS----------------
//import axios, { all } from "axios"
const baseUrl = "http://127.0.0.1:5000"
//-----------------------------------------------------

export default function App() {
  const [currentView, setCurrentView] = useState('main');
  
  // Store the actual user profile created during registration
  const [registeredUser, setRegisteredUser] = useState(null);
  const [loggedInUser, setLoggedInUser] = useState(null);

  // 1. Capture user data from CreateAccount
  const handleAccountCreated = async (userData) => {
    
    //---IMPORTANT------
    //the userData is from onCreateAccountSuccess
    //-----------------

    //here is where the data will be POSTED to the data base
    // const data = await axios.post('http://127.0.0.1:5000/Employee', userData)

    // //setRegisteredUser(userData); // Save the name and details!, I dont think this is needed
    // console.log('Account created successfully! Please log in.');
    setCurrentView('main');
  };

  // 2. When logging in, attach the saved profile data (or fallback mock data)
  const handleLoginSuccess = async (loginData) => {
    // Combine login credentials with the registered profile data

    //----IMPORTANT------
    //the loginData is from onLoginSuccess which is from Login.jsx
    //------------------

    //Here is where we will be testing to see if a user is in the database or not
    //If the user is not in the database then they will be alerted by the catch
    // try {
    //   // const response = await axios.get(`http://127.0.0.1:5000/Employee/${loginData.userName}/${loginData.password}`);


    //   // //here is where the first name and last name are being stored to be used when login in
    //   // //and it will show their name and department that they're apart of
    //   // const completeUser = {
    //   //   firstName: response["data"]["Single Employee"]["firstName"],
    //   //   lastName: response["data"]["Single Employee"]["lastName"],
    //   //   department: 'Engineering'
    //   // };

    //   console.log(completeUser)

    //   setLoggedInUser(completeUser);
    //   setCurrentView('dashboard');

    // } catch(error) {

    //   alert("Username or password is incorrect, please try again")
    // }

    setCurrentView('dashboard');
    //Showing the username and password
    console.log("The username is: " + loginData.username + "\n Password: " + loginData.password);
  };

  return (
    <div className="app-root">
      {currentView === 'main' && (
        <MainPage 
          onSelectLogin={() => setCurrentView('login')} 
          onSelectCreateAccount={() => setCurrentView('create-account')} 
        />
      )}

      {currentView === 'create-account' && (
        <CreateAccount
          onCreateAccountSuccess={
            handleAccountCreated
            //------IMPORTANT-------------
            //onCreateAccountSuccess is the parameter that is found in CreateAccount
            //when onCreateAccountSuccess is done it will receive the information from mock user and pass it to
            //handleAccountCreated
            //--------------------------
          } 

          onBack={() => setCurrentView('main')} //This make sthe back button return to main page
          goToLogin={() => setCurrentView('login')} 
        />
      )}

      {currentView === 'login' && (
        <Login 
          onLoginSuccess={
            handleLoginSuccess
            //---------IMPORTANT----------
            //onLoginSuccess is the parameter that is found in LoginPage
            //when onLoginSuccess is done it will receive the information from mock user and pass it to
            //handle Login Successs
            //----------------------------
          } 
          onBack={() => setCurrentView('main')}
          goToCreate={() => setCurrentView('create-account')}
        />
      )
      }

      {currentView === 'dashboard' && (
        <EnterHours UserID={loggedInUser} />
      )}
    </div>
  );
}