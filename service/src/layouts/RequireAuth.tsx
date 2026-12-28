import { Navigate, Outlet } from 'react-router';

import { useAuth } from '../hooks/useAuth';

import Loader from '../components/Loader/Loader';

// Protected routes (App)
export default function RequireAuth() {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/" replace />;

  return <Outlet />;
}
