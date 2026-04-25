import { Router } from "express";
import { desc, eq } from "drizzle-orm";
import {
  matchIdParamSchema,
  createCommentarySchema,
  listCommentaryQuerySchema
} from "../validation/matches.js";
import { db } from "../db/db.js";
import { commentary } from "../db/schema.js";

// mergeParams allows access to :id from the parent router if mounted hierarchically
export const commentaryRouter = Router({ mergeParams: true });

/**
 * POST /matches/:id/commentary
 * Adds a new commentary entry for a specific match.
 */
commentaryRouter.post("/", async (req, res) => {
  const paramParsed = matchIdParamSchema.safeParse(req.params);
  if (!paramParsed.success) {
    return res.status(400).json({ error: paramParsed.error.issues });
  }

  const bodyParsed = createCommentarySchema.safeParse(req.body);
  if (!bodyParsed.success) {
    return res.status(400).json({ error: bodyParsed.error.issues });
  }

  try {
    const [newEntry] = await db
      .insert(commentary)
      .values({
        ...bodyParsed.data,
        matchId: paramParsed.data.id,
      })
      .returning();
    if (res.app.locals.broadcastCommentary) {
      res.app.locals.broadcastCommentary(paramParsed.data.id, newEntry);
    }
    res.status(201).json({ data: newEntry });
  } catch (error) {
    console.error("❌ Error creating commentary:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /matches/:id/commentary
 * Lists commentary entries for a specific match, ordered by newest first.
 */
commentaryRouter.get("/", async (req, res) => {
  const paramParsed = matchIdParamSchema.safeParse(req.params);
  if (!paramParsed.success) {
    return res.status(400).json({ error: paramParsed.error.issues });
  }

  const queryParsed = listCommentaryQuerySchema.safeParse(req.query);
  if (!queryParsed.success) {
    return res.status(400).json({ error: queryParsed.error.issues });
  }

  // Define a safety cap for the listing limit
  const MAX_LIMIT = 500;
  const limit = Math.min(queryParsed.data.limit ?? 100, MAX_LIMIT);

  try {
    const results = await db
      .select()
      .from(commentary)
      .where(eq(commentary.matchId, paramParsed.data.id))
      .orderBy(desc(commentary.createdAt))
      .limit(limit);

    res.status(200).json({ data: results });
  } catch (error) {
    console.error("❌ Error fetching commentary:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
