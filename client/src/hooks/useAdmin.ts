import { useAuth } from '@/contexts/AuthContext';

const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL;

/**
 * Hook to check if the current user has admin access
 * Admin access is granted only if the user's email matches the ADMIN_EMAIL environment variable
 */
export function useAdmin() {
  const { user } = useAuth();

  const isAdmin = user?.email === ADMIN_EMAIL;

  return {
    isAdmin,
    adminEmail: ADMIN_EMAIL,
  };
}
