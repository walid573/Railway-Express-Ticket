import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';

interface AuthPayload extends JWTPayload {
  id: string;
  email: string;
  role: string;
  image?: string | null;
}

// JWKS cache for JWT verification
let jwksCache: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJWKS(): ReturnType<typeof createRemoteJWKSet> {
  if (!jwksCache) {
    const baseURL = process.env.BETTER_AUTH_URL ?? 'http://localhost:5000';
    const jwksUrl = new URL('/api/auth/jwks', baseURL).href;
    jwksCache = createRemoteJWKSet(new URL(jwksUrl));
  }
  return jwksCache;
}

/**
 * Verify a JWT token and return the payload
 */
export async function verifyToken(token: string): Promise<AuthPayload | null> {
  try {
    const issuer = process.env.JWT_ISSUER;
    const audience = process.env.JWT_AUDIENCE;

    if (!issuer || !audience) {
      return null;
    }

    const { payload } = await jwtVerify<AuthPayload>(token, getJWKS(), {
      issuer,
      audience,
    });

    if (!payload.id || !payload.email) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}