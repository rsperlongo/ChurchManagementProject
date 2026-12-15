import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../providers/useAuth';
import { canAccessRoute } from './route-permissions';
import { LoadingScreen } from '../../shared/ui/LoadingScreen';

export function ProtectedRoute() {
  const { session, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingScreen />;
  if (!session)
    return <Navigate to="/login" replace state={{ from: location }} />;
  if (!canAccessRoute(location.pathname, session.user.role)) {
    return <Navigate to="/acesso-negado" replace />;
  }
  return <Outlet />;
}
