import { person, tryhackme } from '@/lib/content';
import { type RoomId } from '@/lib/rooms';
import {
  AVAILABLE_COMMANDS,
  executeTerminalCommand,
  type TerminalLine,
} from './commands';

export interface TerminalSnapshot {
  lines: TerminalLine[];
  input: string;
  promptLabel: string;
}

export class TerminalEngine {
  private lines: TerminalLine[] = [];
  private history: string[] = [];
  private historyCursor = -1;
  private input = '';
  private listeners = new Set<() => void>();
  private onNavigate?: (room: RoomId) => void;

  constructor() {
    this.resetBootLines();
  }

  public setNavigator(fn: (room: RoomId) => void): void {
    this.onNavigate = fn;
  }

  public resetBootLines(): void {
    this.lines = [
      { text: 'PLAINTEXT // session initialized', tone: 'muted' },
      { text: `${person.name} — ${person.city}`, tone: 'accent' },
      { text: person.headline, tone: 'default' },
      { text: `${tryhackme}. Type "help" or run "xor".`, tone: 'aqua' },
    ];
    this.emit();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn());
  }

  public getSnapshot(): TerminalSnapshot {
    return {
      lines: this.lines,
      input: this.input,
      promptLabel: 'emrul@dhaka:~$ ',
    };
  }

  public appendChar(char: string): void {
    if (this.input.length >= 44) return;
    this.input += char;
    this.emit();
  }

  public backspace(): void {
    if (this.input.length === 0) return;
    this.input = this.input.slice(0, -1);
    this.emit();
  }

  public autocomplete(): void {
    const trimmed = this.input.trim().toLowerCase();
    if (!trimmed) return;
    const match = AVAILABLE_COMMANDS.find((c) => c.startsWith(trimmed));
    if (match) {
      this.input = match;
      this.emit();
    }
  }

  public historyPrev(): void {
    if (this.history.length === 0) return;
    if (this.historyCursor === -1) {
      this.historyCursor = this.history.length - 1;
    } else if (this.historyCursor > 0) {
      this.historyCursor -= 1;
    }
    this.input = this.history[this.historyCursor] ?? '';
    this.emit();
  }

  public historyNext(): void {
    if (this.historyCursor === -1) return;
    if (this.historyCursor < this.history.length - 1) {
      this.historyCursor += 1;
      this.input = this.history[this.historyCursor] ?? '';
    } else {
      this.historyCursor = -1;
      this.input = '';
    }
    this.emit();
  }

  public runCommand(raw?: string): void {
    const command = (raw !== undefined ? raw : this.input).trim();
    this.input = '';
    this.historyCursor = -1;

    if (!command) {
      this.emit();
      return;
    }

    this.history.push(command);
    if (this.history.length > 32) {
      this.history.shift();
    }

    const result = executeTerminalCommand(command);
    if (result.clear) {
      this.lines = [];
    } else {
      this.lines = [
        ...this.lines,
        { text: `emrul@dhaka:~$ ${command}`, tone: 'prompt' as const },
        ...result.lines,
      ].slice(-18);
    }

    if (result.navigateRoom && this.onNavigate) {
      this.onNavigate(result.navigateRoom);
    }

    this.emit();
  }
}

export const terminalEngine = new TerminalEngine();
