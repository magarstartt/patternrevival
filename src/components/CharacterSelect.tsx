"use client";

import { baseCharacters } from "@/lib/characters";
import type { Character } from "@/lib/types";
import { Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";

export function CharacterSelect({
  selected,
  onSelect
}: {
  selected: Character;
  onSelect: (character: Character) => void;
}) {
  const [uploads, setUploads] = useState<Character[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const characters = useMemo(() => [...baseCharacters, ...uploads], [uploads]);

  function handleUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file || !file.type.includes("png")) return;

    const src = URL.createObjectURL(file);
    const nextCharacter: Character = {
      id: `upload-${Date.now()}`,
      name: file.name.replace(/\.png$/i, "").slice(0, 12).toUpperCase() || "UPLOAD",
      patternClass: "CUSTOM",
      hp: 100,
      speed: "NORMAL",
      color: "#70ff89",
      src
    };

    setUploads((current) => [...current, nextCharacter]);
    onSelect(nextCharacter);
  }

  return (
    <div>
      <h1 className="screen-title">▸ PLAYER SELECT // CHOOSE YOUR SPECIMEN</h1>
      <div className="divider">────────────────────────────────────────</div>
      <div className="character-grid">
        {characters.map((character) => (
          <button
            className={`terminal-button character-card ${selected.id === character.id ? "is-selected" : ""}`}
            key={character.id}
            type="button"
            onClick={() => onSelect(character)}
          >
            {character.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt="" className="cube-sprite" src={character.src} />
            ) : (
              <span className="cube-sprite" style={{ "--cube-color": character.color } as React.CSSProperties} />
            )}
            <strong>[ {character.name} ]</strong>
            <small>
              {character.patternClass} · HP {character.hp} · SPD {character.speed}
            </small>
          </button>
        ))}
        <button
          className="upload-cell"
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleUpload(event.dataTransfer.files);
          }}
        >
          <Upload size={30} aria-hidden="true" />
          <span>[ UPLOAD+ ]</span>
          <small>DROP PNG SPECIMEN</small>
        </button>
      </div>
      <input
        ref={inputRef}
        hidden
        type="file"
        accept="image/png"
        onChange={(event) => handleUpload(event.target.files)}
      />
      <div className="divider">────────────────────────────────────────</div>
      <p>
        &gt; SELECTED: {selected.name}
        <br />
        PATTERN CLASS: {selected.patternClass} · HP: {selected.hp} · SPD: {selected.speed}
      </p>
    </div>
  );
}
