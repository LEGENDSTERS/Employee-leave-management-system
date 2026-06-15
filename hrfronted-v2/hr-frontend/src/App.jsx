import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Shell            from './components/Shell.jsx';
import ProtectedRoute   from './components/ProtectedRoute.jsx';
import { ToastProvider } from './components/Toast.jsx';

import Login            from './pages/Login.jsx';
import Dashboard        from './pages/Dashboard.jsx';
import Employees        from './pages/Employees.jsx';
import LeaveRequests    from './pages/LeaveRequests.jsx';
import ApplyLeave       from './pages/ApplyLeave.jsx';
import MyLeaveRequests  from './pages/MyLeaveRequests.jsx';
import Notifications    from './pages/Notifications.jsx';
import AuditLogs        from './pages/AuditLogs.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />

          {/* Protected shell */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Shell />
              </ProtectedRoute>
            }
          >
            {/* Default redirect by role is handled by ProtectedRoute on /login */}
            <Route index element={<Navigate to="/dashboard" replace />} />

            {/* Admin-only pages */}
            <Route
              path="dashboard"
              element={<ProtectedRoute allowedRoles={['admin']}><Dashboard /></ProtectedRoute>}
            />
            <Route
              path="employees"
              element={<ProtectedRoute allowedRoles={['admin']}><Employees /></ProtectedRoute>}
            />
            <Route
              path="leave-requests"
              element={<ProtectedRoute allowedRoles={['admin']}><LeaveRequests /></ProtectedRoute>}
            />
            <Route
              path="audit-logs"
              element={<ProtectedRoute allowedRoles={['admin']}><AuditLogs /></ProtectedRoute>}
            />

            {/* Employee-only pages */}
            <Route
              path="apply-leave"
              element={<ProtectedRoute allowedRoles={['employee']}><ApplyLeave /></ProtectedRoute>}
            />
            <Route
              path="my-leave-requests"
              element={<ProtectedRoute allowedRoles={['employee']}><MyLeaveRequests /></ProtectedRoute>}
            />

            {/* Shared */}
            <Route
  path="notifications"
  element={
    <ProtectedRoute allowedRoles={['employee']}>
      <Notifications />
    </ProtectedRoute>
  }
/>
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
