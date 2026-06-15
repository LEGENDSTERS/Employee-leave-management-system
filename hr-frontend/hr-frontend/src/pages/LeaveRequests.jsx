import { useEffect, useState } from 'react';
import { getLeaveRequests, getEmployees, approveLeave, rejectLeave, cancelLeave } from '../services/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Modal from '../components/Modal.jsx';
import { useToast } from '../components/Toast.jsx';

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'];

export default function LeaveRequests() {
  const [requests, setRequests]   = useState([]);
  const [employees, setEmployees] = useState({});
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('All');
  const [modal, setModal]         = useState(null); // {type, req}
  const [cancelReason, setCancelReason] = useState('');
  const [saving, setSaving]       = useState(false);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [reqs, emps] = await Promise.all([getLeaveRequests(), getEmployees()]);
      const empMap = Object.fromEntries(emps.map(e => [e.id, e]));
      setRequests(reqs);
      setEmployees(empMap);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const visible = filter === 'All' ? requests : requests.filter(r => r.status === filter);

  const action = async (fn, successMsg) => {
    setSaving(true);
    try {
      await fn();
      toast(successMsg);
      await load();
      setModal(null);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = (req) => action(() => approveLeave(req.id), 'Leave approved');
  const handleReject  = (req) => action(() => rejectLeave(req.id), 'Leave rejected');
  const handleCancel  = async () => {
    const req = modal.req;
    await action(
      () => cancelLeave(req.id, { employee_id: req.employee_id, cancel_reason: cancelReason }),
      'Leave cancelled'
    );
    setCancelReason('');
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Leave Requests</h1>
          <p>{requests.filter(r => r.status === 'Pending').length} pending review</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
          >
            {f}
            {f !== 'All' && (
              <span style={{ marginLeft: 4, opacity: 0.7 }}>
                {requests.filter(r => r.status === f).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loader-wrap"><div className="spinner" /><span>Loading…</span></div>
        ) : visible.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⊞</div>
            <p>No {filter !== 'All' ? filter.toLowerCase() : ''} leave requests.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Employee</th>
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map(req => {
                  const emp = employees[req.employee_id];
                  return (
                    <tr key={req.id}>
                      <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>#{req.id}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="avatar avatar-sm">
                            {emp ? emp.name.split(' ').map(w => w[0]).join('').slice(0,2) : '?'}
                          </div>
                          <span style={{ fontWeight: 500, fontSize: 13 }}>
                            {emp ? emp.name : `Employee #${req.employee_id}`}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span style={{ background: 'rgba(0,212,255,0.1)', color: 'var(--cyan)', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 }}>
                          {req.leave_type}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{req.start_date}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{req.end_date}</td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>{req.total_days ?? '—'}</span>
                      </td>
                      <td style={{ maxWidth: 180, color: 'var(--text-secondary)', fontSize: 12 }}>
                        <span title={req.reason}>{req.reason ? (req.reason.length > 40 ? req.reason.slice(0, 40) + '…' : req.reason) : '—'}</span>
                      </td>
                      <td><StatusBadge status={req.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: 5, justifyContent: 'flex-end' }}>
                          {req.status === 'Pending' && (
                            <>
                              <button className="btn btn-success btn-sm" onClick={() => handleApprove(req)}>✓</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleReject(req)}>✕</button>
                            </>
                          )}
                          {(req.status === 'Pending' || req.status === 'Approved') && (
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => { setCancelReason(''); setModal({ type: 'cancel', req }); }}
                            >
                              Cancel
                            </button>
                          )}
                          {req.status !== 'Pending' && req.status !== 'Approved' && (
                            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      {modal?.type === 'cancel' && (
        <Modal
          title={<><span style={{ color: 'var(--amber)' }}>⊘</span> Cancel Leave Request</>}
          onClose={() => setModal(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Back</button>
              <button className="btn btn-danger" onClick={handleCancel} disabled={saving || !cancelReason.trim()}>
                {saving ? 'Cancelling…' : 'Confirm Cancel'}
              </button>
            </>
          }
        >
          <p className="confirm-text" style={{ marginBottom: 16 }}>
            Cancelling leave request <strong style={{ color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>#{modal.req.id}</strong> for{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{employees[modal.req.employee_id]?.name ?? 'this employee'}</strong>.
          </p>
          <div className="form-group">
            <label>Cancellation Reason</label>
            <textarea
              rows={3}
              placeholder="Provide a reason for cancellation…"
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
