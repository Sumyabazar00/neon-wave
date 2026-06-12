import { expect, test } from 'vitest';
import { vec } from '../src/core/vec2';
import { bossPhase, createBoss, updateBoss } from '../src/game/boss';
import type { Bullet } from '../src/game/types';

const playerPos = vec(240, 580);
const noShoot = (): void => {};
const noSummon = (): void => {};

test('hp scales with boss tier', () => {
  expect(createBoss(10).maxHp).toBeGreaterThan(createBoss(5).maxHp);
  expect(createBoss(15).maxHp).toBeGreaterThan(createBoss(10).maxHp);
});

test('phases follow hp thresholds', () => {
  const b = createBoss(5);
  expect(bossPhase(b)).toBe(0);
  b.hp = b.maxHp * 0.5;
  expect(bossPhase(b)).toBe(1);
  b.hp = b.maxHp * 0.2;
  expect(bossPhase(b)).toBe(2);
});

test('does not attack during entrance', () => {
  const b = createBoss(5);
  b.fireCooldown = 0;
  const shots: Bullet[] = [];
  updateBoss(b, 0.1, playerPos, (bullet) => shots.push(bullet), noSummon);
  expect(shots).toHaveLength(0);
  expect(b.pos.y).toBeGreaterThan(-60); // moving in
});

test('phase 0 fires a 5-bullet spread', () => {
  const b = createBoss(5);
  b.pos.y = 110;
  b.fireCooldown = 0.01;
  const shots: Bullet[] = [];
  updateBoss(b, 0.02, playerPos, (bullet) => shots.push(bullet), noSummon);
  expect(shots).toHaveLength(5);
  expect(shots.every((s) => !s.friendly)).toBe(true);
});

test('phase 2 summons minions', () => {
  const b = createBoss(5);
  b.pos.y = 110;
  b.hp = b.maxHp * 0.2;
  b.summonCooldown = 0.01;
  let summons = 0;
  updateBoss(b, 0.02, playerPos, noShoot, () => summons++);
  expect(summons).toBe(1);
});
