import { z } from 'zod';

export const inviteCollaboratorSchema = z.object({
  userId: z.string().min(1, 'User ID is required.'),
}).strict();

export const removeCollaboratorSchema = z.object({
  userId: z.string().min(1, 'User ID is required.'),
}).strict();

export const transferOwnershipSchema = z.object({
  userId: z.string().min(1, 'User ID is required.'),
}).strict();