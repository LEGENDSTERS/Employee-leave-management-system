import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { getUser, clearUser } from '../services/auth.js';

const ADMIN_NAV = [
  { to: '/dashboard',      icon: '⬡', label: 'Dashboard' },
  { to: '/employees',      icon: '◈', label: 'Employees' },
  { to: '/leave-requests', icon: '⊞', label: 'Leave Requests' },

  { to: '/audit-logs',     icon: '📋', label: 'Audit Logs' },
];

const EMPLOYEE_NAV = [
  { to: '/apply-leave',        icon: '⊕', label: 'Apply Leave' },
  { to: '/my-leave-requests',  icon: '⊞', label: 'My Leave Requests' },
  { to: '/notifications',      icon: '◎', label: 'Notifications' },
];

const PAGE_META = {
  '/dashboard':         { title: 'Command Center',      sub: 'Overview & analytics' },
  '/employees':         { title: 'Employees',            sub: 'Manage your workforce' },
  '/leave-requests':    { title: 'Leave Requests',       sub: 'Approve or reject requests' },
  '/apply-leave':       { title: 'Apply for Leave',      sub: 'Submit a new leave request' },
  '/my-leave-requests': { title: 'My Leave Requests',    sub: 'Your leave history' },
  '/notifications':     { title: 'Notifications',        sub: 'System messages & alerts' },
  '/audit-logs':        { title: 'Audit Logs',           sub: 'System activity trail' },
};

export default function Shell() {
  const { pathname } = useLocation();
  const navigate     = useNavigate();
  const user         = getUser();
  const meta         = PAGE_META[pathname] || { title: 'HR Platform', sub: '' };
  const nav          = user?.role === 'admin' ? ADMIN_NAV : EMPLOYEE_NAV;

  const handleLogout = () => {
    clearUser();
    navigate('/login', { replace: true });
  };

  const avatarText = user?.username?.[0]?.toUpperCase() || '?';
  const roleLabel  = user?.role === 'admin' ? 'Administrator' : 'Employee';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🦇</div>
          <div className="sidebar-logo-text">
            <span>LeaveHub</span>
            <span>Employee Leave Management</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-label">Navigation</span>
          {nav.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User block */}
        <div style={{
          margin: '0 12px 12px',
          padding: '12px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div className="avatar avatar-sm">{avatarText}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.username}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{roleLabel}</div>
            </div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}
            onClick={handleLogout}
          >
            ⎋ Sign Out
          </button>
        </div>

        <div className="sidebar-footer">v1.0.0 · LeaveHub HR</div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <div className="topbar-title">{meta.title}</div>
            <div className="topbar-subtitle">{meta.sub}</div>
          </div>
          <div className="topbar-right">
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
            <div className="avatar">{avatarText}</div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
