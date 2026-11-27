import { z } from 'zod';

export const createReportSchema = z.object({
  targetType:  z.enum(['quiz', 'question'], {
    errorMap: () => ({ message: 'Target type must be quiz or question.' }),
  }),
  quizId:      z.string().uuid('Quiz ID must be a valid UUID.'),
  questionId:  z.string().uuid('Question ID must be a valid UUID.').optional(),
  reason:      z.string()
    .min(10,  'Reason must be at least 10 characters.')
    .max(500, 'Reason cannot exceed 500 characters.'),
}).strict().refine(
  data => {
    if (data.targetType === 'question') return data.questionId !== undefined;
    return true;
  },
  { message: 'Question ID is required when reporting a question.' }
);

export const updateReportStatusSchema = z.object({
  status: z.enum(['reviewed', 'dismissed', 'actioned'], {
    errorMap: () => ({ message: 'Status must be reviewed, dismissed, or actioned.' }),
  }),
}).strict();