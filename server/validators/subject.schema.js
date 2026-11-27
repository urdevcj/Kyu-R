import { z } from 'zod';

export const createSubjectSchema = z.object({
  name: z.string()
    .min(2,  'Subject name must be at least 2 characters.')
    .max(80, 'Subject name cannot exceed 80 characters.'),
}).strict();

export const updateSubjectSchema = z.object({
  name:     z.string()
    .min(2,  'Subject name must be at least 2 characters.')
    .max(80, 'Subject name cannot exceed 80 characters.')
    .optional(),
  isActive: z.boolean().optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: 'At least one field must be provided to update.' }
);