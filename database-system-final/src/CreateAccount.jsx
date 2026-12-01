import { useState, useEffect } from 'react'
import './CreateAccount.css'
import axios from "axios" // Commented out becuase Flask/backend isnt running on my pc (Josh B)

const baseUrl = "http://127.0.0.1:5000"


async function getDepartmentList(){

    const departmentList = await axios.get(`http://127.0.0.1:5000/Department/departmentNames`);

    const departmentNames = departmentList["data"]["Department Names"]

    return departmentNames;
}


export default function CreateAccount({ onCreateAccountSuccess, onBack }) {

    const dList = getDepartmentList();
    console.log(dList);

    console.log(typeof(dList))

    const [userName, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [department, setDepartment] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault();

        const mockUser = {
            //id: null,
            userName: userName,
            password: password,
            firstName: firstName,
            lastName: lastName,
            //department: department
        };

        //here is where the post request will take place
       //const data = await axios.post('http://127.0.0.1:5000/Employee', mockUser)

        console.log("Data was sent")

        console.log('Creating account with the following details:');
        console.log('Username:', userName);
        console.log('Password:', password);
        console.log('First Name:', firstName);
        console.log('Last Name:', lastName);
        console.log('Department:', department);

        console.log(mockUser)

        
        onCreateAccountSuccess(mockUser);
    };

    // useEffect(() => {
    //   function handleEscapeKey(event) {
    //     if (event.code === 'Escape') {
    //       setCurrentView('main')
    //     }
    //   }
    
    //   document.addEventListener('keydown', handleEscapeKey)
    //   return () => document.removeEventListener('keydown', handleEscapeKey)
    // }, [])

    return (

        <div className="create-account-container">
            <form className="create-account-form" onSubmit={handleSubmit}>
                {/* Top-left Back Button */}
                <button type="button" onClick={onBack} className="back-btn">
                   ← Back 
                </button>


                <h2>(C)Lock-In</h2>

                <div className="input-group">
                    <label>Username:</label>
                    <input
                        type="text"
                        value={userName}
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

                    <select 
                        value = {department}
                        onChange = {(e) => setDepartment(e.target.value)}
                        required>
                            {Object.values(dList).map(dList => (
                                <option key = {dList.key} value = {dList.departmentName}>
                                    {dList.departmentName}
                                </option>
                            ))}
                    </select>
                </div>

                <button type="submit" onClick={() => console.log("Raw button click detected")}>Create Account</button>
            </form>
        </div>
    )


}