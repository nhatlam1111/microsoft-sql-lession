/** The access code box: what it saves, how it shows the code, and how the other islands on the page hear of a change. */
import { EVENTS, emit } from './events';
import { loadAccessCode, saveAccessCode } from './exercise-storage';

/** Trimmed; null when nothing is left, and then nothing is saved. */
export function cleanCode(input: string): string | null {
  const code = input.trim();
  return code ? code : null;
}

/** All but the last two characters hidden; a code of four characters or fewer shows none. */
export function maskCode(code: string): string {
  return '•'.repeat(Math.max(code.length - 2, 4)) + (code.length > 4 ? code.slice(-2) : '');
}

const notifyCodeChanged = () => emit(EVENTS.accessCodeChanged);

// When the browser blocks storage, the code lives here until the page reloads, as the old inline forms kept it.
let blocked = false;
let remembered: string | null = null;

/**
 * Saves the code, or forgets it with null, then tells the page, even when the browser blocks storage.
 * Returns whether the browser kept it; false means it holds only until the page reloads.
 */
export function storeAccessCode(code: string | null, { storage, notify = notifyCodeChanged }: { storage?: Storage; notify?: () => void } = {}): boolean {
  saveAccessCode(code, storage);
  blocked = loadAccessCode(storage) !== code;
  remembered = code;
  notify();
  return !blocked;
}

/** The code the islands should use now: the saved one, or the one kept in memory while storage is blocked. */
export function readAccessCode(storage?: Storage): string | null {
  return blocked ? remembered : loadAccessCode(storage);
}

export const STALE = Symbol('stale');

/** Lets an island drop replies that come back after the access code changed. */
export function createLatest() {
  let generation = 0;
  return {
    /** Every call still waiting will come back as STALE. */
    reset() { generation += 1; },
    async run<T>(work: () => Promise<T>): Promise<T | typeof STALE> {
      const mine = generation;
      const value = await work();
      return mine === generation ? value : STALE;
    },
  };
}

/** Calls `listener` whenever the box saves or forgets a code; returns the function that stops listening. */
export function onAccessCodeChange(listener: () => void): () => void {
  window.addEventListener(EVENTS.accessCodeChanged, listener);
  return () => window.removeEventListener(EVENTS.accessCodeChanged, listener);
}
