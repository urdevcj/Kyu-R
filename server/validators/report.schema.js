import { z } from 'zod';

export const createReportSchema = z.object({
  targetType:  z.enum(['quiz', 'question'], {
    errorMap: () => ({ message: 'Target type must be quiz or question.' }),
  }),
  quizId:      z.string().uuid('Quiz ID must be a valid UUID.'),
  questionId:  z.string().uuid('Question ID must be a valid UUID.').optional(),
  reason:      z.string()
    .trim()
    .min(10,  'Reason must be at least 10 characters.')
    .max(500, 'Reason cannot exceed 500 characters.'),
}).strict().refine(
  data => data.targetType === 'question'
    ? data.questionId !== undefined
    : data.questionId === undefined,
  { message: 'Provide a question ID only when reporting a question.' }
);

export const updateReportStatusSchema = z.object({
  status: z.enum(['reviewed', 'dismissed', 'actioned'], {
    errorMap: () => ({ message: 'Status must be reviewed, dismissed, or actioned.' }),
  }),
}).strict();