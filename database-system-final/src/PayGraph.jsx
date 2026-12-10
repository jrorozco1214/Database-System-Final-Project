import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './PayGraph.css';
const baseUrl = 'http://127.0.0.1:5000'

// Local "YYYY-MM-DD". toISOString() converts to UTC first, which can shift the date
// (after 6 PM Central it's already "tomorrow" in UTC).
function localDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}


const MAX_DAYS = 14;   // longest custom range; every day gets its own labeled bar

// "2026-12-01", 13 -> "2026-12-14" (local dates, no UTC shift)
function addDays(dateStr, n) {
    const d = new Date(`${dateStr}T00:00:00`);
    d.setDate(d.getDate() + n);
    return localDateKey(d);
}

export default function PayGraph({ UserID }) {
    // Default to the last 2 weeks (14 days including today)
    const today = new Date();
    const todayStr = localDateKey(today);

    const [startDate, setStartDate] = useState(addDays(todayStr, -(MAX_DAYS - 1)));
    const [endDate, setEndDate] = useState(todayStr);
    const [currentRate, setCurrentRate] = useState(null);   // display only, not used for pay
    const [payRecords, setPayRecords] = useState([]);       // [{ date: 'YYYY-MM-DD', pay: number }]

    // Load approved shifts + approved PTO once; the date range is filtered below in the browser
    useEffect(() => {
        const employeeId = UserID?.employeeId;
        if (!employeeId) return;

        axios.get(`${baseUrl}/Pay/${employeeId}`)
            .then((res) => {
                const { currentRate, shifts, pto } = res.data;

                // Each record is paid at its own sessionRate (the rate locked in when it was created)
                const shiftPay = shifts.map((s) => ({
                    date: localDateKey(new Date(s.clockIn * 1000)),   // Unix seconds → local date
                    pay: ((s.clockOut - s.clockIn) / 3600) * (s.sessionRate ?? 0),
                }));
                const ptoPay = pto.map((p) => ({
                    date: p.startDate,
                    pay: (p.hoursRequested ?? 0) * (p.sessionRate ?? 0),
                }));

                setCurrentRate(currentRate);
                setPayRecords([...shiftPay, ...ptoPay]);
            })
            .catch((error) => console.error('Failed to load pay history:', error));
    }, [UserID]);

// Group by day (≤ 62 days), week (≤ 120), month (≤ 2 years), or year.
        const { bucketMode, buckets, totalPay } = useMemo(() => {
        if (!startDate || !endDate) {
            return { bucketMode: 'day', buckets: [], totalPay: 0 };
        }

        const start = new Date(`${startDate}T00:00:00`);
        const end = new Date(`${endDate}T00:00:00`);

        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
            return { bucketMode: 'day', buckets: [], totalPay: 0};
        }

        const diffDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
        
        // Day view is capped at 14 days; longer ranges only come from the year presets
        let mode = 'day';
        if (diffDays > 730) {
            mode = 'year';
        } else if (diffDays > MAX_DAYS) {
            mode = 'month';
        }

        const bucketMap = new Map();

        const cursor = new Date(start);

        // Pre-populate empty buckets accross the selected range so quiet periods still show
        while (cursor <= end) {
            let key;
            let label;

            if (mode === 'day') {
                key = localDateKey(cursor);
                label = cursor.toLocaleDateString([], {month: 'short', day: 'numeric' });
                cursor.setDate(cursor.getDate() + 1);
            } else if (mode === 'month') {
                const y = cursor.getFullYear();
                const m = String(cursor.getMonth() + 1).padStart(2, '0');
                key = `${y}-${m}`;
                label = cursor.toLocaleDateString([], { month: 'short', year: '2-digit'});
                cursor.setMonth(cursor.getMonth() + 1);
                cursor.setDate(1);
            } else {
                const y = cursor.getFullYear();
                key = `${y}`;
                label = `${y}`;
                cursor.setFullYear(cursor.getFullYear() +1);
                cursor.setMonth(0, 1);
            }

            const bucketKey = key;
            const bucketLabel = label;

            if (!bucketMap.has(bucketKey)) {
                bucketMap.set(bucketKey, { key: bucketKey, label: bucketLabel, amount: 0 });
            }
        }

        // Add matching records into their bucket
        for (const rec of payRecords) {
            const recDate = new Date(`${rec.date}T00:00:00`);
            if (Number.isNaN(recDate.getTime()) || recDate < start || recDate > end) {
                continue;
            }

            let key;

            if (mode === 'day') {
                key = localDateKey(recDate);
            } else if (mode === 'month') {
                const y = recDate.getFullYear();
                const m = String(recDate.getMonth() + 1).padStart(2, '0');
                key = `${y}-${m}`;
            } else {
                key = `${recDate.getFullYear()}`;
            }

            const amount = rec.pay;
            
            if (bucketMap.has(key)) {
                bucketMap.get(key).amount += Number(amount) || 0;
            }
        }

        const list = Array.from(bucketMap.values());
        const sum = list.reduce((acc, item) => acc + item.amount, 0);

        return {bucketMode: mode, buckets: list, totalPay: sum};
    }, [startDate, endDate, payRecords]);

    const applyPreset = (preset) => {
        const now = new Date();
        const end = localDateKey(now);

        if (preset === '2weeks') {
            const s = new Date(now);
            s.setDate(now.getDate() - 13);   // today + previous 13 days = 14 days
            setStartDate(localDateKey(s));
        } else if (preset === 'year') {
            setStartDate(localDateKey(new Date(now.getFullYear(), 0, 1)));
        } else if (preset === '5years') {
            setStartDate(localDateKey(new Date(now.getFullYear() - 4, 0, 1)));
        }
        setEndDate(end);
    };
    
        // From changed: keep the window between 1 and 14 days by pulling To in if needed
    const changeStart = (value) => {
        setStartDate(value);
        if (endDate < value || endDate > addDays(value, MAX_DAYS - 1)) {
            setEndDate(addDays(value, MAX_DAYS - 1));
        }
    };

    // To changed: the input's min/max already limit it, but typed dates are clamped too
    const changeEnd = (value) => {
        const maxEnd = addDays(startDate, MAX_DAYS - 1);
        if (value < startDate) setEndDate(startDate);
        else if (value > maxEnd) setEndDate(maxEnd);
        else setEndDate(value);
    };

    // Move the whole window back (-1) or forward (+1) by 14 days
    const shiftWindow = (direction) => {
        setStartDate(addDays(startDate, direction * MAX_DAYS));
        setEndDate(addDays(endDate, direction * MAX_DAYS));
    };

    const maxAmount = Math.max(...buckets.map((b) => b.amount), 1);
    // At most 14 bars in any view, so every bar gets a label
    const labelEvery = Math.ceil(buckets.length / 14);
    const chartHeight = 220;
    const barWidth = Math.max(18, Math.min(54, Math.floor(640 / Math.max(buckets.length, 1)) - 10));
    const gap = 10;
    const svgWidth = Math.max(480, buckets.length * (barWidth + gap) + 60);

    return (
        <div className="pay-graph-card">
            <div className="pay-graph-header">
                <h2>Pay Overview</h2>
                <span className="grouping badge">
                    Grouped by: <strong>{bucketMode.toUpperCase()}</strong>
                </span>
            </div>

            <div className="range-controls">
                <div className="date-field">
                    <label htmlFor="pay-start-date">From:</label>
                    <input
                        id="pay-start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => changeStart(e.target.value)}
                    />
                </div>

                <div className="date-field">
                    <label htmlFor="pay-end-date">To:</label>
                    <input
                        id="pay-end-date"
                        type="date"
                        value={endDate}
                        min={startDate}
                        max={addDays(startDate, MAX_DAYS - 1)}
                        onChange={(e) => changeEnd(e.target.value)}
                    />
                </div>

                <div className="preset-buttons">
                    <button type="button" className="preset-btn" onClick={() => applyPreset('2weeks')}>
                        Last 2 Weeks
                    </button>
                    <button type="button" className="preset-btn" onClick={() => applyPreset('year')}>
                        This Year
                    </button>
                    <button type="button" className="preset-btn" onClick={() => applyPreset('5years')}>
                        Last 5 Years
                    </button>
                </div>

                {/* Step through time in 2-week windows (only in the daily view) */}
                {bucketMode === 'day' && (
                    <div className="window-nav">               
                        <button type="button" className="preset-btn" onClick={() => shiftWindow(-1)}>
                            ◀ Previous 2 Weeks
                        </button>
                        <button type="button" className="preset-btn" onClick={() => shiftWindow(1)}>
                            Next 2 Weeks ▶
                        </button>
                    </div>
                )}
            </div>

            <div className="pay-summary-bar">
                <div>
                    Total in Range: <strong>${totalPay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                </div>
                                <div className="rate-inline">
                    Current rate:{' '}
                    <strong>
                        {currentRate != null ? `$${Number(currentRate).toFixed(2)}/hr` : '—'}
                    </strong>
                </div>
            </div>

            {currentRate === 0 && (
                <p className="rate-warning">No hourly rate set — ask your supervisor.</p>
            )}

            <div className="chart-scroll-box">
                {buckets.length === 0 ? (
                    <p className="empty-chart-msg">Select a valid start and end date range.</p>
                ) : (
                    <svg
                        viewBox={`0 0 ${svgWidth} ${chartHeight + 48}`}
                        width={svgWidth}
                        height={chartHeight + 48}
                        className="pay-svg"
                        role="img"
                        aria-label={`Pay chart grouped by ${bucketMode}`}
                    >
                        {/* Baseline */}
                        <line
                            x1="20"
                            y1={chartHeight}
                            x2={svgWidth - 20}
                            y2={chartHeight}
                            stroke="#555"
                            strokeWidth="2"
                        />

                        {buckets.map((bucket, idx) => {
                            const barHeight = 
                                bucket.amount > 0
                                    ? Math.max(6, Math.round((bucket.amount / maxAmount) * (chartHeight - 28)))
                                    : 0;
                            const x = 30 + idx * (barWidth + gap);
                            const y = chartHeight - barHeight;

                            return (
                                <g key={bucket.key}>
                                    <title>{`${bucket.label}: $${bucket.amount.toFixed(2)}`}</title>
                                    <rect
                                        x={x}
                                        y={y}
                                        width={barWidth}
                                        height={barHeight}
                                        fill={bucket.amount > 0 ? '#ffffff' : '#2a2a2a'}
                                        rx="2"
                                    />
                                  {bucket.amount > 0 && labelEvery === 1 && (
                                        <text
                                            x={x + barWidth / 2}
                                            y={y - 6}
                                            textAnchor="middle"
                                            fill="#ccc"
                                            fontSize="10"
                                            fontFamily="monospace"
                                        >
                                            ${Math.round(bucket.amount)}
                                        </text>
                                    )}
                                    <text
                                        x={x + barWidth / 2}
                                        y={chartHeight + 18}
                                        textAnchor="middle"
                                        fill="#aaa"
                                        fontSize="10"
                                        fontFamily="monospace"
                                    >
                                        {idx % labelEvery === 0 ? bucket.label : ''}                                    
                                    </text>
                                </g>
                            );  
                        })}
                    </svg>
                )}
            </div>
        </div>
    );
}