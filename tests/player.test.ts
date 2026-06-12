import { expect, test } from 'vitest';
import { createPlayer, updatePlayer } from '../src/game/player';
import type { Bullet } from '../src/game/types';

const noShoot = (): void => {};
const idle = { moveX: 0, moveY: 0, fire: false };

test('moves by speed * dt and clamps to the arena', () => {
  const p = createPlayer();
  const startX = p.pos.x;
  updatePlayer(p, { moveX: 1, moveY: 0, fire: false }, 0.1, noShoot);
  expect(p.pos.x).toBeCloseTo(startX + 26); // 260 px/s * 0.1
  for (let i = 0; i < 100; i++) updatePlayer(p, { moveX: 1, moveY: 0, fire: false }, 0.1, noShoot);
  expect(p.pos.x).toBe(480 - p.radius); // clamped at right edge
});

test('speed effect multiplies movement by 1.5', () => {
  const p = createPlayer();
  p.effects.speed = 10;
  const startX = p.pos.x;
  updatePlayer(p, { moveX: -1, moveY: 0, fire: false }, 0.1, noShoot);
  expect(p.pos.x).toBeCloseTo(startX - 39);
});

test('fires one bullet, then respects the cooldown', () => {
  const p = createPlayer();
  const shots: Bullet[] = [];
  const collect = (b: Bullet): void => { shots.push(b); };
  updatePlayer(p, { moveX: 0, moveY: 0, fire: true }, 1 / 60, collect);
  updatePlayer(p, { moveX: 0, moveY: 0, fire: true }, 1 / 60, collect);
  expect(shots).toHaveLength(1);
  expect(shots[0].friendly).toBe(true);
  expect(shots[0].vel.y).toBeLessThan(0); // travels up
});

test('spread effect fires 3 bullets', () => {
  const p = createPlayer();
  p.effects.spread = 10;
  const shots: Bullet[] = [];
  updatePlayer(p, { moveX: 0, moveY: 0, fire: true }, 1 / 60, (b) => shots.push(b));
  expect(shots).toHaveLength(3);
});

test('invulnerability ticks down', () => {
  const p = createPlayer();
  p.invuln = 1;
  updatePlayer(p, idle, 0.4, noShoot);
  expect(p.invuln).toBeCloseTo(0.6);
});
