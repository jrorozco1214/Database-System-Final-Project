import { useEffect, useMemo, useState } from 'react';
import './Schedule.css';

// Helper to get start (Sunday 00:00:00) and end (Saturday 23:59:59) of a week offset from a reference date
function getWeekBounds(refDate, weekOffset = 0) {
    const base = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
    const dayOfWeek = base.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

    const start = new Date(base);
    start.setDate(base.getDate() - dayOfWeek + weekOffset * 7);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start, end };
}

export default function Schedule({ UserID }) {
    const [filterMode, setFilterMode] = useState('all'); // 'all' | 'this-week' | 'next-week'

    // Mock shift schedule rows for frontend testing
    // TODO: Replace or load from Flask endpoint for UserID?.id once schedule API is merged
    const [shifts] = useState([
        {
            id: 1,
            date: '2026-11-30',
            day: 'Mon',
            startTime: '08:00 AM',
            endTime: '04:00 PM',
            hours: 8,
            location: 'Main Floor',
            status: 'Confirmed',
        },
        {
            id: 2,
            date: '2026-12-02',
            day: 'Wed',
            startTime: '08:00 AM',
            endTime: '04:00 PM',
            hours: 8,
            location: 'Main Floor',
            status: 'Confirmed',
        },
        {
            id: 2,
            date: '2026-12-02',
            day: 'Wed',
            startTime: '08:00 AM',
            endTime: '04:00 PM',
            hours: 8,
            location: 'Main Floor',
            status: 'Confirmed',
        },
        {
            id: 3,
            date: '2026-12-04',
            day: 'Fri',
            startTime: '07:00 AM',
            endTime: '05:00 PM',
            hours: 10,
            location: 'Operations',
            status: 'Confirmed',
        },
        {
            id: 4,
            date: '2026-12-07',
            day: 'Mon',
            startTime: '08:00 AM',
            endTime: '04:00 PM',
            hours: 8,
            location: 'Main Floor',
             status: 'Confirmed',
        },
        {
            id: 5,
            date: '2026-12-09',
            day: 'Wed',
            startTime: '09:00 AM',
            endTime: '05:00 PM',
            hours: 8,
            location: 'Front Desk',
            status: 'Confirmed',
        },
        {
            id: 6,
            date: '2026-12-11',
            day: 'Fri',
            startTime: '07:00 AM',
            endTime: '05:00 PM',
            hours: 10,
            location: 'Operations',
            status: 'Confirmed',
        },
    ]);

    useEffect(() => {
        // const fetchSchedule = async () => {
           // try {
                // const employeeId = UserID?.id;
                // if (!employeeId) return;
                // const response = await axios.get(`${baseUrl}/Schedule/${employeeId}`);
                // setShifts(respnse.data);
           // } catch (error) {
           //     console.error('Failed to load schedule:', error);
           // }
        //};
    }, [UserID]);

    const filteredShifts = useMemo(() => {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

        if (filterMode === 'this-week') {
            const { start, end } = getWeekBounds(now, 0);
            return shifts.filter((shift) => {
                const d = new Date(`${shift.date}T00:00:00`);
                return !Number.isNaN(d.getTime()) && d >= start & d <= end;
            });
        }

        if (filterMode === 'next-week') {
            const { start, end } = getWeekBounds(now, 1);
            return shifts.filter((shift) => {
                const d = new Date(`${shift.date}T00:00:00`);
                return !Number.isNaN(d.getTime()) && d >= start & d <= end;
            });
        }

        // 'all' -> all upcoming shifts (from today forward)
        return shifts.filter((shift) => {
            const d = new Date(`${shift.date}T00:00:00`);
            return !Number.isNaN(d.getTime()) && d >= todayStart;
        });
    }, [shifts, filterMode]);

    const totalScheduledHours = useMemo(
        () => filteredShifts.reduce((sum, shift) => sum + (Number(shift.hours) || 0), 0),
        [filteredShifts]
    );

    return (
        <div className="schedule-card">
            <div className="schedule-header">
                <div>
                    <h2>My Schedule</h2>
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
                <button
                    type="button"
                    className={`schedule-filter-button ${filterMode === 'all' ? 'active' : ''}`}
                    onClick={() => setFilterMode('all')}
                >
                    All Upcoming
                </button>
            </div>

            <div className="schedule-summary">
                <span>
                    Employee:{' '}
                    <strong>
                        {UserID?.firstName
                            ? `${UserID.firstName} ${UserID.LastName || ''}`.trim()
                            : 'Current User'}
                    </strong>
                </span>
                <span>
                    Scheduled Shifts: <strong>{filteredShifts.length}</strong>
                </span>
                <span>
                    Total Hours: <strong>{totalScheduledHours} hrs</strong>
                </span>
            </div>

            {filteredShifts.length === 0 ? (
                <p className="empty-schedule">No shifts scheduled for this view.</p>
            ) : (
                <div className="table-wrap">
                    <table className="schedule-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Day</th>
                                <th>Start Time</th>
                                <th>Hours</th>
                                <th>Station / Dept</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredShifts.map((shift) => (
                                <tr key={shift.id}>
                                    <td>{shift.date}</td>
                                    <td>{shift.day}</td>
                                    <td>
                                        {shift.startTime} - {shift.endTime}
                                    </td>
                                    <td>{shift.hours}</td>
                                    <td>{shift.location || UserID?.department || 'General'}</td>
                                    <td>
                                        <span className="shift-status">{shift.status || 'Scheduled'}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}