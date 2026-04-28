import { useState, useEffect } from 'react';
import api from '../services/api';
import './shared.css';

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    const params = filter ? { status_filter: filter } : {};
    const res = await api.get('/leave-requests/me', { params });
    setRequests(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this leave request?')) return;
    await api.post(`/leave-requests/${id}/cancel`);
    fetchRequests();
  };

  return (
    <div>
      <div className="page-header">
        <h1>My Leave Requests</h1>
        <p>View and manage your leave requests</p>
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
          <div className="empty-state"><p>No leave requests found</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Reviewer</th>
                <th>Note</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.start_date}</td>
                  <td>{r.end_date}</td>
                  <td>{r.total_days}</td>
                  <td>{r.reason || '—'}</td>
                  <td><span className={`status ${r.status}`}>{r.status}</span></td>
                  <td>{r.reviewer_name || '—'}</td>
                  <td>{r.review_note || '—'}</td>
                  <td>
                    {(r.status === 'pending' || r.status === 'approved') && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(r.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
