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

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = {
            emplyeeId: UserID?.id ?? null,
            clockInDate,
            clockInTime,
            clockOutDate,
            clockOutTime,
        };

        // TODO: POST payload to flask backend
        // await axios.post('${baseUrl}/Timesheet', payload);

        console.log('Hours submitted:', {
            clockIn: `${clockInDate} ${clockInTime}`,
            clockOut: `${clockOutDate} ${clockOutTime}`,
        });

        alert('Hours submitted successfully!');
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