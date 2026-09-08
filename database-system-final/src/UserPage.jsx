import { useState} from 'react';

export default function UserPage() {
    const [activeTab, setActiveTab] = useState('punch');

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
        <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
            {/* Dynamic User Profile Header */}
            <div style ={{ background: 'rgba(0, 0, 0, 0)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', justfiyContent: 'space-between', alignItems: 'center'}}>
                <div>
                    <h3 style={{ margin: '0 0 5px 0' }}>{user.firstName} {user.lastName}</h3>
                    <p style={{ margin: '0', color: 'rgba(250, 250, 250, 250)' }}>
                        Department: {user.department} {user.isSupervisor && '(Supervisor)'} <br />
                        Supervisor: {user.isSupervisor ? 'Yes' : 'No'}
                    </p>
                </div>
                <button style={{ padding: '8px 12px', background: '#5e5b5b', border:'none', borderRadius: '4px', cursor: 'pointer', marginLeft: 'auto'}}>
                    Log Out
                </button>
            </div>

            {/* Navigation Sub-Tabs */}
            
        </div>
    )
}
