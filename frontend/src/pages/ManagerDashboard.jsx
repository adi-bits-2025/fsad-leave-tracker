import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './shared.css';

export default function ManagerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [balances, setBalances] = useState([]);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data));
    api.get('/dashboard/balances').then((res) => setBalances(res.data));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Team Dashboard</h1>
        <p>Overview of your team's leave status</p>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="label">Team Members</div>
            <div className="value">{stats.total_employees}</div>
          </div>
          <div className="stat-card">
            <div className="label">Pending</div>
            <div className="value" style={{ color: '#f59e0b' }}>{stats.pending_requests}</div>
          </div>
          <div className="stat-card">
            <div className="label">Approved</div>
            <div className="value" style={{ color: '#10b981' }}>{stats.approved_requests}</div>
          </div>
          <div className="stat-card">
            <div className="label">Rejected</div>
            <div className="value" style={{ color: '#ef4444' }}>{stats.rejected_requests}</div>
          </div>
        </div>
      )}

      <div className="page-header">
        <h2 style={{ fontSize: 16, margin: 0 }}>Team Leave Balances ({new Date().getFullYear()})</h2>
      </div>
      <div className="table-container">
        {balances.length === 0 ? (
          <div className="empty-state"><p>No team data</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Total</th>
                <th>Used</th>
                <th>Remaining</th>
              </tr>
            </thead>
            <tbody>
              {balances.map((b) => (
                <tr key={b.employee_id}>
                  <td>{b.employee_name}</td>
                  <td>{b.department || '—'}</td>
                  <td>{b.total_quota}</td>
                  <td>{b.used_quota}</td>
                  <td><strong>{b.remaining_quota}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
