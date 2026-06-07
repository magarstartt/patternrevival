export type Difficulty = "EASY" | "NORMAL" | "HARD";

export type AudioSettings = {
  sfx: boolean;
  music: boolean;
};

export type Character = {
  id: string;
  name: string;
  patternClass: string;
  hp: number;
  speed: "SLOW" | "NORMAL" | "FAST";
  color: string;
  src?: string;
};

export type ScoreEntry = {
  id?: string;
  twitter_handle: string;
  score: number;
  wave: number;
  difficulty: Difficulty;
  character: string;
  created_at?: string;
};
