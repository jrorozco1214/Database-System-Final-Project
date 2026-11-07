import { useState } from 'react'
import './CreateAccount.css'

export default function CreateAccount({ onCreateAccountSuccess}) {

    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [department, setDepartment] = useState('')


    const handleSubmit = async (e) => {
        e.preventDefault();

        const mockUser = {
            //id: null,
            username: username,
            password: password,
            firstName: firstName,
            lastName: lastName,
            department: department
        };

        console.log('Creating account with the following details:');
        console.log('Username:', username);
        console.log('Password:', password);
        console.log('First Name:', firstName);
        console.log('Last Name:', lastName);
        console.log('Department:', department);

        console.log(mockUser)

        
        //onCreateAccountSuccess(mockUser);

    };

    return (
        <div className="create-account-container">
            <form className="create-account-form" onSubmit={handleSubmit}>
                <h2>(C)Lock-In</h2>

                <div className="input-group">
                    <label>Username:</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>

                <div className="input-group">
                    <label>Password:</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <div className="input-group">
                    <label>First Name:</label>
                    <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                    />
                </div>

                <div className="input-group">
                    <label>Last Name:</label>
                    <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                    />
                </div>

                <div className="input-group">
                    <label>Department:</label>
                    <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        required
                    />
                </div>

                <button type="submit">Create Account</button>
            </form>
        </div>
    )


}