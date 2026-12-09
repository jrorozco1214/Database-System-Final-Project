import axios from 'axios';
const baseUrl = 'http://127.0.0.1:5000';
import { useState, useEffect } from 'react';
import './HourHistory.css';

export default function HourHistory({ UserID }) {
    // 1. STATUS FILTER STATE
    // Options: 'All' | 'Pending' | 'Approved' | 'Denied'
    const [statusFilter, setStatusFilter] = useState('All');

    // 2. EMPLOYEE HOUR LOGS STATE (MOCK DATA FOR FRONTEND TESTING)
    // TODO: Replace this mock array with '[]' once the GET
    // request in useEffect below is connected to the database for the setHourLogs

    // change state from mock data to empty list, mock data below
    const [hourLogs, setHourLogs] = useState([]);

/** const [hourLogs, /*setHourLogs*//*] = useState([
        { id: 1, date: '2026-11-16', clockIn: '8:00 AM', clockOut: '4:30 PM', total: 8.5, status: 'Approved' },
        { id: 2, date: '2026-11-17', clockIn: '8:15 AM', clockOut: '4:45 PM', total: 8.5, status: 'Pending' },
        { id: 3, date: '2026-11-18', clockIn: '9:00 AM', clockOut: '1:00 PM', total: 4.0, status: 'Pending' },
    ]);
**/
    // 3. LOAD EMPLOYEE HOUR HISTORY FROM FLASK BACKEND
    useEffect(() => {
        const fetchHourHistory = async () => {
            try {
                // first version below
                // const employeeId = UserID?.id;
                // if (!employeeId) return;
                // const response = await axios.get(`${baseUrl}/Timesheet/Employee/${employeeId}`);
                // setHourLogs(response.data);

                const employeeId = UserID?.employeeId;
                if (!employeeId) return;

                const response = await axios.get(`${baseUrl}/TimeRecord/${employeeId}`);

                // clockIn/clockOut are Unix seconds (Float column), so convert for display
                const rows = response.data["Employee Time"].map((r) => {
                    const inTime = new Date(r.clockIn * 1000);
                    const outTime = new Date(r.clockOut * 1000);
                    return {
                        id: r.recordId,
                        date: inTime.toLocaleDateString(),
                        clockIn: inTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
                        clockOut: outTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
                        total: (r.clockOut - r.clockIn) / 3600,   // seconds → hours
                        status: r.status ?? 'Pending',
                        approvedBy: r.approverName ? `${r.approverName}${r.selfApproved ? ' (self)' : ''}` : '—',                    };
                });
                setHourLogs(rows);
            } catch (error) {
                console.error('Failed to load hour history: ', error);
            }
        };

        fetchHourHistory();
    }, [UserID]);

    // 4. FILTERED ROWS & TOTAL HOURS CALCULATION
    const filteredLogs = hourLogs.filter((entry) =>
        statusFilter === 'All' ? true : entry.status === statusFilter
    );

    const totalHours = filteredLogs.reduce(
        (sum, entry) => sum + Number(entry.total || 0),
        0
    );

    return (
        <div className="history-card">
            <div className="history-header">
                <h2>Hour History</h2>
            </div>

            <div className="history-controls">
                <div className="filter-group">
                    <label htmlFor="status-filter">Status:</label>
                    <select
                        id="status-filter"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Denied">Denied</option>
                    </select>
                </div>

                <div className="total-badge">
                    Total Hours: <span>{totalHours.toFixed(1)} hrs</span>
                </div>
            </div>

            <div className="table-wrapper">
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Clock In</th>
                            <th>Clock Out</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Approved By</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="empty-row">
                                    No hour entries found for "{statusFilter}".
                                </td>
                            </tr>
                        ) : (
                            filteredLogs.map((entry) => (
                                <tr key={entry.id}>
                                    <td>{entry.date}</td>
                                    <td>{entry.clockIn}</td>
                                    <td>{entry.clockOut}</td>
                                    <td>{Number(entry.total).toFixed(1)}</td>
                                    <td>
                                        <span className={`status-pill status-${entry.status.toLowerCase()}`}>
                                            {entry.status}
                                        </span>
                                    </td>

                                    <td>{entry.approvedBy}</td> 

                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}