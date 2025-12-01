import { Match } from './types';
import { MatchSimulator } from './MatchSimulator';
import { SSEManager } from './SSEManager';

export class MatchStore {
  private matches: Map<string, Match> = new Map();
  private simulators: Map<string, MatchSimulator> = new Map();
  private sseManager: SSEManager;
  private minuteInterval: number;

  constructor(sseManager: SSEManager, minuteInterval: number = 60000) {
    this.sseManager = sseManager;
    this.minuteInterval = minuteInterval;
  }

  createMatch(homeTeam: string, awayTeam: string): Match {
    const match: Match = {
      id: `match-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
      homeTeam,
      awayTeam,
      homeScore: 0,
      awayScore: 0,
      currentMinute: 0,
      status: 'not_started',
      events: [],
      createdAt: new Date()
    };

    this.matches.set(match.id, match);

    // Create simulator
    const simulator = new MatchSimulator(
      match,
      (updatedMatch) => {
        this.matches.set(updatedMatch.id, updatedMatch);
        this.sseManager.broadcastMatchUpdate({
          matchId: updatedMatch.id,
          match: updatedMatch
        });
        this.sseManager.broadcastAllMatches(this.getAllMatches());
      },
      this.minuteInterval
    );

    this.simulators.set(match.id, simulator);

    // Auto-start the match
    simulator.start();

    // Broadcast initial state
    this.sseManager.broadcastAllMatches(this.getAllMatches());

    return match;
  }

  getMatch(matchId: string): Match | undefined {
    return this.matches.get(matchId);
  }

  getAllMatches(): Match[] {
    return Array.from(this.matches.values());
  }

  stopMatch(matchId: string): boolean {
    const simulator = this.simulators.get(matchId);
    if (simulator) {
      simulator.stop();
      return true;
    }
    return false;
  }

  deleteMatch(matchId: string): boolean {
    const simulator = this.simulators.get(matchId);
    if (simulator) {
      simulator.destroy();
      this.simulators.delete(matchId);
    }
    return this.matches.delete(matchId);
  }
}

