import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

export interface AdminRequest extends Request {
  adminEmail?: string;
}

/**
 * Middleware to verify admin access
 * Only users with email matching ADMIN_EMAIL environment variable can access admin routes
 */
export async function requireAdmin(req: AdminRequest, res: Response, next: NextFunction) {
  try {
    // Check if ADMIN_EMAIL is configured
    if (!ADMIN_EMAIL) {
      console.error('[Admin] ADMIN_EMAIL environment variable not set');
      return res.status(500).json({ 
        error: 'Admin system not configured',
        message: 'ADMIN_EMAIL environment variable is required'
      });
    }

    // Get authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.warn('[Admin] No authorization token provided');
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Authentication token required'
      });
    }

    const token = authHeader.replace('Bearer ', '');

    // Verify token and get user
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      console.warn('[Admin] Invalid or expired token');
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Invalid or expired authentication token'
      });
    }

    // Check if user email matches admin email
    if (user.email !== ADMIN_EMAIL) {
      console.warn(`[Admin] Access denied for ${user.email} - not admin`);
      return res.status(403).json({ 
        error: 'Forbidden',
        message: 'Admin access required'
      });
    }

    // Log admin access
    console.log(`[Admin] ${req.method} ${req.path} - ${user.email}`);

    // Attach admin email to request for use in routes
    req.adminEmail = user.email;

    next();
  } catch (err) {
    console.error('[Admin] Middleware error:', err);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to verify admin access'
    });
  }
}

/**
 * Helper function to check if an email is an admin (for use in route handlers)
 */
export function isAdmin(email: string): boolean {
  return email === ADMIN_EMAIL;
}
