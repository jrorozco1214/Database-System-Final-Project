import axios from 'axios';
const baseUrl = 'http://127.0.0.1:5000';

import { useEffect, useMemo, useState } from 'react';
import './Schedule.css';

// Helper to get start (Sunday 00:00:00) and end (Saturday 23:59:59) of a week offset from a reference date
function getWeekBounds(refDate, weekOffset = 0) {
    const base = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
    const dayOfWeek = base.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

    const start = new Date(base);
    start.setDate(base.getDate() - dayOfWeek + weekOffset * 7);
    start.setHours(0, 0, 0, 0);

    console.log(start.toString());

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return {start, end};
}

export default function Schedule({ UserID }) {
    const [filterMode, setFilterMode] = useState('this-week'); // 'all' | 'this-week' | 'next-week'
    const [shifts, setShifts] = useState({Schedule: []});
    const[employeeIdNames, setEmployeeIdNames] = useState({"Employees List of Names and Id's ": []});

    // Mock shift schedule rows for frontend testing
    // TODO: Replace or load from Flask endpoint for UserID?.id once schedule API is merged
    // const [shifts, /*setShifts*/] = useState([
    //     {
    //         id: 1,
    //         employeeName: 'John Doe',
    //         date: '2026-11-30',
    //         day: 'Mon',
    //         startTime: '08:00 AM',
    //         endTime: '04:00 PM',
    //         hours: 8,
    //         location: 'Main Floor',
    //         status: 'Confirmed',
    //     },
    //     {
    //         id: 2,
    //         employeeName: 'Bob Smith',
    //         date: '2026-12-02',
    //         day: 'Wed',
    //         startTime: '08:00 AM',
    //         endTime: '04:00 PM',
    //         hours: 8,
    //         location: 'Main Floor',
    //         status: 'Confirmed',
    //     },
    //     {
    //         id: 3,
    //         employeeName: 'John Doe',
    //         date: '2026-12-02',
    //         day: 'Wed',
    //         startTime: '08:00 AM',
    //         endTime: '04:00 PM',
    //         hours: 8,
    //         location: 'Main Floor',
    //         status: 'Confirmed',
    //     },
    //     {
    //         id: 4,
    //         employeeName: 'John Smith',
    //         date: '2026-12-04',
    //         day: 'Fri',
    //         startTime: '07:00 AM',
    //         endTime: '05:00 PM',
    //         hours: 10,
    //         location: 'Operations',
    //         status: 'Confirmed',
    //     },
    //     {
    //         id: 5,
    //         employeeName: 'Jane Doe',
    //         date: '2026-12-07',
    //         day: 'Mon',
    //         startTime: '08:00 AM',
    //         endTime: '04:00 PM',
    //         hours: 8,
    //         location: 'Main Floor',
    //          status: 'Confirmed',
    //     },
    //     {
    //         id: 6,
    //         employeeName: 'Billy Cole',
    //         date: '2026-12-09',
    //         day: 'Wed',
    //         startTime: '09:00 AM',
    //         endTime: '05:00 PM',
    //         hours: 8,
    //         location: 'Front Desk',
    //         status: 'Confirmed',
    //     },
    //     {
    //         id: 7,
    //         employeeName: 'Jill Neymian',
    //         date: '2026-12-11',
    //         day: 'Fri',
    //         startTime: '07:00 AM',
    //         endTime: '05:00 PM',
    //         hours: 10,
    //         location: 'Operations',
    //         status: 'Confirmed',
    //     },
    // ]);

    // useEffect(() => {
    //     const fetchSchedule = async () => {
    //        try {
    //             const employeeId = UserID.employeeId;
    //             if (!employeeId) return;
    //             const response = await axios.get(`${baseUrl}/Schedule/${employeeId}`);
    //             setShifts(response.data);
                
    //        } catch (error) {
    //            console.error('Failed to load schedule:', error);
    //        }
    //     };

    //     fetchSchedule();
    // }, [UserID, filterMode, shifts]);

    useEffect(() => {
        const fetchSchedule = async () => {
           try {
                // const employeeId = UserID.employeeId;
                //if (!employeeId) return;
                console.log(UserID);
                const response = await axios.get(`${baseUrl}/Schedule/department/${UserID.departmentId}`);
                const employeeIdNamesArray = await axios.get(`${baseUrl}/Employee/id/name`);

                console.log(response.data);
                console.log(employeeIdNamesArray.data);

                setShifts(response.data);
                setEmployeeIdNames(employeeIdNamesArray.data);

                console.log(employeeIdNamesArray.data);
                
           } catch (error) {
               console.error('Failed to load schedule:', error);
           }
        };

        fetchSchedule();
    }, [UserID, setShifts, setEmployeeIdNames]);

    //console.log("REACT STATE:", employeeIdNames);

    const filteredShifts = useMemo(() => {
        
        const now = new Date();
        const weekOffset = filterMode === 'next-week' ? 1 : 0;
        const { start, end } = getWeekBounds(now, weekOffset);

        console.log("Before the filter");

        console.log(employeeIdNames);
        console.log(employeeIdNames["Employees List of Names and Id's "].length);
        //console.log(employeeIdNames["Employees List of Names and Id's "][0]["employeeId"]);

        return shifts.Schedule.filter((shift) => {

            // employeeIdNames["Employees List of Names and Id's "]["employeeId"].forEach((x) => {

            //     if(shift.employeeId == x){

            //         shift.name = x;
            //     }
            // })

            for(let i = 0; i < employeeIdNames["Employees List of Names and Id's "].length; i++){

                if(shift.employeeId == employeeIdNames["Employees List of Names and Id's "][i]["employeeId"]) {

                    shift.name = employeeIdNames["Employees List of Names and Id's "][i]["firstName"]
                }
            }

            const d = new Date(shift.date);
            shift.day = d.toDateString().substring(0, 3);

            return d >= start && d <= end;
        });
    }, [shifts, filterMode, employeeIdNames]);

    //console.log(filteredShifts);
    const totalScheduledHours = useMemo(
        () => filteredShifts.reduce((sum, shift) => sum + (Number(shift.hours) || 0), 0),
        [filteredShifts]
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
                                <th>Employee</th>
                                <th>Date</th>
                                <th>Day</th>
                                <th>Start Time</th>
                                {/* <th>Hours</th> */}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredShifts.map((shift) => (
                                <tr key={shift.scheduleId}>
                                    <td>{shift.name}</td>
                                    <td>{shift.date}</td>
                                    <td>{shift.day}</td>
                                    <td>
                                        {shift.startTime} - {shift.endTime}
                                    </td>
                                    {/* <td>{shift.hours}</td> */}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}