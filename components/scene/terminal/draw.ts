import { type TerminalSnapshot } from './engine';
import { xorDecryptHex } from '@/lib/xor';

export interface TerminalDrawOptions {
  mode: 'shell' | 'xor';
  snapshot: TerminalSnapshot;
  cursorVisible: boolean;
  focused: boolean;
  xorCipherHex: string;
  xorKeyInput: string;
  xorRecovered: boolean;
}

function wrapText(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text];
  if (!text.includes(' ')) {
    const out: string[] = [];
    for (let i = 0; i < text.length; i += maxChars) {
      out.push(text.slice(i, i + maxChars));
    }
    return out;
  }
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawTerminalCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opts: TerminalDrawOptions,
): void {
  // Deep calibrated obsidian-indigo display panel
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#070A22');
  grad.addColorStop(1, '#0A0D2E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle top bar (no fake traffic lights, clean editorial utility strip)
  ctx.fillStyle = '#0D1238';
  ctx.fillRect(0, 0, width, 46);
  ctx.fillStyle = 'rgba(185, 188, 227, 0.16)';
  ctx.fillRect(0, 45, width, 1);

  ctx.font = '500 18px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#B9BCE3';
  ctx.fillText(
    opts.mode === 'xor'
      ? 'plaintext / xor-workbench.py'
      : 'plaintext / emrul@dhaka',
    28,
    23,
  );

  ctx.fillStyle = opts.focused ? '#FFB627' : '#7EF2E0';
  const statusLabel =
    opts.mode === 'xor'
      ? opts.xorRecovered
        ? 'KEY RECOVERED'
        : 'CIPHERTEXT'
      : opts.focused
        ? 'INPUT ACTIVE'
        : 'CLICK OR TYPE';
  const statusWidth = ctx.measureText(statusLabel).width;
  ctx.fillText(statusLabel, width - statusWidth - 28, 23);

  if (opts.mode === 'xor') {
    drawXorWorkbench(ctx, width, height, opts);
    return;
  }

  // Standard interactive terminal shell
  const startY = 82;
  const lineHeight = 28;
  const maxChars = 64;
  const renderedRows: { text: string; color: string }[] = [];

  for (const line of opts.snapshot.lines) {
    let color = '#F3F2FF';
    if (line.tone === 'accent') color = '#FFB627';
    else if (line.tone === 'aqua') color = '#7EF2E0';
    else if (line.tone === 'muted') color = '#B9BCE3';
    else if (line.tone === 'prompt') color = '#A48CFF';

    for (const part of wrapText(line.text, maxChars)) {
      renderedRows.push({ text: part, color });
    }
  }

  const maxVisibleRows = Math.floor((height - startY - 70) / lineHeight);
  const visible = renderedRows.slice(-maxVisibleRows);

  ctx.font = '400 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = 'top';

  visible.forEach((row, idx) => {
    ctx.fillStyle = row.color;
    ctx.fillText(row.text, 28, startY + idx * lineHeight);
  });

  // Active command prompt row
  const promptY = startY + visible.length * lineHeight + 10;
  ctx.fillStyle = '#7EF2E0';
  ctx.fillText(opts.snapshot.promptLabel, 28, promptY);
  const promptWidth = ctx.measureText(opts.snapshot.promptLabel).width;

  ctx.fillStyle = '#F3F2FF';
  ctx.fillText(opts.snapshot.input, 28 + promptWidth, promptY);
  const inputWidth = ctx.measureText(opts.snapshot.input).width;

  if (opts.cursorVisible) {
    ctx.fillStyle = '#7EF2E0';
    ctx.fillRect(28 + promptWidth + inputWidth + 3, promptY + 2, 12, 22);
  }
}

function drawXorWorkbench(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opts: TerminalDrawOptions,
): void {
  const { plaintext, steps } = xorDecryptHex(opts.xorCipherHex, opts.xorKeyInput);

  ctx.textBaseline = 'top';
  ctx.font = '600 18px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = '#B9BCE3';
  ctx.fillText('CIPHERTEXT (HEX)', 28, 72);

  ctx.font = '400 19px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = '#A48CFF';
  const hexChunks = wrapText(opts.xorCipherHex, 56).slice(0, 2);
  hexChunks.forEach((chunk, i) => {
    ctx.fillText(chunk, 28, 100 + i * 26);
  });

  ctx.font = '600 18px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = '#B9BCE3';
  ctx.fillText(`REPEATING KEY:  ${opts.xorKeyInput || '(empty)'}`, 28, 170);

  // Bitwise breakdown table for first 6 bytes
  ctx.fillStyle = 'rgba(126, 242, 224, 0.14)';
  ctx.fillRect(28, 206, width - 56, 1);

  ctx.font = '500 16px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = '#B9BCE3';
  ctx.fillText('IDX   CIPHER BIN   XOR   KEY BIN      =  PLAIN BIN    CHAR', 28, 220);

  const previewSteps = steps.slice(0, 7);
  previewSteps.forEach((step, idx) => {
    const y = 252 + idx * 30;
    ctx.fillStyle = '#B9BCE3';
    ctx.fillText(String(step.index).padStart(2, '0'), 28, y);

    ctx.fillStyle = '#A48CFF';
    ctx.fillText(step.cipherBin, 86, y);

    ctx.fillStyle = '#FFB627';
    ctx.fillText('^', 220, y);

    ctx.fillStyle = '#F3F2FF';
    ctx.fillText(step.keyBin, 260, y);

    ctx.fillStyle = '#B9BCE3';
    ctx.fillText('=', 394, y);

    ctx.fillStyle = '#7EF2E0';
    ctx.fillText(step.plainBin, 424, y);

    ctx.fillStyle = opts.xorRecovered ? '#FFB627' : '#7EF2E0';
    ctx.fillText(`'${step.plainChar}'`, 558, y);
  });

  // Decoded plaintext strip at bottom
  const boxY = height - 122;
  ctx.fillStyle = 'rgba(126, 242, 224, 0.08)';
  ctx.fillRect(28, boxY, width - 56, 90);
  ctx.strokeStyle = opts.xorRecovered ? '#FFB627' : 'rgba(126, 242, 224, 0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, boxY, width - 56, 90);

  ctx.font = '600 16px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = '#B9BCE3';
  ctx.fillText('DECODED PLAINTEXT OUTPUT', 44, boxY + 14);

  ctx.font = '600 23px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = opts.xorRecovered ? '#7EF2E0' : '#F3F2FF';
  ctx.fillText(plaintext.slice(0, 44), 44, boxY + 46);
}
