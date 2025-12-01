import { Response } from 'express';
import { Match, MatchUpdate, AllMatchesUpdate } from './types';

export class SSEManager {
  private allMatchesClients: Set<Response> = new Set();
  private matchClients: Map<string, Set<Response>> = new Map();

  addAllMatchesClient(res: Response): void {
    this.allMatchesClients.add(res);
    
    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering in nginx

    // Send initial connection message
    this.sendToAllMatchesClient({ type: 'connected', data: { message: 'Connected to all matches stream' } });

    // Handle client disconnect
    res.on('close', () => {
      this.allMatchesClients.delete(res);
    });
  }

  addMatchClient(matchId: string, res: Response): void {
    if (!this.matchClients.has(matchId)) {
      this.matchClients.set(matchId, new Set());
    }

    const clients = this.matchClients.get(matchId)!;
    clients.add(res);

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // Send initial connection message
    this.sendToMatchClient(matchId, { type: 'connected', data: { message: `Connected to match ${matchId} stream` } });

    // Handle client disconnect
    res.on('close', () => {
      clients.delete(res);
      if (clients.size === 0) {
        this.matchClients.delete(matchId);
      }
    });
  }

  broadcastMatchUpdate(update: MatchUpdate): void {
    // Broadcast to all matches clients
    this.sendToAllMatchesClient({
      type: 'match_update',
      data: update
    });

    // Broadcast to specific match clients
    this.sendToMatchClient(update.matchId, {
      type: 'match_update',
      data: update
    });
  }

  broadcastAllMatches(matches: Match[]): void {
    const update: AllMatchesUpdate = { matches };
    this.sendToAllMatchesClient({
      type: 'all_matches_update',
      data: update
    });
  }

  private sendToAllMatchesClient(message: { type: string; data: any }): void {
    const messageStr = `data: ${JSON.stringify(message)}\n\n`;
    
    this.allMatchesClients.forEach((client) => {
      try {
        client.write(messageStr);
      } catch (error) {
        // Client disconnected, remove it
        this.allMatchesClients.delete(client);
      }
    });
  }

  private sendToMatchClient(matchId: string, message: { type: string; data: any }): void {
    const clients = this.matchClients.get(matchId);
    if (!clients) return;

    const messageStr = `data: ${JSON.stringify(message)}\n\n`;

    clients.forEach((client) => {
      try {
        client.write(messageStr);
      } catch (error) {
        // Client disconnected, remove it
        clients.delete(client);
      }
    });

    // Clean up if no clients left
    if (clients.size === 0) {
      this.matchClients.delete(matchId);
    }
  }

  getClientCounts(): { allMatches: number; matchClients: number } {
    let totalMatchClients = 0;
    this.matchClients.forEach((clients) => {
      totalMatchClients += clients.size;
    });

    return {
      allMatches: this.allMatchesClients.size,
      matchClients: totalMatchClients
    };
  }
}

