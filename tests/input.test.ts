import { expect, test } from 'vitest';
import { Input } from '../src/core/input';

class FakeTarget {
  private handlers: Record<string, ((e: { code: string }) => void)[]> = {};
  addEventListener(type: string, handler: (e: { code: string }) => void): void {
    (this.handlers[type] ??= []).push(handler);
  }
  press(code: string): void { for (const h of this.handlers['keydown'] ?? []) h({ code }); }
  release(code: string): void { for (const h of this.handlers['keyup'] ?? []) h({ code }); }
}

test('arrow keys and WASD map to axes', () => {
  const t = new FakeTarget();
  const input = new Input(t);
  t.press('ArrowRight');
  expect(input.read().moveX).toBe(1);
  t.press('KeyA'); // both directions held -> cancel out
  expect(input.read().moveX).toBe(0);
  t.release('ArrowRight');
  expect(input.read().moveX).toBe(-1);
  t.press('KeyW');
  expect(input.read().moveY).toBe(-1);
});

test('space fires', () => {
  const t = new FakeTarget();
  const input = new Input(t);
  expect(input.read().fire).toBe(false);
  t.press('Space');
  expect(input.read().fire).toBe(true);
  t.release('Space');
  expect(input.read().fire).toBe(false);
});

test('escape latches a pause press until consumed', () => {
  const t = new FakeTarget();
  const input = new Input(t);
  expect(input.consumePause()).toBe(false);
  t.press('Escape');
  expect(input.consumePause()).toBe(true);
  expect(input.consumePause()).toBe(false); // consumed
});
