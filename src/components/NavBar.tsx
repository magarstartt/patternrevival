"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function NavBar() {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <>
      <div className="status-bar" aria-label="system status">
        <span>STATUS: ONLINE</span>
        <span>PATTERN//REVIVAL</span>
      </div>
      <header className="nav">
        <Link className="logo" href="/" onClick={close}>
          [PATTERN REVIVAL]
        </Link>
        <button className="terminal-button" type="button" onClick={() => setOpen(true)}>
          <Menu size={18} aria-hidden="true" /> MENU
        </button>
      </header>
      <aside className={`menu-panel ${open ? "open" : ""}`} aria-hidden={!open}>
        <button className="terminal-button" type="button" onClick={close}>
          <X size={18} aria-hidden="true" /> CLOSE [ESC]
        </button>
        <nav>
          <Link onClick={close} href="/">
            ▸ HOME
          </Link>
          <Link onClick={close} href="/#about">
            ▸ ABOUT
          </Link>
          <Link onClick={close} href="/leaderboard">
            ▸ LEADERBOARD
          </Link>
          <Link onClick={close} href="/play">
            ▸ PLAY
          </Link>
        </nav>
      </aside>
    </>
  );
}
