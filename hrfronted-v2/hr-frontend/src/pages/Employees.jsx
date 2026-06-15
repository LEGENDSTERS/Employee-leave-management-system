import { useEffect, useState } from 'react';
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from '../services/api.js';
import Modal from '../components/Modal.jsx';
import { useToast } from '../components/Toast.jsx';

const EMPTY_FORM = { name: '', email: '', department: '', role: '', leave_balance: 0 };

function initials(name) {
  return name ? name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?';
}

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [filtered, setFiltered]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [modal, setModal]         = useState(null); // null | 'add' | 'edit' | 'delete'
  const [selected, setSelected]   = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    getEmployees()
      .then(d => { setEmployees(d); setFiltered(d); })
      .catch(e => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(employees.filter(e =>
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      (e.department || '').toLowerCase().includes(q) ||
      (e.role || '').toLowerCase().includes(q)
    ));
  }, [search, employees]);

  const openAdd  = () => { setForm(EMPTY_FORM); setSelected(null); setModal('add'); };
  const openEdit = (emp) => { setForm({ name: emp.name, email: emp.email, department: emp.department || '', role: emp.role || '', leave_balance: emp.leave_balance ?? 0 }); setSelected(emp); setModal('edit'); };
  const openDel  = (emp) => { setSelected(emp); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, leave_balance: Number(form.leave_balance) };
      if (modal === 'add') {
        await createEmployee(payload);
        toast('Employee created successfully');
      } else {
        await updateEmployee(selected.id, payload);
        toast('Employee updated');
      }
      load();
      closeModal();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await deleteEmployee(selected.id);
      toast('Employee removed');
      load();
      closeModal();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Employees</h1>
          <p>{employees.length} total team members</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="search-bar">
            <span style={{ color: 'var(--text-muted)' }}>⌕</span>
            <input
              placeholder="Search name, email, role…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={openAdd}>⊕ Add Employee</button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loader-wrap"><div className="spinner" /><span>Loading…</span></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">◈</div>
            <p>No employees found.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Leave Balance</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(emp => (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar avatar-sm">{initials(emp.name)}</div>
                        <span style={{ fontWeight: 500 }}>{emp.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{emp.email}</td>
                    <td>{emp.department || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td>{emp.role || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>{emp.leave_balance ?? 0}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 11 }}> days</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(emp)}>✎ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => openDel(emp)}>✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal
          title={<><span style={{ color: 'var(--cyan)' }}>◈</span> {modal === 'add' ? 'New Employee' : 'Edit Employee'}</>}
          onClose={closeModal}
          footer={
            <>
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : (modal === 'add' ? 'Create Employee' : 'Save Changes')}
              </button>
            </>
          }
        >
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Enter employee name" />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="abc@gmail.com" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Department</label>
              <input name="department" value={form.department} onChange={handleChange} placeholder="Engineering" />
            </div>
            <div className="form-group">
              <label>Role</label>
              <input name="role" value={form.role} onChange={handleChange} placeholder="Senior Engineer" />
            </div>
          </div>
          <div className="form-group">
            <label>Leave Balance (days)</label>
            <input name="leave_balance" type="number" min="0" value={form.leave_balance} onChange={handleChange} />
          </div>
        </Modal>
      )}

      {/* Delete Confirm Modal */}
      {modal === 'delete' && (
        <Modal
          title={<><span style={{ color: 'var(--red)' }}>⚠</span> Remove Employee</>}
          onClose={closeModal}
          footer={
            <>
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
                {saving ? 'Removing…' : 'Remove Employee'}
              </button>
            </>
          }
        >
          <p className="confirm-text">
            Are you sure you want to remove <strong style={{ color: 'var(--text-primary)' }}>{selected?.name}</strong>?
            This action cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  );
}
