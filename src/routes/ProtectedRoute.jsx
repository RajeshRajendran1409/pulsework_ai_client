import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-sm font-medium text-slate-500">Loading workspace...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="bg-white rounded-xl border border-rose-200 p-8 max-w-lg mx-auto mt-10 text-center">
        <h2 className="text-lg font-semibold text-rose-700">403 — Access Forbidden</h2>
        <p className="mt-2 text-sm text-slate-600">
          Administrative privileges are required to view this resource.
        </p>
      </div>
    );
  }

  return children;
}
