export interface MatchEvent {
  id: string;
  type: 'goal' | 'yellow_card' | 'red_card' | 'corner' | 'substitution';
  minute: number;
  team: 'home' | 'away';
  player?: string;
  description: string;
}

export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  currentMinute: number;
  status: 'not_started' | 'live' | 'finished';
  events: MatchEvent[];
  injuryTime?: number;
  createdAt: Date;
}

export interface MatchUpdate {
  matchId: string;
  match: Match;
}

export interface AllMatchesUpdate {
  matches: Match[];
}

