import { useState, useEffect } from 'react';
import './ViewDepartmentEmployees.css'

export default function ViewDepartmentEmployees({UserID}){

    // Temp data for testing frontend
    //id: number, FirstName: String, LastName: String, HourlyRate: number
    const [employeeLogs] = useState([
        { id: 1, FirstName: 'Jane', LastName: 'Doe', HourlyRate: 22 },
        { id: 2, FirstName: 'John', LastName: 'Doe', HourlyRate: 20 },
        { id: 3, FirstName: 'Jane', LastName: 'Doe', HourlyRate: 15 },
    ]);

    return (
        <div className="employee-table-card">
            <div className="employee-table-header">
                <h2>Department Employee Table</h2>
            </div>

            <div className="table-wrapper">
                <table className="employee-table">
                    <thead>
                        <tr>
                            <th>First Name</th>
                            <th>Last Name</th>
                            <th>Hourly Rate</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody> 
                        {/* this is where the table displays its info */}
                        {employeeLogs.map((entry) => (
                            <tr key={entry.id}>
                                <td>{entry.FirstName}</td>
                                <td>{entry.LastName}</td>
                                <td>{entry.HourlyRate}</td>
                                <td><button>Edit</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}