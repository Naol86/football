import { useState, useEffect, useRef } from 'react';
import { createMatch, getAllMatches, createAllMatchesSSE } from '../lib/api';
import type { Match, SSEMessage, AllMatchesUpdate } from '../types';
import MatchCard from '../components/MatchCard';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Plus } from 'lucide-react';

export default function Home() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sseRef = useRef<EventSource | null>(null);

  // Initialize matches and SSE connection
  useEffect(() => {
    // Fetch initial matches
    getAllMatches()
      .then(setMatches)
      .catch((err) => {
        console.error('Error fetching matches:', err);
        setError('Failed to load matches');
      });

    // Set up SSE connection for all matches
    const eventSource = createAllMatchesSSE(
      (message: SSEMessage) => {
        if (message.type === 'all_matches_update') {
          const data = message.data as AllMatchesUpdate;
          setMatches(data.matches);
        }
      },
      (err) => {
        console.error('SSE error:', err);
        setError('Connection lost. Please refresh the page.');
      }
    );

    sseRef.current = eventSource;

    return () => {
      eventSource.close();
    };
  }, []);

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!homeTeam.trim() || !awayTeam.trim()) {
      setError('Please enter both team names');
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      await createMatch(homeTeam.trim(), awayTeam.trim());
      setHomeTeam('');
      setAwayTeam('');
    } catch (err) {
      console.error('Error creating match:', err);
      setError('Failed to create match');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">⚽ Football Match Dashboard</h1>
          <p className="text-muted-foreground">Real-time match simulation and streaming</p>
        </div>

        {/* Create Match Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="size-5" />
              Create New Match
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateMatch} className="flex flex-col sm:flex-row gap-4">
              <Input
                type="text"
                placeholder="Home Team"
                value={homeTeam}
                onChange={(e) => setHomeTeam(e.target.value)}
                disabled={isCreating}
                className="flex-1"
              />
              <Input
                type="text"
                placeholder="Away Team"
                value={awayTeam}
                onChange={(e) => setAwayTeam(e.target.value)}
                disabled={isCreating}
                className="flex-1"
              />
              <Button type="submit" disabled={isCreating}>
                {isCreating ? 'Creating...' : 'Create Match'}
              </Button>
            </form>
            {error && (
              <p className="text-sm text-destructive mt-2">{error}</p>
            )}
          </CardContent>
        </Card>

        {/* Matches List */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">
            Matches {matches.length > 0 && `(${matches.length})`}
          </h2>
          
          {matches.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  No matches yet. Create your first match above!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
