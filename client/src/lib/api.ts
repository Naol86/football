import type { Match, SSEMessage } from "@/types";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export async function createMatch(homeTeam: string, awayTeam: string): Promise<Match> {
  const response = await fetch(`${API_BASE_URL}/matches`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ homeTeam, awayTeam }),
  });

  if (!response.ok) {
    throw new Error('Failed to create match');
  }

  return response.json();
}

export async function getAllMatches(): Promise<Match[]> {
  const response = await fetch(`${API_BASE_URL}/matches`);

  if (!response.ok) {
    throw new Error('Failed to fetch matches');
  }

  return response.json();
}

export async function getMatch(matchId: string): Promise<Match> {
  const response = await fetch(`${API_BASE_URL}/matches/${matchId}`);

  if (!response.ok) {
    throw new Error('Failed to fetch match');
  }

  return response.json();
}

export function createSSEConnection(
  url: string,
  onMessage: (data: SSEMessage) => void,
  onError?: (error: Event) => void
): EventSource {
  const eventSource = new EventSource(url);

  eventSource.onmessage = (event) => {
    try {
      const data: SSEMessage = JSON.parse(event.data);
      onMessage(data);
    } catch (error) {
      console.error('Error parsing SSE message:', error);
    }
  };

  eventSource.onerror = (error) => {
    console.error('SSE connection error:', error);
    if (onError) {
      onError(error);
    }
  };

  return eventSource;
}

export function createAllMatchesSSE(
  onMessage: (data: SSEMessage) => void,
  onError?: (error: Event) => void
): EventSource {
  return createSSEConnection(`${API_BASE_URL}/sse/all`, onMessage, onError);
}

export function createMatchSSE(
  matchId: string,
  onMessage: (data: SSEMessage) => void,
  onError?: (error: Event) => void
): EventSource {
  return createSSEConnection(`${API_BASE_URL}/sse/${matchId}`, onMessage, onError);
}

