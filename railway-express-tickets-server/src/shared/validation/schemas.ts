import { z } from 'zod';

const objectId = /^[a-fA-F0-9]{24}$/;

export const registerSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(8).max(128),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(1).max(128),
  })
  .strict();

export const bookingIdParamSchema = z.object({
  bookingId: z.string().regex(objectId),
});

export const createBookingSchema = z
  .object({
    journeyId: z.string().regex(objectId),
    seatNumber: z.number().int().min(1).max(100),
    passengerName: z.string().trim().min(1).max(120),
    passengerEmail: z.string().trim().toLowerCase().email().max(254),
  })
  .strict();

export const journeyIdParamSchema = z.object({
  journeyId: z.string().regex(objectId),
});

export const updateUserRoleSchema = z
  .object({
    id: z.string().regex(objectId),
    role: z.enum(['passenger', 'operator', 'admin']),
  })
  .strict();

export const paymentInitSchema = z
  .object({
    bookingIds: z.array(z.string().regex(objectId)).min(1).max(100),
  })
  .strict();
