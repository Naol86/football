import { Match, MatchEvent } from './types';

export class MatchSimulator {
  private match: Match;
  private intervalId: NodeJS.Timeout | null = null;
  private onUpdate: (match: Match) => void;
  private minuteInterval: number; // milliseconds per simulated minute
  private playerNames: string[] = [
    'John Smith', 'Mike Johnson', 'David Brown', 'Chris Wilson', 'James Davis',
    'Robert Miller', 'William Garcia', 'Richard Martinez', 'Joseph Anderson', 'Thomas Taylor',
    'Daniel Thomas', 'Matthew Jackson', 'Anthony White', 'Mark Harris', 'Donald Martin',
    'Steven Thompson', 'Paul Moore', 'Andrew Clark', 'Joshua Lewis', 'Kenneth Walker'
  ];

  constructor(
    match: Match,
    onUpdate: (match: Match) => void,
    minuteInterval: number = 60000 // Default: 1 real second = 1 match minute
  ) {
    this.match = match;
    this.onUpdate = onUpdate;
    this.minuteInterval = minuteInterval;
  }

  start(): void {
    if (this.match.status === 'live') {
      return; // Already running
    }

    this.match.status = 'live';
    this.match.currentMinute = 0;

    // Start the simulation loop
    this.intervalId = setInterval(() => {
      this.simulateMinute();
    }, this.minuteInterval);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.match.status = 'finished';
    this.onUpdate(this.match);
  }

  private simulateMinute(): void {
    this.match.currentMinute++;

    // Check if match should end (90 minutes + injury time)
    if (this.match.currentMinute >= 90) {
      // Random injury time between 0-5 minutes
      if (!this.match.injuryTime) {
        this.match.injuryTime = Math.floor(Math.random() * 6);
      }

      if (this.match.currentMinute >= 90 + this.match.injuryTime) {
        this.stop();
        return;
      }
    }

    // Generate random events based on current minute
    this.generateEvents();

    // Notify listeners
    this.onUpdate({ ...this.match });
  }

  private generateEvents(): void {
    const minute = this.match.currentMinute;

    // Goals: More likely in certain periods (15-30, 45-60, 75-90)
    if (this.shouldGenerateGoal(minute)) {
      this.generateGoal();
    }

    // Yellow cards: Random throughout the match
    if (Math.random() < 0.15) {
      this.generateCard('yellow_card');
    }

    // Red cards: Less frequent, more likely in later minutes
    if (minute > 60 && Math.random() < 0.05) {
      this.generateCard('red_card');
    }

    // Corners: More frequent
    if (Math.random() < 0.3) {
      this.generateCorner();
    }

    // Substitutions: More likely in second half
    if (minute > 45 && Math.random() < 0.1) {
      this.generateSubstitution();
    }
  }

  private shouldGenerateGoal(minute: number): boolean {
    // Higher probability during certain periods
    if ((minute >= 15 && minute <= 30) || (minute >= 45 && minute <= 60) || (minute >= 75 && minute <= 90)) {
      return Math.random() < 0.12;
    }
    return Math.random() < 0.06;
  }

  private generateGoal(): void {
    const team: 'home' | 'away' = Math.random() < 0.5 ? 'home' : 'away';
    const player = this.getRandomPlayer();
    
    if (team === 'home') {
      this.match.homeScore++;
    } else {
      this.match.awayScore++;
    }

    const event: MatchEvent = {
      id: `event-${Date.now()}-${Math.random()}`,
      type: 'goal',
      minute: this.match.currentMinute,
      team,
      player,
      description: `Goal! ${player} scores for ${team === 'home' ? this.match.homeTeam : this.match.awayTeam}`
    };

    this.match.events.push(event);
  }

  private generateCard(type: 'yellow_card' | 'red_card'): void {
    const team: 'home' | 'away' = Math.random() < 0.5 ? 'home' : 'away';
    const player = this.getRandomPlayer();
    const cardType = type === 'yellow_card' ? 'Yellow card' : 'Red card';

    const event: MatchEvent = {
      id: `event-${Date.now()}-${Math.random()}`,
      type,
      minute: this.match.currentMinute,
      team,
      player,
      description: `${cardType} for ${player} (${team === 'home' ? this.match.homeTeam : this.match.awayTeam})`
    };

    this.match.events.push(event);
  }

  private generateCorner(): void {
    const team: 'home' | 'away' = Math.random() < 0.5 ? 'home' : 'away';

    const event: MatchEvent = {
      id: `event-${Date.now()}-${Math.random()}`,
      type: 'corner',
      minute: this.match.currentMinute,
      team,
      description: `Corner kick for ${team === 'home' ? this.match.homeTeam : this.match.awayTeam}`
    };

    this.match.events.push(event);
  }

  private generateSubstitution(): void {
    const team: 'home' | 'away' = Math.random() < 0.5 ? 'home' : 'away';
    const playerOut = this.getRandomPlayer();
    const playerIn = this.getRandomPlayer();

    const event: MatchEvent = {
      id: `event-${Date.now()}-${Math.random()}`,
      type: 'substitution',
      minute: this.match.currentMinute,
      team,
      player: `${playerOut} → ${playerIn}`,
      description: `Substitution: ${playerOut} replaced by ${playerIn} (${team === 'home' ? this.match.homeTeam : this.match.awayTeam})`
    };

    this.match.events.push(event);
  }

  private getRandomPlayer(): string {
    return this.playerNames[Math.floor(Math.random() * this.playerNames.length)];
  }

  getMatch(): Match {
    return { ...this.match };
  }

  destroy(): void {
    this.stop();
  }
}

