import { z } from 'zod';

const passwordSchema = z.string().min(12).max(72).refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be no more than 72 UTF-8 bytes.');

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform(value => value.toLowerCase()),
  password: passwordSchema,
}).strict();

export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform(value => value.toLowerCase()),
  password: z.string().min(1).max(72),
}).strict();

export const createGroupSchema = z.object({ name: z.string().trim().min(2).max(80) }).strict();
export const joinGroupSchema = z.object({ inviteCode: z.string().trim().min(20).max(128) }).strict();
