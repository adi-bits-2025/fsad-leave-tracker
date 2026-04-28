import { useState, useEffect } from 'react';
import api from '../services/api';
import './shared.css';

export default function AllRequests() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [noteModal, setNoteModal] = useState(null);
  const [reviewNote, setReviewNote] = useState('');

  const fetchRequests = async () => {
    setLoading(true);
    const params = filter ? { status_filter: filter } : {};
    const res = await api.get('/leave-requests', { params });
    setRequests(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const handleAction = async (id, action) => {
    try {
      await api.post(`/leave-requests/${id}/${action}`, { review_note: reviewNote });
      setNoteModal(null);
      setReviewNote('');
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.detail || 'Action failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>All Leave Requests</h1>
        <p>Organization-wide leave requests</p>
      </div>

      {noteModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div className="form-card" style={{ minWidth: 360 }}>
            <h3 style={{ margin: '0 0 12px' }}>
              {noteModal.action === 'approve' ? 'Approve' : 'Reject'} Request
            </h3>
            <div className="form-group">
              <label>Review Note (optional)</label>
              <textarea
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Add a note..."
              />
            </div>
            <div className="action-btns">
              <button
                className={`btn ${noteModal.action === 'approve' ? 'btn-success' : 'btn-danger'}`}
                onClick={() => handleAction(noteModal.id, noteModal.action)}
              >
                {noteModal.action === 'approve' ? 'Approve' : 'Reject'}
              </button>
              <button className="btn" style={{ background: '#e2e8f0' }} onClick={() => { setNoteModal(null); setReviewNote(''); }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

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
                <th>Start</th>
                <th>End</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Reviewer</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.employee_name}</td>
                  <td>{r.start_date}</td>
                  <td>{r.end_date}</td>
                  <td>{r.total_days}</td>
                  <td>{r.reason || '—'}</td>
                  <td><span className={`status ${r.status}`}>{r.status}</span></td>
                  <td>{r.reviewer_name || '—'}</td>
                  <td>
                    {r.status === 'pending' && (
                      <div className="action-btns">
                        <button className="btn btn-success btn-sm" onClick={() => setNoteModal({ id: r.id, action: 'approve' })}>
                          Approve
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => setNoteModal({ id: r.id, action: 'reject' })}>
                          Reject
                        </button>
                      </div>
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
