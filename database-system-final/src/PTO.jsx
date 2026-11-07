import { useState } from 'react';
import './PTO.css';

export default function PTO({ UserID }) {
    const [requestDate, setRequestDate] = useState('');
    const [hoursRequested, setHoursRequested] = useState('');

    // Dummy PTO balance for demonstration purposes
    const availablePtoHours = 40; // Assume the user has 40 hours of PTO available

    const handleSubmitRequest = (e) => {
        e.preventDefault();

        // Replace this with acuatl backend fetch request
        console.log('PTO Request Submitted:', {
            date: requestDate,
            hours: hoursRequested,
        });

        alert('PTO request submitted successfully!');
    };

    return (
        <div className="dashboard-layout">
            <header className="app-header">
                <div className="menu-icon">☰</div>
                <h1 className="app-title">(C)Lock-In</h1>
                <div className="user-info-header">
                    <p>{UserID?.firstName || 'First Name'}</p>
                    <p>{UserID?.lastName || 'Last Name'}</p>
                    <p>{UserID?.department || 'Department'}</p>
                    <p className="real-time">Real Time</p>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="content-container">
                <div className="pto-card">
                    <div className="pto-header-row">
                        <h2>Paid Time Off</h2>
                        <div className="pto-balance">{`Total PTO: ${availablePtoHours} hrs`}</div>
                    </div>

                    <form onSubmit={handleSubmitRequest}>
                        <div className="pto-table-wrapper">
                            <table className="pto-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Hours</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>
                                            <input
                                                type="date"
                                                value={requestDate}
                                                onChange={(e) => setRequestDate(e.target.value)}
                                                required
                                            />
                                        </td>
                                        <td>
                                            <input
                                                type="number"
                                                value={hoursRequested}
                                                onChange={(e) => setHoursRequested(e.target.value)}
                                                placeholder="Hours"
                                                required
                                            />
                                        </td>
                                        <td>
                                            <input
                                                type="number"
                                                placeholder="8"
                                                value={hoursRequested}
                                                onChange={(e) => setHoursRequested(e.target.value)}
                                                required
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <button type="submit" className="submit-btn">
                            Submit Request
                        </button>
                    </form>
                </div>
            </main>
        </div>
    )
}