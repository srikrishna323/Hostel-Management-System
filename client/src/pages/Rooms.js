import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AMENITIES = ['WiFi', 'AC', 'Attached Bathroom', 'TV', 'Study Table', 'Wardrobe', 'Balcony', 'Hot Water'];

function RoomModal({ room, onClose, onSave }) {
  const [form, setForm] = useState(room || {
    roomNumber: '', block: '', floor: '', bedCapacity: 2, type: 'Double',
    amenities: [], monthlyRent: '', status: 'Available'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));
  const toggleAmenity = (a) => {
    set('amenities', form.amenities.includes(a) ? form.amenities.filter(x => x !== a) : [...form.amenities, a]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (room) await axios.put(`/api/rooms/${room._id}`, form);
      else await axios.post('/api/rooms', form);
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{room ? 'Edit Room' : 'Add New Room'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Room Number *</label>
              <input className="form-input" placeholder="e.g. A101" value={form.roomNumber} onChange={e => set('roomNumber', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Block *</label>
              <input className="form-input" placeholder="e.g. A, B, C" value={form.block} onChange={e => set('block', e.target.value)} required />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Floor *</label>
              <input className="form-input" type="number" min="0" max="20" placeholder="Floor number" value={form.floor} onChange={e => set('floor', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Bed Capacity *</label>
              <input className="form-input" type="number" min="1" max="10" value={form.bedCapacity} onChange={e => set('bedCapacity', Number(e.target.value))} required />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Room Type *</label>
              <select className="form-input" value={form.type} onChange={e => set('type', e.target.value)} required>
                <option value="Single">Single</option>
                <option value="Double">Double</option>
                <option value="Triple">Triple</option>
                <option value="Dormitory">Dormitory</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Monthly Rent (₹) *</label>
              <input className="form-input" type="number" placeholder="e.g. 5000" value={form.monthlyRent} onChange={e => set('monthlyRent', e.target.value)} required />
            </div>
          </div>
          {room && (
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="Available">Available</option>
                <option value="Full">Full</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Amenities</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {AMENITIES.map(a => (
                <button
                  key={a} type="button"
                  onClick={() => toggleAmenity(a)}
                  style={{
                    padding: '6px 12px', borderRadius: 20, fontSize: 13, cursor: 'pointer',
                    border: `1px solid ${form.amenities.includes(a) ? 'var(--accent)' : 'var(--border)'}`,
                    background: form.amenities.includes(a) ? 'rgba(108,99,255,0.15)' : 'var(--surface2)',
                    color: form.amenities.includes(a) ? 'var(--accent)' : 'var(--text2)',
                    transition: 'all 0.15s'
                  }}
                >{a}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Saving...' : room ? 'Update Room' : 'Add Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function RequestModal({ room, onClose, onSave }) {
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/allocations/request', { roomId: room._id, startDate });
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Request Room {room.roomNumber}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div style={{ background: 'var(--surface2)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ color: 'var(--text2)', fontSize: 13 }}>Block</span>
            <span style={{ fontWeight: 600 }}>{room.block}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ color: 'var(--text2)', fontSize: 13 }}>Floor</span>
            <span style={{ fontWeight: 600 }}>{room.floor}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ color: 'var(--text2)', fontSize: 13 }}>Available Beds</span>
            <span style={{ fontWeight: 600 }}>{room.bedCapacity - room.occupiedBeds} / {room.bedCapacity}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text2)', fontSize: 13 }}>Monthly Rent</span>
            <span style={{ fontWeight: 700, color: 'var(--green)' }}>₹{room.monthlyRent}</span>
          </div>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Move-in Date</label>
            <input className="form-input" type="date" value={startDate} min={new Date().toISOString().split('T')[0]} onChange={e => setStartDate(e.target.value)} required />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Submitting...' : '📋 Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Rooms() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'add' | {room} | 'request:{room}'
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterBlock, setFilterBlock] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => { fetchRooms(); }, []);

  const fetchRooms = async () => {
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterBlock) params.block = filterBlock;
      const res = await axios.get('/api/rooms', { params });
      setRooms(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRooms(); }, [filterStatus, filterBlock]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await axios.delete(`/api/rooms/${id}`);
      fetchRooms();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const blocks = [...new Set(rooms.map(r => r.block))].sort();

  const getBedBar = (occupied, total) => {
    const pct = (occupied / total) * 100;
    const color = pct === 100 ? 'var(--red)' : pct > 60 ? 'var(--gold)' : 'var(--green)';
    return (
      <div style={{ marginTop: 4 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>
          <span>{occupied}/{total} beds</span>
          <span>{total - occupied} free</span>
        </div>
        <div style={{ height: 6, background: 'var(--surface3)', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.3s' }} />
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{user.role === 'admin' ? 'Room Management' : 'Browse Rooms'}</h1>
          <p className="page-subtitle">{rooms.length} rooms · {rooms.filter(r => r.status === 'Available').length} available</p>
        </div>
        {user.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setModal('add')}>+ Add Room</button>
        )}
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {/* Filters */}
      <div className="filters">
        <select className="form-input" style={{ width: 'auto' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="Available">Available</option>
          <option value="Full">Full</option>
          <option value="Maintenance">Maintenance</option>
        </select>
        <select className="form-input" style={{ width: 'auto' }} value={filterBlock} onChange={e => setFilterBlock(e.target.value)}>
          <option value="">All Blocks</option>
          {blocks.map(b => <option key={b} value={b}>Block {b}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : rooms.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">🏠</div>
          <div className="empty-state-text">No rooms found</div>
          <div className="empty-state-sub">{user.role === 'admin' ? 'Add rooms to get started' : 'No rooms match your filters'}</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {rooms.map(room => (
            <div key={room._id} style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 16,
              padding: 20,
              transition: 'all 0.2s',
              position: 'relative',
              overflow: 'hidden'
            }}
              onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: room.status === 'Available' ? 'var(--green)' : room.status === 'Full' ? 'var(--red)' : 'var(--gold)' }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18 }}>Room {room.roomNumber}</div>
                  <div style={{ color: 'var(--text3)', fontSize: 13 }}>Block {room.block} · Floor {room.floor}</div>
                </div>
                <span className={`badge badge-${room.status.toLowerCase()}`}>{room.status}</span>
              </div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '3px 8px', color: 'var(--text2)' }}>{room.type}</span>
                {room.amenities?.slice(0, 2).map(a => (
                  <span key={a} style={{ fontSize: 12, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '3px 8px', color: 'var(--text2)' }}>{a}</span>
                ))}
                {room.amenities?.length > 2 && <span style={{ fontSize: 12, color: 'var(--text3)' }}>+{room.amenities.length - 2} more</span>}
              </div>

              {getBedBar(room.occupiedBeds, room.bedCapacity)}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: 'var(--accent2)' }}>₹{room.monthlyRent}<span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text3)' }}>/mo</span></div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {user.role === 'admin' ? (
                    <>
                      <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedRoom(room); setModal('edit'); }}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(room._id)}>Del</button>
                    </>
                  ) : (
                    room.status === 'Available' && (
                      <button className="btn btn-primary btn-sm" onClick={() => { setSelectedRoom(room); setModal('request'); }}>Request</button>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal === 'add' && <RoomModal onClose={() => setModal(null)} onSave={() => { setModal(null); fetchRooms(); setMsg('Room added successfully!'); setTimeout(() => setMsg(''), 3000); }} />}
      {modal === 'edit' && selectedRoom && <RoomModal room={selectedRoom} onClose={() => setModal(null)} onSave={() => { setModal(null); fetchRooms(); setMsg('Room updated!'); setTimeout(() => setMsg(''), 3000); }} />}
      {modal === 'request' && selectedRoom && <RequestModal room={selectedRoom} onClose={() => setModal(null)} onSave={() => { setModal(null); fetchRooms(); setMsg('Request submitted!'); setTimeout(() => setMsg(''), 3000); }} />}
    </div>
  );
}
