import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAdmin } from '@/hooks/useAdmin';
import { useAuth } from '@/contexts/AuthContext';

interface AdminRouteProps {
  children: React.ReactNode;
}

/**
 * Component to protect admin routes
 * Redirects to /access-denied if user is not an admin
 * Shows nothing while auth is loading
 */
export function AdminRoute({ children }: AdminRouteProps) {
  const { isAdmin } = useAdmin();
  const { loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Wait for auth to finish loading
    if (loading) return;

    // Redirect if not admin
    if (!isAdmin) {
      setLocation('/access-denied');
    }
  }, [isAdmin, loading, setLocation]);

  // Don't render anything while loading or if not admin
  if (loading || !isAdmin) {
    return null;
  }

  return <>{children}</>;
}
