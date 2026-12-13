import { signal } from '@preact/signals';
import { isKey, type Key } from './music/keys';

const STORAGE = 'banjo-key';

/** The key picked on this page. All parts of a page share it. */
export const currentKey = signal<Key>('G');

let started = false;

/** Reads the key from the link, or else the last one used. Safe to call more than once. */
export function startKey(): void {
  if (started) return;
  started = true;
  const fromLink = new URLSearchParams(location.search).get('key');
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE);
  } catch {
    // Some private windows block storage. The key then lasts only for this page.
  }
  const key = [fromLink, saved].find(isKey);
  if (key) currentKey.value = key;
}

export function setKey(key: Key): void {
  currentKey.value = key;
  const url = new URL(location.href);
  url.searchParams.set('key', key);
  history.replaceState(null, '', url);
  try {
    localStorage.setItem(STORAGE, key);
  } catch {
    // See above.
  }
}
