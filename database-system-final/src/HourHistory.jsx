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

    // 3. LOAD EMPLOYEE HOUR HISTORY FROM FLASK BACKEND
    useEffect(() => {
        const fetchHourHistory = async () => {
            try {
                const employeeId = UserID?.employeeId;
                if (!employeeId) return;

                // Load shifts and PTO requests in parallel
                const [hoursRes, ptoRes] = await Promise.all([
                    axios.get(`${baseUrl}/TimeRecord/${employeeId}`),
                    axios.get(`${baseUrl}/RequestTimeOff/employee/${employeeId}`),
                ]);

                const approverLabel = (r) =>
                    r.approverName ? `${r.approverName}${r.selfApproved ? ' (self)' : ''}` : '—';

                // Shifts: clockIn/clockOut are Unix seconds
                const shiftRows = hoursRes.data["Employee Time"].map((r) => {
                    const inTime = new Date(r.clockIn * 1000);
                    const outTime = new Date(r.clockOut * 1000);
                    return {
                        key: `shift-${r.recordId}`,   // shift and PTO ids can collide, so prefix them
                        type: 'Shift',
                        sortTime: inTime.getTime(),
                        date: inTime.toLocaleDateString(),
                        clockIn: inTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
                        clockOut: outTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
                        total: (r.clockOut - r.clockIn) / 3600,
                        status: r.status ?? 'Pending',
                        approvedBy: approverLabel(r),
                        notes: '—',
                    };
                });

                // PTO: dates are "YYYY-MM-DD"; T00:00:00 = local midnight
                const ptoRows = ptoRes.data["Time Off"].map((r) => {
                    const start = new Date(`${r.startDate}T00:00:00`);
                    const end = new Date(`${r.endDate}T00:00:00`);
                    return {
                        key: `pto-${r.requestId}`,
                        requestId: r.requestId,   // needed to cancel it
                        type: r.typeRequested ?? 'PTO',
                        sortTime: start.getTime(),
                        date: r.startDate === r.endDate
                            ? start.toLocaleDateString()
                            : `${start.toLocaleDateString()} – ${end.toLocaleDateString()}`,
                        clockIn: '—',
                        clockOut: '—',
                        total: r.hoursRequested ?? 0,
                        status: r.status ?? 'Pending',
                        approvedBy: approverLabel(r),
                        notes: r.notes ?? '—',
                    };
                });

                // Newest first, shifts and PTO mixed together
                setHourLogs([...shiftRows, ...ptoRows].sort((a, b) => b.sortTime - a.sortTime));

            } catch (error) {
                console.error('Failed to load hour history: ', error);
            }
        };

        fetchHourHistory();
    }, [UserID]);

    // Cancel (delete) one of your own pending time-off requests
    const cancelRequest = async (entry) => {
        if (!window.confirm(`Cancel your ${entry.type} request for ${entry.date}?`)) return;
        try {
            await axios.delete(`${baseUrl}/RequestTimeOff/${entry.requestId}`, {
                params: { employeeId: UserID?.employeeId },
            });
            setHourLogs((logs) => logs.filter((l) => l.key !== entry.key));
        } catch (error) {
            console.error('Failed to cancel request:', error);
            alert(error.response?.data?.error ?? 'Could not cancel request.');
        }
    };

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
                    Total Hours: <span>{totalHours.toFixed(2)} hrs</span>
                </div>
            </div>

            <div className="table-wrapper">
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Date</th>
                            <th className="clock-col">Clock In</th>
                            <th className="clock-col">Clock Out</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Approved By</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="empty-row">
                                    No hour entries found for "{statusFilter}".
                                </td>
                            </tr>
                        ) : (
                            filteredLogs.map((entry) => (
                                <tr key={entry.key}>
                                    <td>{entry.type}</td>
                                    <td>{entry.date}</td>

                                    {entry.type === 'Shift' ? (
                                        <>
                                            <td className="nowrap clock-col">{entry.clockIn}</td>
                                            <td className="nowrap clock-col">{entry.clockOut}</td>
                                        </>
                                    ) : (
                                        <td colSpan={2} className="pto-cell nowrap">
                                            {Number(entry.total) >= 8 ? '  Full day off' : '  Partial day off'}
                                        </td>
                                    )}

                                    <td>{Number(entry.total).toFixed(2)}</td>
                                    <td>
                                        <span className={`status-pill status-${entry.status.toLowerCase()}`}>
                                            {entry.status}
                                        </span>
                                    </td>

                                    <td className="nowrap">{entry.approvedBy}</td>
                                    <td>
                                        {entry.type !== 'Shift' && entry.status === 'Pending' && (
                                            <button type="button" className="cancel-btn" onClick={() => cancelRequest(entry)}>
                                                Cancel
                                            </button>
                                        )}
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