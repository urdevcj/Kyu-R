import { z } from 'zod';

export const updateProfileSchema = z.object({
  displayName: z.string()
    .min(1,  'Display name is required.')
    .max(50, 'Display name cannot exceed 50 characters.')
    .optional(),
  bio:         z.string()
    .max(160, 'Bio cannot exceed 160 characters.')
    .optional(),
  avatarUrl:   z.string()
    .url('Avatar URL must be a valid URL.')
    .max(2048, 'Avatar URL cannot exceed 2048 characters.')
    .refine((value) => {
      try {
        return new URL(value).protocol === 'https:';
      } catch {
        return false;
      }
    }, 'Avatar URL must use HTTPS.')
    .optional(),
  profileVisibility: z.enum(['public', 'private']).optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: 'At least one field must be provided to update.' }
);
export const changeUsernameSchema = z.object({
  username: z.string()
    .trim()
    .min(3, 'Username must be at least 3 characters.')
    .max(30, 'Username cannot exceed 30 characters.')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username may only contain letters, numbers, underscores, and hyphens.'),
}).strict();
