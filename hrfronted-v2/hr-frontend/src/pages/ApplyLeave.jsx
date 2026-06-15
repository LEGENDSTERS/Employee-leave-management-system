import { useEffect, useState } from 'react';
import {
  getEmployees,
  createLeaveRequest,
  generateLeaveSuggestion
} from '../services/api.js';
import { getUser } from '../services/auth.js';
import { useToast } from '../components/Toast.jsx';
import { useNavigate } from 'react-router-dom';

const LEAVE_TYPES = ['Annual Leave', 'Sick Leave', 'Casual Leave', 'Maternity Leave', 'Paternity Leave', 'Unpaid Leave', 'Emergency Leave'];

const EMPTY_FORM = { leave_type: '', start_date: '', end_date: '', reason: '' };

function calcDays(start, end) {
  if (!start || !end) return 0;
  const s = new Date(start), e = new Date(end);
  if (e < s) return 0;
  return Math.round((e - s) / 86400000) + 1;
}

export default function ApplyLeave() {
  const user = getUser();
  const [empData, setEmpData] = useState(null);
  const [form, setForm]       = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
const [aiLoading, setAiLoading] = useState(false);
  const toast    = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?.employee_id) { setLoading(false); return; }
    getEmployees()
      .then(emps => {
        const found = emps.find(e => e.id === user.employee_id);
        setEmpData(found || null);
      })
      .catch(() => {}) // non-critical; proceed without balance info
      .finally(() => setLoading(false));
  }, []);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const days = calcDays(form.start_date, form.end_date);

  const handleAISuggestion = async () => {

  if (!aiPrompt.trim()) {
    toast('Describe your situation first.', 'error');
    return;
  }

  setAiLoading(true);

  try {

    const response = await generateLeaveSuggestion(aiPrompt);

    const aiData = JSON.parse(response.reply);

    setForm(prev => ({
      ...prev,
      leave_type: aiData.leave_type,
      reason: aiData.reason
    }));

    toast('AI suggestion generated.');

  } catch (error) {

    toast('Failed to generate AI suggestion.', 'error');

  } finally {

    setAiLoading(false);

  }
};

  const handleSubmit = async () => {
    if (!form.leave_type || !form.start_date || !form.end_date || !form.reason.trim()) {
      toast('Please fill in all required fields.', 'error');
      return;
    }
    if (days <= 0) {
      toast('End date must be on or after start date.', 'error');
      return;
    }
    setSaving(true);
    try {
      await createLeaveRequest({ ...form, employee_id: user.employee_id });
      toast('Leave request submitted!');
      setForm(EMPTY_FORM);
      setTimeout(() => navigate('/my-leave-requests'), 800);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loader-wrap"><div className="spinner" /><span>Loading…</span></div>;

  return (
    <div style={{ maxWidth: 680 }}>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Apply for Leave</h1>
          <p>Submit a new leave request for review</p>
        </div>
      </div>

      <div className="card">
        {/* Employee identity pill — read-only */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 14,
          background: 'var(--bg-surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', padding: '12px 16px', marginBottom: 22,
        }}>
          <div className="avatar">
            {empData ? empData.name.split(' ').map(w => w[0]).join('').slice(0, 2) : user?.username?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{empData?.name || user?.username}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {empData ? `${empData.role} · ${empData.department}` : `Employee #${user?.employee_id}`}
            </div>
          </div>
          {empData && (
            <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Leave Balance</div>
              <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)', fontWeight: 700, fontSize: 18 }}>
                {empData.leave_balance ?? 0}
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}> days</span>
              </div>
            </div>
          )}
                </div>

        {/* AI Leave Assistant */}
        <div className="form-group">
          <label>🤖 Describe Your Situation</label>

          <textarea
            rows={3}
            placeholder="Example: Family wedding next week"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            style={{ resize: 'vertical' }}
          />

          <button
            className="btn btn-primary"
            style={{ marginTop: '10px' }}
            onClick={handleAISuggestion}
            disabled={aiLoading}
          >
            {aiLoading ? 'Generating...' : '🤖 Suggest Leave'}
          </button>
        </div>

        <div className="form-group">
          <label>Leave Type *</label>
          <select name="leave_type" value={form.leave_type} onChange={handleChange}>
            <option value="">— Select leave type —</option>
            {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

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

        {days > 0 && (
          <div style={{
            background: 'rgba(0,212,255,0.07)', border: '1px solid var(--border-mid)',
            borderRadius: 'var(--radius-sm)', padding: '10px 16px', marginBottom: 18,
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{ color: 'var(--cyan)', fontSize: 20, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{days}</span>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              calendar day{days !== 1 ? 's' : ''} requested
              {empData && days > (empData.leave_balance ?? 0) && (
                <span style={{ color: 'var(--red)', marginLeft: 8 }}>⚠ Exceeds your balance</span>
              )}
            </span>
          </div>
        )}

        <div className="form-group">
          <label>Reason *</label>
          <textarea
            name="reason"
            rows={4}
            placeholder="Briefly describe the reason for your leave…"
            value={form.reason}
            onChange={handleChange}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8 }}>
          <button className="btn btn-ghost" onClick={() => setForm(EMPTY_FORM)}>Clear</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Submitting…' : '⊕ Submit Request'}
          </button>
        </div>
      </div>
    </div>
  );
}
