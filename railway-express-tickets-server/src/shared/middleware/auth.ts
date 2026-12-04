import type { RequestHandler } from 'express';
import { ObjectId } from 'mongodb';
import { UserRole } from '../types/index.js';
import { verifyToken } from '../utils/jwt.js';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: UserRole;
      };
    }
  }
}

/**
 * JWT Authentication middleware
 * Verifies the Bearer token and attaches user to request
 */
export function authMiddleware(): RequestHandler {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const token = authHeader.slice(7); // Remove 'Bearer '
      const payload = await verifyToken(token);

      if (!payload) {
        res.status(401).json({
          error: {
            code: 'INVALID_TOKEN',
            message: 'Invalid or expired token',
          },
        });
        return;
      }

      req.user = {
        id: payload.id,
        email: payload.email,
        role: payload.role as UserRole,
      };

      next();
    } catch (error) {
      res.status(401).json({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid token',
        },
      });
    }
  };
}

/**
 * Role-based authorization middleware
 * Requires user to have one of the specified roles
 */
export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHENTICATED',
          message: 'Authentication required',
        },
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions',
        },
      });
      return;
    }

    next();
  };
}

/**
 * Ownership check middleware
 * Ensures the user owns the resource (journey/train)
 * Expects req.params.id to contain the journey ID
 */
export function requireOwnership(): RequestHandler {
  return async (req, res, next) => {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHENTICATED',
          message: 'Authentication required',
        },
      });
      return;
    }

    // Admins can access everything
    if (req.user.role === UserRole.ADMIN) {
      next();
      return;
    }

    // For operators, check ownership
    const journeyId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!journeyId) {
      res.status(400).json({
        error: {
          code: 'BAD_REQUEST',
          message: 'Resource ID required',
        },
      });
      return;
    }

    // Import dynamically to avoid circular dependency
    const { journeyCollection } = await import('../../modules/journeys/journeys.model.js');

    const journey = await journeyCollection.findOne({ _id: new ObjectId(journeyId) });

    if (!journey) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Journey not found',
        },
      });
      return;
    }

    if (journey.createdBy.toString() !== req.user.id) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You can only modify your own journeys',
        },
      });
      return;
    }

    next();
  };
}