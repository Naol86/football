import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router';
import { getMatch, createMatchSSE } from '../lib/api';
import type { Match, SSEMessage, MatchUpdate } from '../types';
import EventItem from '../components/EventItem';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { ArrowLeft, Clock, Trophy, Activity } from 'lucide-react';

export default function Detail() {
  const { id } = useParams<{ id: string }>();
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const sseRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;

    // Fetch initial match data
    getMatch(id)
      .then((matchData) => {
        if (!cancelled) {
          setMatch(matchData);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Error fetching match:', err);
          setError('Failed to load match');
          setLoading(false);
        }
      });

    // Set up SSE connection for this match
    const eventSource = createMatchSSE(
      id,
      (message: SSEMessage) => {
        if (message.type === 'match_update') {
          const data = message.data as MatchUpdate;
          setMatch(data.match);
        }
      },
      (err) => {
        if (!cancelled) {
          console.error('SSE error:', err);
          setError('Connection lost. Please refresh the page.');
        }
      }
    );

    sseRef.current = eventSource;

    return () => {
      cancelled = true;
      eventSource.close();
    };
  }, [id]);

  // Handle missing ID outside of effect
  if (!id) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <p className="text-destructive mb-4">Match ID is required</p>
            <Link to="/">
              <Button variant="outline">
                <ArrowLeft className="size-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading match...</p>
        </div>
      </div>
    );
  }

  if (error || !match) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <p className="text-destructive mb-4">{error || 'Match not found'}</p>
            <Link to="/">
              <Button variant="outline">
                <ArrowLeft className="size-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const displayMinute = match.status === 'finished' 
    ? 'FT' 
    : match.currentMinute > 90 
    ? `${90}+${match.currentMinute - 90}`
    : `${match.currentMinute}'`;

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

  const goals = match.events.filter(e => e.type === 'goal');
  const cards = match.events.filter(e => e.type === 'yellow_card' || e.type === 'red_card');
  const corners = match.events.filter(e => e.type === 'corner');
  const substitutions = match.events.filter(e => e.type === 'substitution');

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link to="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="size-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-bold">{match.homeTeam} vs {match.awayTeam}</h1>
            {getStatusBadge()}
          </div>
        </div>

        {/* Match Score Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-center">Match Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-6">
              <div className="text-center flex-1">
                <div className="text-5xl font-bold mb-2">{match.homeScore}</div>
                <div className="text-lg text-muted-foreground">{match.homeTeam}</div>
              </div>
              <div className="mx-8 text-2xl text-muted-foreground">-</div>
              <div className="text-center flex-1">
                <div className="text-5xl font-bold mb-2">{match.awayScore}</div>
                <div className="text-lg text-muted-foreground">{match.awayTeam}</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="size-4" />
                <span>{displayMinute}</span>
              </div>
              <div className="flex items-center gap-1">
                <Trophy className="size-4" />
                <span>{goals.length} goals</span>
              </div>
              <div className="flex items-center gap-1">
                <Activity className="size-4" />
                <span>{match.events.length} events</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Match Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-500">{goals.length}</div>
                <div className="text-sm text-muted-foreground">Goals</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-500">{cards.length}</div>
                <div className="text-sm text-muted-foreground">Cards</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-500">{corners.length}</div>
                <div className="text-sm text-muted-foreground">Corners</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-500">{substitutions.length}</div>
                <div className="text-sm text-muted-foreground">Substitutions</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Events Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Match Events Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            {match.events.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No events yet. Events will appear here as the match progresses.
              </div>
            ) : (
              <div className="space-y-3">
                {/* Header */}
                <div className="grid grid-cols-2 gap-4 pb-2 border-b">
                  <div className="text-center font-semibold text-sm">{match.homeTeam}</div>
                  <div className="text-center font-semibold text-sm">{match.awayTeam}</div>
                </div>
                {/* Events sorted chronologically (oldest first) */}
                {match.events
                  .sort((a, b) => {
                    // Sort by minute first, then by event order if same minute
                    if (a.minute !== b.minute) {
                      return a.minute - b.minute;
                    }
                    // If same minute, maintain original order (by index in array)
                    return 0;
                  })
                  .map((event) => (
                    <div key={event.id} className="grid grid-cols-2 gap-4">
                      {event.team === 'home' ? (
                        <>
                          <EventItem
                            event={event}
                            homeTeam={match.homeTeam}
                            awayTeam={match.awayTeam}
                          />
                          <div></div>
                        </>
                      ) : (
                        <>
                          <div></div>
                          <EventItem
                            event={event}
                            homeTeam={match.homeTeam}
                            awayTeam={match.awayTeam}
                          />
                        </>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
