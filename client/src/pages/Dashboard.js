import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [allocations, setAllocations] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      if (user.role === 'admin') {
        const [roomStats, compStats, alloc] = await Promise.all([
          axios.get('/api/rooms/stats/summary'),
          axios.get('/api/complaints/stats/summary'),
          axios.get('/api/allocations')
        ]);
        setStats({ rooms: roomStats.data, complaints: compStats.data });
        setAllocations(alloc.data.slice(0, 5));
      } else {
        const [alloc, comp] = await Promise.all([
          axios.get('/api/allocations'),
          axios.get('/api/complaints')
        ]);
        setAllocations(alloc.data);
        setComplaints(comp.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const activeAlloc = allocations.find(a => a.status === 'Approved');

  return (
    <div>
      {/* Welcome header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>
          Welcome back, {user.name.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 15 }}>
          {user.role === 'admin' ? 'Here\'s an overview of the hostel management system' : 'Manage your hostel room and requests'}
        </p>
      </div>

      {user.role === 'admin' && stats && (
        <>
          {/* Room Stats */}
          <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Room Overview</h3>
          <div className="grid-4" style={{ marginBottom: 28 }}>
            {[
              { label: 'Total Rooms', value: stats.rooms.total, icon: '🏠', grad: 'linear-gradient(90deg, var(--accent), var(--accent2))' },
              { label: 'Available', value: stats.rooms.available, icon: '✅', grad: 'linear-gradient(90deg, var(--green), #34d399)' },
              { label: 'Fully Occupied', value: stats.rooms.full, icon: '🚫', grad: 'linear-gradient(90deg, var(--red), #f87171)' },
              { label: 'Maintenance', value: stats.rooms.maintenance, icon: '🔧', grad: 'linear-gradient(90deg, var(--gold), #fbbf24)' },
            ].map(s => (
              <div key={s.label} className="stat-card" style={{ '--accent-grad': s.grad }}>
                <span style={{ fontSize: 22 }}>{s.icon}</span>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="grid-4" style={{ marginBottom: 32 }}>
            {[
              { label: 'Total Beds', value: stats.rooms.totalBeds, icon: '🛏️', grad: 'linear-gradient(90deg, #8b5cf6, var(--accent))' },
              { label: 'Occupied Beds', value: stats.rooms.occupiedBeds, icon: '👥', grad: 'linear-gradient(90deg, var(--blue), #60a5fa)' },
              { label: 'Pending Complaints', value: stats.complaints.pending, icon: '⚠️', grad: 'linear-gradient(90deg, var(--gold), #fbbf24)' },
              { label: 'In Progress', value: stats.complaints.inProgress, icon: '⚡', grad: 'linear-gradient(90deg, var(--orange), #fb923c)' },
            ].map(s => (
              <div key={s.label} className="stat-card" style={{ '--accent-grad': s.grad }}>
                <span style={{ fontSize: 22 }}>{s.icon}</span>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Recent Allocations */}
          <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Recent Allocation Requests</h3>
          <div className="card" style={{ marginBottom: 0 }}>
            {allocations.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">📋</div><div className="empty-state-text">No allocation requests yet</div></div>
            ) : (
              <div className="table-container" style={{ border: 'none' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Student</th><th>Room</th><th>Requested</th><th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocations.map(a => (
                      <tr key={a._id}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{a.student?.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text3)' }}>{a.student?.studentId}</div>
                        </td>
                        <td>Room {a.room?.roomNumber} — Block {a.room?.block}</td>
                        <td style={{ color: 'var(--text2)', fontSize: 13 }}>{new Date(a.requestedAt).toLocaleDateString()}</td>
                        <td><span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {user.role === 'student' && (
        <>
          {/* Student quick info */}
          {activeAlloc ? (
            <div style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.12), rgba(167,139,250,0.08))', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 20, padding: 24, marginBottom: 28, display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ fontSize: 40 }}>🛏️</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, marginBottom: 4 }}>Your Room: {activeAlloc.room?.roomNumber}</div>
                <div style={{ color: 'var(--text2)', fontSize: 14 }}>Block {activeAlloc.room?.block} · Floor {activeAlloc.room?.floor} · Bed #{activeAlloc.bedNumber} · ₹{activeAlloc.room?.monthlyRent}/month</div>
              </div>
              <Link to="/my-room" className="btn btn-primary">View Details →</Link>
            </div>
          ) : (
            <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 20, padding: 24, marginBottom: 28, display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ fontSize: 40 }}>🏠</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 4 }}>No Room Allocated</div>
                <div style={{ color: 'var(--text2)', fontSize: 14 }}>Browse available rooms and submit an allocation request</div>
              </div>
              <Link to="/rooms" className="btn btn-primary">Browse Rooms →</Link>
            </div>
          )}

          <div className="grid-2" style={{ marginBottom: 28 }}>
            <div>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>My Requests</h3>
              <div className="card">
                {allocations.length === 0 ? (
                  <div className="empty-state" style={{ padding: 30 }}>
                    <div className="empty-state-icon" style={{ fontSize: 32 }}>📋</div>
                    <div className="empty-state-text">No requests yet</div>
                  </div>
                ) : (
                  allocations.slice(0, 4).map(a => (
                    <div key={a._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>Room {a.room?.roomNumber}</div>
                        <div style={{ fontSize: 12, color: 'var(--text3)' }}>Block {a.room?.block}</div>
                      </div>
                      <span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>My Complaints</h3>
              <div className="card">
                {complaints.length === 0 ? (
                  <div className="empty-state" style={{ padding: 30 }}>
                    <div className="empty-state-icon" style={{ fontSize: 32 }}>🔧</div>
                    <div className="empty-state-text">No complaints</div>
                  </div>
                ) : (
                  complaints.slice(0, 4).map(c => (
                    <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>{c.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text3)' }}>{c.category}</div>
                      </div>
                      <span className={`badge badge-${c.status === 'In Progress' ? 'progress' : c.status.toLowerCase()}`}>{c.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Quick Actions</h3>
          <div className="grid-3">
            {[
              { to: '/rooms', icon: '🔍', label: 'Browse Rooms', desc: 'Find available rooms to request' },
              { to: '/allocations', icon: '📋', label: 'View Requests', desc: 'Track your allocation requests' },
              { to: '/complaints', icon: '🔧', label: 'Submit Complaint', desc: 'Report maintenance issues' },
            ].map(a => (
              <Link key={a.to} to={a.to} style={{
                display: 'block',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 20,
                transition: 'all 0.2s',
                textDecoration: 'none',
              }}
              onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
              >
                <div style={{ fontSize: 28, marginBottom: 10 }}>{a.icon}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{a.label}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)' }}>{a.desc}</div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
