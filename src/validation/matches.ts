import { z } from 'zod';

/**
 * Match Status Constants
 */
export const MATCH_STATUS = {
  SCHEDULED: 'scheduled',
  LIVE: 'live',
  FINISHED: 'finished',
} as const;

/**
 * Validates query parameters for listing matches.
 * - limit: Optional coerced positive integer, max 100.
 */
export const listMatchesQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional(),
});

/**
 * Validates path parameters for a specific match.
 * - id: Required coerced positive integer.
 */
export const matchIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

/**
 * Validates the body for creating a new match.
 * - Refinement: Validates ISO date strings for startTime and endTime.
 * - SuperRefine: Ensures endTime is chronologically after startTime.
 */
export const createMatchSchema = z
  .object({
    sport: z.string().min(1, 'Sport is required'),
    homeTeam: z.string().min(1, 'Home team is required'),
    awayTeam: z.string().min(1, 'Away team is required'),
    startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid ISO date string for startTime',
    }),
    endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid ISO date string for endTime',
    }),
    homeScore: z.coerce.number().int().nonnegative().optional(),
    awayScore: z.coerce.number().int().nonnegative().optional(),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startTime).getTime();
    const end = new Date(data.endTime).getTime();

    if (end <= start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'endTime must be chronologically after startTime',
        path: ['endTime'],
      });
    }
  });

/**
 * Validates the body for updating match scores.
 * - homeScore: Required coerced non-negative integer.
 * - awayScore: Required coerced non-negative integer.
 */
export const updateScoreSchema = z.object({
  homeScore: z.coerce.number().int().nonnegative(),
  awayScore: z.coerce.number().int().nonnegative(),
});

/**
 * Validates the body for creating a match commentary entry.
 */
export const createCommentarySchema = z.object({
  minute: z.coerce.number().int().nonnegative().optional(),
  sequence: z.coerce.number().int().positive(),
  period: z.string().min(1, 'Period is required'),
  eventType: z.string().min(1, 'Event type is required'),
  actor: z.string().optional(),
  team: z.string().optional(),
  message: z.string().min(1, 'Message is required'),
  metadata: z.record(z.string(), z.any()).optional(),
  tags: z.array(z.string()).optional(),
});

/**
 * Validates query parameters for listing commentary.
 * - limit: Optional coerced positive integer, max 500.
 */
export const listCommentaryQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(500).optional(),
});
