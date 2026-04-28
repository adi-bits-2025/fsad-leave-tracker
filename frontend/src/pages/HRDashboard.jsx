import { useState, useEffect } from 'react';
import api from '../services/api';
import './shared.css';

export default function HRDashboard() {
  const [stats, setStats] = useState(null);
  const [balances, setBalances] = useState([]);
  const [deptSummary, setDeptSummary] = useState([]);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data));
    api.get('/dashboard/balances').then((res) => setBalances(res.data));
    api.get('/dashboard/department-summary').then((res) => setDeptSummary(res.data));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>HR Dashboard</h1>
        <p>Organization-wide leave overview for {new Date().getFullYear()}</p>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="label">Total Employees</div>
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <div className="page-header">
            <h2 style={{ fontSize: 16, margin: 0 }}>Department Summary</h2>
          </div>
          <div className="table-container">
            {deptSummary.length === 0 ? (
              <div className="empty-state"><p>No data</p></div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Employees</th>
                    <th>Total Leaves Used</th>
                  </tr>
                </thead>
                <tbody>
                  {deptSummary.map((d) => (
                    <tr key={d.department}>
                      <td>{d.department}</td>
                      <td>{d.employee_count}</td>
                      <td>{d.total_leaves_used}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div>
          <div className="page-header">
            <h2 style={{ fontSize: 16, margin: 0 }}>Employee Balances</h2>
          </div>
          <div className="table-container">
            {balances.length === 0 ? (
              <div className="empty-state"><p>No data</p></div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Dept</th>
                    <th>Total</th>
                    <th>Used</th>
                    <th>Left</th>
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
      </div>
    </div>
  );
}
