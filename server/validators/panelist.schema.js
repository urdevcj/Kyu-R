import { z } from 'zod';

export const assignPanelistSchema = z.object({
  userId: z.string().min(1, 'User ID is required.'),
}).strict();

export const revokePanelistSchema = z.object({
  userId: z.string().min(1, 'User ID is required.'),
}).strict();