import { useState, useEffect } from 'react';
import axios from 'axios';
import './ViewDepartmentEmployees.css';
const baseUrl = 'http://127.0.0.1:5000';

export default function ViewDepartmentEmployees({ UserID }) {
    const supervisorId = UserID?.employeeId;

    const [employees, setEmployees] = useState([]);
    const [editingId, setEditingId] = useState(null);   // employeeId of the row being edited, or null
    const [rateInput, setRateInput] = useState('');

    // Load the employees in this supervisor's department(s)
    useEffect(() => {
        if (!supervisorId) return;
        axios.get(`${baseUrl}/Employee/supervisor/${supervisorId}`)
            .then((res) => setEmployees(res.data.Employees))
            .catch((error) => console.error('Failed to load employees:', error));
    }, [supervisorId]);

    const startEdit = (emp) => {
        setEditingId(emp.employeeId);
        setRateInput(emp.hourlyRate ?? '');
    };

    const cancelEdit = () => {
        setEditingId(null);
        setRateInput('');
    };

    // Save the new rate, then update just that row on screen
    const saveRate = async (emp) => {
        // shortcircuit early if accidentally enter empty data to avoid immediately getting set to 0
        if (rateInput === '' || Number(rateInput) < 0) {
            alert('Enter a rate of 0 or more.');
            return;
        }
        try {
            const res = await axios.patch(`${baseUrl}/Employee/${emp.employeeId}/hourlyRate`, {
                hourlyRate: Number(rateInput),
                supervisorId,
            });
            setEmployees((list) =>
                list.map((e) => (e.employeeId === emp.employeeId ? { ...e, hourlyRate: res.data.hourlyRate } : e))
            );
            cancelEdit();
        } catch (error) {
            console.error('Failed to update rate:', error);
            alert(error.response?.data?.error ?? 'Could not update rate.');
        }
    };

    return (
        <div className="employee-table-card">
            <div className="employee-table-header">
                <h2>Department Employee Table</h2>
            </div>

            <div className="table-wrapper">
                <table className="employee-table">
                    <thead>
                        <tr>
                            <th>First Name</th>
                            <th>Last Name</th>
                            <th>Hourly Rate</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody> 
                        {/* this is where the table displays its info */}
                        {employees.length === 0 ? (
                            <tr>
                                <td colSpan={4}>No employees in your department.</td>
                            </tr>
                        ) : (
                            employees.map((emp) => (
                                <tr key={emp.employeeId}>
                                    <td>{emp.firstName}</td>
                                    <td>{emp.lastName}</td>
                                    <td>
                                        {editingId === emp.employeeId ? (
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={rateInput}
                                                onChange={(e) => setRateInput(e.target.value)}
                                            />
                                        ) : (
                                            `$${Number(emp.hourlyRate ?? 0).toFixed(2)}`
                                        )}
                                    </td>
                                    <td>
                                        {editingId === emp.employeeId ? (
                                            <>
                                                <button type="button" onClick={() => saveRate(emp)}>Save</button>
                                                <button type="button" onClick={cancelEdit}>Cancel</button>
                                            </>
                                        ) : (
                                            <button type="button" onClick={() => startEdit(emp)}>Edit</button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}