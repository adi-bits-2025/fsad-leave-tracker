import { useState, useEffect } from 'react';
import api from '../services/api';
import './shared.css';

export default function TeamRequests() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = filter ? { status_filter: filter } : {};
    api.get('/leave-requests', { params }).then((res) => {
      setRequests(res.data);
      setLoading(false);
    });
  }, [filter]);

  return (
    <div>
      <div className="page-header">
        <h1>All Team Requests</h1>
        <p>Complete history of leave requests</p>
      </div>

      <div className="filters-bar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="table-container">
        {loading ? (
          <div className="empty-state"><p>Loading...</p></div>
        ) : requests.length === 0 ? (
          <div className="empty-state"><p>No requests found</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Dates</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Reviewer</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.employee_name}</td>
                  <td>{r.start_date} → {r.end_date}</td>
                  <td>{r.total_days}</td>
                  <td>{r.reason || '—'}</td>
                  <td><span className={`status ${r.status}`}>{r.status}</span></td>
                  <td>{r.reviewer_name || '—'}</td>
                  <td>{r.review_note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
