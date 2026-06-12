import { expect, test } from 'vitest';
import { applyPickup, createEffects, DROP_CHANCE, EFFECT_DURATION, rollDrop, tickEffects } from '../src/game/powerups';

const seq = (vals: number[]) => {
  let i = 0;
  return () => vals[i++];
};

test('rollDrop: no drop at or above the chance threshold', () => {
  expect(rollDrop(seq([DROP_CHANCE]))).toBeNull();
  expect(rollDrop(seq([0.5]))).toBeNull();
});

test('rollDrop: below threshold picks a kind from the second roll', () => {
  expect(rollDrop(seq([0.0, 0.0]))).toBe('spread');
  expect(rollDrop(seq([0.079, 0.99]))).toBe('shield');
});

test('applyPickup sets timers, shield is a flag', () => {
  const fx = createEffects();
  applyPickup(fx, 'rapid');
  applyPickup(fx, 'shield');
  expect(fx.rapid).toBe(EFFECT_DURATION);
  expect(fx.shield).toBe(true);
});

test('tickEffects counts down and clamps at zero; re-pickup refreshes', () => {
  const fx = createEffects();
  applyPickup(fx, 'spread');
  tickEffects(fx, 9.5);
  expect(fx.spread).toBeCloseTo(0.5);
  applyPickup(fx, 'spread'); // refresh
  expect(fx.spread).toBe(EFFECT_DURATION);
  tickEffects(fx, 99);
  expect(fx.spread).toBe(0);
});
