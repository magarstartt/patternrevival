import type { Difficulty, ScoreEntry } from "./types";

const STORAGE_KEY = "pattern-revival-leaderboard";

export const fallbackScores: ScoreEntry[] = [
  {
    id: "demo-1",
    twitter_handle: "@player1",
    score: 9420,
    wave: 12,
    difficulty: "HARD",
    character: "CUBE-02",
    created_at: "2026-06-01T10:00:00.000Z"
  },
  {
    id: "demo-2",
    twitter_handle: "@player2",
    score: 7310,
    wave: 9,
    difficulty: "HARD",
    character: "CUBE-01",
    created_at: "2026-06-02T10:00:00.000Z"
  },
  {
    id: "demo-3",
    twitter_handle: "@signal",
    score: 5020,
    wave: 7,
    difficulty: "NORMAL",
    character: "CUBE-03",
    created_at: "2026-06-03T10:00:00.000Z"
  }
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function hasSupabase() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

function getStoredScores(): ScoreEntry[] {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as ScoreEntry[];
  } catch {
    return [];
  }
}

function setStoredScores(scores: ScoreEntry[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
}

export async function fetchScores(filter: Difficulty | "ALL" = "ALL") {
  if (hasSupabase()) {
    const difficultyFilter = filter === "ALL" ? "" : `&difficulty=eq.${filter}`;
    const response = await fetch(
      `${supabaseUrl}/rest/v1/leaderboard?select=*&order=score.desc&limit=50${difficultyFilter}`,
      {
        headers: {
          apikey: supabaseAnonKey!,
          Authorization: `Bearer ${supabaseAnonKey}`
        },
        cache: "no-store"
      }
    );

    if (response.ok) {
      return (await response.json()) as ScoreEntry[];
    }
  }

  const scores = [...getStoredScores(), ...fallbackScores].sort((a, b) => b.score - a.score);
  return filter === "ALL" ? scores : scores.filter((score) => score.difficulty === filter);
}

export async function saveScore(entry: ScoreEntry) {
  const payload = {
    ...entry,
    twitter_handle: entry.twitter_handle.trim(),
    created_at: new Date().toISOString()
  };

  if (hasSupabase()) {
    const response = await fetch(`${supabaseUrl}/rest/v1/leaderboard`, {
      method: "POST",
      headers: {
        apikey: supabaseAnonKey!,
        Authorization: `Bearer ${supabaseAnonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) return;
  }

  setStoredScores([{ ...payload, id: crypto.randomUUID() }, ...getStoredScores()].slice(0, 50));
}
