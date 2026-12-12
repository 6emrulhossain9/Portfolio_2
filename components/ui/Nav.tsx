'use client';

import { useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { person } from '@/lib/content';
import { NAV_ROOMS, ROOM_MAP, ROOMS, type RoomId } from '@/lib/rooms';
import { usePortfolioStore } from '@/lib/store';
import { soundEngine } from '@/lib/sound';

export function Nav() {
  const room = usePortfolioStore((s) => s.room);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const plainView = usePortfolioStore((s) => s.plainView);
  const toggleSound = usePortfolioStore((s) => s.toggleSound);
  const setPlainView = usePortfolioStore((s) => s.setPlainView);
  const navigateToRoom = usePortfolioStore((s) => s.navigateToRoom);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLight = !plainView && ROOM_MAP[room]?.theme === 'light';
  const textColor = isLight ? 'text-[#0C0E2B]' : 'text-[#F3F2FF]';
  const mutedColor = isLight ? 'text-[#474A6B]' : 'text-[#B9BCE3]';
  const dividerBg = isLight ? 'bg-[#0C0E2B]' : 'bg-[#FFB627]';

  const handleJump = (id: RoomId) => {
    soundEngine.playHoverTick();
    setMobileMenuOpen(false);
    if (plainView) {
      setPlainView(false);
      window.setTimeout(() => navigateToRoom(id), 80);
    } else {
      navigateToRoom(id);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${textColor}`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-5 md:h-20 md:px-12">
          {/* Left: Monogram */}
          <button
            type="button"
            onClick={() => handleJump('hero')}
            aria-label={`${person.displayName} — back to start`}
            className="font-display shrink-0 cursor-pointer whitespace-nowrap text-xl tracking-tight transition-opacity hover:opacity-80"
          >
            {person.monogram}
          </button>

          {/* Center: Desktop chapter links */}
          {!plainView && (
            <nav
              aria-label="Portfolio sections"
              className="hidden items-center gap-7 lg:flex"
            >
              {NAV_ROOMS.map((id) => {
                const isActive = room === id;
                const label = ROOM_MAP[id].label;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleJump(id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative cursor-pointer whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                      isActive ? textColor : `${mutedColor} hover:opacity-100`
                    }`}
                  >
                    {label}
                    <span
                      aria-hidden="true"
                      className={`absolute right-0 -bottom-0.5 left-0 h-[2px] origin-left transition-transform duration-300 ${dividerBg} ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right: Sound, Plain view, Résumé */}
          <div className="flex shrink-0 items-center gap-4 md:gap-6">
            {!plainView && (
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                className={`hidden cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-medium transition-opacity hover:opacity-100 sm:inline-flex ${
                  soundEnabled ? textColor : mutedColor
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{soundEnabled ? 'Sound on' : 'Sound'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playHoverTick();
                setMobileMenuOpen(false);
                setPlainView(!plainView);
              }}
              aria-pressed={plainView}
              className={`cursor-pointer whitespace-nowrap text-sm font-medium transition-opacity hover:opacity-100 ${
                plainView ? 'text-[#FFB627]' : mutedColor
              }`}
            >
              {plainView ? '3D view' : 'Plain view'}
            </button>

            <a
              href={person.resume}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden whitespace-nowrap text-sm font-semibold underline-offset-4 transition-opacity hover:underline sm:inline-block ${textColor}`}
            >
              Résumé
            </a>

            {/* Mobile menu toggle */}
            {!plainView && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile inline dropdown drawer (non-modal, solid surface, zero backdrop-blur) */}
        {mobileMenuOpen && !plainView && (
          <nav
            aria-label="Mobile sections"
            className={`border-b px-5 py-4 lg:hidden ${
              isLight
                ? 'border-[#0C0E2B]/15 bg-[#EFEDF7] text-[#0C0E2B]'
                : 'border-[#F3F2FF]/15 bg-[#060823] text-[#F3F2FF]'
            }`}
          >
            <div className="flex flex-wrap gap-x-5 gap-y-3">
              {NAV_ROOMS.map((id) => {
                const isActive = room === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleJump(id)}
                    className={`cursor-pointer py-1.5 text-sm font-medium ${
                      isActive ? 'underline decoration-[#FFB627] decoration-2 underline-offset-4' : 'opacity-80'
                    }`}
                  >
                    {ROOM_MAP[id].label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={toggleSound}
                className="cursor-pointer py-1.5 text-sm font-medium opacity-80 sm:hidden"
              >
                {soundEnabled ? 'Sound on' : 'Sound off'}
              </button>
              <a
                href={person.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="py-1.5 text-sm font-semibold sm:hidden"
              >
                Résumé
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* Right-edge continuous chapter location rail (desktop) */}
      {!plainView && (
        <aside
          aria-label="Chapter progress"
          className="fixed top-1/2 right-6 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
        >
          {ROOMS.map((r) => {
            const active = room === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleJump(r.id)}
                aria-label={`Jump to ${r.label}`}
                aria-current={active ? 'location' : undefined}
                className="group flex cursor-pointer items-center gap-2.5 py-1"
              >
                <span
                  className={`text-xs font-medium transition-opacity duration-200 ${
                    isLight ? 'text-[#0C0E2B]' : 'text-[#F3F2FF]'
                  } ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-75'}`}
                >
                  {r.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`block h-[2px] transition-all duration-300 ${
                    active
                      ? isLight
                        ? 'w-7 bg-[#0C0E2B]'
                        : 'w-7 bg-[#FFB627]'
                      : isLight
                        ? 'w-3 bg-[#0C0E2B]/30 group-hover:w-5'
                        : 'w-3 bg-[#F3F2FF]/35 group-hover:w-5'
                  }`}
                />
              </button>
            );
          })}
        </aside>
      )}
    </>
  );
}
