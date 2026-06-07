import { AnimatedBanner, AsciiActors } from "@/components/AsciiActors";
import { NavBar } from "@/components/NavBar";
import Link from "next/link";

export default function Home() {
  return (
    <main className="site-shell">
      <NavBar />
      <section className="hero">
        <div className="section-inner hero-grid">
          <div>
            <AnimatedBanner />
            <h1 className="ascii-title">
  <span className="pattern-text">PATTERN</span>
  <br />
  <span className="revival-text">REVIVAL</span>
</h1>
            <p className="subtitle">{"//"} DEFEND THE GRID. DESTROY THE NOISE.</p>
            <div className="setup-actions">
              <Link className="terminal-button primary-action" href="/play">
                ▸ PLAY NOW
              </Link>
              <Link className="terminal-button blue" href="/play#difficulty">
                ▸ CHOOSE DIFFICULTY
              </Link>
              <Link className="terminal-button red" href="/play#character">
                ▸ CHOOSE CHARACTER
              </Link>
              <Link className="terminal-button amber" href="/leaderboard">
                ▸ LEADERBOARD
              </Link>
            </div>
          </div>
          <AsciiActors />
        </div>
      </section>
      <section id="about" className="section">
        <div className="section-inner">
          <h2 className="screen-title">{"//"} ABOUT PATTERN REVIVAL</h2>
          <div className="panel terminal-copy">
            <p>
              PATTERN REVIVAL IS A CRT SURVIVAL ARCADE EXPERIMENT. PICK A SPECIMEN, TUNE THE SIGNAL, AND HOLD THE GRID
              WHILE PINK-EYED NOISE ENTITIES TRY TO COLLAPSE THE ARCHIVE. EVERY WAVE INTENSIFIES THE STATIC.
            </p>
            <div className="stats-row">
              <span>SPECIMENS: ???</span>
              <span>ENEMIES: ONLINE</span>
              <span>VERSION: 1.0</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
