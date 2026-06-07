"use client";

import type { Difficulty } from "@/lib/types";

const options: Array<{ id: Difficulty; label: string; note: string }> = [
  { id: "EASY", label: "EASY", note: "NOISE LEVEL LOW" },
  { id: "NORMAL", label: "NORMAL", note: "PATTERN UNSTABLE" },
  { id: "HARD", label: "HARD", note: "FULL CORRUPTION" }
];

export function DifficultySelect({
  value,
  onChange
}: {
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
}) {
  return (
    <div>
      <h1 className="screen-title">▸ SELECT DIFFICULTY</h1>
      <div className="divider">────────────────────────────</div>
      <div className="choice-grid">
        {options.map((option) => (
          <button
            className={`terminal-button ${value === option.id ? "is-selected" : ""}`}
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
          >
            ▸ {option.label} {value === option.id ? "✓" : ""} {"//"} {option.note}
          </button>
        ))}
      </div>
      <div className="divider">────────────────────────────</div>
    </div>
  );
}
