import { z } from 'zod';

export const registerSchema = z.object({
  username:    z.string()
    .min(3,  'Username must be at least 3 characters.')
    .max(30, 'Username cannot exceed 30 characters.')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, digits, underscores, and hyphens.'),
  displayName: z.string()
    .min(1,  'Display name is required.')
    .max(50, 'Display name cannot exceed 50 characters.'),
  email:       z.string()
    .email('A valid email address is required.'),
}).strict();

export const tokenSchema = z.object({
  token: z.string().min(1, 'Token is required.'),
}).strict();    