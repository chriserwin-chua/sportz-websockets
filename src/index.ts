import express from 'express';
import type { Request, Response } from 'express';

const app = express();
const PORT = 8000;

// JSON Middleware
app.use(express.json());

// Root GET Route
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: "Welcome to the Sportz Express Server!",
    status: "online",
    timestamp: new Date().toISOString()
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server is running at http://localhost:${PORT}`);
});
