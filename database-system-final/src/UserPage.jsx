import {useState} from 'react';
import {useEffect} from 'react';


export default function UserPage() {
    const [activeTab, setActiveTab] = useState('punch');

    // Timer for displaying the real time logic not actually displaying it
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const date = now.toLocaleDateString();
    const time = now.toLocaleTimeString();

    const [user, setUser] = useState({
        id: null,
        firstName: '',
        lastName: '',
        department: '',
        isSupervisor: null, //matches the checkbox from your login/signup mock-up
        isClockedIn: null,
    });

    //Mock hour history state
    const [history, setHistory] = useState([
        { id: 0, user_id: 0, date: '9/02/2026', clocked_in: '08:00:00', clocked_out: '16:30:00' },
        { id: 1, user_id: 1, date: '9/03/2026', clocked_in: '08:15:00', clocked_out: null }
    ]);

    return (
        <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', width: '100%', boxSizing: 'border-box' }}>
            {/* Dynamic User Profile Header */}
            <div style={{ width: '100%', boxSizing: 'border-box', marginBottom: '1.5rem' }}>
                <h1 style={{ margin: '0 0 1rem 0', textAlign: 'left' }}>(C)Lock-In</h1>
                <hr style={{ width: 'calc(100% + 4rem)', margin: '0 0 1rem -2rem', border: 0, borderTop: '1px solid currentColor' }} />
                <div style={{ width: '100%', textAlign: 'right' }}>
                    <div>
                        <h3 style={{ margin: '0 0 5px 0' }}>{user.firstName} {user.lastName}</h3>
                        <p style={{ margin: 0, color: 'rgba(250, 250, 250, 250)' }}>
                            First Name: {user.firstName}<br />
                            Last Name: {user.lastName}<br />
                            Department: {user.department}<br />
                            {date}<br />
                            {time}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation Sub-Tabs */}
            
        </div>
    )
}
