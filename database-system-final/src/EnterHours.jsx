import axios from 'axios';
const baseUrl = 'http://127.0.0.1:5000';
import { useState } from 'react';
import './EnterHours.css';

export default function EnterHours({ UserID }) {
    const [clockInDate, setClockInDate] = useState('');
    const [clockInTime, setClockInTime] = useState('');
    const [clockOutDate, setClockOutDate] = useState('');
    const [clockOutTime, setClockOutTime] = useState('');
    
    // State to hold the live ticking time string
    const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

    // Effect to set up the live clock interval

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!UserID?.employeeId) {
            alert('You must be logged in to submit hours.');
            return;
        }
        
        // models.py stores clockIn/clockOut as Float, so send Unix seconds
        const clockIn = new Date(`${clockInDate}T${clockInTime}`).getTime() / 1000;
        const clockOut = new Date(`${clockOutDate}T${clockOutTime}`).getTime() / 1000;

        if (clockOut <= clockIn) {
            alert('Clock out must be after clock in.');
            return;
        }

        try {
            await axios.post(`${baseUrl}/TimeRecord`, {
                employeeId: UserID?.employeeId,
                clockIn,
                clockOut,
            });
            alert('Hours submitted successfully!');
        } catch (error) {
            console.error('Failed to submit hours:', error);
            alert('Could not submit hours. Please try again.');
        }
    };

    return (
        <div className="dashboard-layout">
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