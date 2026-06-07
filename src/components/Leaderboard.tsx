"use client";

import { fetchScores } from "@/lib/leaderboard";
import type { Difficulty, ScoreEntry } from "@/lib/types";
import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const filters: Array<Difficulty | "ALL"> = ["ALL", "EASY", "NORMAL", "HARD"];

export function Leaderboard() {
  const [filter, setFilter] = useState<Difficulty | "ALL">("ALL");
  const [scores, setScores] = useState<ScoreEntry[]>([]);

  const refresh = useCallback(async (nextFilter = filter) => {
    setScores(await fetchScores(nextFilter));
  }, [filter]);

  useEffect(() => {
    void refresh(filter);
    const id = window.setInterval(() => void refresh(filter), 30000);
    return () => window.clearInterval(id);
  }, [filter, refresh]);

  return (
    <section className="section">
      <div className="section-inner panel terminal-copy">
        <h1 className="screen-title">{"//"} GLOBAL LEADERBOARD · PATTERN REVIVAL</h1>
        <div className="choice-grid" style={{ marginBottom: "1rem" }}>
          {filters.map((item) => (
            <button
              className={`terminal-button ${filter === item ? "is-selected" : ""}`}
              key={item}
              type="button"
              onClick={() => setFilter(item)}
            >
              ▸ FILTER: {item}
            </button>
          ))}
          <button className="terminal-button" type="button" onClick={() => void refresh()}>
            <RefreshCw size={16} aria-hidden="true" /> REFRESH
          </button>
        </div>
        <div className="leaderboard-wrap">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>RANK</th>
                <th>HANDLE</th>
                <th>SCORE</th>
                <th>WAVE</th>
                <th>DIFFICULTY</th>
                <th>DATE</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((entry, index) => (
                <tr key={`${entry.id ?? entry.twitter_handle}-${index}`}>
                  <td>{String(index + 1).padStart(2, "0")}</td>
                  <td>{entry.twitter_handle}</td>
                  <td>{entry.score.toString().padStart(6, "0")}</td>
                  <td>{String(entry.wave).padStart(2, "0")}</td>
                  <td>{entry.difficulty}</td>
                  <td>{entry.created_at ? entry.created_at.slice(0, 10) : new Date().toISOString().slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
