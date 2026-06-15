import { useEffect, useState } from 'react';
import { getLeaveRequests, cancelLeave } from '../services/api.js';
import { getUser } from '../services/auth.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Modal from '../components/Modal.jsx';
import { useToast } from '../components/Toast.jsx';

export default function MyLeaveRequests() {
  const user = getUser();
  const [requests, setRequests]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [modal, setModal]               = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [saving, setSaving]             = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    getLeaveRequests()
      .then(all => setRequests(all.filter(r => r.employee_id === user?.employee_id)))
      .catch(e => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async () => {
    if (!cancelReason.trim()) return;
    setSaving(true);
    try {
      await cancelLeave(modal.id, { employee_id: user.employee_id, cancel_reason: cancelReason });
      toast('Leave request cancelled.');
      load();
      setModal(null);
      setCancelReason('');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const pending  = requests.filter(r => r.status === 'Pending').length;
  const approved = requests.filter(r => r.status === 'Approved').length;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>My Leave Requests</h1>
          <p>{pending} pending · {approved} approved</p>
        </div>
      </div>

      {/* Summary tiles */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total',     value: requests.length,                              accent: 'var(--cyan)' },
          { label: 'Pending',   value: pending,                                      accent: 'var(--amber)' },
          { label: 'Approved',  value: approved,                                     accent: 'var(--green)' },
          { label: 'Rejected',  value: requests.filter(r=>r.status==='Rejected').length, accent: 'var(--red)' },
        ].map(s => (
          <div key={s.label} className="stat-tile" style={{ '--accent': s.accent }}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loader-wrap"><div className="spinner" /><span>Loading your requests…</span></div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⊞</div>
            <p>You have no leave requests yet.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Req ID</th>
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(req => (
                  <tr key={req.id}>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>#{req.id}</td>
                    <td>
                      <span style={{
                        background: 'rgba(0,212,255,0.1)', color: 'var(--cyan)',
                        padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600,
                      }}>
                        {req.leave_type}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{req.start_date}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{req.end_date}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>{req.total_days ?? '—'}</td>
                    <td style={{ maxWidth: 200, color: 'var(--text-secondary)', fontSize: 12 }}>
                      <span title={req.reason}>
                        {req.reason ? (req.reason.length > 45 ? req.reason.slice(0, 45) + '…' : req.reason) : '—'}
                      </span>
                    </td>
                    <td><StatusBadge status={req.status} /></td>
                    <td style={{ textAlign: 'right' }}>
                      {req.status === 'Pending' ? (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => { setCancelReason(''); setModal(req); }}
                        >
                          Cancel
                        </button>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <Modal
          title={<><span style={{ color: 'var(--amber)' }}>⊘</span> Cancel Request #{modal.id}</>}
          onClose={() => setModal(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Back</button>
              <button
                className="btn btn-danger"
                onClick={handleCancel}
                disabled={saving || !cancelReason.trim()}
              >
                {saving ? 'Cancelling…' : 'Confirm Cancel'}
              </button>
            </>
          }
        >
          <p className="confirm-text" style={{ marginBottom: 16 }}>
            You are cancelling your <strong style={{ color: 'var(--cyan)' }}>{modal.leave_type}</strong> request
            from <strong style={{ color: 'var(--text-primary)' }}>{modal.start_date}</strong> to{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{modal.end_date}</strong>.
          </p>
          <div className="form-group">
            <label>Reason for Cancellation</label>
            <textarea
              rows={3}
              placeholder="Why are you cancelling this request?…"
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              style={{ resize: 'vertical' }}
              autoFocus
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
