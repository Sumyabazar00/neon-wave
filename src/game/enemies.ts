import { norm, scale, vec, type Vec2 } from '../core/vec2';
import type { Bullet, Enemy, EnemyKind } from './types';

const BASE: Record<EnemyKind, { hp: number; radius: number; score: number }> = {
  drifter: { hp: 1, radius: 14, score: 10 },
  darter: { hp: 1, radius: 10, score: 20 },
  gunner: { hp: 3, radius: 16, score: 30 },
  splitter: { hp: 2, radius: 16, score: 25 },
  mini: { hp: 1, radius: 8, score: 5 },
};

const GUNNER_HOLD_Y = 140;
const GUNNER_FIRE_INTERVAL = 2;
const ENEMY_BULLET_SPEED = 220;

export function hpFor(kind: EnemyKind, wave: number): number {
  return Math.ceil(BASE[kind].hp * (1 + (wave - 1) * 0.15));
}

export function createEnemy(kind: EnemyKind, x: number, wave: number): Enemy {
  return {
    kind,
    pos: vec(x, -20),
    vel: vec(0, 0),
    hp: hpFor(kind, wave),
    radius: BASE[kind].radius,
    age: 0,
    baseX: x,
    fireCooldown: GUNNER_FIRE_INTERVAL,
    score: BASE[kind].score,
  };
}

export function updateEnemy(e: Enemy, dt: number, playerPos: Vec2, shoot: (b: Bullet) => void): void {
  e.age += dt;
  switch (e.kind) {
    case 'drifter':
      e.pos.y += 70 * dt;
      break;
    case 'darter':
      e.pos.y += 150 * dt;
      e.pos.x = e.baseX + Math.sin(e.age * 3) * 90;
      break;
    case 'gunner':
      if (e.pos.y < GUNNER_HOLD_Y) {
        e.pos.y += 90 * dt;
      } else {
        e.fireCooldown -= dt;
        if (e.fireCooldown <= 0) {
          e.fireCooldown = GUNNER_FIRE_INTERVAL;
          const dir = norm(vec(playerPos.x - e.pos.x, playerPos.y - e.pos.y));
          shoot({ pos: vec(e.pos.x, e.pos.y), vel: scale(dir, ENEMY_BULLET_SPEED), radius: 4, friendly: false });
        }
      }
      break;
    case 'splitter':
      e.pos.y += 80 * dt;
      break;
    case 'mini':
      e.pos.y += 200 * dt;
      e.pos.x += Math.sin(e.age * 8) * 40 * dt;
      break;
  }
}

export function splitterChildren(parent: Enemy, wave: number): Enemy[] {
  return [-1, 1].map((side) => {
    const child = createEnemy('mini', parent.pos.x + side * 12, wave);
    child.pos.y = parent.pos.y;
    return child;
  });
}
