import { expect, test } from 'vitest';
import { mulberry32 } from '../src/game/rng';

test('produces values in [0, 1)', () => {
  const rng = mulberry32(1);
  for (let i = 0; i < 100; i++) {
    const v = rng();
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThan(1);
  }
});

test('same seed gives same sequence, different seeds differ', () => {
  const a = mulberry32(42);
  const b = mulberry32(42);
  const c = mulberry32(43);
  const seqA = [a(), a(), a()];
  const seqB = [b(), b(), b()];
  const seqC = [c(), c(), c()];
  expect(seqA).toEqual(seqB);
  expect(seqA).not.toEqual(seqC);
});
