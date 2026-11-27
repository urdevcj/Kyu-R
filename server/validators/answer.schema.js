import { z } from 'zod';

export const submitAnswerSchema = z.object({
  roomId:     z.string().min(1, 'Room ID is required.'),
  questionId: z.string().uuid('Question ID must be a valid UUID.'),
  choiceId:   z.string().uuid('Choice ID must be a valid UUID.'),
}).strict();