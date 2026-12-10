import React, { useState, useEffect } from 'react'
import './CreateAccount.css'
import axios from "axios" // Commented out becuase Flask/backend isnt running on my pc (Josh B)

const baseUrl = "http://127.0.0.1:5000"

export default function CreateAccount({ onCreateAccountSuccess, onBack }) {

    const[options, setOptions] = useState([]);

    const [userName, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [department, setDepartment] = useState('')
    const [departmentId, setDepartmentId] = useState('')

    //this will fetch the list of department and set it
    useEffect(() => {

        const fetchData = async() => {

            const departmentNames =  await axios.get(`http://127.0.0.1:5000/Department/departmentNames`);

            console.log("Inside of create account getting department list");
            console.log(departmentNames);
            setOptions(departmentNames["data"]["Department Names"])
            
            //setDepartmentObj(department["data"]);
        }
        fetchData();
    }, [])

    //Had to use AI for this because I kept hitting a wall
    //This will update the depList once each time  
    useEffect(() => {
        
        console.log("Updated options:", options);
    }, [options]);

    useEffect(() => {

    if (!department) return;

    const fetchDepartmentId = async () => {

        console.log("Made it here")

        const response = await axios.get(
            `http://127.0.0.1:5000/Department/${department}`
        );

        console.log("Department ID:", response.data["Department Id"]);

        setDepartmentId(response.data["Department Id"]);
    }

    fetchDepartmentId();

}, [department])


    const handleSubmit = async (e) => {
        e.preventDefault();

        const mockUser = {
            userName: userName,
            password: password,
            firstName: firstName,
            lastName: lastName,
            department: department,
            departmentId: departmentId
        };

        console.log("Data was sent")

        console.log('Creating account with the following details:');
        console.log('Username:', userName);
        console.log('Password:', password);
        console.log('First Name:', firstName);
        console.log('Last Name:', lastName);
        console.log('Department:', department);
        console.log('Department Id:', departmentId);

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
                    <select 
                        value = {department}
                        onChange = {(e) => setDepartment(e.target.value)}
                        required>
                            <option value="" disabled>Select a department</option>
                            {options.map((value, index) => {
                                return (
                                    <option key={index} value={value.departmentName}>
                                        {value.departmentName}
                                    </option>
                                )
                            })}
                    </select>
                </div>

                <button type="submit" onClick={() => console.log("Raw button click detected")}>Create Account</button>
            </form>
        </div>
    )
}