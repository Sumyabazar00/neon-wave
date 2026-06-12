import { expect, test } from 'vitest';
import { Loop } from '../src/core/loop';

const STEP = 1 / 60;

test('runs one update per elapsed step', () => {
  const updates: number[] = [];
  let renders = 0;
  const loop = new Loop(STEP, (dt) => updates.push(dt), () => renders++);
  loop.tick(0);            // primes the clock, 0 elapsed
  loop.tick(1000 / 60);    // exactly one step elapsed
  expect(updates).toEqual([STEP]);
  expect(renders).toBe(2);
});

test('catches up multiple steps after a long frame', () => {
  const updates: number[] = [];
  const loop = new Loop(STEP, (dt) => updates.push(dt), () => {});
  loop.tick(0);
  loop.tick(3.5 * (1000 / 60)); // 3.5 steps elapsed
  expect(updates).toHaveLength(3); // 0.5 step stays in the accumulator
});

test('caps catch-up after a huge gap (tab was hidden)', () => {
  const updates: number[] = [];
  const loop = new Loop(STEP, (dt) => updates.push(dt), () => {});
  loop.tick(0);
  loop.tick(10_000); // 10 s gap
  expect(updates).toHaveLength(15); // capped at 0.25 s = 15 steps
});
