import { useState } from 'react';
import './Login.css';


export default function Login({ onLoginSuccess }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();

        const LoginData = {
            id: null,
            username,
            password,
            role: null,
            department: null,
        };

        console.log("logged in with:", LoginData);
        onLoginSuccess(LoginData);
    };

    return (
        <div className="Login-container">
            <form className="Login-form" onSubmit={handleLogin}>
                <h2>(C)Lock-In</h2>
                {/* <p className="Login-form-subtitle">Login</p> */}
                    <break/>
                <div className="input-group">
                    <label>Username: </label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>

                <div className="input-group">
                    <label>Password: </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <button type="submit">Login</button>
            </form>
        </div>
    );
}