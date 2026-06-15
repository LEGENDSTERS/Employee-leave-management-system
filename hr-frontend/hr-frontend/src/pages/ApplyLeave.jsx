import { useEffect, useState } from 'react';
import { getEmployees, createLeaveRequest } from '../services/api.js';
import { useToast } from '../components/Toast.jsx';
import { useNavigate } from 'react-router-dom';

const LEAVE_TYPES = ['Annual Leave', 'Sick Leave', 'Casual Leave', 'Maternity Leave', 'Paternity Leave', 'Unpaid Leave', 'Emergency Leave'];

const EMPTY = {
  employee_id: '',
  leave_type: '',
  start_date: '',
  end_date: '',
  reason: '',
};

function calcDays(start, end) {
  if (!start || !end) return 0;
  const s = new Date(start), e = new Date(end);
  if (e < s) return 0;
  return Math.round((e - s) / 86400000) + 1;
}

export default function ApplyLeave() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm]           = useState(EMPTY);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const toast   = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    getEmployees()
      .then(setEmployees)
      .catch(e => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const days = calcDays(form.start_date, form.end_date);

  const selectedEmp = employees.find(e => String(e.id) === String(form.employee_id));

  const handleSubmit = async () => {
    if (!form.employee_id || !form.leave_type || !form.start_date || !form.end_date || !form.reason.trim()) {
      toast('Please fill in all required fields.', 'error');
      return;
    }
    if (days <= 0) {
      toast('End date must be on or after start date.', 'error');
      return;
    }
    setSaving(true);
    try {
      await createLeaveRequest({ ...form, employee_id: Number(form.employee_id) });
      toast('Leave request submitted successfully!');
      setForm(EMPTY);
      setTimeout(() => navigate('/leave-requests'), 800);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 680 }}>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Apply for Leave</h1>
          <p>Submit a new leave request for review</p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loader-wrap"><div className="spinner" /><span>Loading employees…</span></div>
        ) : (
          <>
            {/* Employee selector */}
            <div className="form-group">
              <label>Employee *</label>
              <select name="employee_id" value={form.employee_id} onChange={handleChange}>
                <option value="">— Select an employee —</option>
                {employees.map(e => (
                  <option key={e.id} value={e.id}>{e.name} · {e.department || 'No dept'}</option>
                ))}
              </select>
            </div>

            {/* Employee info pill */}
            {selectedEmp && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 14,
                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px 16px', marginBottom: 20
              }}>
                <div className="avatar">{selectedEmp.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{selectedEmp.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedEmp.role} · {selectedEmp.department}</div>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Leave Balance</div>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)', fontWeight: 700, fontSize: 18 }}>
                    {selectedEmp.leave_balance ?? 0}
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}> days</span>
                  </div>
                </div>
              </div>
            )}

            {/* Leave type */}
            <div className="form-group">
              <label>Leave Type *</label>
              <select name="leave_type" value={form.leave_type} onChange={handleChange}>
                <option value="">— Select leave type —</option>
                {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Dates */}
            <div className="form-row">
              <div className="form-group">
                <label>Start Date *</label>
                <input type="date" name="start_date" value={form.start_date} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>End Date *</label>
                <input type="date" name="end_date" value={form.end_date} onChange={handleChange} min={form.start_date} />
              </div>
            </div>

            {/* Days preview */}
            {days > 0 && (
              <div style={{
                background: 'rgba(0,212,255,0.07)', border: '1px solid var(--border-mid)',
                borderRadius: 'var(--radius-sm)', padding: '10px 16px', marginBottom: 18,
                display: 'flex', alignItems: 'center', gap: 10
              }}>
                <span style={{ color: 'var(--cyan)', fontSize: 20, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{days}</span>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  calendar day{days !== 1 ? 's' : ''} requested
                  {selectedEmp && days > (selectedEmp.leave_balance ?? 0) && (
                    <span style={{ color: 'var(--red)', marginLeft: 8 }}>⚠ Exceeds balance</span>
                  )}
                </span>
              </div>
            )}

            {/* Reason */}
            <div className="form-group">
              <label>Reason *</label>
              <textarea
                name="reason"
                rows={4}
                placeholder="Briefly describe the reason for this leave request…"
                value={form.reason}
                onChange={handleChange}
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8 }}>
              <button className="btn btn-ghost" onClick={() => setForm(EMPTY)}>Clear</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Submitting…' : '⊕ Submit Request'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
