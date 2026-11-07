import { useState, useEffect } from 'react';
import './EnterHours.css';

export default function EnterHours({ UserID }) {
    const [clockInDate, setClockInDate] = useState('');
    const [clockInTime, setClockInTime] = useState('');
    const [clockOutDate, setClockOutDate] = useState('');
    const [clockOutTime, setClockOutTime] = useState('');
    
    // State to hold the live ticking time string
    const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

    // Effect to set up the live clock interval
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date().toLocaleTimeString());
        }, 1000);

        // Cleanup interval when component unmounts
        return () => clearInterval(timer);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();

        console.log('Hours submitted:', {
            clockIn: `${clockInDate} ${clockInTime}`,
            clockOut: `${clockOutDate} ${clockOutTime}`,
        });

        alert('Hours submitted successfully!');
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
                    {/* Displays live updated time */}
                    <p className="real-time">{currentTime}</p>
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
    );
}