import { z } from 'zod';

const title = z.string()
  .trim()
  .min(3, 'Title must be at least 3 characters.')
  .max(120, 'Title cannot exceed 120 characters.');

function announcementPlainText(value) {
  return String(value ?? '')
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<\/?(?:p|div|li|blockquote|h2|h3)\b[^>]*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(?:nbsp|amp|lt|gt|quot|apos);|&#(?:\d+|x[\da-f]+);/gi, (entity) => {
      const normalized = entity.toLowerCase();
      const named = {
        '&nbsp;': ' ',
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#39;': "'",
        '&apos;': "'",
      };
      if (Object.hasOwn(named, normalized)) return named[normalized];

      const codePoint = normalized.startsWith('&#x')
        ? Number.parseInt(normalized.slice(3, -1), 16)
        : Number(normalized.slice(2, -1));
      return Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10FFFF
        ? String.fromCodePoint(codePoint)
        : '\uFFFD';
    });
}

function countGraphemes(value) {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)).length;
  }
  return Array.from(value).length;
}

const body = z.string()
  .trim()
  .min(1, 'Announcement content is required.')
  .max(100000, 'Announcement markup is too large.')
  .refine(
    (value) => countGraphemes(announcementPlainText(value)) <= 10000,
    'Announcement content cannot exceed 10,000 visible characters.'
  );

const audience = z.enum(['all', 'students', 'teachers']);
const status = z.enum(['draft', 'published', 'archived']);
const expiresAt = z.iso.datetime({ offset: true }).nullable();

export const createAnnouncementSchema = z.object({
  title,
  body,
  audience,
  status: status.default('draft'),
  isPinned: z.boolean().default(false),
  commentsDisabled: z.boolean().default(false),
  expiresAt: expiresAt.optional().default(null),
}).strict();

export const updateAnnouncementSchema = z.object({
  title: title.optional(),
  body: body.optional(),
  audience: audience.optional(),
  status: status.optional(),
  isPinned: z.boolean().optional(),
  commentsDisabled: z.boolean().optional(),
  expiresAt: expiresAt.optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided.' }
);

export const createAnnouncementCommentSchema = z.object({
  body: z.string()
    .trim()
    .min(1, 'Comment cannot be empty.')
    .max(2000, 'Comment cannot exceed 2,000 characters.'),
  parentCommentId: z.uuid().nullable().optional(),
}).strict();
