import { Outlet, NavLink, useLocation } from 'react-router-dom';

const NAV = [
  { to: '/dashboard',      icon: '⬡', label: 'Dashboard' },
  { to: '/employees',      icon: '◈', label: 'Employees' },
  { to: '/leave-requests', icon: '⊞', label: 'Leave Requests' },
  { to: '/apply-leave',    icon: '⊕', label: 'Apply Leave' },
  { to: '/notifications',  icon: '◎', label: 'Notifications' },
];

const PAGE_META = {
  '/dashboard':      { title: 'Command Center',  sub: 'Overview & analytics' },
  '/employees':      { title: 'Employees',        sub: 'Manage your workforce' },
  '/leave-requests': { title: 'Leave Requests',   sub: 'Approve, reject, or cancel requests' },
  '/apply-leave':    { title: 'Apply for Leave',  sub: 'Submit a new leave request' },
  '/notifications':  { title: 'Notifications',    sub: 'System messages & alerts' },
};

export default function Shell() {
  const { pathname } = useLocation();
  const meta = PAGE_META[pathname] || { title: 'HR Platform', sub: '' };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🦇</div>
          <div className="sidebar-logo-text">
            <span>LeaveManagement</span>
            <span>HR Command</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-label">Navigation</span>
          {NAV.map(({ to, icon, label }) => (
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

        <div className="sidebar-footer">
          v1.0.0 · LeaveManagement HR
        </div>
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
            <div className="avatar">W</div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
