"use client";

import { saveScore } from "@/lib/leaderboard";
import type { Difficulty } from "@/lib/types";
import Link from "next/link";
import { FormEvent, useState } from "react";

export function GameOver({
  score,
  wave,
  difficulty,
  character,
  onPlayAgain
}: {
  score: number;
  wave: number;
  difficulty: Difficulty;
  character: string;
  onPlayAgain: () => void;
}) {
  const [handle, setHandle] = useState("@");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = handle.trim();

    if (!/^@[A-Za-z0-9_]{1,15}$/.test(trimmed)) {
      setError("HANDLE MUST START WITH @ AND USE NO SPACES");
      return;
    }

    await saveScore({
      twitter_handle: trimmed,
      score,
      wave,
      difficulty,
      character
    });

    setSaved(true);
    setError("");
  }

  return (
    <section className="screen panel">
      <h1 className="screen-title">{"//"} PATTERN LOST — RETRIEVAL FAILED</h1>
      <p>FINAL SCORE: {score.toString().padStart(6, "0")}</p>
      <p>WAVE REACHED: {wave.toString().padStart(2, "0")}</p>
      <p>CHARACTER: {character}</p>
      <p>DIFFICULTY: {difficulty}</p>
      <form className="score-form" onSubmit={submit}>
        <strong>▸ SUBMIT TO LEADERBOARD</strong>
        <div className="divider">────────────────────────</div>
        <label>
          TWITTER HANDLE:
          <input className="terminal-input" value={handle} onChange={(event) => setHandle(event.target.value)} />
        </label>
        {error ? <span className="error">{error}</span> : null}
        {saved ? <span>SCORE SAVED TO ARCHIVE ✓</span> : null}
        <button className="terminal-button" type="submit">
          ▸ SAVE SCORE
        </button>
      </form>
      <div className="game-actions" style={{ position: "static", marginTop: "1.5rem" }}>
        <button className="terminal-button" type="button" onClick={onPlayAgain}>
          ▸ PLAY AGAIN
        </button>
        <Link className="terminal-button" href="/">
          ▸ HOME
        </Link>
      </div>
    </section>
  );
}
