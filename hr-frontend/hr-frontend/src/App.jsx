import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Shell from './components/Shell.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Employees from './pages/Employees.jsx';
import LeaveRequests from './pages/LeaveRequests.jsx';
import ApplyLeave from './pages/ApplyLeave.jsx';
import Notifications from './pages/Notifications.jsx';
import { ToastProvider } from './components/Toast.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<Shell />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="leave-requests" element={<LeaveRequests />} />
            <Route path="apply-leave" element={<ApplyLeave />} />
            <Route path="notifications" element={<Notifications />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
