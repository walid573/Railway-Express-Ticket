import type { RequestHandler } from 'express';

// Placeholder: rate-limit policy is an open decision (D-16). No limits are
// invented here; the limiters will be configured when that decision is made.
export const authRateLimit: RequestHandler = (_req, _res, next) => {
  next();
};

export const apiRateLimit: RequestHandler = (_req, _res, next) => {
  next();
};
