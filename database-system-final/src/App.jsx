import { useEffect, useState } from 'react';
import MainPage from './MainPage';
import CreateAccount from './CreateAccount';
import Login from './Login';
import EnterHours from './EnterHours';
import HourHistory from './HourHistory';
import RequestPTO from './RequestPTO';
import SupervisorSchedule from './SupervisorSchedule';
//import PTO from './PTO';
import ViewDepartmentEmployees from './ViewDepartmentEmployees';
import PayGraph from './PayGraph';
import Schedule from './Schedule';
import HourApproval from './HourApproval';
import Reports from './Reports';
import './App.css';

//--------------USED FOR BACKEND CALLS----------------
import axios, { all } from "axios"
const baseUrl = "http://127.0.0.1:5000"
//-----------------------------------------------------
export default function App() {
  const [currentView, setCurrentView] = useState('main');
  
  // Store the actual user profile created during registration
  const [registeredUser, setRegisteredUser] = useState(null);
  const [loggedInUser, setLoggedInUser] = useState(null);

  // Controls whether the slide-out menu is open or not
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Live 12 hour clock
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  // 1. Capture user data from CreateAccount
  const handleAccountCreated = async (userData) => {
    //---IMPORTANT------
    //the userData is from onCreateAccountSuccess
    //-----------------

    //here is where the data will be POSTED to the data base
    console.log("the user data");
    console.log(userData);

    try {
      await axios.post('http://127.0.0.1:5000/Employee', userData)
    } catch (err) {
      alert('Could not create account. That username may already be taken.')
      return
    }
    
    setRegisteredUser(userData); // Save the name and details! dont think this is needed
    console.log('Account created successfully! Please log in.');
    setRegisteredUser(userData);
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
    try {

      //this is where we are checking to see if the employee exist or not
      const singleUser = await axios.get(`http://127.0.0.1:5000/Employee/${loginData.userName}/${loginData.password}`);

      console.log(singleUser)

      //here is where the first name and last name are being stored to be used when login in
      //and it will show their name and department that they're apart of
      const completeUser = {
        departmentId: singleUser["data"]["Single Employee"]["departmentId"],
        employeeId: singleUser["data"]["Single Employee"]["employeeId"],
        firstName: singleUser["data"]["Single Employee"]["firstName"],
        lastName: singleUser["data"]["Single Employee"]["lastName"],
        userName: singleUser["data"]["Single Employee"]["userName"],
        isSupervisor: false
      };


      //Do a get request to get the data in the department
      const departmentList = await axios.get(`http://127.0.0.1:5000/Department`);

      //Getting specifically the data array
      const departmentCleaned = departmentList["data"]["Department"];

      console.log(departmentCleaned);

      //loop over the supervisor ids and see if this completeUser.employeeId is = to a supervisor id in the department table
      //this will assign get the name of the deparment and will the assign the correct name to whichever employee is apart of that department
      //and will show up as the department name in the home screen
      //this will then show the tab for supervisors
      for(let i = 0; i < departmentCleaned.length; i++){

        if(completeUser.employeeId == departmentCleaned[i].supervisorId){

          completeUser.isSupervisor = true;
        }

        if(completeUser.departmentId == departmentCleaned[i].departmentId) {

          completeUser.departmentName = departmentCleaned[i].departmentName;
        }
      }

      console.log(completeUser);

      setLoggedInUser(completeUser);
      setIsMenuOpen(false);
      setCurrentView('dashboard');

    } catch(error) {

      alert("Username or password is incorrect, please try again")
    }

    // const completeUser = {
    //   id: loginData.id ?? 1,
    //   userName: loginData.userName || loginData.username || 'user',
    //   firstName: registeredUser?.firstName || loginData.firstName || loginData.firstname || 'First Name',
    //   lastName: registeredUser?.lastName || loginData.lastName || 'Last Name',
    //   department: registeredUser?.department || loginData.department || 'Department',
    //   isSupervisor: loginData.isSupervisor ?? true,
    // };

    // setLoggedInUser(completeUser);
    // setIsMenuOpen(false);
    //setCurrentView('dashboard');
  };

  const handleSelectPage = (pageName) => {
    setCurrentView(pageName);
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    setIsMenuOpen(false);
    setCurrentView('main');
  };

  const isDashboardView = [
    'dashboard',
    'hour-history',
    'request-pto',
    'pay-graph',
    'schedule',
    'supervisor-hour-approval',
    'supervisor-view-employees',
    'supervisor-schedule',
    'supervisor-reports'
  ].includes(currentView);
  //const isDashboardView = ['dashboard', 'hour-history', 'request-pto', 'supervisor-schedule'].includes(currentView);

  return (

    //Main Create Account and Login Page
    <div className="app-root">
      {currentView === 'main' && (
        <MainPage 
          onSelectLogin={() => setCurrentView('login')} 
          onSelectCreateAccount={() => setCurrentView('create-account')} 
        />
      )}

      {/* <div>
        <PTO />
      </div> */}

      {/* Create Account Page */}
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
          onBack={() => setCurrentView('main')} //This makes the back button return to main page
          goToLogin={() => setCurrentView('login')} 
        />
      )}

      {/* Login Page */}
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
      )}

      {isDashboardView && (
        <div className="dashboard-layout">
          {/* Pop-out sidebar menu when the ☰ button is clicked */}
          {isMenuOpen && (
            <div className="sidebar-overlay" onClick={() => setIsMenuOpen(false)}>
              <nav 
                className="sidebar-drawer"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sidebar-header">
                  <h3>Menu</h3>
                  <button
                    type="button"
                    className="close-btn"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    ✕
                  </button>
                </div>

                {/* Side bar tabs */}
                <div className="sidebar-links">
                  <p className="menu-section-label">Pages</p>
                  <button
                    type="button"
                    className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
                    onClick={() => handleSelectPage('dashboard')}
                  >
                    Enter Hours
                  </button>
                  <button 
                    type="button"
                    className={`nav-item ${currentView === 'hour-history' ? 'active' : ''}`}
                    onClick={() => handleSelectPage('hour-history')}
                  >
                    Hour History
                  </button>
                  <button
                    type="button"
                    className={`nav-item ${currentView === 'request-pto' ? 'active' : ''}`}
                    onClick={() => handleSelectPage('request-pto')}
                  >
                    Request PTO
                  </button>
                  <button
                    type="button"
                    className={`nav-item ${currentView === 'pay-graph' ? 'active' : ''}`}
                    onClick={() => handleSelectPage('pay-graph')}
                  >
                    Pay Graph
                  </button>
                  <button
                    type="button"
                    className={`nav-item ${currentView === 'schedule' ? 'active' : ''}`}
                    onClick={() => handleSelectPage('schedule')}
                  >
                    Schedule
                  </button>

                  {/* This is where supervisor will have the verification to have it's tab 
                      If this false the supervisor priviledges will not show up
                  
                  */}
                  {loggedInUser?.isSupervisor && (
                    <>
                      <p className="menu-section-label">Supervisor</p>
                      <button 
                        type="button"
                        className={`nav-item ${currentView === 'supervisor-hour-approval' ? 'active' : ''}`}
                        onClick={() => handleSelectPage('supervisor-hour-approval')}
                      >
                        Hour Approval
                      </button>

                      <button 
                        type="button"
                        className={`nav-item ${currentView === 'supervisor-view-employees' ? 'active' : ''}`}
                        onClick={() => handleSelectPage('supervisor-view-employees')}
                      >
                        View Employees
                      </button>

                      <button 
                        type="button"
                        className={`nav-item ${currentView === 'supervisor-schedule' ? 'active' : ''}`}
                        onClick={() => handleSelectPage('supervisor-schedule')}
                      >
                        Supervisor Schedule
                      </button>
                      <button
                        type="button"
                        className={`nav-item ${currentView === 'supervisor-reports' ? 'active' : ''}`}
                        onClick={() => handleSelectPage('supervisor-reports')}
                      >
                        Reports
                      </button>
                    </>
                  )}
                </div>

                <div className="sidebar-footer">
                  <button
                    type="button"
                    className="nav-item logout-btn"
                    onClick={handleLogout}
                  >
                    Log Out
                  </button>
                </div>
              </nav>  
            </div>
          )}

          {/* Header with ☰ button, app title, user name, department, and live clock */}
          <header className="app-header">
            <button
              type="button"
              className="menu-icon"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
            >
              ☰
            </button>

            <h1 className="app-title">(C)Lock-In</h1>

            <div className="user-info-header">
              <p>{loggedInUser?.firstName || 'First Name'}</p>
              <p>{loggedInUser?.lastName || 'Last Name'}</p>
              <p>{loggedInUser?.departmentName || 'Department'}</p>
              <p className="real-time">{currentTime}</p>
            </div>
          </header>

          {/* Main content area - lands on Enter Hours ('dashboard') after login */}
          <main className="content-container">
            {currentView === 'dashboard' && (
              <EnterHours UserID={loggedInUser} />
            )}

            {currentView === 'hour-history' && (
              <HourHistory UserID={loggedInUser} />
            )}

            {currentView === 'request-pto' && (
              <RequestPTO UserID={loggedInUser} />
            )}

            {currentView === 'pay-graph' && (
              <PayGraph UserID={loggedInUser} />
            )}

            {currentView === 'schedule' && (
              <Schedule UserID={loggedInUser} />
            )}

            {currentView === 'supervisor-hour-approval' && loggedInUser?.isSupervisor && (
              <HourApproval UserID={loggedInUser} />
            )}

            {currentView === 'supervisor-view-employees' && loggedInUser?.isSupervisor && (
              <ViewDepartmentEmployees UserID={loggedInUser} />
            )}

            {currentView === 'supervisor-schedule' && loggedInUser?.isSupervisor && (
              <SupervisorSchedule UserID={loggedInUser} />
            )}
            
            {currentView === 'supervisor-reports' && loggedInUser?.isSupervisor && (
              <Reports UserID={loggedInUser} />
            )}
          </main>
        </div>
      )}
    </div>
  );
}