import { expect, test } from 'vitest';
import { mulberry32 } from '../src/game/rng';
import { budgetFor, COST, generateWave, isBossWave } from '../src/game/waves';

test('every 5th wave is a boss wave', () => {
  expect(isBossWave(5)).toBe(true);
  expect(isBossWave(10)).toBe(true);
  expect(isBossWave(1)).toBe(false);
  expect(isBossWave(0)).toBe(false);
});

test('budget grows with wave number', () => {
  expect(budgetFor(1)).toBe(8);
  expect(budgetFor(4)).toBeGreaterThan(budgetFor(1));
});

test('generated wave spends the budget exactly, no minis, x within arena', () => {
  for (const wave of [1, 2, 3, 7, 13]) {
    const plans = generateWave(wave, mulberry32(wave));
    const spent = plans.reduce((sum, p) => sum + COST[p.kind as keyof typeof COST], 0);
    expect(spent).toBe(budgetFor(wave));
    expect(plans.every((p) => p.kind !== 'mini')).toBe(true);
    expect(plans.every((p) => p.x >= 40 && p.x <= 440)).toBe(true);
    expect(plans.every((p) => p.delay >= 0)).toBe(true);
  }
});

test('same seed gives the same wave', () => {
  const a = generateWave(3, mulberry32(7));
  const b = generateWave(3, mulberry32(7));
  expect(JSON.stringify(a)).toBe(JSON.stringify(b));
});
