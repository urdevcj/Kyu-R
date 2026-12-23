import { z } from 'zod';
import { MIN_PLAYER_LIMIT, MAX_PLAYER_LIMIT } from '../utils/constants.js';

const timeStringSchema = z.string().regex(
  /^([01]\d|2[0-3]):[0-5]\d$/,
  'Time must be in HH:MM 24-hour format.'
);

export const updateRoomCapsSchema = z.object({
  student: z.number()
    .int()
    .min(1,  'Student room cap must be at least 1.')
    .max(50, 'Student room cap cannot exceed 50.')
    .optional(),
  teacher: z.number()
    .int()
    .min(1,  'Teacher room cap must be at least 1.')
    .max(50, 'Teacher room cap cannot exceed 50.')
    .optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: 'At least one cap value must be provided.' }
);

export const updateRoomQuestionMinimumSchema = z.object({
  minimum: z.number()
    .int('Minimum questions must be a whole number.')
    .min(1, 'Minimum questions must be at least 1.')
    .max(32767, 'Minimum questions cannot exceed 32,767.'),
}).strict();

export const updateScheduledAccessSchema = z.object({
  enabled:   z.boolean(),
  scope:     z.enum(['multiplayer', 'platform_wide']).nullable(),
  startTime: timeStringSchema.nullable(),
  endTime:   timeStringSchema.nullable(),
}).strict().refine(
  data => {
    if (!data.enabled) return true;
    return data.scope !== null && data.startTime !== null && data.endTime !== null;
  },
  { message: 'Scope, start time, and end time are required when Scheduled Access is enabled.' }
).refine(
  data => {
    if (!data.enabled || !data.startTime || !data.endTime) return true;
    return data.startTime < data.endTime;
  },
  { message: 'Start time must be before end time.' }
);

export const updateFinalDefenseModeSchema = z.object({
  enabled: z.boolean(),
}).strict();

export const grantRoleSchema = z.object({
  userId: z.string().min(1, 'User ID is required.'),
  role:   z.enum(['Developer', 'Researcher', 'Teacher', 'Student'], {
    errorMap: () => ({ message: 'Role must be Developer, Researcher, Teacher, or Student.' }),
  }),
}).strict();

export const revokeRoleSchema = z.object({
  userId: z.string().min(1, 'User ID is required.'),
  role:   z.enum(['Developer', 'Researcher', 'Teacher', 'Student'], {
    errorMap: () => ({ message: 'Role must be Developer, Researcher, Teacher, or Student.' }),
  }),
}).strict();

export const replaceRoleSchema = z.object({
  userId: z.string().min(1, 'User ID is required.'),
  fromRole: z.enum(['Developer', 'Researcher', 'Teacher', 'Student']),
  toRole: z.enum(['Developer', 'Researcher', 'Teacher', 'Student']),
}).strict().refine(
  data => data.fromRole !== data.toRole,
  { message: 'Choose a different role to replace the current role.' }
);