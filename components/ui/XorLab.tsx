'use client';

import { headings, practice, tryhackme } from '@/lib/content';
import { usePortfolioStore } from '@/lib/store';
import {
  INITIAL_CIPHER_HEX,
  recoverXorKeyFromPrefix,
  W1SEGUY_CHALLENGE,
  xorDecryptHex,
} from '@/lib/xor';
import { soundEngine } from '@/lib/sound';
import { MagneticButton } from './MagneticButton';
import { SplitHeading } from './SplitHeading';

export function XorLab() {
  const cipherHex = usePortfolioStore((s) => s.xorCipherHex);
  const keyInput = usePortfolioStore((s) => s.xorKeyInput);
  const recovered = usePortfolioStore((s) => s.xorRecovered);
  const setXorCipherHex = usePortfolioStore((s) => s.setXorCipherHex);
  const setXorKeyInput = usePortfolioStore((s) => s.setXorKeyInput);
  const setXorRecovered = usePortfolioStore((s) => s.setXorRecovered);

  const { plaintext } = xorDecryptHex(cipherHex, keyInput);

  const handleKnownPlaintextRecover = () => {
    const result = recoverXorKeyFromPrefix(
      cipherHex,
      W1SEGUY_CHALLENGE.knownPrefix,
      W1SEGUY_CHALLENGE.knownSuffix,
      W1SEGUY_CHALLENGE.key.length,
    );
    setXorKeyInput(result.recoveredKey);
    setXorRecovered(true);
    soundEngine.playChime();
  };

  const handleReset = () => {
    setXorCipherHex(INITIAL_CIPHER_HEX);
    setXorKeyInput('?????');
    setXorRecovered(false);
    soundEngine.playKeyClick();
  };

  return (
    <div className="scrim-plum py-8 pr-6 text-[#F3F2FF]">
      <SplitHeading
        text={headings.lab}
        roomId="lab"
        className="font-heading text-[#F3F2FF]"
      />

      <p className="mt-3 text-base font-semibold text-[#7EF2E0]">{tryhackme}</p>

      {/* Interactive W1seGuy XOR key recovery console */}
      <div className="mt-6 space-y-4 border-t border-[#F3F2FF]/20 pt-5">
        <div>
          <label
            htmlFor="xor-cipher-input"
            className="block text-sm font-medium text-[#B9BCE3]"
          >
            Hex ciphertext
          </label>
          <input
            id="xor-cipher-input"
            type="text"
            value={cipherHex}
            onChange={(e) => {
              setXorCipherHex(e.target.value);
              setXorRecovered(false);
            }}
            spellCheck={false}
            className="font-mono-lab mt-1.5 w-full rounded border border-[#F3F2FF]/25 bg-[#0C0724] px-3 py-2.5 text-sm text-[#A48CFF] focus:border-[#FFB627]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="xor-key-input"
              className="block text-sm font-medium text-[#B9BCE3]"
            >
              Repeating XOR key
            </label>
            <input
              id="xor-key-input"
              type="text"
              value={keyInput}
              onChange={(e) => {
                setXorKeyInput(e.target.value);
                setXorRecovered(e.target.value === W1SEGUY_CHALLENGE.key);
                soundEngine.playKeyClick();
              }}
              spellCheck={false}
              className="font-mono-lab mt-1.5 w-full rounded border border-[#F3F2FF]/25 bg-[#0C0724] px-3 py-2.5 text-sm text-[#F3F2FF] focus:border-[#FFB627]"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[#B9BCE3]">
              Decoded plaintext
            </span>
            <output
              data-testid="xor-plaintext-output"
              className="font-mono-lab mt-1.5 block min-h-[42px] break-all rounded border border-[#7EF2E0]/35 bg-[#09061C] px-3 py-2.5 text-sm text-[#7EF2E0]"
            >
              {plaintext || '(empty)'}
            </output>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <MagneticButton
            variant="primary"
            onClick={handleKnownPlaintextRecover}
          >
            Recover key from THM&#123;...&#125;
          </MagneticButton>
          <MagneticButton variant="secondary" onClick={handleReset}>
            Reset ciphertext
          </MagneticButton>
        </div>

        {recovered && (
          <p className="font-mono-lab text-sm text-[#7EF2E0]">
            Key recovered: {keyInput}
          </p>
        )}
      </div>

      {/* Verified practice list */}
      <ul className="mt-7 space-y-2.5 border-t border-[#F3F2FF]/15 pt-5 text-sm leading-relaxed text-[#B9BCE3]">
        {practice.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
