import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const nav = [
    { to: '/', label: 'Dashboard', icon: '◈', roles: ['borrower','lender','admin'] },
    { to: '/loans', label: user?.role === 'borrower' ? 'My Loans' : user?.role === 'lender' ? 'Browse Loans' : 'All Loans', icon: '◉', roles: ['borrower','lender','admin'] },
    { to: '/apply', label: 'Apply for Loan', icon: '+', roles: ['borrower'] },
    { to: '/repayments', label: 'Repayments', icon: '↩', roles: ['borrower'] },
    { to: '/users', label: 'Manage Users', icon: '◫', roles: ['admin'] },
  ].filter(n => n.roles.includes(user?.role || ''));

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">💰</div>
          <div>
            <div className="logo-name">LendIQ</div>
            <div className="logo-sub">P2P Lending</div>
          </div>
        </div>
        <nav className="nav">
          {nav.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{icon}</span>{label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={() => { logout(); navigate('/login'); }}>Sign out</button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <span className="greeting">Welcome back, <strong>{user?.name}</strong></span>
          </div>
          <div className="topbar-right">
            <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
          </div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
