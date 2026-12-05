import { useEffect, useMemo, useState } from 'react';
import './SupervisorSchedule.css'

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

export default function SupervisorSchdule({UserID}){
    const [filterMode, setFilterMode] = useState('this-week'); // 'all' | 'this-week' | 'next-week'

    // Mock shift schedule rows for frontend testing
    const [shifts] = useState([
        {
            id: 1,
            name: 'Jane Doe',
            date: '2026-11-30',
            day: 'Mon',
            startTime: '08:00 AM',
            endTime: '04:00 PM',
            hours: 8
        },
        {
            id: 2,
            name: 'Silly Billy',
            date: '2026-12-02',
            day: 'Wed',
            startTime: '08:00 AM',
            endTime: '04:00 PM',
            hours: 8
        },
        {
            id: 3,
            name: 'John Doe',
            date: '2026-12-02',
            day: 'Wed',
            startTime: '08:00 AM',
            endTime: '04:00 PM',
            hours: 8
        },
        {
            id: 4,
            name: 'Marcus',
            date: '2026-12-04',
            day: 'Fri',
            startTime: '07:00 AM',
            endTime: '05:00 PM',
            hours: 10
        },
        {
            id: 5,
            name: 'Bob',
            date: '2026-12-07',
            day: 'Mon',
            startTime: '08:00 AM',
            endTime: '04:00 PM',
            hours: 8
        },
        {
            id: 6,
            name: 'Davy',
            date: '2026-12-09',
            day: 'Wed',
            startTime: '09:00 AM',
            endTime: '05:00 PM',
            hours: 8
        },
        {
            id: 7,
            name: 'Billy Bob',
            date: '2026-12-11',
            day: 'Fri',
            startTime: '07:00 AM',
            endTime: '05:00 PM',
            hours: 10
        },
    ]);

    const filteredShifts = useMemo(() => {
        const now = new Date();
        const weekOffset = filterMode === 'next-week' ? 1 : 0;
        const { start, end } = getWeekBounds(now, weekOffset);

        return shifts.filter((shift) => {
            const d = new Date(`${shift.date}T00:00:00`);
            return !Number.isNaN(d.getTime()) && d >= start && d <= end;
        })
    }, [shifts, filterMode]);

    return (
        <div className="outside-div">
            <button className="edit-button">Edit</button>
            <div className="schedule-card">
                <div className="schedule-header">
                    <div>
                        <h2>Schedule</h2>
                    </div>
                </div>

                {/* the schedule filter buttons */}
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

                {/* where the table inputs info */}
                {filteredShifts.length === 0 ? (
                    <p className="empty-schedule">No shifts scheduled for this view.</p>
                ) : (
                    <div className="table-wrap">
                        <table className="schedule-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Date</th>
                                    <th>Day</th>
                                    <th>Start Time</th>
                                    <th>Hours</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredShifts.map((shift) => (
                                    <tr key={shift.id}>
                                        <td>{shift.name}</td>
                                        <td>{shift.date}</td>
                                        <td>{shift.day}</td>
                                        <td>{shift.startTime} - {shift.endTime}</td>
                                        <td>{shift.hours}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}