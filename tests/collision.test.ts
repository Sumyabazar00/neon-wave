import { expect, test } from 'vitest';
import { vec } from '../src/core/vec2';
import { circlesOverlap } from '../src/game/collision';

test('overlapping and touching circles collide, distant ones do not', () => {
  expect(circlesOverlap(vec(0, 0), 5, vec(3, 0), 5)).toBe(true);
  expect(circlesOverlap(vec(0, 0), 5, vec(10, 0), 5)).toBe(true); // exactly touching
  expect(circlesOverlap(vec(0, 0), 5, vec(11, 0), 5)).toBe(false);
});
