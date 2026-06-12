import { expect, test } from 'vitest';
import { vec } from '../src/core/vec2';
import { createBoss } from '../src/game/boss';
import { createEnemy } from '../src/game/enemies';
import { Game } from '../src/game/game';
import { mulberry32 } from '../src/game/rng';
import { TICK } from '../src/game/types';

const IDLE = { moveX: 0, moveY: 0, fire: false };

// A game frozen mid-wave: the far-future queue entry stops wave advancement.
function runningGame(): Game {
  const g = new Game(mulberry32(1));
  g.wave = 1;
  g.queue = [{ kind: 'drifter', x: 100, delay: 9999 }];
  return g;
}

test('first tick starts wave 1 and queues spawns', () => {
  const g = new Game(mulberry32(1));
  g.tick(IDLE, TICK);
  expect(g.wave).toBe(1);
  expect(g.queue.length + g.enemies.length).toBeGreaterThan(0);
  expect(g.boss).toBeNull();
});

test('reaching a 5th wave spawns a boss instead of a queue', () => {
  const g = new Game(mulberry32(1));
  g.wave = 4; // field is clear, next advance lands on 5
  g.tick(IDLE, TICK);
  expect(g.wave).toBe(5);
  expect(g.boss).not.toBeNull();
  expect(g.queue).toHaveLength(0);
  expect(g.events.some((e) => e.type === 'bossSpawn')).toBe(true);
});

test('player bullet kills an enemy and scores', () => {
  const g = runningGame();
  const e = createEnemy('drifter', 100, 1);
  e.pos.y = 300;
  g.enemies.push(e);
  g.bullets.push({ pos: vec(100, 300), vel: vec(0, 0), radius: 3, friendly: true });
  g.tick(IDLE, TICK);
  expect(g.enemies).toHaveLength(0);
  expect(g.score).toBe(10);
  expect(g.events.some((ev) => ev.type === 'explosion')).toBe(true);
});

test('killed splitter leaves two minis', () => {
  const g = runningGame();
  const s = createEnemy('splitter', 200, 1);
  s.pos.y = 300;
  s.hp = 1;
  g.enemies.push(s);
  g.bullets.push({ pos: vec(200, 300), vel: vec(0, 0), radius: 3, friendly: true });
  g.tick(IDLE, TICK);
  expect(g.enemies.map((e) => e.kind)).toEqual(['mini', 'mini']);
});

test('shield absorbs a hit before lives are touched', () => {
  const g = runningGame();
  g.player.effects.shield = true;
  g.bullets.push({ pos: { ...g.player.pos }, vel: vec(0, 0), radius: 4, friendly: false });
  g.tick(IDLE, TICK);
  expect(g.player.effects.shield).toBe(false);
  expect(g.lives).toBe(3);
  expect(g.player.invuln).toBeGreaterThan(0);
});

test('unshielded hit costs a life, resets position, clears hostile bullets', () => {
  const g = runningGame();
  g.player.pos = vec(100, 100);
  g.bullets.push({ pos: vec(100, 100), vel: vec(0, 0), radius: 4, friendly: false });
  g.bullets.push({ pos: vec(400, 400), vel: vec(0, 0), radius: 4, friendly: false });
  g.tick(IDLE, TICK);
  expect(g.lives).toBe(2);
  expect(g.player.pos.y).toBeGreaterThan(500); // back at start position
  expect(g.bullets.filter((b) => !b.friendly)).toHaveLength(0);
});

test('losing the last life ends the game', () => {
  const g = runningGame();
  g.lives = 1;
  g.bullets.push({ pos: { ...g.player.pos }, vel: vec(0, 0), radius: 4, friendly: false });
  g.tick(IDLE, TICK);
  expect(g.mode).toBe('gameover');
  expect(g.events.some((e) => e.type === 'gameOver')).toBe(true);
});

test('killing the boss pays a bonus and guarantees a drop', () => {
  const g = runningGame();
  g.wave = 5;
  g.boss = createBoss(5);
  g.boss.pos = vec(240, 150);
  g.boss.hp = 1;
  g.bullets.push({ pos: vec(240, 150), vel: vec(0, 0), radius: 3, friendly: true });
  g.tick(IDLE, TICK);
  expect(g.boss).toBeNull();
  expect(g.score).toBe(500); // 100 * wave
  expect(g.drops).toHaveLength(1);
});

test('touching a drop applies its effect', () => {
  const g = runningGame();
  g.drops.push({ kind: 'rapid', pos: { ...g.player.pos } });
  g.tick(IDLE, TICK);
  expect(g.player.effects.rapid).toBeGreaterThan(9);
  expect(g.drops).toHaveLength(0);
  expect(g.events.some((e) => e.type === 'pickup')).toBe(true);
});

test('clearing a wave pays the wave-clear bonus on advance', () => {
  const g = new Game(mulberry32(1));
  g.wave = 1; // field is clear, pretend wave 1 was just finished
  g.tick(IDLE, TICK);
  expect(g.wave).toBe(2);
  expect(g.score).toBe(60); // 50 + 10 * 1
});

test('damaging without killing emits a hitFlash event', () => {
  const g = runningGame();
  const e = createEnemy('gunner', 100, 1); // 3 hp
  e.pos.y = 300;
  g.enemies.push(e);
  g.bullets.push({ pos: vec(100, 300), vel: vec(0, 0), radius: 3, friendly: true });
  g.tick(IDLE, TICK);
  expect(g.enemies).toHaveLength(1);
  expect(g.events.some((ev) => ev.type === 'hitFlash')).toBe(true);
  expect(g.events.some((ev) => ev.type === 'explosion')).toBe(false);
});

test('splitter that rams the player still splits and scores', () => {
  const g = runningGame();
  const s = createEnemy('splitter', 240, 1);
  // Place splitter away from player's respawn point so the minis survive
  s.pos = { x: g.player.pos.x, y: g.player.pos.y - 100 };
  g.enemies.push(s);
  // Move player to overlap the splitter
  g.player.pos = { ...s.pos };
  g.tick(IDLE, TICK);
  expect(g.lives).toBe(2);
  expect(g.score).toBe(25); // splitter score awarded
  g.tick(IDLE, TICK); // pending children flush on the next resolve pass
  expect(g.enemies.filter((e) => e.kind === 'mini')).toHaveLength(2);
});
