/** The access code box: what it saves, how it shows the code, and how the other islands on the page hear of a change. */
import { EVENTS, emit } from './events';
import { saveAccessCode } from './exercise-storage';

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

/** Saves the code, or forgets it with null, then tells the page, even when the browser blocks storage. */
export function storeAccessCode(code: string | null, { storage, notify = notifyCodeChanged }: { storage?: Storage; notify?: () => void } = {}): void {
  saveAccessCode(code, storage);
  notify();
}

/** Calls `listener` whenever the box saves or forgets a code; returns the function that stops listening. */
export function onAccessCodeChange(listener: () => void): () => void {
  window.addEventListener(EVENTS.accessCodeChanged, listener);
  return () => window.removeEventListener(EVENTS.accessCodeChanged, listener);
}
