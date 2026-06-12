import type { Rng } from './rng';
import type { PowerUpKind } from './types';

export interface Effects {
  spread: number;  // seconds remaining
  rapid: number;
  speed: number;
  shield: boolean; // lasts until consumed by a hit
}

export const EFFECT_DURATION = 10;
export const DROP_CHANCE = 0.08;

export const POWERUP_KINDS: PowerUpKind[] = ['spread', 'rapid', 'speed', 'shield'];

export function createEffects(): Effects {
  return { spread: 0, rapid: 0, speed: 0, shield: false };
}

export function rollDrop(rng: Rng): PowerUpKind | null {
  if (rng() >= DROP_CHANCE) return null;
  return POWERUP_KINDS[Math.floor(rng() * POWERUP_KINDS.length)];
}

export function applyPickup(fx: Effects, kind: PowerUpKind): void {
  if (kind === 'shield') fx.shield = true;
  else fx[kind] = EFFECT_DURATION;
}

export function tickEffects(fx: Effects, dt: number): void {
  fx.spread = Math.max(0, fx.spread - dt);
  fx.rapid = Math.max(0, fx.rapid - dt);
  fx.speed = Math.max(0, fx.speed - dt);
}
