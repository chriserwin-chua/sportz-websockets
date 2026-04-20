import { pgEnum, pgTable, serial, text, timestamp, integer, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

/**
 * Match Status Enum
 * Represents the lifecycle of a sporting event.
 */
export const matchStatusEnum = pgEnum('match_status', ['scheduled', 'live', 'finished']);

/**
 * Matches Table
 * Core entity representing a sporting event between two teams.
 */
export const matches = pgTable('matches', {
  id: serial('id').primaryKey(),
  sport: text('sport').notNull(),
  homeTeam: text('home_team').notNull(),
  awayTeam: text('away_team').notNull(),
  status: matchStatusEnum('status').default('scheduled').notNull(),
  startTime: timestamp('start_time', { withTimezone: true }).notNull(),
  endTime: timestamp('end_time', { withTimezone: true }),
  homeScore: integer('home_score').default(0).notNull(),
  awayScore: integer('away_score').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Commentary Table
 * Real-time event log for matches, providing granular details performance metrics.
 */
export const commentary = pgTable('commentary', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id')
    .notNull()
    .references(() => matches.id, { onDelete: 'cascade' }),
  minute: integer('minute'),
  sequence: integer('sequence').notNull(),
  period: text('period').notNull(), // e.g., '1st Half', 'Q1', 'Overtime'
  eventType: text('event_type').notNull(), // e.g., 'GOAL', 'FOUL', 'SUBSTITUTION'
  actor: text('actor'), // e.g., 'Lionel Messi'
  team: text('team'), // e.g., 'Home Team'
  message: text('message').notNull(),
  metadata: jsonb('metadata'), // Flexible storage for event-specific data (e.g., coordinates, impact)
  tags: text('tags').array(), // Array of labels for quick filtering (e.g., ['highlight', 'var'])
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Define Relations
 * Enables seamless joins between matches and their corresponding commentary logs.
 */
export const matchesRelations = relations(matches, ({ many }) => ({
  commentary: many(commentary),
}));

export const commentaryRelations = relations(commentary, ({ one }) => ({
  match: one(matches, {
    fields: [commentary.matchId],
    references: [matches.id],
  }),
}));

// Export Types
export type Match = typeof matches.$inferSelect;
export type NewMatch = typeof matches.$inferInsert;
export type Commentary = typeof commentary.$inferSelect;
export type NewCommentary = typeof commentary.$inferInsert;
