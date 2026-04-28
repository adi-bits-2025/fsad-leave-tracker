import { useState, useEffect } from 'react';
import api from '../services/api';
import './shared.css';

export default function ManageQuotas() {
  const [quotas, setQuotas] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  // Individual set
  const [empId, setEmpId] = useState('');
  const [totalQuota, setTotalQuota] = useState(20);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Bulk set
  const [bulkQuota, setBulkQuota] = useState(20);

  const fetchQuotas = async () => {
    setLoading(true);
    const res = await api.get('/leave-quotas', { params: { year } });
    setQuotas(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchQuotas();
  }, [year]);

  const handleSetQuota = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/leave-quotas', {
        employee_id: parseInt(empId),
        year,
        total_quota: totalQuota,
      });
      setSuccess('Quota updated!');
      setEmpId('');
      fetchQuotas();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed');
    }
  };

  const handleBulkSet = async () => {
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/leave-quotas/bulk', { year, total_quota: bulkQuota });
      setSuccess(`Quota set for ${res.data.updated} employees`);
      fetchQuotas();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Manage Leave Quotas</h1>
        <p>Set and update employee leave quotas</p>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: 'flex', gap: 24, marginBottom: 28, flexWrap: 'wrap' }}>
        <div className="form-card">
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Set Individual Quota</h3>
          <form onSubmit={handleSetQuota}>
            <div className="form-group">
              <label>Employee ID</label>
              <input
                type="number"
                value={empId}
                onChange={(e) => setEmpId(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Total Quota (days)</label>
              <input
                type="number"
                value={totalQuota}
                onChange={(e) => setTotalQuota(parseInt(e.target.value))}
                min={0}
                required
              />
            </div>
            <button className="btn btn-primary" type="submit">Set Quota</button>
          </form>
        </div>

        <div className="form-card">
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Bulk Set for All Employees</h3>
          <div className="form-group">
            <label>Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
            />
          </div>
          <div className="form-group">
            <label>Quota (days)</label>
            <input
              type="number"
              value={bulkQuota}
              onChange={(e) => setBulkQuota(parseInt(e.target.value))}
              min={0}
            />
          </div>
          <button className="btn btn-primary" onClick={handleBulkSet}>Apply to All</button>
        </div>
      </div>

      <div className="page-header">
        <h2 style={{ fontSize: 16, margin: 0 }}>Current Quotas — {year}</h2>
      </div>
      <div className="table-container">
        {loading ? (
          <div className="empty-state"><p>Loading...</p></div>
        ) : quotas.length === 0 ? (
          <div className="empty-state"><p>No quotas set for {year}</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Employee</th>
                <th>Total</th>
                <th>Used</th>
                <th>Remaining</th>
              </tr>
            </thead>
            <tbody>
              {quotas.map((q) => (
                <tr key={q.id}>
                  <td>{q.employee_id}</td>
                  <td>{q.employee_name}</td>
                  <td>{q.total_quota}</td>
                  <td>{q.used_quota}</td>
                  <td><strong>{q.remaining_quota}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
