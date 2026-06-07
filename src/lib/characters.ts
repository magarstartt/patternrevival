import type { Character } from "./types";

export const baseCharacters: Character[] = [
  {
    id: "underscore",
    name: "_",
    patternClass: "VOID",
    hp: 100,
    speed: "NORMAL",
    color: "#7d6cff",
    src: "/characters/_.png"
  },
  {
    id: "percent",
    name: "%",
    patternClass: "CHAOS",
    hp: 90,
    speed: "FAST",
    color: "#ff5b5b",
    src: "/characters/percent.png"
  },
  {
    id: "dollar",
    name: "$",
    patternClass: "TRACKER",
    hp: 120,
    speed: "NORMAL",
    color: "#73ff7c",
    src: "/characters/$.png"
  },
  {
    id: "bang",
    name: "-BANG",
    patternClass: "RETRIEVAL",
    hp: 140,
    speed: "SLOW",
    color: "#ffd84d",
    src: "/characters/bang.png"
  }
];
