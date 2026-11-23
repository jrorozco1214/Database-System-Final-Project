import { useState } from 'react';
import './RequestPTO.css';

export default function RequestPTO({ UserID }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      employeeId: UserID?.id ?? null,
      startDate,
      endDate,
      reason,
    };

    // TODO (BACKEND DEV): POST PTO request to Flask backend
    // await axios.post(`${baseUrl}/PTO`, payload);

    console.log('PTO request submitted:', payload);
    alert('PTO request submitted!');

    setStartDate('');
    setEndDate('');
    setReason('');
  };

  return (
    <form className="pto-card" onSubmit={handleSubmit}>
      <h2>Request PTO</h2>

      <div className="input-group">
        <label htmlFor="pto-start-date">Start Date:</label>
        <input
          id="pto-start-date"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          required
        />
      </div>

      <div className="input-group">
        <label htmlFor="pto-end-date">End Date:</label>
        <input
          id="pto-end-date"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          required
        />
      </div>

      <div className="input-group">
        <label htmlFor="pto-reason">Reason / Notes:</label>
        <textarea
          id="pto-reason"
          rows="3"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Optional details for your supervisor..."
        />
      </div>

      <button type="submit" className="submit-btn">
        Submit Request
      </button>
    </form>
  );
}