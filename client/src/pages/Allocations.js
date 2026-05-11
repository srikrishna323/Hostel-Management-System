import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function StatusModal({ allocation, onClose, onSave }) {
  const [status, setStatus] = useState(allocation.status);
  const [notes, setNotes] = useState(allocation.notes || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const statuses = allocation.status === 'Pending' 
    ? ['Pending', 'Approved', 'Rejected']
    : allocation.status === 'Approved' 
    ? ['Approved', 'Vacated'] 
    : [allocation.status];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`/api/allocations/${allocation._id}/status`, { status, notes });
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Update Allocation Status</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div style={{ background: 'var(--surface2)', borderRadius: 12, padding: 14, marginBottom: 18, fontSize: 14 }}>
          <div style={{ marginBottom: 6 }}><strong>Student:</strong> {allocation.student?.name}</div>
          <div style={{ marginBottom: 6 }}><strong>Room:</strong> {allocation.room?.roomNumber} — Block {allocation.room?.block}</div>
          <div><strong>Requested:</strong> {new Date(allocation.requestedAt).toLocaleDateString()}</div>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Status</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {statuses.map(s => (
                <button key={s} type="button"
                  onClick={() => setStatus(s)}
                  style={{
                    padding: '8px 16px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600,
                    border: `1px solid ${status === s ? 'var(--accent)' : 'var(--border)'}`,
                    background: status === s ? 'rgba(108,99,255,0.15)' : 'var(--surface2)',
                    color: status === s ? 'var(--accent)' : 'var(--text2)',
                    transition: 'all 0.15s'
                  }}>{s}</button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-input" rows={3} placeholder="Optional notes..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Updating...' : 'Update Status'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Allocations() {
  const { user } = useAuth();
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => { fetchAllocations(); }, []);

  const fetchAllocations = async () => {
    try {
      const res = await axios.get('/api/allocations');
      setAllocations(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this request?')) return;
    try {
      await axios.delete(`/api/allocations/${id}`);
      fetchAllocations();
      setMsg('Request cancelled');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  const filtered = filterStatus ? allocations.filter(a => a.status === filterStatus) : allocations;

  const statusColors = {
    Pending: 'var(--gold)',
    Approved: 'var(--green)',
    Rejected: 'var(--red)',
    Vacated: 'var(--text3)',
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{user.role === 'admin' ? 'Allocation Requests' : 'My Requests'}</h1>
          <p className="page-subtitle">{filtered.length} records</p>
        </div>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="filters">
        {['', 'Pending', 'Approved', 'Rejected', 'Vacated'].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            style={{
              padding: '7px 16px', borderRadius: 20, fontSize: 13, cursor: 'pointer',
              border: `1px solid ${filterStatus === s ? 'var(--accent)' : 'var(--border)'}`,
              background: filterStatus === s ? 'rgba(108,99,255,0.15)' : 'var(--surface)',
              color: filterStatus === s ? 'var(--accent)' : 'var(--text2)',
              fontWeight: filterStatus === s ? 600 : 400,
              transition: 'all 0.15s'
            }}
          >{s || 'All'}</button>
        ))}
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-text">No allocation requests</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(a => (
            <div key={a._id} style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 16,
              padding: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              flexWrap: 'wrap',
              borderLeft: `4px solid ${statusColors[a.status] || 'var(--border)'}`,
              transition: 'background 0.15s'
            }}>
              {/* Status indicator */}
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${statusColors[a.status]}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                {a.status === 'Pending' ? '⏳' : a.status === 'Approved' ? '✅' : a.status === 'Rejected' ? '❌' : '🏁'}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>Room {a.room?.roomNumber}</span>
                  <span style={{ color: 'var(--text3)', fontSize: 13 }}>Block {a.room?.block} · Floor {a.room?.floor}</span>
                  <span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span>
                </div>
                {user.role === 'admin' && (
                  <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 4 }}>
                    👤 {a.student?.name} <span style={{ color: 'var(--text3)' }}>{a.student?.studentId && `(${a.student.studentId})`}</span>
                    {a.student?.course && ` · ${a.student.course}`}
                  </div>
                )}
                <div style={{ fontSize: 13, color: 'var(--text3)' }}>
                  Requested: {new Date(a.requestedAt).toLocaleDateString()}
                  {a.allocatedAt && ` · Allocated: ${new Date(a.allocatedAt).toLocaleDateString()}`}
                  {a.bedNumber && ` · Bed #${a.bedNumber}`}
                </div>
                {a.notes && <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 6, fontStyle: 'italic' }}>"{a.notes}"</div>}
              </div>

              {/* Rent */}
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'var(--accent2)' }}>₹{a.room?.monthlyRent}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>per month</div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                {user.role === 'admin' && (a.status === 'Pending' || a.status === 'Approved') && (
                  <button className="btn btn-secondary btn-sm" onClick={() => setModal(a)}>Manage</button>
                )}
                {user.role === 'student' && a.status === 'Pending' && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleCancel(a._id)}>Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <StatusModal
          allocation={modal}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); fetchAllocations(); setMsg('Status updated!'); setTimeout(() => setMsg(''), 3000); }}
        />
      )}
    </div>
  );
}
