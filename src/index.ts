// import { eq } from 'drizzle-orm';
// import { db, pool } from './db';
// import { matches } from './db/schema';

// async function main() {
//   try {
//     console.log('🏟️  Sports Application: Database Demo Initiated...');

//     // CREATE: Insert a new match
//     const startTime = new Date();
//     const [newMatch] = await db
//       .insert(matches)
//       .values({
//         sport: 'Football',
//         homeTeam: 'Team A',
//         awayTeam: 'Team B',
//         status: 'scheduled',
//         startTime: startTime,
//         homeScore: 0,
//         awayScore: 0,
//       })
//       .returning();

//     if (!newMatch) {
//       throw new Error('Failed to schedule match');
//     }

//     console.log('✅ CREATE: New match scheduled:', {
//       id: newMatch.id,
//       fixture: `${newMatch.homeTeam} vs ${newMatch.awayTeam}`,
//       status: newMatch.status,
//     });

//     // READ: Fetch match details
//     const foundMatch = await db.select().from(matches).where(eq(matches.id, newMatch.id));
//     console.log('✅ READ: Match details fetched:', foundMatch[0]);

//     // UPDATE: Update score (Live Event)
//     const [liveMatch] = await db
//       .update(matches)
//       .set({ 
//         status: 'live',
//         homeScore: 1,
//       })
//       .where(eq(matches.id, newMatch.id))
//       .returning();

//     if (!liveMatch) {
//       throw new Error('Failed to update match status');
//     }

//     console.log('✅ UPDATE: Match is now LIVE. Score update:', {
//       fixture: `${liveMatch.homeTeam} ${liveMatch.homeScore} - ${liveMatch.awayScore} ${liveMatch.awayTeam}`,
//       status: liveMatch.status,
//     });

//     // DELETE: Cleanup demo match
//     await db.delete(matches).where(eq(matches.id, newMatch.id));
//     console.log('✅ DELETE: Demo match removed from rotation.');

//     console.log('\n✨ Database operations completed successfully.');
//   } catch (error) {
//     console.error('❌ Database Operation Error:', error);
//     process.exit(1);
//   } finally {
//     if (pool) {
//       await pool.end();
//       console.log('🏁 Connection pool closed.');
//     }
//   }
// }

// main();

import express from "express";
import { matchRouter } from "./routes/matches.js";
import { commentaryRouter } from "./routes/commentary.js";
import { attachWebSocketServer } from "./ws/server.js";
import http from "http";

const PORT = Number(process.env.PORT) || 8000;
const HOST = process.env.HOST || '0.0.0.0';

const app = express();
const server = http.createServer(app);
app.use(express.json());


app.get('/', (req, res) => {
  res.status(200).json({ message: 'Welcome to the Sports API' });
});

app.use('/matches', matchRouter);
app.use('/matches/:id/commentary', commentaryRouter);


const { broadcastMatchCreated, broadcastCommentary } = attachWebSocketServer(server);
app.locals.broadcastMatchCreated = broadcastMatchCreated;
app.locals.broadcastCommentary = broadcastCommentary;

server.listen(PORT, HOST, () => {
  const baseUrl = HOST === '0.0.0.0' ? `http://localhost:${PORT}` : `http://${HOST}:${PORT}`;
  console.log(`Server is running on ${baseUrl}`);
  console.log(`WebSocket server running on ws://${HOST}:${PORT}/ws`);
});


