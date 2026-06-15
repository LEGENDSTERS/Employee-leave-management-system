import { Navigate } from 'react-router-dom';
import { getUser } from '../services/auth.js';

/**
 * allowedRoles: array of roles allowed to access this route.
 * If omitted, any authenticated user is allowed.
 * redirect: where to send role-mismatched users (defaults to their home page).
 */
export default function ProtectedRoute({ children, allowedRoles, redirect }) {
  const user = getUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = redirect || (user.role === 'admin' ? '/dashboard' : '/apply-leave');
    return <Navigate to={fallback} replace />;
  }

  return children;
}
