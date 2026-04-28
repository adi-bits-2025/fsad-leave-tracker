import { useState, useEffect } from 'react';
import api from '../services/api';
import './shared.css';

export default function PendingRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [noteModal, setNoteModal] = useState(null); // { id, action }
  const [reviewNote, setReviewNote] = useState('');

  const fetchRequests = async () => {
    setLoading(true);
    const res = await api.get('/leave-requests', { params: { status_filter: 'pending' } });
    setRequests(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id, action) => {
    setActionLoading(id);
    try {
      await api.post(`/leave-requests/${id}/${action}`, { review_note: reviewNote });
      setNoteModal(null);
      setReviewNote('');
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.detail || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Pending Requests</h1>
        <p>Review and act on team leave requests</p>
      </div>

      {/* Simple modal for review note */}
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
                disabled={actionLoading === noteModal.id}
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

      <div className="table-container">
        {loading ? (
          <div className="empty-state"><p>Loading...</p></div>
        ) : requests.length === 0 ? (
          <div className="empty-state"><p>No pending requests</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Submitted</th>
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
                  <td>{new Date(r.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-btns">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => setNoteModal({ id: r.id, action: 'approve' })}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setNoteModal({ id: r.id, action: 'reject' })}
                      >
                        Reject
                      </button>
                    </div>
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
