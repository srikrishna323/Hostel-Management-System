import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navIcons = {
  dashboard: '⊞',
  rooms: '🏠',
  allocations: '📋',
  complaints: '🔧',
  students: '👥',
  myRoom: '🛏️',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const adminNav = [
    { to: '/', label: 'Dashboard', icon: '⊞', end: true },
    { to: '/rooms', label: 'Rooms', icon: '🏠' },
    { to: '/allocations', label: 'Allocations', icon: '📋' },
    { to: '/complaints', label: 'Complaints', icon: '🔧' },
    { to: '/students', label: 'Students', icon: '👥' },
  ];

  const studentNav = [
    { to: '/', label: 'Dashboard', icon: '⊞', end: true },
    { to: '/rooms', label: 'Browse Rooms', icon: '🏠' },
    { to: '/my-room', label: 'My Room', icon: '🛏️' },
    { to: '/allocations', label: 'My Requests', icon: '📋' },
    { to: '/complaints', label: 'Complaints', icon: '🔧' },
  ];

  const navItems = user?.role === 'admin' ? adminNav : studentNav;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? 72 : 240,
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflow: 'hidden',
        flexShrink: 0,
        zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <div style={{
            width: 40, height: 40,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            borderRadius: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, flexShrink: 0,
            boxShadow: '0 4px 16px rgba(108,99,255,0.4)'
          }}>🏛️</div>
          {!collapsed && (
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--text)' }}>HostelHub</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {user?.role === 'admin' ? 'Admin Portal' : 'Student Portal'}
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                borderRadius: 10,
                marginBottom: 4,
                color: isActive ? 'white' : 'var(--text2)',
                background: isActive ? 'var(--accent)' : 'transparent',
                fontSize: 14,
                fontWeight: isActive ? 600 : 400,
                transition: 'all 0.15s',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              })}
            >
              <span style={{ fontSize: 18, flexShrink: 0, width: 24, textAlign: 'center' }}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User + Collapse */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '12px 8px', flexShrink: 0 }}>
          {!collapsed && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px',
              background: 'var(--surface2)',
              borderRadius: 10, marginBottom: 8,
            }}>
              <div style={{
                width: 32, height: 32,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0
              }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'capitalize' }}>{user?.role}</div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{
              width: '100%', padding: '9px 12px',
              background: 'rgba(239,68,68,0.08)',
              color: 'var(--red)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 10,
              fontSize: 13, fontWeight: 500,
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
              gap: 8, transition: 'all 0.15s',
            }}
            onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
            onMouseOut={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
          >
            <span>⏻</span>
            {!collapsed && 'Logout'}
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{
              width: '100%', marginTop: 8, padding: '8px',
              background: 'transparent', color: 'var(--text3)',
              border: 'none', borderRadius: 10, cursor: 'pointer',
              fontSize: 16, transition: 'color 0.15s',
            }}
            onMouseOver={e => e.currentTarget.style.color = 'var(--text)'}
            onMouseOut={e => e.currentTarget.style.color = 'var(--text3)'}
          >
            {collapsed ? '→' : '←'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
        <div style={{ padding: '28px 32px', maxWidth: 1400 }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
