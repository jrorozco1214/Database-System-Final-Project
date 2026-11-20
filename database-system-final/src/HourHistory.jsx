import { useState, useEffect } from 'react';
import './HourHistory.css';

export default function HourHisotry({ UserID }) {

    // 1. STATUS FILTER STATE
    // Options: 'All' | 'Pending' | 'Approved'| 'Denied'

    const [statusFilter, setStatusFilter] = useState('All');

    // 2. EMPLOYEE HOUR LOGS STATE (MOCK DATA FOR FRONTEND TESTING)
    // TODO: Replace this mock array with '[]' once the GET
    // request in useEffect below is connected to the database

    const [hourLogs, setHourLogs] = useState([
        {id: 1, date: '2026-11-16', clockIn: '8:00 AM', clcokOut: '4:30 PM', total: 8.5, status: 'Approved' },
        {id: 2, date: '2026-11-17', clockIn: '8:15 AM', clockOut: '4:45 PM', total: 8.5, status: 'Pending' },
        {id: 3, date: '2026-11-18', clockIn: '9:00 AM', clockOut: '1:00 PM', total: 4.0, status: 'Pending'},
    ]);

    // 3. LOAD EMPLOYEE HOUR HISTORY FROM FLASK BACKEND
    // TODO: uncomment and adjust the route/response fields so it
    // pulls the logged-in employee's records (works for both employees and 
    // supervisors viewing thier own hours). If the backend returns 24-hour
    // time strings or timestamps, format 'clockIn' and clockOut' to 12-hour
    // AM/PM before or when setting 'hourLogs'.

    useEffect(() => {
        const fetchHourHistory = async () => {
            try {
                // const employeeId = UserID?.id;
                // if (!employeeId) return;
                // const response = await axios.get('${baseUrl}/Timesheet/Employee/${employeeId}');
                // setHourLogs(response.data);
            } catch (error) {
                console.error('Failed to load hour history: ', error);
            }
        };

        fetchHourHistory();


    }, [UserID]);

    // 4. FILTERED ROWS & TOTAL HOURS CALCULATION

    const filteredLogs = hourLogs.filter((entery) =>
        statusFilter === 'All' ? true : entery.status === statusFilter
    );

    const totalHours = filteredLogs.reduce(
        (sum, entry) => sum + Number(entery.total || 0),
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
                    <thread>
                        <tr>
                            <th>Date</th>
                            <th>Clock In</th>
                            <th>Clock Out</th>
                            <th>Total</th>
                            <th>Status</th>
                        </tr>
                    </thread>
                    <tbody>
                        {filteredLogs.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="empty-row">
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
                                        <span className={'status-pill status-${entry.status.toLowerCase()}'}>
                                            {entry.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );



}