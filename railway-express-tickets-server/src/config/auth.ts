import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { betterAuth } from 'better-auth';
import { bearer, jwt } from 'better-auth/plugins';
import { ObjectId } from 'mongodb';

import { db, mongoClient } from './db';

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

const baseURL = required('BETTER_AUTH_URL');

export const auth = betterAuth({
  baseURL,
  secret: required('BETTER_AUTH_SECRET'),
  database: mongodbAdapter(db, { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: false,
  },
  user: {
    modelName: 'users',
    additionalFields: {
      role: {
        type: ['passenger', 'operator', 'admin'],
        required: true,
        defaultValue: 'passenger',
        input: false,
        returned: true,
      },
    },
  },
  advanced: {
    database: {
      generateId: () => new ObjectId().toHexString(),
    },
  },
  plugins: [
    bearer(),
    jwt({
      jwt: {
        // JWT issuer/audience/expiry default to the server's own base URL so
        // the app runs without extra config. Override via env when a specific
        // JWT policy is approved (D-23).
        issuer: process.env.JWT_ISSUER ?? baseURL,
        audience: process.env.JWT_AUDIENCE ?? baseURL,
        expirationTime: process.env.JWT_EXPIRES_IN ?? '7d',
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role:
            typeof user.role === 'string' ? user.role : 'passenger',
          image: user.image ?? null,
        }),
      },
    }),
  ],
});
