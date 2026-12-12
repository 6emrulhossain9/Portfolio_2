'use client';

import { education, headings, person, skills } from '@/lib/content';
import { usePortfolioStore } from '@/lib/store';
import { SplitHeading } from './SplitHeading';

const SKILL_DOMAINS: { label: string; items: readonly string[] }[] = [
  { label: 'Security', items: skills.security },
  { label: 'Tooling', items: skills.tooling },
  { label: 'Cloud', items: skills.cloud },
  { label: 'Software', items: skills.software },
  { label: 'Operations', items: skills.operations },
];

export function Callouts() {
  const room = usePortfolioStore((s) => s.room);
  const local = usePortfolioStore((s) => s.local);

  // Determine which teardown stratum is currently highlighted as user scrolls through About (400vh)
  const stage =
    room !== 'about'
      ? 0
      : local < 0.34
        ? 0
        : local < 0.66
          ? 1
          : 2;

  return (
    <div className="scrim-cobalt rounded-none py-8 pr-6 text-[#F3F2FF]">
      <SplitHeading
        text={headings.about}
        roomId="about"
        className="font-heading text-[#F3F2FF]"
      />

      <p className="font-body mt-5 text-[#F3F2FF]/95">{person.about}</p>

      {/* Education block */}
      <div
        className={`mt-8 border-t border-[#F3F2FF]/20 pt-6 transition-opacity duration-300 ${
          stage === 0 || stage === 1 ? 'opacity-100' : 'opacity-70'
        }`}
      >
        <h3 className="text-sm font-semibold text-[#FFB627]">Education</h3>
        <div className="mt-3 space-y-4">
          {education.map((item) => (
            <div key={item.school}>
              <div className="text-base font-semibold text-[#F3F2FF]">
                {item.school}
              </div>
              <div className="text-sm text-[#B9BCE3]">{item.degree}</div>
              <div className="mt-0.5 text-sm text-[#B9BCE3]/85">
                {item.period}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Capabilities across the 5 verified skill layers */}
      <div
        className={`mt-8 border-t border-[#F3F2FF]/20 pt-6 transition-opacity duration-300 ${
          stage >= 1 ? 'opacity-100' : 'opacity-80'
        }`}
      >
        <h3 className="text-sm font-semibold text-[#FFB627]">Capabilities</h3>
        <div className="mt-3 space-y-3.5">
          {SKILL_DOMAINS.map((domain) => (
            <div key={domain.label} className="text-sm leading-relaxed">
              <span className="font-semibold text-[#F3F2FF]">
                {domain.label}:{' '}
              </span>
              <span className="text-[#F3F2FF]/85">
                {domain.items.join(', ')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
