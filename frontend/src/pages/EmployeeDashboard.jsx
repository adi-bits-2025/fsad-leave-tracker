import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './shared.css';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [quota, setQuota] = useState(null);
  const [recentRequests, setRecentRequests] = useState([]);

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    api.get('/leave-quotas/me').then((res) => {
      setQuota(res.data.find((q) => q.year === currentYear));
    });
    api.get('/leave-requests/me').then((res) => {
      setRecentRequests(res.data.slice(0, 5));
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {user?.name}</h1>
        <p>Your leave overview for {new Date().getFullYear()}</p>
      </div>

      {quota && (
        <div className="stats-grid">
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

      <div style={{ marginBottom: 16 }}>
        <Link to="/apply-leave" className="btn btn-primary">Apply for Leave</Link>
      </div>

      <div className="page-header">
        <h2 style={{ fontSize: 16, margin: 0 }}>Recent Requests</h2>
      </div>
      <div className="table-container">
        {recentRequests.length === 0 ? (
          <div className="empty-state"><p>No requests yet</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Dates</th>
                <th>Days</th>
                <th>Status</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {recentRequests.map((r) => (
                <tr key={r.id}>
                  <td>{r.start_date} → {r.end_date}</td>
                  <td>{r.total_days}</td>
                  <td><span className={`status ${r.status}`}>{r.status}</span></td>
                  <td>{r.reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
