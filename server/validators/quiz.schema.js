import { z } from 'zod';

const quizStatusValues = ['draft', 'published', 'unpublished'];
const difficultyValues  = ['Easy', 'Medium', 'Hard', 'Expert'];

export const createQuizSchema = z.object({
  title:       z.string()
    .min(3,   'Title must be at least 3 characters.')
    .max(100, 'Title cannot exceed 100 characters.'),
  description: z.string()
    .max(500, 'Description cannot exceed 500 characters.')
    .optional(),
  subjectId:   z.number()
    .int('Subject ID must be an integer.')
    .positive('Subject ID must be a positive number.'),
  difficulty:  z.enum(difficultyValues, {
    errorMap: () => ({ message: 'Difficulty must be Easy, Medium, Hard, or Expert.' }),
  }),
  languageIds: z.array(
    z.number().int().positive()
  ).min(1, 'At least one language must be selected.').refine(
    (ids) => new Set(ids).size === ids.length,
    'Duplicate languages are not allowed.'
  ),
}).strict();

export const updateQuizSchema = z.object({
  title:       z.string()
    .min(3,   'Title must be at least 3 characters.')
    .max(100, 'Title cannot exceed 100 characters.')
    .optional(),
  description: z.string()
    .max(500, 'Description cannot exceed 500 characters.')
    .optional(),
  subjectId:   z.number()
    .int('Subject ID must be an integer.')
    .positive('Subject ID must be a positive number.')
    .optional(),
  difficulty:  z.enum(difficultyValues, {
    errorMap: () => ({ message: 'Difficulty must be Easy, Medium, Hard, or Expert.' }),
  }).optional(),
  languageIds: z.array(
    z.number().int().positive()
  ).min(1, 'At least one language must be selected.')
  .refine((ids) => new Set(ids).size === ids.length, 'Duplicate languages are not allowed.')
  .optional(),
  status:      z.enum(quizStatusValues, {
    errorMap: () => ({ message: 'Status must be draft, published, or unpublished.' }),
  }).optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: 'At least one field must be provided to update.' }
);