import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Plumbing', 'Electrical', 'Furniture', 'Cleanliness', 'Internet', 'AC/Heating', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

function ComplaintModal({ onClose, onSave }) {
  const [form, setForm] = useState({ title: '', description: '', category: '', priority: 'Medium', roomId: '' });
  const [rooms, setRooms] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get('/api/allocations').then(r => {
      const approved = r.data.filter(a => a.status === 'Approved');
      setAllocations(approved);
      if (approved.length > 0) setForm(prev => ({ ...prev, roomId: approved[0].room._id }));
    });
  }, []);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.roomId) { setError('You need an approved room allocation to submit a complaint'); return; }
    setLoading(true);
    try {
      await axios.post('/api/complaints', form);
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  const priorityColors = { Low: 'var(--green)', Medium: 'var(--blue)', High: 'var(--orange)', Urgent: 'var(--red)' };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Submit Complaint</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          {allocations.length > 1 && (
            <div className="form-group">
              <label className="form-label">Room</label>
              <select className="form-input" value={form.roomId} onChange={e => set('roomId', e.target.value)}>
                {allocations.map(a => <option key={a._id} value={a.room._id}>Room {a.room.roomNumber} — Block {a.room.block}</option>)}
              </select>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="Brief description of the issue" value={form.title} onChange={e => set('title', e.target.value)} required />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)} required>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingTop: 4 }}>
                {PRIORITIES.map(p => (
                  <button key={p} type="button" onClick={() => set('priority', p)}
                    style={{
                      padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                      border: `1px solid ${form.priority === p ? priorityColors[p] : 'var(--border)'}`,
                      background: form.priority === p ? `${priorityColors[p]}22` : 'var(--surface2)',
                      color: form.priority === p ? priorityColors[p] : 'var(--text2)',
                      transition: 'all 0.15s'
                    }}
                  >{p}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-input" rows={4} placeholder="Describe the issue in detail..." value={form.description} onChange={e => set('description', e.target.value)} required />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Submitting...' : '🔧 Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UpdateModal({ complaint, onClose, onSave }) {
  const [status, setStatus] = useState(complaint.status);
  const [notes, setNotes] = useState(complaint.adminNotes || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`/api/complaints/${complaint._id}/status`, { status, adminNotes: notes });
      onSave();
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const statuses = ['Pending', 'In Progress', 'Resolved', 'Closed'];
  const statusColors = { Pending: 'var(--gold)', 'In Progress': 'var(--orange)', Resolved: 'var(--green)', Closed: 'var(--text3)' };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Update Complaint</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div style={{ background: 'var(--surface2)', borderRadius: 12, padding: 14, marginBottom: 16, fontSize: 14 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{complaint.title}</div>
          <div style={{ color: 'var(--text2)', marginBottom: 6 }}>{complaint.description}</div>
          <div style={{ fontSize: 13, color: 'var(--text3)' }}>By {complaint.student?.name} · Room {complaint.room?.roomNumber}</div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Status</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {statuses.map(s => (
                <button key={s} type="button" onClick={() => setStatus(s)}
                  style={{
                    padding: '8px 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600,
                    border: `1px solid ${status === s ? statusColors[s] : 'var(--border)'}`,
                    background: status === s ? `${statusColors[s]}22` : 'var(--surface2)',
                    color: status === s ? statusColors[s] : 'var(--text2)',
                    transition: 'all 0.15s'
                  }}>{s}</button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Admin Notes</label>
            <textarea className="form-input" rows={3} placeholder="Add notes for the student..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Complaints() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => { fetch(); }, []);

  const fetch = async () => {
    try {
      const res = await axios.get('/api/complaints');
      setComplaints(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const categoryIcons = { Plumbing: '🚿', Electrical: '⚡', Furniture: '🪑', Cleanliness: '🧹', Internet: '📡', 'AC/Heating': '❄️', Other: '📝' };
  const priorityColors = { Low: 'var(--green)', Medium: 'var(--blue)', High: 'var(--orange)', Urgent: 'var(--red)' };
  const statusBadge = { Pending: 'badge-pending', 'In Progress': 'badge-progress', Resolved: 'badge-approved', Closed: 'badge-closed' };

  const filtered = filterStatus ? complaints.filter(c => c.status === filterStatus) : complaints;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Complaints</h1>
          <p className="page-subtitle">{filtered.length} total · {complaints.filter(c => c.status === 'Pending').length} pending</p>
        </div>
        {user.role === 'student' && (
          <button className="btn btn-primary" onClick={() => setModal('new')}>+ New Complaint</button>
        )}
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="filters">
        {['', 'Pending', 'In Progress', 'Resolved', 'Closed'].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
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
          <div className="empty-state-icon">🔧</div>
          <div className="empty-state-text">No complaints</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(c => (
            <div key={c._id} style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 16,
              padding: 20,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 16,
              flexWrap: 'wrap',
              transition: 'background 0.15s'
            }}>
              <div style={{
                width: 48, height: 48, borderRadius: 14,
                background: `${priorityColors[c.priority]}18`,
                border: `1px solid ${priorityColors[c.priority]}44`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0
              }}>
                {categoryIcons[c.category] || '📝'}
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>{c.title}</span>
                  <span className={`badge ${statusBadge[c.status]}`}>{c.status}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: priorityColors[c.priority], background: `${priorityColors[c.priority]}18`, padding: '2px 8px', borderRadius: 20 }}>{c.priority}</span>
                </div>
                <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 8 }}>{c.description}</div>
                <div style={{ fontSize: 13, color: 'var(--text3)' }}>
                  {c.category} · Room {c.room?.roomNumber} · Block {c.room?.block}
                  {user.role === 'admin' && ` · By ${c.student?.name}`}
                  {` · ${new Date(c.createdAt).toLocaleDateString()}`}
                </div>
                {c.adminNotes && (
                  <div style={{ marginTop: 8, padding: '8px 12px', background: 'var(--surface2)', borderRadius: 8, fontSize: 13, color: 'var(--text2)', borderLeft: '3px solid var(--accent)' }}>
                    <strong>Admin:</strong> {c.adminNotes}
                  </div>
                )}
              </div>
              <div style={{ flexShrink: 0 }}>
                {user.role === 'admin' && c.status !== 'Closed' && (
                  <button className="btn btn-secondary btn-sm" onClick={() => { setSelected(c); setModal('update'); }}>Update</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modal === 'new' && <ComplaintModal onClose={() => setModal(null)} onSave={() => { setModal(null); fetch(); setMsg('Complaint submitted!'); setTimeout(() => setMsg(''), 3000); }} />}
      {modal === 'update' && selected && <UpdateModal complaint={selected} onClose={() => setModal(null)} onSave={() => { setModal(null); fetch(); setMsg('Status updated!'); setTimeout(() => setMsg(''), 3000); }} />}
    </div>
  );
}
