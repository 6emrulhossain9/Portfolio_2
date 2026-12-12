'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { headings, links, person, referenceLine } from '@/lib/content';
import { soundEngine } from '@/lib/sound';
import { MagneticButton } from './MagneticButton';
import { SplitHeading } from './SplitHeading';

export function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      soundEngine.playChime();
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="scrim-dark py-8 pr-6 text-[#F3F2FF]">
      <SplitHeading
        text={headings.contact}
        roomId="contact"
        className="font-heading text-[#F3F2FF]"
      />

      <p className="font-body mt-5 text-[#B9BCE3]">{person.city}</p>

      <div className="mt-6 space-y-2">
        <a
          href={`mailto:${person.email}`}
          className="block break-all text-xl font-semibold text-[#F3F2FF] underline-offset-4 hover:text-[#FFB627] hover:underline sm:text-2xl"
        >
          {person.email}
        </a>

        {person.showPhone && (
          <a
            href={`tel:${person.phone.replace(/\s+/g, '')}`}
            className="block text-base text-[#B9BCE3] underline-offset-4 hover:text-[#F3F2FF] hover:underline"
          >
            {person.phone}
          </a>
        )}
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <MagneticButton variant="primary" href={`mailto:${person.email}`}>
          Email Emrul
        </MagneticButton>

        <MagneticButton variant="secondary" onClick={handleCopyEmail}>
          {copied ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Email copied</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copy email</span>
            </>
          )}
        </MagneticButton>

        <MagneticButton
          variant="secondary"
          href={person.resume}
          target="_blank"
          rel="noopener noreferrer"
        >
          Résumé
        </MagneticButton>
      </div>

      <nav
        aria-label="External profiles"
        className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#F3F2FF]/15 pt-6"
      >
        {links.map((item) => (
          <a
            key={item.label}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#B9BCE3] underline-offset-4 transition-colors hover:text-[#FFB627] hover:underline"
          >
            {item.label}
          </a>
        ))}
      </nav>

      <p className="mt-6 text-sm text-[#B9BCE3]/80">{referenceLine}</p>
    </div>
  );
}
