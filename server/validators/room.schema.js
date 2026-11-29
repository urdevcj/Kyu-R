import { z } from 'zod';
import {
  MIN_PLAYER_LIMIT,
  MAX_PLAYER_LIMIT,
  SMART_RANDOM_MIN_QUESTIONS,
} from '../utils/constants.js';

const gameModeValues = ['rush', 'normal'];

const manualSelectionSchema = z.object({
  type:     z.literal('manual'),
  quizIds:  z.array(z.string().uuid())
    .min(1, 'Select at least one quiz.')
    .max(100, 'Select no more than 100 quizzes.')
    .refine((ids) => new Set(ids).size === ids.length, 'A quiz cannot be selected more than once.'),
}).strict();

const smartRandomSchema = z.object({
  type:          z.literal('smart_random'),
  subjectIds:    z.array(z.number().int().positive())
    .min(1, 'Select at least one subject.')
    .max(50, 'Select no more than 50 subjects.')
    .refine((ids) => new Set(ids).size === ids.length, 'A subject cannot be selected more than once.'),
  questionCount: z.number()
    .int('Question count must be an integer.')
    .min(1, 'Question count must be a positive number.')
    .max(32767, 'A game session cannot contain more than 32,767 questions.'),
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