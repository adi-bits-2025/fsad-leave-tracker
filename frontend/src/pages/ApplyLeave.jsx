import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './shared.css';

export default function ApplyLeave() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [quota, setQuota] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/leave-quotas/me').then((res) => {
      const currentYear = new Date().getFullYear();
      const q = res.data.find((q) => q.year === currentYear);
      setQuota(q);
    });
  }, []);

  const totalDays = startDate && endDate
    ? Math.max(0, (new Date(endDate) - new Date(startDate)) / 86400000 + 1)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.post('/leave-requests', { start_date: startDate, end_date: endDate, reason });
      setSuccess('Leave request submitted successfully!');
      setStartDate('');
      setEndDate('');
      setReason('');
      // Refresh quota
      const res = await api.get('/leave-quotas/me');
      const currentYear = new Date().getFullYear();
      setQuota(res.data.find((q) => q.year === currentYear));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Apply for Leave</h1>
        <p>Submit a new leave request</p>
      </div>

      {quota && (
        <div className="stats-grid" style={{ maxWidth: 500 }}>
          <div className="stat-card">
            <div className="label">Total Quota</div>
            <div className="value">{quota.total_quota}</div>
          </div>
          <div className="stat-card">
            <div className="label">Used</div>
            <div className="value">{quota.used_quota}</div>
          </div>
          <div className="stat-card">
            <div className="label">Remaining</div>
            <div className="value">{quota.remaining_quota}</div>
          </div>
        </div>
      )}

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              required
            />
          </div>
          {totalDays > 0 && (
            <p style={{ fontSize: 14, color: '#64748b', marginTop: -8 }}>
              Total: <strong>{totalDays} day{totalDays > 1 ? 's' : ''}</strong>
            </p>
          )}
          <div className="form-group">
            <label>Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Optional reason for leave..."
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
