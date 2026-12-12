import {
  certificates,
  education,
  experience,
  links,
  person,
  practice,
  projects,
  skills,
  tryhackme,
} from '@/lib/content';
import { type RoomId } from '@/lib/rooms';
import { INITIAL_CIPHER_HEX, recoverXorKeyFromPrefix } from '@/lib/xor';

export interface TerminalLine {
  text: string;
  tone?: 'default' | 'accent' | 'aqua' | 'muted' | 'prompt';
}

export interface CommandResult {
  lines: TerminalLine[];
  clear?: boolean;
  navigateRoom?: RoomId;
  openPlainView?: boolean;
}

const VALID_ROOMS: readonly RoomId[] = [
  'hero',
  'about',
  'work',
  'lab',
  'experience',
  'certificates',
  'writing',
  'contact',
];

export const AVAILABLE_COMMANDS = [
  'help',
  'whoami',
  'ls',
  'cat about.txt',
  'projects',
  'skills',
  'certs',
  'xor',
  'contact',
  'goto',
  'clear',
] as const;

export function executeTerminalCommand(rawInput: string): CommandResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { lines: [] };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = parts.slice(1).join(' ').toLowerCase();

  switch (cmd) {
    case 'help':
      return {
        lines: [
          { text: 'PLAINTEXT interactive shell', tone: 'accent' },
          { text: '  whoami          identity and focus', tone: 'default' },
          { text: '  ls              list portfolio files', tone: 'default' },
          { text: '  cat about.txt   background and education', tone: 'default' },
          { text: '  projects        list 7 built projects', tone: 'default' },
          { text: '  skills          security, cloud, software', tone: 'default' },
          { text: '  certs           list 11 certificates', tone: 'default' },
          { text: '  xor             run W1seGuy XOR recovery', tone: 'aqua' },
          { text: '  contact         email and verified links', tone: 'default' },
          { text: '  goto <room>     jump to chapter (about, work, lab...)', tone: 'default' },
          { text: '  clear           clear output buffer', tone: 'muted' },
        ],
      };

    case 'whoami':
      return {
        lines: [
          { text: `${person.name} (${person.monogram})`, tone: 'accent' },
          { text: person.city, tone: 'muted' },
          { text: person.headline, tone: 'default' },
          { text: tryhackme, tone: 'aqua' },
        ],
      };

    case 'ls':
      return {
        lines: [
          { text: 'about.txt    projects/    skills.json', tone: 'aqua' },
          { text: 'xor_lab.py   certs.log    contact.txt', tone: 'aqua' },
        ],
      };

    case 'cat': {
      if (!arg || arg === 'about.txt') {
        return {
          lines: [
            { text: person.about, tone: 'default' },
            ...education.map((e) => ({
              text: `  ${e.school} — ${e.degree} (${e.period})`,
              tone: 'muted' as const,
            })),
          ],
        };
      }
      if (arg === 'contact.txt') {
        return executeTerminalCommand('contact');
      }
      if (arg === 'xor_lab.py') {
        return executeTerminalCommand('xor');
      }
      return {
        lines: [{ text: `cat: ${arg}: no such file in workspace`, tone: 'muted' }],
      };
    }

    case 'projects':
      return {
        lines: [
          ...projects.map((p) => ({
            text: `  ${p.name.padEnd(19, ' ')} ${p.year}  ${p.line}`,
            tone: 'default' as const,
          })),
          { text: 'Type "goto work" to inspect each object in orbit.', tone: 'aqua' },
        ],
      };

    case 'skills':
      return {
        lines: [
          { text: `security: ${skills.security.slice(0, 5).join(', ')}`, tone: 'aqua' },
          { text: `tooling:  ${skills.tooling.slice(0, 6).join(', ')}`, tone: 'default' },
          { text: `cloud:    ${skills.cloud.slice(0, 5).join(', ')}`, tone: 'default' },
          { text: `software: ${skills.software.slice(0, 6).join(', ')}`, tone: 'default' },
        ],
      };

    case 'certs':
      return {
        lines: [
          { text: `${certificates.length} verified certificates:`, tone: 'accent' },
          ...certificates.slice(0, 6).map((c) => ({
            text: `  ${c.date.padEnd(9, ' ')} ${c.title} (${c.issuer})`,
            tone: 'default' as const,
          })),
          { text: '  ... type "goto certificates" to view all 11.', tone: 'muted' },
        ],
      };

    case 'xor': {
      const recovered = recoverXorKeyFromPrefix(INITIAL_CIPHER_HEX);
      return {
        lines: [
          { text: 'W1seGuy repeating-key XOR recovery:', tone: 'accent' },
          { text: `  cipher: ${INITIAL_CIPHER_HEX.slice(0, 36)}...`, tone: 'muted' },
          { text: `  key:    ${recovered.recoveredKey}`, tone: 'aqua' },
          { text: `  plain:  ${recovered.plaintext}`, tone: 'aqua' },
          { text: `  lab:    ${practice[0]}`, tone: 'muted' },
        ],
        navigateRoom: arg === '--open' ? 'lab' : undefined,
      };
    }

    case 'experience':
      return {
        lines: experience.map((e) => ({
          text: `  ${e.role} @ ${e.org} (${e.period})`,
          tone: 'default' as const,
        })),
      };

    case 'contact':
      return {
        lines: [
          { text: `email: ${person.email}`, tone: 'aqua' },
          { text: `city:  ${person.city}`, tone: 'default' },
          ...links.slice(0, 4).map((l) => ({
            text: `  ${l.label.padEnd(11, ' ')} ${l.url}`,
            tone: 'muted' as const,
          })),
        ],
      };

    case 'goto': {
      const target = arg as RoomId;
      if (VALID_ROOMS.includes(target)) {
        return {
          lines: [{ text: `navigating camera to ${target}...`, tone: 'aqua' }],
          navigateRoom: target,
        };
      }
      return {
        lines: [
          {
            text: `usage: goto <${VALID_ROOMS.join('|')}>`,
            tone: 'muted',
          },
        ],
      };
    }

    case 'clear':
      return { lines: [], clear: true };

    default:
      return {
        lines: [
          {
            text: `command not found: ${cmd}. Type "help" for commands.`,
            tone: 'muted',
          },
        ],
      };
  }
}
