import type { MatchEvent } from '@/types';
import { Badge } from './ui/badge';
import { 
  Goal, 
  Square, 
  UserRound, 
  Clock, 
  CornerDownRight
} from 'lucide-react';

interface EventItemProps {
  event: MatchEvent;
  homeTeam: string;
  awayTeam: string;
}

export default function EventItem({ event, homeTeam, awayTeam }: EventItemProps) {
  const getEventIcon = () => {
    switch (event.type) {
      case 'goal':
        return <Goal className="size-4 text-green-500" />;
      case 'yellow_card':
        return <Square className="size-4 text-yellow-300 fill-yellow-300" />;
      case 'red_card':
        return <Square className="size-4 text-red-300 fill-red-300" />;
      case 'corner':
        return <CornerDownRight className="size-4 text-blue-500" />;
      case 'substitution':
        return <UserRound className="size-4 text-purple-500" />;
      default:
        return <Clock className="size-4" />;
    }
  };

  const getEventBadge = () => {
    switch (event.type) {
      case 'goal':
        return <Badge variant="success">Goal</Badge>;
      case 'yellow_card':
        return <Badge variant="outline" className="border-yellow-500 text-yellow-500">Yellow Card</Badge>;
      case 'red_card':
        return <Badge variant="destructive">Red Card</Badge>;
      case 'corner':
        return <Badge variant="secondary">Corner</Badge>;
      case 'substitution':
        return <Badge variant="outline">Substitution</Badge>;
      default:
        return null;
    }
  };

  const teamName = event.team === 'home' ? homeTeam : awayTeam;

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
      <div className="flex items-center gap-2 min-w-[60px]">
        {getEventIcon()}
        <span className="text-sm font-medium">{event.minute}'</span>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          {getEventBadge()}
          <span className="text-sm font-medium">{teamName}</span>
        </div>
        <p className="text-sm text-muted-foreground">{event.description}</p>
        {event.player && (
          <p className="text-xs text-muted-foreground mt-1">Player: {event.player}</p>
        )}
      </div>
    </div>
  );
}

