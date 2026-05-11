import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function MyRoom() {
  const [allocation, setAllocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/allocations').then(r => {
      const active = r.data.find(a => a.status === 'Approved');
      setAllocation(active || null);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  if (!allocation) return (
    <div>
      <div className="page-header"><h1 className="page-title">My Room</h1></div>
      <div className="card empty-state" style={{ padding: 60 }}>
        <div className="empty-state-icon">🏠</div>
        <div className="empty-state-text">No room allocated yet</div>
        <div className="empty-state-sub" style={{ marginBottom: 20 }}>Browse available rooms and submit a request</div>
        <Link to="/rooms" className="btn btn-primary">Browse Rooms →</Link>
      </div>
    </div>
  );

  const room = allocation.room;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Room</h1>
          <p className="page-subtitle">Your current accommodation details</p>
        </div>
        <span className="badge badge-approved" style={{ fontSize: 14, padding: '8px 16px' }}>✅ Allocated</span>
      </div>

      {/* Room hero card */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(167,139,250,0.08))',
        border: '1px solid rgba(108,99,255,0.3)',
        borderRadius: 24, padding: 32, marginBottom: 24,
        display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap'
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: 24,
          background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 36, boxShadow: '0 8px 32px rgba(108,99,255,0.4)', flexShrink: 0
        }}>🛏️</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, marginBottom: 6 }}>Room {room.roomNumber}</div>
          <div style={{ color: 'var(--text2)', fontSize: 16 }}>Block {room.block} · Floor {room.floor} · {room.type} Room</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--accent2)' }}>₹{room.monthlyRent}</div>
          <div style={{ color: 'var(--text3)', fontSize: 14 }}>per month</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Room Details */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Room Details</h3>
          {[
            ['Room Number', room.roomNumber],
            ['Block', `Block ${room.block}`],
            ['Floor', `Floor ${room.floor}`],
            ['Type', room.type],
            ['Bed Capacity', `${room.bedCapacity} beds`],
            ['Your Bed', `Bed #${allocation.bedNumber}`],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text3)', fontSize: 14 }}>{label}</span>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Allocation Details */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Allocation Details</h3>
          {[
            ['Status', <span className="badge badge-approved">Approved</span>],
            ['Move-in Date', new Date(allocation.startDate).toLocaleDateString()],
            ['Allocated On', new Date(allocation.allocatedAt).toLocaleDateString()],
            ['Monthly Rent', `₹${room.monthlyRent}`],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text3)', fontSize: 14 }}>{label}</span>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{value}</span>
            </div>
          ))}
          {allocation.notes && (
            <div style={{ marginTop: 12, padding: 12, background: 'var(--surface2)', borderRadius: 10, fontSize: 13, color: 'var(--text2)', fontStyle: 'italic' }}>
              "{allocation.notes}"
            </div>
          )}
        </div>
      </div>

      {/* Amenities */}
      {room.amenities?.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Amenities</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {room.amenities.map(a => (
              <span key={a} style={{
                padding: '8px 16px', borderRadius: 20, fontSize: 14,
                background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.25)',
                color: 'var(--accent2)', fontWeight: 500
              }}>✓ {a}</span>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/complaints" className="btn btn-primary">🔧 Report Maintenance Issue</Link>
          <Link to="/complaints" className="btn btn-secondary">📋 View My Complaints</Link>
        </div>
      </div>
    </div>
  );
}
