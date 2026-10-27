import React, { useState, useEffect } from 'react';

export default function UserPage({ currentUser, onLogout }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const formattedTime = now.toLocaleTimeString('en-US');

  const [activeTab, setActiveTab] = useState('enter_hours');
  const [menuOpen, setMenuOpen] = useState(true);

  // User Profile State (supports employee, supervisor, or admin roles)
  const [user, setUser] = useState({
    id: currentUser?.id || 1,
    firstName: currentUser?.firstName || 'Josh',
    lastName: currentUser?.lastName || 'Boverhof',
    department: currentUser?.department || 'Engineering',
    hourlyRate: currentUser?.hourlyRate || 28.50,
    role: currentUser?.role || 'supervisor', // 'employee', 'supervisor', 'admin'
    ptoBalance: 40.0,
  });

  // Department Roster
  const [departmentEmployees, setDepartmentEmployees] = useState([
    { id: 1, firstName: 'Josh', lastName: 'Boverhof', hourlyRate: 28.50, department: 'Engineering' },
    { id: 2, firstName: 'Jeremy', lastName: 'Orozco', hourlyRate: 22.00, department: 'Engineering' },
    { id: 3, firstName: 'Greg', lastName: 'Simpson', hourlyRate: 26.00, department: 'HR' },
  ]);

  // Single-Button Punch Clock State
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [currentClockInTime, setCurrentClockInTime] = useState(null);

  // Shift Logs (Work Hours)
  const [shifts, setShifts] = useState([
    { id: 101, employeeName: 'Josh Boverhof', date: '2026-10-25', clockIn: '08:00', clockOut: '16:30', hours: 8.5, status: 'Approved' },
    { id: 102, employeeName: 'Josh Boverhof', date: '2026-10-26', clockIn: '08:15', clockOut: '17:00', hours: 8.75, status: 'Pending' },
  ]);

  // Date Range Filter for History
  const [historyStartDate, setHistoryStartDate] = useState('2026-10-01');
  const [historyEndDate, setHistoryEndDate] = useState('2026-10-31');

  // Multi-Day PTO Form State (Fixed 8 hours per workday)
  const [ptoStartDate, setPtoStartDate] = useState('2026-11-02');
  const [ptoEndDate, setPtoEndDate] = useState('2026-11-04');
  const [ptoType, setPtoType] = useState('pto');

  // PTO Requests List
  const [ptoRequests, setPtoRequests] = useState([
    { id: 1, employeeName: 'Josh Boverhof', startDate: '2026-11-02', endDate: '2026-11-04', totalHours: 24, type: 'pto', status: 'Pending' },
  ]);

  // Calculate workdays excluding weekends (Fixed 8 hours/day)
  const calculateDaysInRange = (startStr, endStr) => {
    if (!startStr || !endStr) return 0;
    const start = new Date(startStr);
    const end = new Date(endStr);
    if (end < start) return 0;

    let count = 0;
    let cur = new Date(start);
    while (cur <= end) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) count++;
      cur.setDate(cur.getDate() + 1);
    }
    return count > 0 ? count : 1;
  };

  const handleTogglePunch = () => {
    const todayStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);

    if (!isClockedIn) {
      setIsClockedIn(true);
      setCurrentClockInTime({ date: todayStr, time: timeStr });
      alert(`Clocked In at ${timeStr}`);
    } else {
      const inMin = parseInt(currentClockInTime.time.split(':')[0]) * 60 + parseInt(currentClockInTime.time.split(':')[1]);
      const outMin = parseInt(timeStr.split(':')[0]) * 60 + parseInt(timeStr.split(':')[1]);
      const durationHours = Math.max(0, (outMin - inMin) / 60);

      const newShift = {
        id: Date.now(),
        employeeName: `${user.firstName} ${user.lastName}`,
        date: currentClockInTime.date,
        clockIn: currentClockInTime.time,
        clockOut: timeStr,
        hours: parseFloat(durationHours.toFixed(2)),
        status: 'Pending', // Requires supervisor approval
      };

      setShifts([newShift, ...shifts]);
      setIsClockedIn(false);
      setCurrentClockInTime(null);
      alert(`Clocked Out! Shift submitted for approval (${durationHours.toFixed(2)} hrs).`);
    }
  };

  const handlePtoSubmit = (e) => {
    e.preventDefault();
    const days = calculateDaysInRange(ptoStartDate, ptoEndDate);
    const totalHrs = days * 8; // Fixed 8 hours per workday

    if (totalHrs > user.ptoBalance) {
      alert(`Warning: Requested ${totalHrs} hrs exceeds remaining PTO balance (${user.ptoBalance} hrs).`);
      return;
    }

    const newReq = {
      id: Date.now(),
      employeeName: `${user.firstName} ${user.lastName}`,
      startDate: ptoStartDate,
      endDate: ptoEndDate,
      totalHours: totalHrs,
      type: ptoType,
      status: 'Pending',
    };

    setPtoRequests([newReq, ...ptoRequests]);
    alert(`Submitted PTO request (${totalHrs} total hours).`);
  };

  // Supervisor Approvals for Work Hours
  const handleApproveShift = (shiftId, newStatus) => {
    setShifts(prev => prev.map(s => s.id === shiftId ? { ...s, status: newStatus } : s));
  };

  // Supervisor Approvals for PTO
  const handleApprovePto = (requestId, newStatus) => {
    setPtoRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        if (newStatus === 'Approved' && req.employeeName === `${user.firstName} ${user.lastName}`) {
          setUser(u => ({ ...u, ptoBalance: Math.max(0, u.ptoBalance - req.totalHours) }));
        }
        return { ...req, status: newStatus };
      }
      return req;
    }));
  };

  const filteredShifts = shifts.filter(s => s.employeeName === `${user.firstName} ${user.lastName}` && s.date >= historyStartDate && s.date <= historyEndDate);
  const totalHoursWorked = filteredShifts.filter(s => s.status === 'Approved').reduce((sum, s) => sum + s.hours, 0);
  const totalGrossPay = totalHoursWorked * user.hourlyRate;

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f6f8', minHeight: '100vh', margin: 0, padding: 0 }}>
      
      {/* HEADER */}
      <header style={{ background: '#2c3e50', color: '#fff', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button onClick={() => setMenuOpen(!menuOpen)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '24px', cursor: 'pointer' }}>☰</button>
          <h1 style={{ margin: 0, fontSize: '1.4rem' }}>(C)Lock-In [{user.role.toUpperCase()} VIEW]</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div>
            <div style={{ fontWeight: 'bold' }}>{user.firstName} {user.lastName}</div>
            <div style={{ fontSize: '0.8rem', color: '#bdc3c7' }}>Dept: {user.department}</div>
          </div>
          <div style={{ textAlign: 'right', borderLeft: '1px solid #455a64', paddingLeft: '15px' }}>
            <div style={{ fontSize: '0.8rem' }}>{formattedDate}</div>
            <div style={{ fontWeight: 'bold', color: '#2ecc71' }}>{formattedTime}</div>
          </div>
          <button onClick={onLogout} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Log Out</button>
        </div>
      </header>

      <div style={{ display: 'flex', maxWidth: '1200px', margin: '20px auto', padding: '0 15px', gap: '20px' }}>
        
        {/* SIDEBAR NAVIGATION */}
        {menuOpen && (
          <nav style={{ width: '220px', background: '#fff', borderRadius: '8px', padding: '15px', height: 'fit-content', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#7f8c8d', fontSize: '0.8rem', textTransform: 'uppercase' }}>Navigation</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <button onClick={() => setActiveTab('enter_hours')} style={navButtonStyle(activeTab === 'enter_hours')}>Enter Hours</button>
              <button onClick={() => setActiveTab('hour_history')} style={navButtonStyle(activeTab === 'hour_history')}>Hour & Pay History</button>
              <button onClick={() => setActiveTab('pto')} style={navButtonStyle(activeTab === 'pto')}>Paid Time Off (PTO)</button>
              
              {(user.role === 'supervisor' || user.role === 'admin') && (
                <>
                  <div style={{ borderTop: '1px solid #ddd', margin: '10px 0' }} />
                  <h4 style={{ margin: '0 0 10px 0', color: '#7f8c8d', fontSize: '0.8rem', textTransform: 'uppercase' }}>Supervisor Portal</h4>
                  <button onClick={() => setActiveTab('view_department')} style={navButtonStyle(activeTab === 'view_department')}>View Department</button>
                  <button onClick={() => setActiveTab('hour_approval')} style={navButtonStyle(activeTab === 'hour_approval')}>Hour & PTO Approvals</button>
                </>
              )}

              {user.role === 'admin' && (
                <>
                  <div style={{ borderTop: '1px solid #ddd', margin: '10px 0' }} />
                  <h4 style={{ margin: '0 0 10px 0', color: '#7f8c8d', fontSize: '0.8rem', textTransform: 'uppercase' }}>Admin Portal</h4>
                  <button onClick={() => setActiveTab('manage_departments')} style={navButtonStyle(activeTab === 'manage_departments')}>Manage Departments</button>
                </>
              )}
            </div>
          </nav>
        )}

        {/* MAIN PANEL */}
        <main style={{ flex: 1, background: '#fff', borderRadius: '8px', padding: '25px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          
          {activeTab === 'enter_hours' && (
            <div style={{ textAlign: 'center', padding: '30px' }}>
              <h2>Live Punch Clock</h2>
              <p style={{ color: '#666', marginBottom: '20px' }}>
                Status: <strong style={{ color: isClockedIn ? '#27ae60' : '#c0392b' }}>{isClockedIn ? 'Clocked In' : 'Clocked Out'}</strong>
              </p>
              <button onClick={handleTogglePunch} style={{ padding: '16px 40px', fontSize: '1.2rem', fontWeight: 'bold', background: isClockedIn ? '#e74c3c' : '#27ae60', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                {isClockedIn ? 'Clock Out' : 'Clock In'}
              </button>
            </div>
          )}

          {activeTab === 'hour_history' && (
            <div>
              <h2>Hour & Gross Pay History</h2>
              <div style={{ display: 'flex', gap: '15px', background: '#f8f9fa', padding: '10px', borderRadius: '6px', marginBottom: '15px' }}>
                <div><label>Start: </label><input type="date" value={historyStartDate} onChange={e => setHistoryStartDate(e.target.value)} /></div>
                <div><label>End: </label><input type="date" value={historyEndDate} onChange={e => setHistoryEndDate(e.target.value)} /></div>
              </div>
              <div style={{ background: '#ebf8ff', padding: '12px', borderRadius: '6px', marginBottom: '15px' }}>
                <strong>Approved Hours Worked:</strong> {totalHoursWorked} hrs | <strong>Gross Pay (Approved Only):</strong> ${totalGrossPay.toFixed(2)}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: '#edf2f7' }}><th style={{ padding: '8px' }}>Date</th><th style={{ padding: '8px' }}>In</th><th style={{ padding: '8px' }}>Out</th><th style={{ padding: '8px' }}>Hours</th><th style={{ padding: '8px' }}>Status</th></tr>
                </thead>
                <tbody>
                  {filteredShifts.map(s => (
                    <tr key={s.id} style={{ borderBottom: '1px solid #edf2f7' }}>
                      <td style={{ padding: '8px' }}>{s.date}</td><td style={{ padding: '8px' }}>{s.clockIn}</td><td style={{ padding: '8px' }}>{s.clockOut}</td><td style={{ padding: '8px' }}>{s.hours}</td>
                      <td style={{ padding: '8px' }}><span style={{ padding: '2px 6px', background: s.status === 'Approved' ? '#c6f6d5' : '#feebc8', borderRadius: '4px' }}>{s.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'pto' && (
            <div>
              <h2>Paid Time Off (PTO)</h2>
              <div style={{ background: '#f0fff4', padding: '15px', borderRadius: '6px', marginBottom: '15px' }}>
                <strong>Remaining Balance:</strong> {user.ptoBalance} hrs
              </div>
              <h3>Submit PTO Request (Fixed 8 hrs/day)</h3>
              <form onSubmit={handlePtoSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', background: '#f7fafc', padding: '15px', borderRadius: '6px', marginBottom: '20px' }}>
                <div><label>Start Date:</label><input type="date" value={ptoStartDate} onChange={e => setPtoStartDate(e.target.value)} required style={{ width: '100%' }} /></div>
                <div><label>End Date:</label><input type="date" value={ptoEndDate} onChange={e => setPtoEndDate(e.target.value)} required style={{ width: '100%' }} /></div>
                <div><label>Type:</label><select value={ptoType} onChange={e => setPtoType(e.target.value)} style={{ width: '100%' }}><option value="pto">PTO</option><option value="sick">Sick</option></select></div>
                <div style={{ gridColumn: 'span 3' }}>
                  <button type="submit" style={{ padding: '8px 15px', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
                    Submit Request ({calculateDaysInRange(ptoStartDate, ptoEndDate) * 8} Total Hours)
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'view_department' && (user.role === 'supervisor' || user.role === 'admin') && (
            <div>
              <h2>Department Roster ({user.department})</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px', textAlign: 'left' }}>
                <thead><tr style={{ background: '#edf2f7' }}><th style={{ padding: '8px' }}>Name</th><th style={{ padding: '8px' }}>Rate</th></tr></thead>
                <tbody>
                  {departmentEmployees.filter(e => e.department === user.department).map(emp => (
                    <tr key={emp.id} style={{ borderBottom: '1px solid #edf2f7' }}><td style={{ padding: '8px' }}>{emp.firstName} {emp.lastName}</td><td style={{ padding: '8px' }}>${emp.hourlyRate.toFixed(2)}/hr</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'hour_approval' && (user.role === 'supervisor' || user.role === 'admin') && (
            <div>
              <h2>Supervisor Approvals (Work Hours & PTO)</h2>
              
              <h3>Pending Work Shifts</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px', textAlign: 'left' }}>
                <thead><tr style={{ background: '#edf2f7' }}><th style={{ padding: '8px' }}>Employee</th><th style={{ padding: '8px' }}>Date</th><th style={{ padding: '8px' }}>Hours</th><th style={{ padding: '8px' }}>Action</th></tr></thead>
                <tbody>
                  {shifts.filter(s => s.status === 'Pending').map(s => (
                    <tr key={s.id} style={{ borderBottom: '1px solid #edf2f7' }}>
                      <td style={{ padding: '8px' }}>{s.employeeName}</td><td style={{ padding: '8px' }}>{s.date}</td><td style={{ padding: '8px' }}>{s.hours} hrs</td>
                      <td style={{ padding: '8px' }}>
                        <button onClick={() => handleApproveShift(s.id, 'Approved')} style={{ background: '#38a169', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', marginRight: '5px' }}>Approve</button>
                        <button onClick={() => handleApproveShift(s.id, 'Rejected')} style={{ background: '#e53e3e', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px' }}>Reject</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h3>Pending PTO Requests</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead><tr style={{ background: '#edf2f7' }}><th style={{ padding: '8px' }}>Employee</th><th style={{ padding: '8px' }}>Dates</th><th style={{ padding: '8px' }}>Hours</th><th style={{ padding: '8px' }}>Action</th></tr></thead>
                <tbody>
                  {ptoRequests.filter(r => r.status === 'Pending').map(r => (
                    <tr key={r.id} style={{ borderBottom: '1px solid #edf2f7' }}>
                      <td style={{ padding: '8px' }}>{r.employeeName}</td><td style={{ padding: '8px' }}>{r.startDate} to {r.endDate}</td><td style={{ padding: '8px' }}>{r.totalHours} hrs</td>
                      <td style={{ padding: '8px' }}>
                        <button onClick={() => handleApprovePto(r.id, 'Approved')} style={{ background: '#38a169', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', marginRight: '5px' }}>Approve</button>
                        <button onClick={() => handleApprovePto(r.id, 'Rejected')} style={{ background: '#e53e3e', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px' }}>Reject</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

function navButtonStyle(isActive) {
  return {
    padding: '10px 12px',
    background: isActive ? '#2c3e50' : 'transparent',
    color: isActive ? '#fff' : '#2c3e50',
    border: 'none',
    borderRadius: '4px',
    textAlign: 'left',
    fontWeight: isActive ? 'bold' : 'normal',
    cursor: 'pointer',
    width: '100%',
  };
}