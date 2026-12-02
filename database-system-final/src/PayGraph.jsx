import { useEffect, useMemo, useState } from 'react';
import './PayGraph.css';

export default function PayGraph({ UserID }) {
    //Default to current month range
    const today = new Date();
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
        .toISOString()
        .slice(0, 10);
    const todayStr = today.toISOString().slice(0, 10);

    const [startDate, setStartDate] = useState(firstOfMonth);
    const [endDate, setEndDate] = useState(todayStr);
    const [hourlyRate, setHourlyRate] = useState(22); // Fallback mock rate if backend isn't wired yet

    // Mock daily/shift pay records for frontend testing
    // TODO: Replace or load from flask endpoint for UserID?.id
    const [payRecords, /*setPayRecords*/] = useState([
        {date: '2026-11-02', pay: 176},
        { date: '2026-11-05', pay: 198 },
        { date: '2026-11-12', pay: 176 },
        { date: '2026-11-19', pay: 187 },
        { date: '2026-11-26', pay: 176 },
        { date: '2026-10-10', pay: 1420 },
        { date: '2026-09-10', pay: 1510 },
        { date: '2025-06-15', pay: 16800 },
        { date: '2024-06-15', pay: 15400 },
    ]);

    useEffect(() => {
        const fetchPayHistory = async () => {
            try {
            // const employeeId = UserID?.id;
            // if (!employeeId) return;
            // const response = await axios.get(`${baseUrl}/Pay/${employee}`, {
            //      params: {startDate, endDate}
            // });
            // setPayRecords(response.data);
            } catch (error) {
                console.error('Failed to load pay history:', error);
            }
        };
       
        fetchPayHistory();
    }, [UserID, startDate, endDate]);

    //Decide whether to group by 'day', 'month', or 'year' based on range length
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
        
        let mode = 'day';
        if (diffDays > 730) {
            mode = 'year';
        } else if (diffDays > 62) {
            mode = 'month';
        }

        const bucketMap = new Map();

        // Pre-populate empty buckets accross the selected range so quiet periods still show
        const cursor = new Date(start);
        while (cursor <= end) {
            let key;
            let label;

            if (mode === 'day') {
                key = cursor.toISOString().slice(0, 10);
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
                key = recDate.toISOString().slice(0, 10);
            } else if (mode === 'month') {
                const y = recDate.getFullYear();
                const m = String(recDate.getMonth() + 1).padStart(2, '0');
                key = `${y}-${m}`;
            } else {
                key = `${recDate.getFullYear()}`;
            }

            const amount = 
                rec.pay ?? (rec.hours != null ? Number(rec.hours) * Number(hourlyRate || 0) : 0);
            
            if (bucketMap.has(key)) {
                bucketMap.get(key).amount += Number(amount) || 0;
            }
        }

        const list = Array.from(bucketMap.values());
        const sum = list.reduce((acc, item) => acc + item.amount, 0);

        return {bucketMode: mode, buckets: list, totalPay: sum};
    }, [startDate, endDate, payRecords, hourlyRate]);

    const applyPreset = (preset) => {
        const now = new Date();
        const end = now.toISOString().slice(0, 10);

        if (preset === 'month') {
            const s = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
            setStartDate(s);
            setEndDate(end);
        } else if (preset === 'year') {
            const s = new Date(now.getFullYear(), 0, 1).toISOString().slice(0, 10);
            setStartDate(s);
            setEndDate(end);
        } else if (preset === '5years') {
            const s = new Date(now.getFullYear() - 4, 0, 1).toISOString().slice(0, 10);
            setStartDate(s);
            setEndDate(end);
        }
    };

    const maxAmount = Math.max(...buckets.map((b) => b.amount), 1);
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
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>

                <div className="date-field">
                    <label htmlFor="pay-end-date">To:</label>
                    <input
                        id="pay-end-date"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>

                <div className="preset-buttons">
                    <button type="button" className="preset-btn" onClick={() => applyPreset('month')}>
                        This Month
                    </button>
                    <button type="button" className="preset-btn" onClick={() => applyPreset('year')}>
                        This Year
                    </button>
                    <button type="button" className="preset-btn" onClick={() => applyPreset('5years')}>
                        Last 5 Years
                    </button>
                </div>
            </div>

            <div className="pay-summary-bar">
                <div>
                    Total in Range: <strong>${totalPay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                </div>
                <div className="rate-inline">
                    <label htmlFor="mock-rate">Rate ($/hr):</label>
                    <input
                        id="mock-rate"
                        type="number"
                        min="0"
                        step="0.5"
                        value={hourlyRate}
                        onChange={(e) => setHourlyRate(Number(e.target.value))}
                    />
                </div>
            </div>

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
                                    {bucket.amount > 0 && (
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
                                        {bucket.label}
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