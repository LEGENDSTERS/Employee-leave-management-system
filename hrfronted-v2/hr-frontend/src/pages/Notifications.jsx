import { useEffect, useState } from 'react';
import { getNotifications, markNotificationRead } from '../services/api.js';
import { getUser } from '../services/auth.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Notifications() {
  const user = getUser();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [marking, setMarking]             = useState(null); // id being marked
  const toast = useToast();

  const load = () => {
    if (!user?.employee_id) { setLoading(false); return; }
    setLoading(true);
    getNotifications(user.employee_id)
      .then(setNotifications)
      .catch(e => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleMarkRead = async (id) => {
    setMarking(id);
    try {
      await markNotificationRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, status: 'Read' } : n)
      );
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setMarking(null);
    }
  };

  const unread = notifications.filter(n => n.status === 'Unread').length;

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Notifications</h1>
          <p>
            {unread > 0
              ? <span style={{ color: 'var(--cyan)' }}>{unread} unread message{unread !== 1 ? 's' : ''}</span>
              : 'All caught up'}
          </p>
        </div>
        {unread > 0 && (
          <div style={{
            background: 'rgba(0,212,255,0.1)', border: '1px solid var(--border-mid)',
            borderRadius: 'var(--radius-sm)', padding: '6px 14px',
            fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--cyan)',
          }}>
            {unread}
          </div>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="loader-wrap"><div className="spinner" /><span>Fetching notifications…</span></div>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">◎</div>
            <p>No notifications yet.</p>
          </div>
        ) : (
          notifications.map(n => (
            <div key={n.id} className="notif-item">
              <div className={`notif-dot ${n.status === 'Read' ? 'read' : ''}`} />
              <div style={{ flex: 1 }}>
                <div className="notif-message">{n.message}</div>
                <div className="notif-status" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                  <StatusBadge status={n.status} />
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>ID #{n.id}</span>
                </div>
              </div>
              {n.status === 'Unread' && (
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ flexShrink: 0, alignSelf: 'flex-start' }}
                  onClick={() => handleMarkRead(n.id)}
                  disabled={marking === n.id}
                >
                  {marking === n.id ? '…' : 'Mark Read'}
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
