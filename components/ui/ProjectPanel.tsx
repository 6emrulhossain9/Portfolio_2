'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { headings, projects } from '@/lib/content';
import { usePortfolioStore } from '@/lib/store';
import { soundEngine } from '@/lib/sound';
import { MagneticButton } from './MagneticButton';
import { SplitHeading } from './SplitHeading';

export function ProjectPanel() {
  const activeIndex = usePortfolioStore((s) => s.activeProjectIndex);
  const navigateToProject = usePortfolioStore((s) => s.navigateToProject);
  const navigateToRoom = usePortfolioStore((s) => s.navigateToRoom);

  const project = projects[activeIndex] ?? projects[0];

  const handleSelect = (idx: number) => {
    soundEngine.playChime();
    navigateToProject(idx);
  };

  return (
    <div className="scrim-dark py-8 pr-6 text-[#F3F2FF]">
      <SplitHeading
        text={headings.work}
        roomId="work"
        className="font-heading text-[#F3F2FF]"
      />

      {/* Project switcher strip */}
      <div
        role="tablist"
        aria-label="Projects"
        className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2"
      >
        {projects.map((p, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => handleSelect(idx)}
              className={`cursor-pointer border-b-2 pb-1 text-sm font-medium transition-colors ${
                isCurrent
                  ? 'border-[#FFB627] text-[#F3F2FF]'
                  : 'border-transparent text-[#B9BCE3] hover:text-[#F3F2FF]'
              }`}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      {/* Active project showcase */}
      <div
        key={project.id}
        role="tabpanel"
        aria-label={project.name}
        className="mt-7 border-t border-[#F3F2FF]/15 pt-6"
      >
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h3
            className="font-heading text-[#F3F2FF]"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
          >
            {project.name}
          </h3>
          <span className="text-sm font-medium text-[#B9BCE3]">
            {project.year}
          </span>
          {project.status && (
            <span className="text-sm font-medium text-[#FFB627]">
              {project.status}
            </span>
          )}
        </div>

        <p className="font-body mt-4 text-[#F3F2FF]/90">{project.line}</p>

        {/* Stack outline pills per spec */}
        <div className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span key={tech} className="stack-tag">
              {tech}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          {project.live && (
            <MagneticButton
              variant="primary"
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open live site
            </MagneticButton>
          )}

          {project.source && (
            <MagneticButton
              variant={project.live ? 'secondary' : 'primary'}
              href={project.source}
              target="_blank"
              rel="noopener noreferrer"
            >
              View source
            </MagneticButton>
          )}

          {project.id === 'security' && (
            <MagneticButton
              variant="primary"
              onClick={() => navigateToRoom('lab')}
            >
              Open XOR lab
            </MagneticButton>
          )}

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleSelect((activeIndex - 1 + projects.length) % projects.length)
              }
              aria-label="Previous project"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#F3F2FF]/25 text-[#F3F2FF] transition-colors hover:border-[#FFB627] hover:text-[#FFB627]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleSelect((activeIndex + 1) % projects.length)}
              aria-label="Next project"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#F3F2FF]/25 text-[#F3F2FF] transition-colors hover:border-[#FFB627] hover:text-[#FFB627]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
