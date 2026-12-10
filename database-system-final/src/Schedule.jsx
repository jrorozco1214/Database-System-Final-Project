import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './Schedule.css';
import { getWeekBounds, toDisplayTime, shiftHours, dayName } from './scheduleUtils';
const baseUrl = 'http://127.0.0.1:5000';

export default function Schedule({ UserID }) {
    const [filterMode, setFilterMode] = useState('this-week'); // 'this-week' | 'next-week'
    const [shifts, setShifts] = useState([]);

    // Load shifts for everyone in this user's department
    useEffect(() => {
        const employeeId = UserID?.employeeId;
        if (!employeeId) return;
        axios.get(`${baseUrl}/Schedule/department/${employeeId}`)
            .then((res) => setShifts(res.data.Schedule))
            .catch((error) => console.error('Failed to load schedule:', error));
    }, [UserID]);

    const filteredShifts = useMemo(() => {
        const now = new Date();
        const weekOffset = filterMode === 'next-week' ? 1 : 0;
        const { start, end } = getWeekBounds(now, weekOffset);

        return shifts.filter((shift) => {
            const d = new Date(`${shift.date}T00:00:00`);
            return !Number.isNaN(d.getTime()) && d >= start && d <= end;
        })
    }, [shifts, filterMode]);

    //Used AI for this last part but it will get your total 
    const totalScheduledHours = useMemo(
        () => Number(
            filteredShifts
                .filter((shift) => shift.employeeId === UserID?.employeeId)
                .reduce((sum, shift) => sum + Number(shiftHours(shift.startTime, shift.endTime)), 0)
                .toFixed(2)
        ),
        [filteredShifts, UserID]
    );

    

    return (
        <div className="schedule-card">
            <div className="schedule-header">
                <div>
                    <h2>Team Schedule</h2>
                    <p className="schedule-subtitle">
                        View-only shift schedule. Contact your supervisor for shift changes.
                    </p>
                </div>
                <span className="readonly-badge">VIEW ONLY</span>
            </div>

            <div className="schedule-filters" role="group" aria-label="Schedule time range filter">
                <button
                    type="button"
                    className={`schedule-filter-button ${filterMode === 'this-week' ? 'active' : ''}`}
                    onClick={() => setFilterMode('this-week')}
                >
                    This Week
                </button>
                <button
                    type="button"
                    className={`schedule-filter-button ${filterMode === 'next-week' ? 'active' : ''}`}
                    onClick={() => setFilterMode('next-week')}
                >
                    Next Week
                </button>
            </div>

            <div className="schedule-summary">
                <span>
                    Viewing as:{' '}
                    <strong>
                        {UserID?.firstName
                            ? `${UserID.firstName} ${UserID.lastName || ''}`.trim()
                            : 'Current User'}
                    </strong>
                </span>
                <span>
                    Scheduled Shifts: <strong>{filteredShifts.length}</strong>
                </span>
                <span>
                    Total Hours: <strong>{totalScheduledHours.toFixed(2)} hrs</strong>
                </span>
            </div>

            {filteredShifts.length === 0 ? (
                <p className="empty-schedule">No shifts scheduled for this view.</p>
            ) : (
                <div className="table-wrap">
                    <table className="schedule-table">
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Date</th>
                                <th>Day</th>
                                <th>Start Time</th>
                                <th>Hours</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredShifts.map((shift) => (
                                <tr key={shift.scheduleId}>
                                    <td>{shift.firstName} {shift.lastName}</td>
                                    <td>{shift.date}</td>
                                    <td>{dayName(shift.date)}</td>
                                    <td>{toDisplayTime(shift.startTime)} - {toDisplayTime(shift.endTime)}</td>
                                    <td>{Number(shiftHours(shift.startTime, shift.endTime)).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}