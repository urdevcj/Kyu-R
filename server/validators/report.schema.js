import { z } from 'zod';

export const createReportSchema = z.object({
  targetType: z.enum(['quiz', 'question', 'comment']),
  quizId: z.string().uuid().optional(),
  questionId: z.string().uuid().optional(),
  announcementId: z.string().uuid().optional(),
  commentId: z.string().uuid().optional(),
  reason: z.string().trim().min(10, 'Reason must be at least 10 characters.').max(500, 'Reason cannot exceed 500 characters.'),
}).strict().refine((data) => {
  if (data.targetType === 'quiz') {
    return Boolean(data.quizId) && !data.questionId && !data.announcementId && !data.commentId;
  }
  if (data.targetType === 'question') {
    return Boolean(data.quizId && data.questionId) && !data.announcementId && !data.commentId;
  }
  return Boolean(data.announcementId && data.commentId) && !data.quizId && !data.questionId;
}, { message: 'Provide only the IDs required for the selected report target.' });

export const updateReportStatusSchema = z.object({
  status: z.enum(['reviewed', 'dismissed', 'actioned'], {
    errorMap: () => ({ message: 'Status must be reviewed, dismissed, or actioned.' }),
  }),
}).strict();
