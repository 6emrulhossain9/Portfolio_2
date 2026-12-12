'use client';

import { useState } from 'react';
import {
  certificates,
  experience,
  headings,
  person,
  writing,
} from '@/lib/content';
import { ROOM_MAP } from '@/lib/rooms';
import { usePortfolioStore } from '@/lib/store';
import { soundEngine } from '@/lib/sound';
import { terminalEngine } from '../scene/terminal/engine';
import { MagneticButton } from './MagneticButton';
import { SplitHeading } from './SplitHeading';
import { Callouts } from './Callouts';
import { ProjectPanel } from './ProjectPanel';
import { XorLab } from './XorLab';
import { Contact } from './Contact';

const QUICK_COMMANDS = ['whoami', 'projects', 'xor', 'help'] as const;

export function Sections() {
  const navigateToRoom = usePortfolioStore((s) => s.navigateToRoom);
  const activeCertIndex = usePortfolioStore((s) => s.activeCertIndex);
  const setActiveCertIndex = usePortfolioStore((s) => s.setActiveCertIndex);
  const setTerminalFocused = usePortfolioStore((s) => s.setTerminalFocused);

  const [shellInput, setShellInput] = useState('');
  const [lastExecuted, setLastExecuted] = useState<string>('');

  const handleRunHeroCommand = (cmd: string) => {
    const clean = cmd.trim();
    if (!clean) return;
    soundEngine.playKeyClick();
    usePortfolioStore.getState().registerKeyPress('Enter');
    setTerminalFocused(true);
    terminalEngine.runCommand(clean);
    setLastExecuted(clean);
    setShellInput('');
  };

  return (
    <main id="main-content" className="relative z-10">
      {/* 1. HERO ROOM (200vh) */}
      <section
        id="room-hero"
        data-room="hero"
        style={{ height: `${ROOM_MAP.hero.heightVh}vh` }}
        className="relative"
      >
        <div className="section-scrim-dark sticky top-0 flex min-h-screen items-center pt-16 pb-10">
          <div className="editorial-grid">
            <div className="editorial-col py-6 pr-4">
              <SplitHeading
                as="h1"
                text={person.displayName}
                roomId="hero"
                className="font-display text-[#F3F2FF]"
              />

              <p className="font-body mt-5 text-[#F3F2FF]/90">
                {person.headline}
              </p>

              <p className="mt-2 text-sm text-[#B9BCE3]">{person.city}</p>

              {/* Inline interactive shell bridge directly driving the 3D laptop screen */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleRunHeroCommand(shellInput);
                }}
                className="mt-6 max-w-md"
              >
                <label
                  htmlFor="hero-terminal-input"
                  className="block text-sm text-[#B9BCE3]"
                >
                  Run a command on the laptop terminal
                </label>
                <div className="mt-2 flex items-center gap-2 border-b border-[#F3F2FF]/30 pb-1.5 focus-within:border-[#FFB627]">
                  <span
                    aria-hidden="true"
                    className="font-mono-lab text-sm text-[#7EF2E0]"
                  >
                    $
                  </span>
                  <input
                    id="hero-terminal-input"
                    type="text"
                    value={shellInput}
                    onFocus={() => setTerminalFocused(true)}
                    onBlur={() => setTerminalFocused(false)}
                    onChange={(e) => {
                      setShellInput(e.target.value);
                      soundEngine.playKeyClick();
                      usePortfolioStore.getState().registerKeyPress(e.target.value.slice(-1) || 'KeyA');
                    }}
                    placeholder="help, whoami, projects, xor..."
                    className="font-mono-lab w-full bg-transparent text-sm text-[#F3F2FF] placeholder:text-[#B9BCE3]/55 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer whitespace-nowrap px-2 py-1 text-xs font-semibold text-[#FFB627] transition-opacity hover:opacity-80"
                  >
                    Run
                  </button>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {QUICK_COMMANDS.map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => handleRunHeroCommand(cmd)}
                      className="font-mono-lab cursor-pointer rounded border border-[#F3F2FF]/20 px-2.5 py-1 text-xs text-[#7EF2E0] transition-colors hover:border-[#FFB627] hover:text-[#FFB627]"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>

                {lastExecuted && (
                  <p
                    aria-live="polite"
                    className="font-mono-lab mt-2 text-xs text-[#B9BCE3]"
                  >
                    Executed on screen: {lastExecuted}
                  </p>
                )}
              </form>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <MagneticButton
                  variant="primary"
                  onClick={() => navigateToRoom('work')}
                >
                  Explore work
                </MagneticButton>
                <MagneticButton
                  variant="secondary"
                  onClick={() => navigateToRoom('about')}
                >
                  Take it apart
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT ROOM (400vh) */}
      <section
        id="room-about"
        data-room="about"
        style={{ height: `${ROOM_MAP.about.heightVh}vh` }}
        className="relative"
      >
        <div className="section-scrim-cobalt sticky top-0 flex min-h-screen items-center pt-16 pb-10">
          <div className="editorial-grid">
            <div className="editorial-col">
              <Callouts />
            </div>
          </div>
        </div>
      </section>

      {/* 3. WORK ROOM (700vh) */}
      <section
        id="room-work"
        data-room="work"
        style={{ height: `${ROOM_MAP.work.heightVh}vh` }}
        className="relative"
      >
        <div className="section-scrim-dark sticky top-0 flex min-h-screen items-center pt-16 pb-10">
          <div className="editorial-grid">
            <div className="editorial-col">
              <ProjectPanel />
            </div>
          </div>
        </div>
      </section>

      {/* 4. LAB ROOM (250vh) */}
      <section
        id="room-lab"
        data-room="lab"
        style={{ height: `${ROOM_MAP.lab.heightVh}vh` }}
        className="relative"
      >
        <div className="section-scrim-plum sticky top-0 flex min-h-screen items-center pt-16 pb-10">
          <div className="editorial-grid">
            <div className="editorial-col">
              <XorLab />
            </div>
          </div>
        </div>
      </section>

      {/* 5. EXPERIENCE ROOM (250vh) */}
      <section
        id="room-experience"
        data-room="experience"
        style={{ height: `${ROOM_MAP.experience.heightVh}vh` }}
        className="relative"
      >
        <div className="section-scrim-dark sticky top-0 flex min-h-screen items-center pt-16 pb-10">
          <div className="editorial-grid">
            <div className="editorial-col py-8 pr-6 text-[#F3F2FF]">
              <SplitHeading
                text={headings.experience}
                roomId="experience"
                className="font-heading text-[#F3F2FF]"
              />

              <div className="mt-7 space-y-6 border-t border-[#F3F2FF]/15 pt-6">
                {experience.map((item) => (
                  <article key={`${item.role}-${item.org}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-lg font-semibold text-[#F3F2FF]">
                        {item.role}
                      </h3>
                      <span className="text-sm text-[#B9BCE3]">
                        {item.period}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-[#FFB627]">
                      {item.org}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#B9BCE3]">
                      {item.detail}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CERTIFICATES ROOM (250vh — Porcelain Light Theme) */}
      <section
        id="room-certificates"
        data-room="certificates"
        style={{ height: `${ROOM_MAP.certificates.heightVh}vh` }}
        className="theme-light relative"
      >
        <div className="section-scrim-light sticky top-0 flex min-h-screen items-center pt-16 pb-10">
          <div className="editorial-grid">
            <div className="editorial-col py-8 pr-6 text-[#0C0E2B]">
              <SplitHeading
                text={headings.certificates}
                roomId="certificates"
                className="font-heading text-[#0C0E2B]"
              />

              <ul
                aria-label="Certificates list"
                className="mt-6 max-h-[58vh] divide-y divide-[#0C0E2B]/12 overflow-y-auto pr-2"
              >
                {certificates.map((cert, idx) => {
                  const isSelected = idx === activeCertIndex;
                  return (
                    <li key={`${cert.issuer}-${cert.title}`}>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playChime();
                          setActiveCertIndex(idx);
                        }}
                        aria-pressed={isSelected}
                        className={`flex w-full cursor-pointer items-baseline justify-between gap-4 py-2.5 text-left transition-colors ${
                          isSelected
                            ? 'text-[#0C0E2B]'
                            : 'text-[#474A6B] hover:text-[#0C0E2B]'
                        }`}
                      >
                        <div>
                          <div
                            className={`text-sm ${
                              isSelected ? 'font-bold' : 'font-medium'
                            }`}
                          >
                            {cert.title}
                          </div>
                          <div className="text-xs text-[#474A6B]">
                            {cert.issuer}
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-[#474A6B]">
                          {cert.date}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WRITING ROOM (120vh — Porcelain Light Theme) */}
      <section
        id="room-writing"
        data-room="writing"
        style={{ height: `${ROOM_MAP.writing.heightVh}vh` }}
        className="theme-light relative"
      >
        <div className="section-scrim-light sticky top-0 flex min-h-screen items-center pt-16 pb-10">
          <div className="editorial-grid">
            <div className="editorial-col py-8 pr-6 text-[#0C0E2B]">
              <SplitHeading
                text={headings.writing}
                roomId="writing"
                className="font-heading text-[#0C0E2B]"
              />

              <div className="mt-7 space-y-6 border-t border-[#0C0E2B]/15 pt-6">
                {writing.map((article) => (
                  <article key={article.url}>
                    <h3 className="text-2xl font-bold leading-snug text-[#0C0E2B]">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#474A6B]">
                      {article.date}, {article.read}
                    </p>
                    <div className="mt-6">
                      <MagneticButton
                        variant="primary"
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Read walkthrough
                      </MagneticButton>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CONTACT ROOM (180vh — Void Dark Theme, Lid Closing) */}
      <section
        id="room-contact"
        data-room="contact"
        style={{ height: `${ROOM_MAP.contact.heightVh}vh` }}
        className="relative"
      >
        <div className="section-scrim-dark sticky top-0 flex min-h-screen items-center pt-16 pb-10">
          <div className="editorial-grid">
            <div className="editorial-col">
              <Contact />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
