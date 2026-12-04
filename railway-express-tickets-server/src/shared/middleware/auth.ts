import type { RequestHandler } from 'express';

import type { UserRole } from '../types/index.js';

// Placeholder: JWT verification and role derivation belong to the dedicated
// auth-middleware step. Protected routes remain explicitly unimplemented.
export function authMiddleware(): RequestHandler {
  return (_req, res) => {
    res.status(501).json({
      error: {
        code: 'NOT_IMPLEMENTED',
        message: 'Authentication middleware not yet implemented',
      },
    });
  };
}

export function requireRole(..._roles: UserRole[]): RequestHandler {
  return (_req, res) => {
    res.status(501).json({
      error: {
        code: 'NOT_IMPLEMENTED',
        message: 'Role middleware not yet implemented',
      },
    });
  };
}
