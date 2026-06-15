const BASE_URL = 'http://localhost:8000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

// Dashboard
export const getDashboard = () => request('/dashboard/');

// Employees
export const getEmployees = () => request('/employees/');
export const createEmployee = (data) => request('/employees/', { method: 'POST', body: JSON.stringify(data) });
export const updateEmployee = (id, data) => request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteEmployee = (id) => request(`/employees/${id}`, { method: 'DELETE' });

// Leave Requests
export const getLeaveRequests = () => request('/leave-requests/');
export const createLeaveRequest = (data) => request('/leave-requests/', { method: 'POST', body: JSON.stringify(data) });
export const approveLeave = (id) => request(`/leave-requests/${id}/approve`, { method: 'PUT' });
export const rejectLeave = (id) => request(`/leave-requests/${id}/reject`, { method: 'PUT' });
export const cancelLeave = (id, data) => request(`/leave-requests/${id}/cancel`, { method: 'PUT', body: JSON.stringify(data) });

// Notifications
export const getNotifications    = (employeeId) => request(`/employees/${employeeId}/notifications`);
export const markNotificationRead = (id)         => request(`/notifications/${id}/read`, { method: 'PUT' });

// Auth
export const login = (data) => request('/users/login', { method: 'POST', body: JSON.stringify(data) });

// Audit Logs
export const getAuditLogs = () => request('/audit-logs/');

export const generateLeaveSuggestion = (prompt) =>
  request('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ prompt })
  });
export const getAdminInsights = () => request('/ai/admin-insights');  
export const analyzeLeaveRequest = (id) =>
  request(`/ai/analyze-request/${id}`);