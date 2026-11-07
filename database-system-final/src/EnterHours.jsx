import { useState } from 'react';
import './EnterHours.css';

export default function EnterHours({ UserID }) {
    const [clockInDate, setClockInDate] = useState('');
    const [clockInTime, setClockInTime] = useState('');
    const [clockOutDate, setClockOutDate] = useState('');
    const [clockOutTime, setClockOutTime] = useState('');


    const handleSubmit = (e) => {
        e.preventDefault();

        // Replace this console.log with the backend fetch request to submit hours

        console.log('Hours submitted:', {
            clockIn: '${clockInDate} ${clockInTime}',
            clockOut: '${clockOutDate} ${clockOutTime}',
        });

        alsert('Hours submitted successfully!');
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

            <main className="content-container">
                <form className="hours-card" onSubmit={handleSubmit}>
                    <h2>Enter Hours</h2>

                    <div className="input-group">
                        <label>Date:</label>
                        <input 
                            type="date" 
                            value={clockInDate} 
                            onChange={(e) => setClockInDate(e.target.value)} 
                            required 
                        />
                    </div>
                    
                    <div className="input-group">
                        <label>Clocked in:</label>
                        <input 
                            type="time"
                            value={clockInTime}
                            onChange={(e) => setClockInTime(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>Date:</label>
                        <input
                            type="date"
                            value={clockOutDate}
                            onChange={(e) => setClockOutDate(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>Clocked out:</label>
                        <input
                            type="time"
                            value={clockOutTime}
                            onChange={(e) => setClockOutTime(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="submit-btn">submit</button>

                    
                </form>
            </main>
        </div>
    )
} 