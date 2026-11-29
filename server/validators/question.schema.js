import { z } from 'zod';

const difficultyValues = ['Easy', 'Medium', 'Hard', 'Expert'];

const answerChoiceSchema = z.object({
  id:        z.string().uuid('Answer choice ID must be a valid UUID.').optional(),
  text:      z.string()
    .min(1,   'Answer choice cannot be empty.')
    .max(200, 'Answer choice cannot exceed 200 characters.'),
  isCorrect: z.boolean(),
  position:  z.number()
    .int('Position must be an integer.')
    .positive('Position must be a positive number.'),
}).strict();

const uniqueChoiceIds = (choices) => {
  const ids = choices.map((choice) => choice.id).filter(Boolean);
  return new Set(ids).size === ids.length;
};

export const createQuestionSchema = z.object({
  text:        z.string()
    .min(5,   'Question text must be at least 5 characters.')
    .max(300, 'Question text cannot exceed 300 characters.'),
  explanation: z.string()
    .max(500, 'Explanation cannot exceed 500 characters.')
    .optional(),
  difficulty:  z.enum(difficultyValues, {
    errorMap: () => ({ message: 'Difficulty must be Easy, Medium, Hard, or Expert.' }),
  }),
  position:    z.number()
    .int('Position must be an integer.')
    .positive('Position must be a positive number.'),
  choices:     z.array(answerChoiceSchema)
    .min(2, 'A question must have at least two answer choices.')
    .max(6, 'A question cannot have more than six answer choices.'),
}).strict().refine(
  data => data.choices.filter(c => c.isCorrect).length === 1,
  { message: 'Exactly one answer choice must be marked as correct.' }
).refine(
  data => {
    const texts = data.choices.map(c => c.text.trim().toLowerCase());
    return new Set(texts).size === texts.length;
  },
  { message: 'Answer choices must not contain duplicates.' }
).refine(
  data => {
    const positions = data.choices.map(c => c.position);
    return new Set(positions).size === positions.length;
  },
  { message: 'Answer choice positions must be unique.' }
).refine(
  data => uniqueChoiceIds(data.choices),
  { message: 'An answer choice cannot be referenced more than once.' }
);

export const updateQuestionSchema = z.object({
  text:        z.string()
    .min(5,   'Question text must be at least 5 characters.')
    .max(300, 'Question text cannot exceed 300 characters.')
    .optional(),
  explanation: z.string()
    .max(500, 'Explanation cannot exceed 500 characters.')
    .optional(),
  difficulty:  z.enum(difficultyValues, {
    errorMap: () => ({ message: 'Difficulty must be Easy, Medium, Hard, or Expert.' }),
  }).optional(),
  choices:     z.array(answerChoiceSchema)
    .min(2, 'A question must have at least two answer choices.')
    .max(6, 'A question cannot have more than six answer choices.')
    .optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: 'At least one field must be provided to update.' }
).refine(
  data => {
    if (!data.choices) return true;
    return data.choices.filter(c => c.isCorrect).length === 1;
  },
  { message: 'Exactly one answer choice must be marked as correct.' }
).refine(
  data => {
    if (!data.choices) return true;
    const texts = data.choices.map(c => c.text.trim().toLowerCase());
    return new Set(texts).size === texts.length;
  },
  { message: 'Answer choices must not contain duplicates.' }
).refine(
  data => {
    if (!data.choices) return true;
    const positions = data.choices.map(c => c.position);
    return new Set(positions).size === positions.length;
  },
  { message: 'Answer choice positions must be unique.' }
).refine(
  data => !data.choices || uniqueChoiceIds(data.choices),
  { message: 'An answer choice cannot be referenced more than once.' }
);

export const reorderQuestionsSchema = z.object({
  questionIds: z.array(z.string().uuid('Every question ID must be a valid UUID.'))
    .min(1, 'At least one question is required to reorder.')
    .max(32767, 'A quiz cannot contain more than 32767 questions.')
    .refine((ids) => new Set(ids).size === ids.length, 'Duplicate question IDs are not allowed.'),
}).strict();
