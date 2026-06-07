"use client";

import { CharacterSelect } from "@/components/CharacterSelect";
import { DifficultySelect } from "@/components/DifficultySelect";
import { GameCanvas } from "@/components/GameCanvas";
import { GameOver } from "@/components/GameOver";
import { NavBar } from "@/components/NavBar";
import { baseCharacters } from "@/lib/characters";
import type { AudioSettings, Difficulty } from "@/lib/types";
import Link from "next/link";
import { useCallback, useState } from "react";

type Screen = "SETUP" | "GAME" | "OVER";

export default function PlayPage() {
  const [screen, setScreen] = useState<Screen>("SETUP");
  const [difficulty, setDifficulty] = useState<Difficulty>("NORMAL");
  const [audio, setAudio] = useState<AudioSettings>({ sfx: true, music: false });
  const [character, setCharacter] = useState(baseCharacters[0]);
  const [result, setResult] = useState({ score: 0, wave: 1 });

  const gameOver = useCallback((nextResult: { score: number; wave: number }) => {
    setResult(nextResult);
    setScreen("OVER");
  }, []);

  if (screen === "GAME") {
    return (
      <main className="site-shell">
        <NavBar />
        <GameCanvas difficulty={difficulty} character={character} audio={audio} onGameOver={gameOver} />
      </main>
    );
  }

  if (screen === "OVER") {
    return (
      <main className="site-shell">
        <NavBar />
        <GameOver
          score={result.score}
          wave={result.wave}
          difficulty={difficulty}
          character={character.name}
          onPlayAgain={() => setScreen("SETUP")}
        />
      </main>
    );
  }

  return (
    <main className="site-shell">
      <NavBar />
      <section className="screen panel terminal-copy">
        <h1 className="screen-title">PATTERN REVIVAL // READY ROOM</h1>
        <div className="setup-actions">
          <button className="terminal-button primary-action" type="button" onClick={() => setScreen("GAME")}>
            ▸ PLAY NOW
          </button>
          <a className="terminal-button blue" href="#difficulty">
            ▸ CHOOSE DIFFICULTY
          </a>
          <a className="terminal-button red" href="#character">
            ▸ CHOOSE CHARACTER
          </a>
          <a className="terminal-button amber" href="#audio">
            ▸ SOUND
          </a>
        </div>

        <div className="ready-grid">
          <div className="panel terminal-copy ready-preview">
            <pre className="monster-eyes">{`
        .-""""-.
      .'  .--.  '.
     /   / <> \\   \\
    |   |  <>  |   |
     \\   \\____/   /
      '.        .'
        '-.__.-'
`}</pre>
            <p>
              SELECTED: {character.name}
              <br />
              DIFFICULTY: {difficulty}
              <br />
              CONTROLS: A/D OR ←/→ MOVE · W/SPACE JUMP · SHIFT/ENTER SHOOT
            </p>
          </div>
          <div id="audio" className="panel terminal-copy">
            <h2>▸ AUDIO SETTINGS</h2>
            <p>
              SOUND FX :{" "}
              <button className={`terminal-button ${audio.sfx ? "is-selected" : ""}`} type="button" onClick={() => setAudio({ ...audio, sfx: true })}>
                ON
              </button>{" "}
              <button className={`terminal-button ${!audio.sfx ? "is-selected" : ""}`} type="button" onClick={() => setAudio({ ...audio, sfx: false })}>
                OFF
              </button>
            </p>
          </div>
        </div>

        <div id="difficulty" className="setup-block">
          <DifficultySelect value={difficulty} onChange={setDifficulty} />
        </div>

        <div id="character" className="setup-block">
          <CharacterSelect selected={character} onSelect={setCharacter} />
        </div>

        <button className="terminal-button primary-action" type="button" onClick={() => setScreen("GAME")}>
          ▸ PLAY NOW
        </button>

        <div className="game-actions" style={{ position: "static", marginTop: "1.5rem" }}>
          <Link className="terminal-button" href="/">
            ▸ HOME
          </Link>
        </div>
      </section>
    </main>
  );
}
