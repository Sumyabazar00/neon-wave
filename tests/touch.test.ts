import { expect, test } from 'vitest';
import { axesToward } from '../src/core/touch';

test('moves toward a distant target on both axes', () => {
  expect(axesToward({ x: 100, y: 100 }, { x: 200, y: 50 })).toEqual({ moveX: 1, moveY: -1 });
  expect(axesToward({ x: 300, y: 100 }, { x: 100, y: 400 })).toEqual({ moveX: -1, moveY: 1 });
});

test('deadzone suppresses jitter near the target', () => {
  expect(axesToward({ x: 100, y: 100 }, { x: 103, y: 96 })).toEqual({ moveX: 0, moveY: 0 });
  expect(axesToward({ x: 100, y: 100 }, { x: 109, y: 100 })).toEqual({ moveX: 1, moveY: 0 });
});
