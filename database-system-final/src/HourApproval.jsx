import { useState, useEffect } from 'react';
import './HourApproval.css';

export default function HourApproval({UserID}) {
    // Temp data for testing frontend
    // id: number, Name: String, Type: String, Total: number
    const [employeeLogs] = useState([
        { id: 1, Name: 'Jane Doe', Type: 'PTO', Total: 8 },
        { id: 2, Name: 'John Doe', Type: 'PTO', Total: 5 },
        { id: 3, Name: 'Jane Doe', Type: 'Work Hours', Total: 6 },
    ]);

    return (
        <div className="hour-approval-table-card">
            <div className="hour-approval-table-header">
                <h2>Hour Approval</h2>
            </div>

            <div className="table-wrapper">
                <table className="hour-approval-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Type</th>
                            <th>Total</th>
                            <th></th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody> 
                        {/* this is where the table displays its info */}
                        {employeeLogs.map((entry) => (
                            <tr key={entry.id}>
                                <td>{entry.Name}</td>
                                <td>{entry.Type}</td>
                                <td>{entry.Total}</td>
                                <td><button>Approve</button></td>
                                <td><button>Decline</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}