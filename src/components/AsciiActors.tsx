"use client";

import { useEffect, useState } from "react";

const frames = ["LOADING...", "PATTERN DETECTED", "ENEMY ONLINE"];

export function AnimatedBanner() {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setFrame((current) => (current + 1) % frames.length), 1200);
    return () => window.clearInterval(id);
  }, []);

  return <span className="banner">▸ {frames[frame]}</span>;
}

export function AsciiActors() {
  return (
    <div className="ascii-stage panel author-panel" style={{ marginLeft: "100px" }} aria-label="cube player facing pink eyed monster">
      <img
        src="/author/profile.png"
        alt="Creator"
        className="author-image"
      />

      <div className="author-info">
        <h3 style={{ color: "#ff00ff", fontSize: "1.2em", fontWeight: "bold" }}>asterism.eth</h3>
        <p>
          @adamilenich
 is a creative technologist and community lead at OpenSea, formerly with Rarible and Twitter, while also being a member of @thedoomedxyz
. They actively build and engage the PATTERN RETRIEVAL community through creative remixes, allowlist management, and appreciation for participants' talent in an NFT/crypto project context. 


        </p>
      </div>
    </div>
  );
}