import { clamp, vec, type Vec2 } from '../core/vec2';
import { createEffects, tickEffects, type Effects } from './powerups';
import { ARENA_H, ARENA_W, type Bullet } from './types';

export interface PlayerInput {
  moveX: number; // -1 | 0 | 1
  moveY: number;
  fire: boolean;
}

export interface Player {
  pos: Vec2;
  radius: number;
  invuln: number;       // seconds of post-hit invulnerability left
  fireCooldown: number;
  effects: Effects;
}

const SPEED = 260;
const FIRE_INTERVAL = 0.18;
const BULLET_SPEED = 520;

export function createPlayer(): Player {
  return {
    pos: vec(ARENA_W / 2, ARENA_H - 60),
    radius: 10,
    invuln: 0,
    fireCooldown: 0,
    effects: createEffects(),
  };
}

export function updatePlayer(p: Player, input: PlayerInput, dt: number, shoot: (b: Bullet) => void): void {
  const speed = p.effects.speed > 0 ? SPEED * 1.5 : SPEED;
  p.pos.x = clamp(p.pos.x + input.moveX * speed * dt, p.radius, ARENA_W - p.radius);
  p.pos.y = clamp(p.pos.y + input.moveY * speed * dt, p.radius, ARENA_H - p.radius);
  p.invuln = Math.max(0, p.invuln - dt);
  p.fireCooldown -= dt;
  tickEffects(p.effects, dt);

  if (input.fire && p.fireCooldown <= 0) {
    p.fireCooldown = p.effects.rapid > 0 ? FIRE_INTERVAL / 2 : FIRE_INTERVAL;
    const angles = p.effects.spread > 0 ? [-0.25, 0, 0.25] : [0];
    for (const a of angles) {
      shoot({
        pos: vec(p.pos.x, p.pos.y - p.radius),
        vel: vec(Math.sin(a) * BULLET_SPEED, -Math.cos(a) * BULLET_SPEED),
        radius: 3,
        friendly: true,
      });
    }
  }
}
