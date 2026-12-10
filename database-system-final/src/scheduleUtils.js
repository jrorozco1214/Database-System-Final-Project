/*
    Both schedule pages (Employees and Supervisors) 
    need the same date and time helpers, and keeping 
    one copy means a fix only has to be made once

*/

// Start (Sunday 00:00) and end (Saturday 23:59:59) of a week offset from a reference date
export function getWeekBounds(refDate, weekOffset = 0) {
    const base = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay() + weekOffset * 7);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
}

// E.g.    "08:00" -> "8:00 AM"
export function toDisplayTime(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// E.g. "08:00", "16:00" -> 8
export function shiftHours(start, end) {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    return (((eh * 60 + em) - (sh * 60 + sm)) / 60).toFixed(2);
}

// E.g. "2026-12-09" -> "Wed" (T00:00:00 = local midnight, not UTC)
export function dayName(dateStr) {
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString([], { weekday: 'short' });
}