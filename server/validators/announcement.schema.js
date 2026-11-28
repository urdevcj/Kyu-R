import { z } from 'zod';

const title = z.string()
  .trim()
  .min(3, 'Title must be at least 3 characters.')
  .max(120, 'Title cannot exceed 120 characters.');

const body = z.string()
  .trim()
  .min(1, 'Announcement content is required.')
  .max(10000, 'Announcement content cannot exceed 10,000 characters.');

const audience = z.enum(['all', 'students', 'teachers']);
const status = z.enum(['draft', 'published', 'archived']);
const expiresAt = z.string().datetime({ offset: true }).nullable();

export const createAnnouncementSchema = z.object({
  title,
  body,
  audience,
  status: status.default('draft'),
  isPinned: z.boolean().default(false),
  expiresAt: expiresAt.optional().default(null),
}).strict();

export const updateAnnouncementSchema = z.object({
  title: title.optional(),
  body: body.optional(),
  audience: audience.optional(),
  status: status.optional(),
  isPinned: z.boolean().optional(),
  expiresAt: expiresAt.optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided.' }
);

export const createAnnouncementCommentSchema = z.object({
  body: z.string()
    .trim()
    .min(1, 'Comment cannot be empty.')
    .max(2000, 'Comment cannot exceed 2,000 characters.'),
}).strict();
