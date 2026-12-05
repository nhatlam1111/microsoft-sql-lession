import { it, expect, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { STALE, cleanCode, createLatest, maskCode, readAccessCode, storeAccessCode } from '../src/lib/access-code';
import { loadAccessCode } from '../src/lib/exercise-storage';
import AccessCodeDialog from '../src/components/islands/AccessCodeDialog';

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() { return data.size; },
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, v); },
    removeItem: (k: string) => { data.delete(k); },
  };
}

it('trims what was typed and refuses an empty code', () => {
  expect(cleanCode('  abc ')).toBe('abc');
  expect(cleanCode('   ')).toBeNull();
});

it('hides all but the last two characters', () => {
  expect(maskCode('abcdef12')).toBe('••••••12');
  expect(maskCode('abcd')).toBe('••••');
  expect(maskCode('ab')).toBe('••••');
});

it('saves or forgets the code, then tells the page each time', () => {
  const storage = memoryStorage();
  const notify = vi.fn();
  storeAccessCode('k1', { storage, notify });
  expect(loadAccessCode(storage)).toBe('k1');
  storeAccessCode(null, { storage, notify });
  expect(loadAccessCode(storage)).toBeNull();
  expect(notify).toHaveBeenCalledTimes(2);
});

it('still tells the page when the browser blocks storage', () => {
  const fail = () => { throw new Error('blocked'); };
  const blocked = { getItem: fail, setItem: fail, removeItem: fail } as unknown as Storage;
  const notify = vi.fn();
  expect(() => storeAccessCode('k1', { storage: blocked, notify })).not.toThrow();
  expect(notify).toHaveBeenCalledTimes(1);
});

it('shows the code masked, and an empty box when there is none', () => {
  const html = (code: string | null) =>
    renderToStaticMarkup(createElement(AccessCodeDialog, { open: true, code, onSave() {}, onForget() {}, onClose() {} }));
  expect(html('abcdef12')).toContain('••••••12');
  expect(html('abcdef12')).not.toContain('abcdef12');
  expect(html(null)).toContain('Chưa có mã');
  expect(html(null)).toMatch(/<button[^>]*disabled[^>]*>Xóa mã khỏi máy này/);
});

it('drops a reply that comes back after the code changed', async () => {
  const latest = createLatest();
  let finish!: (value: string) => void;
  const pending = latest.run(() => new Promise<string>(done => { finish = done; }));
  latest.reset();
  finish('old');
  expect(await pending).toBe(STALE);
  expect(await latest.run(async () => 'new')).toBe('new');
});

it('says whether the code was kept, and keeps it for this page when storage is blocked', () => {
  const fail = () => { throw new Error('blocked'); };
  const blocked = { getItem: fail, setItem: fail, removeItem: fail } as unknown as Storage;
  const storage = memoryStorage();
  expect(storeAccessCode('k1', { storage, notify() {} })).toBe(true);
  storage.removeItem('sqlserver-course:access-code');
  expect(readAccessCode(storage)).toBeNull();
  expect(storeAccessCode('k2', { storage: blocked, notify() {} })).toBe(false);
  expect(readAccessCode(blocked)).toBe('k2');
  storeAccessCode(null, { storage: blocked, notify() {} });
  expect(readAccessCode(blocked)).toBeNull();
});
