import { expect, test } from 'vitest';
import { loadHighScore, loadMuted, saveHighScore, saveMuted } from '../src/save/storage';

function installFakeStorage(): void {
  const store = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
  };
}

function installThrowingStorage(): void {
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: () => { throw new Error('blocked'); },
    setItem: () => { throw new Error('blocked'); },
  };
}

test('round-trips high score and mute flag', () => {
  installFakeStorage();
  expect(loadHighScore()).toBe(0);
  saveHighScore(1234);
  expect(loadHighScore()).toBe(1234);
  saveMuted(true);
  expect(loadMuted()).toBe(true);
});

test('degrades gracefully when storage throws', () => {
  installThrowingStorage();
  expect(() => saveHighScore(1)).not.toThrow();
  expect(loadHighScore()).toBe(0);
  expect(() => saveMuted(true)).not.toThrow();
  expect(loadMuted()).toBe(false);
});
