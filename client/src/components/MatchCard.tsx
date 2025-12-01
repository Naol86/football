import { Link } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import type { Match } from '@/types';
import { Clock, Trophy } from 'lucide-react';

interface MatchCardProps {
  match: Match;
}

export default function MatchCard({ match }: MatchCardProps) {
  const getStatusBadge = () => {
    switch (match.status) {
      case 'live':
        return <Badge variant="success" className="animate-pulse">LIVE</Badge>;
      case 'finished':
        return <Badge variant="secondary">Finished</Badge>;
      default:
        return <Badge variant="outline">Not Started</Badge>;
    }
  };

  const displayMinute = match.status === 'finished' 
    ? 'FT' 
    : match.currentMinute > 90 
    ? `${90}+${match.currentMinute - 90}`
    : `${match.currentMinute}'`;

  return (
    <Link to={`/detail/${match.id}`} className="block">
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{match.homeTeam} vs {match.awayTeam}</CardTitle>
            {getStatusBadge()}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="text-center flex-1">
              <div className="text-3xl font-bold">{match.homeScore}</div>
              <div className="text-sm text-muted-foreground">{match.homeTeam}</div>
            </div>
            <div className="mx-4 text-muted-foreground">-</div>
            <div className="text-center flex-1">
              <div className="text-3xl font-bold">{match.awayScore}</div>
              <div className="text-sm text-muted-foreground">{match.awayTeam}</div>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="size-4" />
              <span>{displayMinute}</span>
            </div>
            <div className="flex items-center gap-1">
              <Trophy className="size-4" />
              <span>{match.events.filter(e => e.type === 'goal').length} goals</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

