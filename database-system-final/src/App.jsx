import { useState } from 'react';
import CreateAccount from './CreateAccount';
import Login from './Login';
import EnterHours from './EnterHours';
import './App.css';

export default function App() {
  const [currentView, setCurrentView] = useState('create-account');
  
  // Store the actual user profile created during registration
  const [registeredUser, setRegisteredUser] = useState(null);
  const [loggedInUser, setLoggedInUser] = useState(null);

  // 1. Capture user data from CreateAccount
  const handleAccountCreated = (userData) => {
    setRegisteredUser(userData); // Save the name and details!
    alert('Account created successfully! Please log in.');
    setCurrentView('login');
  };

  // 2. When logging in, attach the saved profile data (or fallback mock data)
  const handleLoginSuccess = (loginData) => {
    // Combine login credentials with the registered profile data
    const completeUser = {
      ...loginData,
      firstName: registeredUser?.firstName || 'Josh',
      lastName: registeredUser?.lastName || 'Boverhof',
      department: registeredUser?.department || 'Computer Science'
    };
    
    setLoggedInUser(completeUser);
    setCurrentView('dashboard');
  };

  return (
    <div className="app-root">
      {currentView === 'create-account' && (
        <CreateAccount 
          onCreateAccountSuccess={handleAccountCreated} 
          goToLogin={() => setCurrentView('login')} 
        />
      )}

      {currentView === 'login' && (
        <Login 
          onLoginSuccess={handleLoginSuccess} 
          goToCreate={() => setCurrentView('create-account')} 
        />
      )}

      {currentView === 'dashboard' && (
        <EnterHours UserID={loggedInUser} />
      )}
    </div>
  );
}