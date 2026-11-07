import { useState } from 'react';
import './Login.css';

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const mockUser = { //this is where we would make a call to verify if the user is there or not then we would redirect to the inside of the program
      id: null,
      username: username,
      password: password,
      role: null,
      department: null
    };

    console.log("Logged in with:", mockUser);
    onLoginSuccess(mockUser);
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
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