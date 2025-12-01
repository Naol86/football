import { Router, Request, Response } from 'express';
import { MatchStore } from './MatchStore';
import { SSEManager } from './SSEManager';

export function createRoutes(matchStore: MatchStore, sseManager: SSEManager): Router {
  const router = Router();

  // Create a new match
  router.post('/matches', (req: Request, res: Response) => {
    try {
      const { homeTeam, awayTeam } = req.body;

      if (!homeTeam || !awayTeam) {
        return res.status(400).json({
          error: 'Both homeTeam and awayTeam are required'
        });
      }

      const match = matchStore.createMatch(homeTeam, awayTeam);
      res.status(201).json(match);
    } catch (error) {
      console.error('Error creating match:', error);
      res.status(500).json({ error: 'Failed to create match' });
    }
  });

  // Get all matches
  router.get('/matches', (req: Request, res: Response) => {
    try {
      const matches = matchStore.getAllMatches();
      res.json(matches);
    } catch (error) {
      console.error('Error fetching matches:', error);
      res.status(500).json({ error: 'Failed to fetch matches' });
    }
  });

  // Get a specific match
  router.get('/matches/:matchId', (req: Request, res: Response) => {
    try {
      const { matchId } = req.params;
      const match = matchStore.getMatch(matchId);

      if (!match) {
        return res.status(404).json({ error: 'Match not found' });
      }

      res.json(match);
    } catch (error) {
      console.error('Error fetching match:', error);
      res.status(500).json({ error: 'Failed to fetch match' });
    }
  });

  // SSE endpoint for all matches
  router.get('/sse/all', (req: Request, res: Response) => {
    sseManager.addAllMatchesClient(res);

    // Send initial state
    const matches = matchStore.getAllMatches();
    res.write(`data: ${JSON.stringify({ type: 'all_matches_update', data: { matches } })}\n\n`);
  });

  // SSE endpoint for a specific match
  router.get('/sse/:matchId', (req: Request, res: Response) => {
    const { matchId } = req.params;
    const match = matchStore.getMatch(matchId);

    if (!match) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }

    sseManager.addMatchClient(matchId, res);

    // Send initial state
    res.write(`data: ${JSON.stringify({ type: 'match_update', data: { matchId, match } })}\n\n`);
  });

  // Health check endpoint
  router.get('/health', (req: Request, res: Response) => {
    const clientCounts = sseManager.getClientCounts();
    res.json({
      status: 'ok',
      matches: matchStore.getAllMatches().length,
      clients: clientCounts
    });
  });

  return router;
}

