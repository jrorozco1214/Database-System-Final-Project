import { useEffect, useState } from 'react';
import axios from 'axios';
import './Reports.css';

const baseUrl = 'http://127.0.0.1:5000';

// Local "YYYY-MM-DD" (toISOString would convert to UTC and can shift the date)
function localDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

// "2026-12-01", 13 -> "2026-12-14"
function addDays(dateStr, n) {
    const d = new Date(`${dateStr}T00:00:00`);
    d.setDate(d.getDate() + n);
    return localDateKey(d);
}

// "2026-12-01" -> Unix seconds at local midnight (TimeRecord stores clock times as Unix seconds)
function toUnix(dateStr) {
    return new Date(`${dateStr}T00:00:00`).getTime() / 1000;
}

// "08:00" -> "8:00 AM"
function toDisplayTime(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// "2026-12-09" -> "Wed, Dec 9"
function displayDate(dateStr) {
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

const money = (n) => `$${Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const hours = (n) => Number(n).toFixed(2);

export default function Reports({ UserID }) {
    const supervisorId = UserID?.employeeId;
    const todayStr = localDateKey(new Date());

    // Report 1: hours and pay per employee (default: last 30 days)
    const [payStart, setPayStart] = useState(addDays(todayStr, -29));
    const [payEnd, setPayEnd] = useState(todayStr);
    const [payRows, setPayRows] = useState([]);

    // Report 2: time off by type
    const [timeOffStatus, setTimeOffStatus] = useState('Approved');
    const [timeOffRows, setTimeOffRows] = useState([]);

    // Report 3: schedule coverage per day (default: next 14 days)
    const [covStart, setCovStart] = useState(todayStr);
    const [covEnd, setCovEnd] = useState(addDays(todayStr, 13));
    const [covRows, setCovRows] = useState([]);

    useEffect(() => {
        if (!supervisorId || !payStart || !payEnd || payEnd < payStart) return;
        axios.get(`${baseUrl}/Reports/hours/${supervisorId}`, {
            // "to" is the start of the day AFTER payEnd, so payEnd itself is included
            params: { from: toUnix(payStart), to: toUnix(addDays(payEnd, 1)) },
        })
            .then((res) => setPayRows(res.data.Report))
            .catch((error) => console.error('Failed to load hours report:', error));
    }, [supervisorId, payStart, payEnd]);

    useEffect(() => {
        if (!supervisorId) return;
        axios.get(`${baseUrl}/Reports/timeoff/${supervisorId}`, { params: { status: timeOffStatus } })
            .then((res) => setTimeOffRows(res.data.Report))
            .catch((error) => console.error('Failed to load time off report:', error));
    }, [supervisorId, timeOffStatus]);

    useEffect(() => {
        if (!supervisorId || !covStart || !covEnd || covEnd < covStart) return;
        axios.get(`${baseUrl}/Reports/coverage/${supervisorId}`, { params: { start: covStart, end: covEnd } })
            .then((res) => setCovRows(res.data.Report))
            .catch((error) => console.error('Failed to load coverage report:', error));
    }, [supervisorId, covStart, covEnd]);

    // Totals for the footer row of report 1
    const payTotals = payRows.reduce(
        (t, r) => ({ shifts: t.shifts + r.shifts, hours: t.hours + r.totalHours, pay: t.pay + r.totalPay }),
        { shifts: 0, hours: 0, pay: 0 }
    );

    return (
        <div className="reports-card">
            <div className="reports-header">
                <h2>Department Reports</h2>
            </div>

            {/* Report 1 */}
            <section className="report">
                <h3>Hours &amp; Pay by Employee</h3>
                <p className="report-desc">Approved shifts in the selected dates, each paid at the rate it was entered at.</p>
                <div className="report-controls">
                    <label>From <input type="date" value={payStart} onChange={(e) => setPayStart(e.target.value)} /></label>
                    <label>To <input type="date" value={payEnd} min={payStart} onChange={(e) => setPayEnd(e.target.value)} /></label>
                </div>
                <table className="report-table">
                    <thead>
                        <tr><th>Employee</th><th className="num">Shifts</th><th className="num">Hours</th><th className="num">Pay</th></tr>
                    </thead>
                    <tbody>
                        {payRows.length === 0 ? (
                            <tr><td colSpan={4} className="empty-row">No approved shifts in this range.</td></tr>
                        ) : (
                            payRows.map((r) => (
                                <tr key={r.employeeId}>
                                    <td>{r.name}</td>
                                    <td className="num">{r.shifts}</td>
                                    <td className="num">{hours(r.totalHours)}</td>
                                    <td className="num">{money(r.totalPay)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                    {payRows.length > 0 && (
                        <tfoot>
                            <tr>
                                <td>Total</td>
                                <td className="num">{payTotals.shifts}</td>
                                <td className="num">{hours(payTotals.hours)}</td>
                                <td className="num">{money(payTotals.pay)}</td>
                            </tr>
                        </tfoot>
                    )}
                </table>
            </section>

            {/* Report 2 */}
            <section className="report">
                <h3>Time Off by Type</h3>
                <p className="report-desc">Time-off requests in your department, grouped by type.</p>
                <div className="report-controls">
                    <label>
                        Status{' '}
                        <select value={timeOffStatus} onChange={(e) => setTimeOffStatus(e.target.value)}>
                            <option value="Approved">Approved</option>
                            <option value="Pending">Pending</option>
                            <option value="Denied">Denied</option>
                        </select>
                    </label>
                </div>
                <table className="report-table">
                    <thead>
                        <tr><th>Type</th><th className="num">Requests</th><th className="num">Employees</th><th className="num">Total Hours</th><th className="num">Avg Hours</th></tr>
                    </thead>
                    <tbody>
                        {timeOffRows.length === 0 ? (
                            <tr><td colSpan={5} className="empty-row">No {timeOffStatus.toLowerCase()} time off.</td></tr>
                        ) : (
                            timeOffRows.map((r) => (
                                <tr key={r.type}>
                                    <td>{r.type}</td>
                                    <td className="num">{r.requests}</td>
                                    <td className="num">{r.employees}</td>
                                    <td className="num">{hours(r.totalHours)}</td>
                                    <td className="num">{hours(r.avgHours)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </section>

            {/* Report 3 */}
            <section className="report">
                <h3>Schedule Coverage by Day</h3>
                <p className="report-desc">Scheduled shifts per day, with the earliest start and latest end.</p>
                <div className="report-controls">
                    <label>From <input type="date" value={covStart} onChange={(e) => setCovStart(e.target.value)} /></label>
                    <label>To <input type="date" value={covEnd} min={covStart} onChange={(e) => setCovEnd(e.target.value)} /></label>
                </div>
                <table className="report-table">
                    <thead>
                        <tr><th>Date</th><th className="num">Shifts</th><th className="num">Employees</th><th className="num">Hours</th><th>Coverage</th></tr>
                    </thead>
                    <tbody>
                        {covRows.length === 0 ? (
                            <tr><td colSpan={5} className="empty-row">No shifts scheduled in this range.</td></tr>
                        ) : (
                            covRows.map((r) => (
                                <tr key={r.date}>
                                    <td>{displayDate(r.date)}</td>
                                    <td className="num">{r.shifts}</td>
                                    <td className="num">{r.employees}</td>
                                    <td className="num">{hours(r.scheduledHours)}</td>
                                    <td className="nowrap">{toDisplayTime(r.firstStart)} – {toDisplayTime(r.lastEnd)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </section>
        </div>
    );
}
