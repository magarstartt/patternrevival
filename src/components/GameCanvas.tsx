"use client";

import type { AudioSettings, Character, Difficulty } from "@/lib/types";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type GameResult = {
  score: number;
  wave: number;
};

type Player = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  grounded: boolean;
};

type Enemy = {
  x: number;
  y: number;
  size: number;
  speed: number;
  hp: number;
};

type Shot = {
  x: number;
  y: number;
  vx: number;
};

const difficultyScale: Record<Difficulty, number> = {
  EASY: 0.7,
  NORMAL: 1.4,
  HARD: 2.5
};

export function GameCanvas({
  difficulty,
  character,
  audio,
  onGameOver
}: {
  difficulty: Difficulty;
  character: Character;
  audio: AudioSettings;
  onGameOver: (result: GameResult) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keys = useRef(new Set<string>());
  const player = useRef<Player>({ x: 80, y: 0, vx: 0, vy: 0, hp: character.hp, grounded: false });
  const enemies = useRef<Enemy[]>([]);
  const shots = useRef<Shot[]>([]);
  const lastShot = useRef(0);
  const animation = useRef(0);
  const audioContext = useRef<AudioContext | null>(null);
  const characterImage = useRef<HTMLImageElement | null>(null);
  const enemyImage = useRef<HTMLImageElement | null>(null);
  const bulletImage = useRef<HTMLImageElement | null>(null);
  const pausedRef = useRef(false);
  const scoreRef = useRef(0);
  const waveRef = useRef(1);
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [time, setTime] = useState(0);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (!character.src) {
      characterImage.current = null;
      return;
    }

    const image = new Image();
    image.src = character.src;
    image.onload = () => {
      characterImage.current = image;
    };
  }, [character.src]);

  useEffect(() => {
    const enemy = new Image();
    enemy.src = "/enemies/monster.png";
    enemy.onload = () => { enemyImage.current = enemy; };

    const bullet = new Image();
    bullet.src = "/effects/bullet.png";
    bullet.onload = () => { bulletImage.current = bullet; };
  }, []);

  const beep = useCallback((frequency: number, duration = 0.06, type: OscillatorType = "square") => {
    if (!audio.sfx || typeof window === "undefined") return;
    const context = audioContext.current ?? new AudioContext();
    audioContext.current = context;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.value = 0.035;
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }, [audio.sfx]);

  const spawnWave = useCallback((nextWave: number, width: number, height: number) => {
    const count = Math.min(6 + nextWave * 2, 40);
    const scale = difficultyScale[difficulty];
    enemies.current = Array.from({ length: count }, (_, index) => ({
      x: width - 60 + index * 76,
      y: height - 76,
      size: 38 + Math.min(nextWave, 5) * 2,
      speed: (2.8 + nextWave * 0.5) * scale,
      hp: 1
    }));
  }, [difficulty]);

  const reset = useCallback(() => {
    const canvas = canvasRef.current;
    const width = canvas?.clientWidth ?? 1200;
    const height = canvas?.clientHeight ?? 700;
    player.current = { x: 80, y: height - 96, vx: 0, vy: 0, hp: character.hp, grounded: true };
    shots.current = [];
    scoreRef.current = 0;
    waveRef.current = 1;
    setScore(0);
    setWave(1);
    setTime(0);
    spawnWave(1, width, height);
  }, [character.hp, spawnWave]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => keys.current.add(event.key.toLowerCase());
    const onKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let last = performance.now();
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.floor(rect.width * ratio);
      canvas.height = Math.floor(rect.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    resize();
    reset();
    window.addEventListener("resize", resize);

    const drawCube = (x: number, y: number, size: number) => {
      if (characterImage.current) {
        context.save();
        context.shadowColor = character.color;
        context.shadowBlur = 22;
        context.imageSmoothingEnabled = false;
        const img = characterImage.current;

const aspect = img.width / img.height;

let drawWidth = size;
let drawHeight = size;

if (aspect > 1) {
  drawHeight = size / aspect;
} else {
  drawWidth = size * aspect;
}

context.drawImage(
  img,
  x,
  y,
  drawWidth,
  drawHeight
);
        context.restore();
        return;
      }

      context.save();
      context.shadowColor = character.color;
      context.shadowBlur = 20;
      context.fillStyle = character.color;
      context.fillRect(x, y, size, size);
      context.strokeStyle = "#001f0a";
      context.lineWidth = 4;
      context.strokeRect(x + size * 0.28, y, size * 0.44, size);
      context.strokeRect(x, y + size * 0.28, size, size * 0.44);
      context.restore();
    };

    const loop = (now: number) => {
      const delta = Math.min(32, now - last);
      last = now;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const floor = height - 44;

      if (!pausedRef.current) {
        setTime((current) => current + delta / 1000);
        const p = player.current;
        const speed = character.speed === "FAST" ? 5.2 : character.speed === "SLOW" ? 3.4 : 4.2;
        p.vx = 0;
        if (keys.current.has("arrowleft") || keys.current.has("a")) p.vx -= speed;
        if (keys.current.has("arrowright") || keys.current.has("d")) p.vx += speed;
        if ((keys.current.has("arrowup") || keys.current.has("w") || keys.current.has(" ")) && p.grounded) {
          p.vy = -13.2;
          p.grounded = false;
        }
        if ((keys.current.has("shift") || keys.current.has("enter")) && now - lastShot.current > 230) {
          shots.current.push({ x: p.x + 46, y: p.y + 20, vx: 14 });
          lastShot.current = now;
          beep(520);
        }

        p.vy += 0.62;
        p.x = Math.max(10, Math.min(width - 56, p.x + p.vx));
        p.y += p.vy;
        if (p.y > floor - 46) {
          p.y = floor - 46;
          p.vy = 0;
          p.grounded = true;
        }

        shots.current = shots.current.map((shot) => ({ ...shot, x: shot.x + shot.vx })).filter((shot) => shot.x < width + 30);
        enemies.current = enemies.current.map((enemy) => ({
          ...enemy,
          x: enemy.x - enemy.speed - waveRef.current * 0.02
        }));

        for (const shot of shots.current) {
          for (const enemy of enemies.current) {
            const hit = shot.x > enemy.x && shot.x < enemy.x + enemy.size && shot.y > enemy.y && shot.y < enemy.y + enemy.size;
            if (hit) {
              enemy.hp -= 1;
              shot.x = width + 99;
              if (enemy.hp <= 0) {
                setScore((current) => {
                  const next = current + 120 * waveRef.current;
                  scoreRef.current = next;
                  return next;
                });
                beep(220, 0.08, "sawtooth");
              }
            }
          }
        }

        enemies.current = enemies.current.filter((enemy) => enemy.hp > 0 && enemy.x > -80);

        for (const enemy of enemies.current) {
          const overlap =
            p.x < enemy.x + enemy.size &&
            p.x + 46 > enemy.x &&
            p.y < enemy.y + enemy.size &&
            p.y + 46 > enemy.y;
          if (overlap) {
            enemy.x = width + Math.random() * 240;
            p.hp -= 12 * difficultyScale[difficulty];
            setFlash(true);
            window.setTimeout(() => setFlash(false), 190);
            beep(90, 0.11, "triangle");
          }
        }

        if (p.hp <= 0) {
          cancelAnimationFrame(animation.current);
          onGameOver({ score: scoreRef.current, wave: waveRef.current });
          return;
        }

        if (enemies.current.length === 0) {
          const nextWave = waveRef.current + 1;
          waveRef.current = nextWave;
          setWave(nextWave);
          spawnWave(nextWave, width, height);
          setScore((current) => {
            const next = current + 500;
            scoreRef.current = next;
            return next;
          });
        }
      }

      context.clearRect(0, 0, width, height);
      context.fillStyle = "#000";
      context.fillRect(0, 0, width, height);
      context.strokeStyle = "rgba(46, 168, 255, 0.18)";
      context.lineWidth = 1;
      const offset = (now / 40) % 32;
      for (let x = -32; x < width + 32; x += 32) {
        context.beginPath();
        context.moveTo(x - offset, 0);
        context.lineTo(x - offset, height);
        context.stroke();
      }
      for (let y = 0; y < height; y += 32) {
        context.beginPath();
        context.moveTo(0, y + offset);
        context.lineTo(width, y + offset);
        context.stroke();
      }

      context.strokeStyle = "#2ea8ff";
      context.shadowColor = "#2ea8ff";
      context.shadowBlur = 14;
      context.beginPath();
      context.moveTo(0, floor);
      context.lineTo(width, floor);
      context.stroke();

      drawCube(player.current.x, player.current.y, 90);

      context.fillStyle = "#ffd166";
      for (const shot of shots.current) {
        context.shadowColor = "#ffd166";
        context.shadowBlur = 14;
        if (bulletImage.current) { context.drawImage(bulletImage.current, shot.x, shot.y, 30, 30); } else { context.fillRect(shot.x, shot.y, 12, 12); }
      }

      for (const enemy of enemies.current) {
        context.save();
        if (enemyImage.current) {
          context.shadowColor = "#ff3b5c";
          context.shadowBlur = 24;
          context.drawImage(enemyImage.current, enemy.x, enemy.y, enemy.size, enemy.size);
          context.restore();
          continue;
        }
        context.shadowColor = "#ff3b5c";
        context.shadowBlur = 24;
        context.fillStyle = "#210611";
        context.strokeStyle = "#ff3b5c";
        context.lineWidth = 2;
        context.beginPath();
        context.roundRect(enemy.x, enemy.y, enemy.size, enemy.size, 5);
        context.fill();
        context.stroke();
        context.fillStyle = "#ff3b5c";
        context.fillRect(enemy.x + 9, enemy.y + 12, 8, 8);
        context.fillRect(enemy.x + enemy.size - 17, enemy.y + 12, 8, 8);
        context.fillStyle = "#2ea8ff";
        context.fillRect(enemy.x + 12, enemy.y + enemy.size - 10, enemy.size - 24, 3);
        context.restore();
      }

      animation.current = requestAnimationFrame(loop);
    };

    animation.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animation.current);
    };
  }, [beep, character, difficulty, onGameOver, reset, spawnWave]);

  const hpBlocks = Math.max(0, Math.ceil(player.current.hp / character.hp * 6));
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);

  return (
    <section className="game-shell">
      <div className="hud">
        <span>
          PATTERN REVIVAL // SCORE: {score.toString().padStart(5, "0")} · HP: {"█".repeat(hpBlocks)}
          {"░".repeat(6 - hpBlocks)} · WAVE: {String(wave).padStart(2, "0")} · TIME: {String(minutes).padStart(2, "0")}:
          {String(seconds).padStart(2, "0")}
        </span>
      </div>
      <canvas ref={canvasRef} className="game-canvas" aria-label="Pattern Revival gameplay canvas" />
      <div className={`damage-flash ${flash ? "active" : ""}`} />
      <div className="game-actions">
        <button className="terminal-button" type="button" onClick={() => setPaused((current) => !current)}>
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />} {paused ? "RESUME" : "PAUSE"}
        </button>
        <button className="terminal-button" type="button" onClick={reset}>
          <RotateCcw size={16} aria-hidden="true" /> RESET
        </button>
      </div>
    </section>
  );
}
