import { useEffect, useState } from 'react';
import { getEmployees, getNotifications } from '../services/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Notifications() {
  const [employees, setEmployees]       = useState([]);
  const [selectedEmp, setSelectedEmp]   = useState('');
  const [notifications, setNotifications] = useState([]);
  const [loadingEmps, setLoadingEmps]   = useState(true);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const toast = useToast();

  useEffect(() => {
    getEmployees()
      .then(setEmployees)
      .catch(e => toast(e.message, 'error'))
      .finally(() => setLoadingEmps(false));
  }, []);

  const fetchNotifs = async (empId) => {
    setSelectedEmp(empId);
    if (!empId) { setNotifications([]); return; }
    setLoadingNotifs(true);
    try {
      const data = await getNotifications(empId);
      setNotifications(data);
    } catch (e) {
      toast(e.message, 'error');
      setNotifications([]);
    } finally {
      setLoadingNotifs(false);
    }
  };

  const emp = employees.find(e => String(e.id) === String(selectedEmp));
  const unread = notifications.filter(n => n.status === 'Unread').length;

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Notifications</h1>
          <p>View system messages per employee</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Select Employee</label>
          {loadingEmps ? (
            <div className="loader-wrap" style={{ padding: 20 }}><div className="spinner" /></div>
          ) : (
            <select value={selectedEmp} onChange={e => fetchNotifs(e.target.value)}>
              <option value="">— Choose an employee to view notifications —</option>
              {employees.map(e => (
                <option key={e.id} value={e.id}>{e.name} · {e.department || 'No dept'}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {selectedEmp && emp && (
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="avatar">
                {emp.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
              </div>
              <div>
                <div className="card-title">{emp.name}</div>
                <div className="card-subtitle">{emp.role} · {emp.department}</div>
              </div>
            </div>
            {notifications.length > 0 && (
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: unread > 0 ? 'var(--cyan)' : 'var(--text-muted)' }}>
                  {unread}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Unread
                </div>
              </div>
            )}
          </div>

          {loadingNotifs ? (
            <div className="loader-wrap"><div className="spinner" /><span>Fetching notifications…</span></div>
          ) : notifications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◎</div>
              <p>No notifications for {emp.name}.</p>
            </div>
          ) : (
            <div>
              {notifications.map(n => (
                <div key={n.id} className="notif-item">
                  <div className={`notif-dot ${n.status === 'Read' ? 'read' : ''}`} />
                  <div style={{ flex: 1 }}>
                    <div className="notif-message">{n.message}</div>
                    <div className="notif-status">
                      <StatusBadge status={n.status} /> &nbsp;·&nbsp; ID #{n.id}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!selectedEmp && !loadingEmps && (
        <div className="empty-state" style={{ padding: '60px 20px' }}>
          <div className="empty-icon">◎</div>
          <p>Select an employee above to view their notifications.</p>
        </div>
      )}
    </div>
  );
}
