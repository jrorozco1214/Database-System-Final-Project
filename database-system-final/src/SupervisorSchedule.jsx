import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './SupervisorSchedule.css';
const baseUrl = 'http://127.0.0.1:5000';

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

// "08:00" -> "8:00 AM"
function toDisplayTime(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// "08:00", "16:00" -> 8
function shiftHours(start, end) {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    return ((eh * 60 + em) - (sh * 60 + sm)) / 60;
}

// "2026-12-09" -> "Wed" (T00:00:00 makes it local midnight, not UTC)
function dayName(dateStr) {
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString([], { weekday: 'short' });
}

const emptyForm = { scheduleId: null, employeeId: '', date: '', startTime: '', endTime: '' };

export default function SupervisorSchedule({ UserID }) {
    const supervisorId = UserID?.employeeId;

    const [filterMode, setFilterMode] = useState('this-week'); // 'this-week' | 'next-week'
    const [shifts, setShifts] = useState([]);
    const [employees, setEmployees] = useState([]);   // for the employee dropdown
    const [editMode, setEditMode] = useState(false);
    const [form, setForm] = useState(emptyForm);       // scheduleId null = adding, number = editing

    // Load the department's shifts (re-run after every save/delete so order stays correct)
    const loadShifts = async () => {
        if (!supervisorId) return;
        try {
            const res = await axios.get(`${baseUrl}/Schedule/supervisor/${supervisorId}`);
            setShifts(res.data.Schedule);
        } catch (error) {
            console.error('Failed to load schedule:', error);
        }
    };

    useEffect(() => {
        if (!supervisorId) return;
        loadShifts();
        axios.get(`${baseUrl}/Employee/supervisor/${supervisorId}`)
            .then((res) => setEmployees(res.data.Employees))
            .catch((error) => console.error('Failed to load employees:', error));
    }, [supervisorId]);

    const filteredShifts = useMemo(() => {
        const weekOffset = filterMode === 'next-week' ? 1 : 0;
        const { start, end } = getWeekBounds(new Date(), weekOffset);
        return shifts.filter((shift) => {
            const d = new Date(`${shift.date}T00:00:00`);
            return !Number.isNaN(d.getTime()) && d >= start && d <= end;
        });
    }, [shifts, filterMode]);

    const updateForm = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    const startEdit = (shift) => {
        setForm({
            scheduleId: shift.scheduleId,
            employeeId: String(shift.employeeId),
            date: shift.date,
            startTime: shift.startTime,
            endTime: shift.endTime,
        });
    };

    // Add a new shift (POST) or save changes to an existing one (PATCH)
    const saveShift = async (e) => {
        e.preventDefault();
        if (form.endTime <= form.startTime) {
            alert('End time must be after start time.');
            return;
        }
        try {
            if (form.scheduleId === null) {
                await axios.post(`${baseUrl}/Schedule`, {
                    employeeId: Number(form.employeeId),
                    creatorId: supervisorId,
                    date: form.date,
                    startTime: form.startTime,
                    endTime: form.endTime,
                });
            } else {
                await axios.patch(`${baseUrl}/Schedule/${form.scheduleId}`, {
                    supervisorId,
                    date: form.date,
                    startTime: form.startTime,
                    endTime: form.endTime,
                });
            }
            setForm(emptyForm);
            loadShifts();
        } catch (error) {
            console.error('Failed to save shift:', error);
            alert(error.response?.data?.error ?? 'Could not save shift.');
        }
    };

    const deleteShift = async (shift) => {
        if (!window.confirm(`Delete ${shift.firstName}'s shift on ${shift.date}?`)) return;
        try {
            await axios.delete(`${baseUrl}/Schedule/${shift.scheduleId}`, { params: { supervisorId } });
            if (form.scheduleId === shift.scheduleId) setForm(emptyForm);
            loadShifts();
        } catch (error) {
            console.error('Failed to delete shift:', error);
            alert(error.response?.data?.error ?? 'Could not delete shift.');
        }
    };

    return (
        <div className="outside-div">
            <button
                type="button"
                className="edit-button"
                onClick={() => { setEditMode(!editMode); setForm(emptyForm); }}
            >
                {editMode ? 'Done' : 'Edit'}
            </button>

            <div className="schedule-card">
                <div className="schedule-header">
                    <div>
                        <h2>Schedule</h2>
                    </div>
                </div>

                {/* Add / edit form, only shown in edit mode */}
                {editMode && (
                    <form className="schedule-form" onSubmit={saveShift}>
                        <h3>{form.scheduleId === null ? 'Add Shift' : 'Edit Shift'}</h3>

                        <select
                            value={form.employeeId}
                            onChange={updateForm('employeeId')}
                            disabled={form.scheduleId !== null}   // a shift's employee can't be changed, only its time
                            required
                        >
                            <option value="">Select employee</option>
                            {employees.map((emp) => (
                                <option key={emp.employeeId} value={emp.employeeId}>
                                    {emp.firstName} {emp.lastName}
                                </option>
                            ))}
                        </select>
                        <input type="date" value={form.date} onChange={updateForm('date')} required />
                        <input type="time" value={form.startTime} onChange={updateForm('startTime')} required />
                        <input type="time" value={form.endTime} onChange={updateForm('endTime')} required />

                        <button type="submit">{form.scheduleId === null ? 'Add' : 'Save'}</button>
                        {form.scheduleId !== null && (
                            <button type="button" onClick={() => setForm(emptyForm)}>Cancel</button>
                        )}
                    </form>
                )}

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
                                    {editMode && <th></th>}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredShifts.map((shift) => (
                                    <tr key={shift.scheduleId}>
                                        <td>{shift.firstName} {shift.lastName}</td>
                                        <td>{shift.date}</td>
                                        <td>{dayName(shift.date)}</td>
                                        <td>{toDisplayTime(shift.startTime)} - {toDisplayTime(shift.endTime)}</td>
                                        <td>{shiftHours(shift.startTime, shift.endTime)}</td>
                                        {editMode && (
                                            <td>
                                                <button type="button" onClick={() => startEdit(shift)}>Edit</button>
                                                <button type="button" onClick={() => deleteShift(shift)}>Delete</button>
                                            </td>
                                        )}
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