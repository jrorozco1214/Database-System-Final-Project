import { useState } from 'react';
import './Login.css';

//the onLoginSuccess cause object deconstruction when 
export default function LoginPage({ onLoginSuccess, onBack }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const mockUser = { //this is where we would make a call to verify if the user is there or not then we would redirect to the inside of the program
      userName: username,
      password: password,
    };

    console.log("Logged in with:", mockUser);

    //---------------IMPORTANT---------------------
    //the onLoginSucess is tied the App.jsx onLoginSuccess = {handleLoginSuccesss}
    //this will take you back to App.jsx
    //however this data is not returned
    //---------------------------------------------
    
    onLoginSuccess(mockUser);
    
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        {/* Back Button code goes here*/}

        <button type="button" onClick={onBack} className="back-btn">
          ← Back
        </button>


        <h2>(C)Lock-In</h2>
        {/*<p className="login-subtitle">Please sign in to continue</p>*/}

        <div className="input-group">
          <label>Username: </label>
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username" 
            required 
          />
        </div>

        <div className="input-group">
          <label>Password: </label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="Password" 
            required 
          />
        </div>
        <button type="submit" className="login-btn">Log In</button> 
      </form>
    </div>
  );
}