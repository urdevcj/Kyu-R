import { z } from 'zod';
import {
  MIN_PLAYER_LIMIT,
  MAX_PLAYER_LIMIT,
  SMART_RANDOM_MIN_QUIZZES,
  SMART_RANDOM_MIN_QUESTIONS,
} from '../utils/constants.js';

const gameModeValues = ['rush', 'normal'];

const manualSelectionSchema = z.object({
  type:     z.literal('manual'),
  quizIds:  z.array(z.string().uuid())
    .min(SMART_RANDOM_MIN_QUIZZES, `Select at least ${SMART_RANDOM_MIN_QUIZZES} quizzes.`),
}).strict();

const smartRandomSchema = z.object({
  type:          z.literal('smart_random'),
  subjectIds:    z.array(z.number().int().positive())
    .min(1, 'Select at least one subject.'),
  questionCount: z.number()
    .int('Question count must be an integer.')
    .positive('Question count must be a positive number.'),
}).strict();

export const createRoomSchema = z.object({
  mode:        z.enum(gameModeValues, {
    errorMap: () => ({ message: 'Mode must be rush or normal.' }),
  }),
  isPublic:    z.boolean(),
  playerLimit: z.number()
    .int()
    .min(MIN_PLAYER_LIMIT, `Player limit must be at least ${MIN_PLAYER_LIMIT}.`)
    .max(MAX_PLAYER_LIMIT, `Player limit cannot exceed ${MAX_PLAYER_LIMIT}.`),
  quizSource:  z.discriminatedUnion('type', [
    manualSelectionSchema,
    smartRandomSchema,
  ]),
}).strict();

export const updateLobbySchema = z.object({
  isPublic:    z.boolean().optional(),
  playerLimit: z.number()
    .int()
    .min(MIN_PLAYER_LIMIT, `Player limit must be at least ${MIN_PLAYER_LIMIT}.`)
    .max(MAX_PLAYER_LIMIT, `Player limit cannot exceed ${MAX_PLAYER_LIMIT}.`)
    .optional(),
  mode:        z.enum(gameModeValues, {
    errorMap: () => ({ message: 'Mode must be rush or normal.' }),
  }).optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: 'At least one field must be provided to update.' }
);