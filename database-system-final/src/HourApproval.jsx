import { useState, useEffect } from 'react';
import './HourApproval.css';
import axios from 'axios';
const baseUrl = 'http://127.0.0.1:5000';

export default function HourApproval({UserID}) {
    
    const [employeeLogs, setEmployeeLogs] = useState([]);
    const supervisorId = UserID?.employeeId;

    // Load both pending lists in parallel and merge them into the table's row shape
    const loadPending = async () => {
        if (!supervisorId) return;
        try {
            const [hoursRes, ptoRes] = await Promise.all([
                axios.get(`${baseUrl}/TimeRecord/pending/${supervisorId}`),
                axios.get(`${baseUrl}/RequestTimeOff/pending/${supervisorId}`),
            ]);
            
            // React needs every table row to have a unique "key".
            // Work-hour IDs (recordId) and PTO IDs (requestId) come from two different
            // database tables, so both can have an ID of 1. To keep the keys from
            // clashing, we add the row type in front of the ID:
            //   work hours record 1: "hours-1"
            //   PTO request 1: "pto-1"

            const hours = hoursRes.data.Pending.map((r) => ({
                key: `hours-${r.recordId}`, // unique row key 
                id: r.recordId, 
                Date: new Date(r.clockIn * 1000).toLocaleDateString(),   // day the shift was worked
                sortTime: r.clockIn * 1000, 
                RequestedOn: '—',   // TimeRecord has no submitted date           
                kind: 'hours',
                Name: `${r.firstName} ${r.lastName}${r.employeeId === supervisorId ? ' (you)' : ''}`,
                Type: 'Work Hours',
                Total: ((r.clockOut - r.clockIn) / 3600).toFixed(2),   // Unix seconds → hours
            }));

            const pto = ptoRes.data.Pending.map((r) => {
                return {
                    key: `pto-${r.requestId}`,  // unique row key
                    id: r.requestId,
                    // Day(s) off: "YYYY-MM-DD"; T00:00:00 = local midnight
                    Date: r.startDate === r.endDate
                        ? new Date(`${r.startDate}T00:00:00`).toLocaleDateString()
                        : `${new Date(`${r.startDate}T00:00:00`).toLocaleDateString()} – ${new Date(`${r.endDate}T00:00:00`).toLocaleDateString()}`,
                    sortTime: new Date(`${r.startDate}T00:00:00`).getTime(),
                    RequestedOn: r.dateRequested
                        ? new Date(`${r.dateRequested}T00:00:00`).toLocaleDateString()
                        : '—',
                    kind: 'pto',
                    Name: `${r.firstName} ${r.lastName}${r.employeeId === supervisorId ? ' (you)' : ''}`,
                    Type: r.typeRequested ?? 'PTO',
                    Total: r.hoursRequested != null ? Number(r.hoursRequested).toFixed(2) : '-', // if no hours were saved show a dash opposed to just being blank
                };
            });

            setEmployeeLogs([...hours, ...pto].sort((a, b) => a.sortTime - b.sortTime));  
            } catch (error) {
            console.error('Failed to load pending approvals:', error);
        }
    };

    useEffect(() => { loadPending(); }, [supervisorId]);

    // Approve or deny one row, then drop it from the table
    const decide = async (entry, status) => {
        const table = entry.kind === 'hours' ? 'TimeRecord' : 'RequestTimeOff';
        try {
            await axios.patch(`${baseUrl}/${table}/${entry.id}/status`, {
                status,
                approverId: supervisorId,
            });
            setEmployeeLogs((logs) => logs.filter((l) => l.key !== entry.key));
        } catch (error) {
            console.error('Failed to save decision:', error);
            alert(error.response?.data?.error ?? 'Could not save decision.');
            loadPending();   // re-sync, e.g. another supervisor already decided it
        }
    };

    return (
        <div className="hour-approval-table-card">
            <div className="hour-approval-table-header">
                <h2>Hour Approval</h2>
            </div>

            <div className="table-wrapper">
                <table className="hour-approval-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th className="nowrap">Requested Date</th>
                            <th className="nowrap">Requested On</th>
                            <th>Type</th>
                            <th>Total</th>
                            <th></th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody> 
                        {/* this is where the table displays its info */}
                        {employeeLogs.length === 0 ? (
                            <tr>
                                <td colSpan={7}>No pending approvals.</td>
                            </tr>
                        ) : (
                            employeeLogs.map((entry) => (
                                <tr key={entry.key}>
                                    <td>{entry.Name}</td>
                                    <td>{entry.Date}</td>
                                    <td>{entry.RequestedOn}</td>
                                    <td>{entry.Type}</td>
                                    <td>{entry.Total}</td>
                                    <td><button type="button" onClick={() => decide(entry, 'Approved')}>Approve</button></td>
                                    <td><button type="button" onClick={() => decide(entry, 'Denied')}>Decline</button></td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}