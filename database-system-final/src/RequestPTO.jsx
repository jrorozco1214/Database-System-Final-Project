import { useState } from 'react';
import './RequestPTO.css';
import axios from 'axios';
const baseUrl = 'http://127.0.0.1:5000';

export default function RequestPTO({ UserID }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [typeRequested, setTypeRequested] = useState('Vacation');
  const [hoursRequested, setHoursRequested] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (endDate < startDate) {
      alert('End date cannot be before start date.');
      return;
    }
    
    try {
      await axios.post(`${baseUrl}/RequestTimeOff`, {
        employeeId: UserID?.employeeId,
        startDate,
        endDate,
        typeRequested,
        hoursRequested: Number(hoursRequested),
      });
      alert('PTO request submitted!');
      setStartDate('');
      setEndDate('');
      setTypeRequested('Vacation');
      setHoursRequested('');
    } catch (error) {
      console.error('Failed to submit PTO request:', error);
      alert('Could not submit PTO request. Please try again.');
    }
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
        <label htmlFor="pto-hours">Hours Requested:</label>
        <input
          id="pto-hours"
          type="number"
          min="0.25"
          step="0.25"
          value={hoursRequested}
          onChange={(e) => setHoursRequested(e.target.value)}
          required
        />
      </div>

      <div className="input-group">
        <label htmlFor="pto-type">Type:</label>
        <select
          id="pto-type"
          value={typeRequested}
          onChange={(e) => setTypeRequested(e.target.value)}
        >
          <option value="Vacation">Vacation</option>
          <option value="Sick">Sick</option>
          <option value="Personal">Personal</option>
        </select>
      </div>

      <button type="submit" className="submit-btn">
        Submit Request
      </button>
    </form>
  );
}