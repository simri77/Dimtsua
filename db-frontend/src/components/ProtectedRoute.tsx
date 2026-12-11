import { Navigate } from 'react-router-dom';
import { useAdminSession } from '../api/hooks';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { data: user, isLoading, error } = useAdminSession();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="text-fg-secondary">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="hv-card max-w-md w-full mx-4 text-center">
          <p className="text-red-600 mb-4">Failed to connect to admin API</p>
          <p className="text-fg-secondary text-sm">Ensure the backend is running on port 5001</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
