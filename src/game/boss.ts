import { norm, scale, vec, type Vec2 } from '../core/vec2';
import { ARENA_W, type Bullet } from './types';

export interface Boss {
  pos: Vec2;
  radius: number;
  hp: number;
  maxHp: number;
  age: number;
  fireCooldown: number;
  summonCooldown: number;
}

const HOLD_Y = 110;
const FAN_BULLET_SPEED = 200;

export function createBoss(wave: number): Boss {
  const tier = wave / 5; // 1 for wave 5, 2 for wave 10, ...
  const hp = Math.round(60 * tier * (1 + tier * 0.25));
  return {
    pos: vec(ARENA_W / 2, -60),
    radius: 42,
    hp,
    maxHp: hp,
    age: 0,
    fireCooldown: 1.5,
    summonCooldown: 4,
  };
}

export type BossPhase = 0 | 1 | 2;

export function bossPhase(b: Boss): BossPhase {
  const frac = b.hp / b.maxHp;
  if (frac > 2 / 3) return 0;
  if (frac > 1 / 3) return 1;
  return 2;
}

export function updateBoss(
  b: Boss,
  dt: number,
  playerPos: Vec2,
  shoot: (bullet: Bullet) => void,
  summon: () => void,
): void {
  b.age += dt;
  if (b.pos.y < HOLD_Y) {
    b.pos.y += 60 * dt; // entrance: descend, no attacks
    return;
  }
  b.pos.x = ARENA_W / 2 + Math.sin(b.age * 0.7) * (ARENA_W / 2 - 80);

  const phase = bossPhase(b);
  b.fireCooldown -= dt;
  if (b.fireCooldown <= 0) {
    if (phase === 0) {
      b.fireCooldown = 1.4;
      for (let i = -2; i <= 2; i++) {
        const a = Math.PI / 2 + i * 0.22; // fan pointing down
        shoot({
          pos: vec(b.pos.x, b.pos.y + b.radius),
          vel: vec(Math.cos(a) * FAN_BULLET_SPEED, Math.sin(a) * FAN_BULLET_SPEED),
          radius: 5,
          friendly: false,
        });
      }
    } else {
      b.fireCooldown = phase === 1 ? 1.0 : 0.7;
      const dir = norm(vec(playerPos.x - b.pos.x, playerPos.y - b.pos.y));
      for (let i = 0; i < 3; i++) {
        shoot({ pos: vec(b.pos.x, b.pos.y + b.radius), vel: scale(dir, 220 + i * 40), radius: 5, friendly: false });
      }
    }
  }

  if (phase === 2) {
    b.summonCooldown -= dt;
    if (b.summonCooldown <= 0) {
      b.summonCooldown = 4;
      summon();
    }
  }
}
