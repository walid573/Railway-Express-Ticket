import { Router } from 'express';
import { APIError } from 'better-auth/api';
import { jwtVerify, createRemoteJWKSet, type JWTPayload } from 'jose';

import { auth } from '../../config/auth';
import { authRateLimit } from '../../shared/middleware/rateLimit';
import { authMiddleware } from '../../shared/middleware/auth';
import { validate } from '../../shared/middleware/validation';
import { loginSchema, registerSchema } from '../../shared/validation/schemas';

const router = Router();

router.use(authRateLimit);

function errorCode(error: APIError): string | undefined {
  const body: unknown = error.body;
  if (typeof body !== 'object' || body === null) {
    return undefined;
  }
  const code = (body as Record<string, unknown>).code;
  return typeof code === 'string' ? code : undefined;
}

// POST /auth/register
router.post('/register', validate(registerSchema), async (req, res, next) => {
  const parsed = registerSchema.safeParse({ ...req.body });
  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request.',
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      },
    });
    return;
  }

  const { email, password } = parsed.data;

  try {
    // Better Auth requires a display name. The approved users document has no
    // name field, so the server supplies the email as a placeholder; the client
    // never controls this value. Confirm this mapping before release.
    const result = await auth.api.signUpEmail({
      body: {
        name: email,
        email,
        password,
      },
    });

    res.status(201).json({
      id: result.user.id,
      email: result.user.email,
      role: result.user.role,
      createdAt: result.user.createdAt,
      updatedAt: result.user.updatedAt,
    });
  } catch (error) {
    if (error instanceof APIError) {
      const code = errorCode(error);
      if (
        code === 'USER_ALREADY_EXISTS' ||
        code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' ||
        error.statusCode === 409
      ) {
        res.status(409).json({
          error: {
            code: 'DUPLICATE_EMAIL',
            message: 'An account with this email already exists.',
          },
        });
        return;
      }

      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request.',
        },
      });
      return;
    }

    next(error);
  }
});

// POST /auth/login
router.post('/login', validate(loginSchema), async (req, res, next) => {
  const parsed = loginSchema.safeParse({ ...req.body });
  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request.',
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      },
    });
    return;
  }

  const { email, password } = parsed.data;

  try {
    const session = await auth.api.signInEmail({ body: { email, password } });
    const token = await auth.api.getToken({
      headers: new Headers({ authorization: `Bearer ${session.token}` }),
    });

    res.json({ accessToken: token.token, tokenType: 'Bearer' });
  } catch (error) {
    if (error instanceof APIError) {
      // One generic message for every credential failure: no field hint.
      res.status(401).json({
        error: {
          code: 'UNAUTHENTICATED',
          message: 'We could not sign you in. Check your details and try again.',
        },
      });
      return;
    }

    next(error);
  }
});

// JWKS cache for JWT verification
let jwksCache: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJWKS(): ReturnType<typeof createRemoteJWKSet> {
  if (!jwksCache) {
    const jwksUrl = new URL('/api/auth/jwks', process.env.BETTER_AUTH_URL ?? 'http://localhost:5000').href;
    jwksCache = createRemoteJWKSet(new URL(jwksUrl));
  }
  return jwksCache;
}

interface AuthPayload extends JWTPayload {
  id: string;
  email: string;
  role: string;
  image?: string | null;
}

// GET /auth/me — returns authenticated user profile
router.get('/me', async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Authentication required.',
      },
    });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const issuer = process.env.JWT_ISSUER;
    const audience = process.env.JWT_AUDIENCE;

    if (!issuer || !audience) {
      res.status(500).json({
        error: {
          code: 'SERVER_ERROR',
          message: 'JWT issuer/audience not configured.',
        },
      });
      return;
    }

    const { payload } = await jwtVerify<AuthPayload>(token, getJWKS(), {
      issuer,
      audience,
    });

    if (!payload.id || !payload.email) {
      res.status(401).json({
        error: {
          code: 'UNAUTHENTICATED',
          message: 'Invalid token payload.',
        },
      });
      return;
    }

    // payload includes id, email, role, image from definePayload
    res.json({
      id: payload.id,
      email: payload.email,
      role: payload.role,
      image: payload.image ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'JWTExpired') {
      res.status(401).json({
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token has expired.',
        },
      });
      return;
    }
    if (error instanceof Error && (error.name === 'JWSSignatureVerificationFailed' || error.name === 'JWTInvalid')) {
      res.status(401).json({
        error: {
          code: 'UNAUTHENTICATED',
          message: 'Invalid token.',
        },
      });
      return;
    }
    next(error);
  }
});

export default router;
