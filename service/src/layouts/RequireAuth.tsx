import { Navigate, Outlet } from 'react-router';

import Loader from '../components/Loader/Loader';
import { useAuth } from '../hooks/useAuth';

// защита маршрутов только для авторизованных пользователей
export default function RequireAuth() {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/" replace />;
  return <Outlet />;
}
