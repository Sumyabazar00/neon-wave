import { expect, test } from 'vitest';
import { vec } from '../src/core/vec2';
import { createEnemy, hpFor, splitterChildren, updateEnemy } from '../src/game/enemies';
import type { Bullet } from '../src/game/types';

const playerPos = vec(240, 580);
const noShoot = (): void => {};

test('hp scales with wave number', () => {
  expect(hpFor('gunner', 1)).toBe(3);
  expect(hpFor('gunner', 11)).toBe(8); // ceil(3 * (1 + 10*0.15)) = ceil(7.5)
  expect(hpFor('drifter', 1)).toBe(1);
});

test('drifter floats straight down', () => {
  const e = createEnemy('drifter', 100, 1);
  const y0 = e.pos.y;
  updateEnemy(e, 0.5, playerPos, noShoot);
  expect(e.pos.y).toBeCloseTo(y0 + 35); // 70 px/s
  expect(e.pos.x).toBe(100);
});

test('darter follows a sine path around its spawn x', () => {
  const e = createEnemy('darter', 200, 1);
  updateEnemy(e, 0.5, playerPos, noShoot);
  expect(e.pos.x).toBeCloseTo(200 + Math.sin(0.5 * 3) * 90);
  expect(e.pos.y).toBeCloseTo(-20 + 150 * 0.5);
});

test('gunner descends, then stops and fires at the player', () => {
  const e = createEnemy('gunner', 240, 1);
  const shots: Bullet[] = [];
  updateEnemy(e, 0.1, playerPos, (b) => shots.push(b));
  expect(shots).toHaveLength(0); // still descending
  e.pos.y = 200; // past its hold line
  e.fireCooldown = 0.01;
  updateEnemy(e, 0.02, playerPos, (b) => shots.push(b));
  expect(shots).toHaveLength(1);
  expect(shots[0].friendly).toBe(false);
  expect(shots[0].vel.y).toBeGreaterThan(0); // aimed down at the player
});

test('splitter children are two minis at the parent position', () => {
  const e = createEnemy('splitter', 150, 3);
  e.pos.y = 300;
  const kids = splitterChildren(e, 3);
  expect(kids).toHaveLength(2);
  expect(kids.every((k) => k.kind === 'mini')).toBe(true);
  expect(kids[0].pos.y).toBe(300);
});
