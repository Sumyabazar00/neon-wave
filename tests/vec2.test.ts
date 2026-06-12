import { expect, test } from 'vitest';
import { add, clamp, dist, norm, scale, vec } from '../src/core/vec2';

test('add and scale', () => {
  expect(add(vec(1, 2), vec(3, 4))).toEqual({ x: 4, y: 6 });
  expect(scale(vec(2, -3), 2)).toEqual({ x: 4, y: -6 });
});

test('dist is euclidean', () => {
  expect(dist(vec(0, 0), vec(3, 4))).toBe(5);
});

test('norm returns unit vector, zero-safe', () => {
  expect(norm(vec(10, 0))).toEqual({ x: 1, y: 0 });
  expect(norm(vec(0, 0))).toEqual({ x: 0, y: 0 });
});

test('clamp', () => {
  expect(clamp(5, 0, 10)).toBe(5);
  expect(clamp(-1, 0, 10)).toBe(0);
  expect(clamp(11, 0, 10)).toBe(10);
});
