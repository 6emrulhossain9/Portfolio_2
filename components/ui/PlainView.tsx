'use client';

import {
  certificates,
  education,
  experience,
  headings,
  links,
  person,
  practice,
  projects,
  referenceLine,
  skills,
  tryhackme,
  writing,
} from '@/lib/content';
import { usePortfolioStore } from '@/lib/store';
import { MagneticButton } from './MagneticButton';

export function PlainView() {
  const setPlainView = usePortfolioStore((s) => s.setPlainView);
  const webglFailed = usePortfolioStore((s) => s.webglFailed);

  return (
    <main
      id="main-content"
      data-testid="plain-view"
      className="relative z-20 min-h-screen bg-[#060823] pt-24 pb-24 text-[#F3F2FF]"
    >
      <div className="mx-auto max-w-[920px] px-6 md:px-10">
        {/* Header */}
        <section className="border-b border-[#F3F2FF]/15 pb-12">
          <p className="text-sm font-medium text-[#B9BCE3]">{person.city}</p>
          <h1
            className="font-display mt-3 text-[#F3F2FF]"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 4.75rem)' }}
          >
            {person.name}
          </h1>
          <p className="font-body mt-5 text-[#F3F2FF]/90">{person.headline}</p>
          <p className="font-body mt-3 text-[#B9BCE3]">{person.about}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <MagneticButton variant="primary" href={`mailto:${person.email}`}>
              Email Emrul
            </MagneticButton>
            <MagneticButton
              variant="secondary"
              href={person.resume}
              target="_blank"
              rel="noopener noreferrer"
            >
              Résumé
            </MagneticButton>
            {!webglFailed && (
              <MagneticButton
                variant="secondary"
                onClick={() => setPlainView(false)}
              >
                Return to 3D view
              </MagneticButton>
            )}
          </div>
        </section>

        {/* Projects */}
        <section className="border-b border-[#F3F2FF]/15 py-12">
          <h2 className="font-heading text-3xl text-[#F3F2FF]">
            {headings.work}
          </h2>
          <div className="mt-8 space-y-8">
            {projects.map((p) => (
              <article
                key={p.id}
                className="border-t border-[#F3F2FF]/10 pt-6 first:border-t-0 first:pt-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-bold text-[#F3F2FF]">{p.name}</h3>
                  <span className="text-sm text-[#B9BCE3]">
                    {p.status ? `${p.status}, ${p.year}` : p.year}
                  </span>
                </div>
                <p className="font-body mt-2 text-[#B9BCE3]">{p.line}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.stack.map((tech) => (
                    <span key={tech} className="stack-tag">
                      {tech}
                    </span>
                  ))}
                </div>
                {(p.live || p.source) && (
                  <div className="mt-4 flex flex-wrap gap-5 text-sm font-medium">
                    {p.live && (
                      <a
                        href={p.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FFB627] underline-offset-4 hover:underline"
                      >
                        Live site
                      </a>
                    )}
                    {p.source && (
                      <a
                        href={p.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#F3F2FF] underline-offset-4 hover:underline"
                      >
                        Source code
                      </a>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Experience & Security Practice */}
        <section className="border-b border-[#F3F2FF]/15 py-12">
          <h2 className="font-heading text-3xl text-[#F3F2FF]">
            {headings.experience}
          </h2>
          <p className="mt-2 text-base font-semibold text-[#7EF2E0]">
            {tryhackme}
          </p>

          <div className="mt-6 space-y-6">
            {experience.map((exp) => (
              <div key={`${exp.role}-${exp.org}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold text-[#F3F2FF]">
                    {exp.role}
                  </h3>
                  <span className="text-sm text-[#B9BCE3]">{exp.period}</span>
                </div>
                <p className="text-sm text-[#FFB627]">{exp.org}</p>
                <p className="mt-1 text-sm text-[#B9BCE3]">{exp.detail}</p>
              </div>
            ))}
          </div>

          <ul className="mt-8 space-y-2 border-t border-[#F3F2FF]/10 pt-6 text-sm text-[#B9BCE3]">
            {practice.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {/* Education & Skills */}
        <section className="border-b border-[#F3F2FF]/15 py-12">
          <h2 className="font-heading text-3xl text-[#F3F2FF]">
            {headings.about}
          </h2>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[#FFB627]">
                Education
              </h3>
              {education.map((e) => (
                <div key={e.school}>
                  <div className="font-semibold text-[#F3F2FF]">{e.school}</div>
                  <div className="text-sm text-[#B9BCE3]">{e.degree}</div>
                  <div className="text-sm text-[#B9BCE3]/80">{e.period}</div>
                </div>
              ))}
            </div>
            <div className="space-y-3 text-sm">
              <h3 className="text-sm font-semibold text-[#FFB627]">Skills</h3>
              <p>
                <strong className="text-[#F3F2FF]">Security: </strong>
                <span className="text-[#B9BCE3]">
                  {skills.security.join(', ')}
                </span>
              </p>
              <p>
                <strong className="text-[#F3F2FF]">Tooling: </strong>
                <span className="text-[#B9BCE3]">
                  {skills.tooling.join(', ')}
                </span>
              </p>
              <p>
                <strong className="text-[#F3F2FF]">Cloud: </strong>
                <span className="text-[#B9BCE3]">
                  {skills.cloud.join(', ')}
                </span>
              </p>
              <p>
                <strong className="text-[#F3F2FF]">Software: </strong>
                <span className="text-[#B9BCE3]">
                  {skills.software.join(', ')}
                </span>
              </p>
              <p>
                <strong className="text-[#F3F2FF]">Operations: </strong>
                <span className="text-[#B9BCE3]">
                  {skills.operations.join(', ')}
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* Certificates */}
        <section className="border-b border-[#F3F2FF]/15 py-12">
          <h2 className="font-heading text-3xl text-[#F3F2FF]">
            {headings.certificates}
          </h2>
          <ul className="mt-6 divide-y divide-[#F3F2FF]/10">
            {certificates.map((c) => (
              <li
                key={`${c.issuer}-${c.title}`}
                className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#F3F2FF]">
                    {c.title}
                  </span>
                  <span className="ml-2 text-[#B9BCE3]">{c.issuer}</span>
                </div>
                <span className="text-[#B9BCE3]">{c.date}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Writing */}
        <section className="border-b border-[#F3F2FF]/15 py-12">
          <h2 className="font-heading text-3xl text-[#F3F2FF]">
            {headings.writing}
          </h2>
          <div className="mt-6 space-y-4">
            {writing.map((w) => (
              <div key={w.url}>
                <a
                  href={w.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xl font-semibold text-[#FFB627] underline-offset-4 hover:underline"
                >
                  {w.title}
                </a>
                <p className="mt-1 text-sm text-[#B9BCE3]">
                  {w.date}, {w.read}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="pt-12">
          <h2 className="font-heading text-3xl text-[#F3F2FF]">
            {headings.contact}
          </h2>
          <p className="mt-4 text-lg">
            <a
              href={`mailto:${person.email}`}
              className="text-[#F3F2FF] underline-offset-4 hover:text-[#FFB627] hover:underline"
            >
              {person.email}
            </a>
          </p>
          {person.showPhone && (
            <p className="mt-1 text-base text-[#B9BCE3]">{person.phone}</p>
          )}
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B9BCE3] underline-offset-4 hover:text-[#FFB627] hover:underline"
              >
                {l.label}
              </a>
            ))}
          </div>
          <p className="mt-6 text-sm text-[#B9BCE3]/80">{referenceLine}</p>
        </section>
      </div>
    </main>
  );
}
