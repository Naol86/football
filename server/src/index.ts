import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { SSEManager } from './SSEManager';
import { MatchStore } from './MatchStore';
import { createRoutes } from './routes';

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SSE Manager and Match Store
// minuteInterval: 10000 = 10 seconds per simulated minute (for faster testing)
// Change to 60000 for 1 real minute = 1 match minute
const minuteInterval = process.env.MINUTE_INTERVAL 
  ? parseInt(process.env.MINUTE_INTERVAL, 10) 
  : 2000; // Default: 20 seconds per match minute for testing

const sseManager = new SSEManager();
const matchStore = new MatchStore(sseManager, minuteInterval);

// Routes
app.use('/api', createRoutes(matchStore, sseManager));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Football Match Simulation API',
    endpoints: {
      'POST /api/matches': 'Create a new match',
      'GET /api/matches': 'Get all matches',
      'GET /api/matches/:matchId': 'Get a specific match',
      'GET /api/sse/all': 'SSE stream for all matches',
      'GET /api/sse/:matchId': 'SSE stream for a specific match',
      'GET /api/health': 'Health check'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`⚽ Football Match Simulation Server running on port ${PORT}`);
  console.log(`📊 Match minute interval: ${minuteInterval}ms (${minuteInterval / 1000}s per match minute)`);
  console.log(`🚀 Server ready at http://localhost:${PORT}`);
});

