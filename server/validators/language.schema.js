import { z } from 'zod';

export const createLanguageSchema = z.object({
  name: z.string().trim()
    .min(2,  'Language name must be at least 2 characters.')
    .max(50, 'Language name cannot exceed 50 characters.'),
}).strict();

export const updateLanguageSchema = z.object({
  name:     z.string().trim()
    .min(2,  'Language name must be at least 2 characters.')
    .max(50, 'Language name cannot exceed 50 characters.')
    .optional(),
  isActive: z.boolean().optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: 'At least one field must be provided to update.' }
);