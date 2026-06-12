import type { Vec2 } from '../core/vec2';

export const ARENA_W = 480;
export const ARENA_H = 640;
export const TICK = 1 / 60;

export interface Bullet {
  pos: Vec2;
  vel: Vec2;
  radius: number;
  friendly: boolean;
}

export type EnemyKind = 'drifter' | 'darter' | 'gunner' | 'splitter' | 'mini';

export interface Enemy {
  kind: EnemyKind;
  pos: Vec2;
  vel: Vec2;
  hp: number;
  radius: number;
  age: number;       // seconds alive, drives movement patterns
  baseX: number;     // spawn x, anchor for the darter's sine path
  fireCooldown: number;
  score: number;
}

export type PowerUpKind = 'spread' | 'rapid' | 'speed' | 'shield';

export interface Drop {
  kind: PowerUpKind;
  pos: Vec2;
}

export type GameEvent =
  | { type: 'shot' }
  | { type: 'explosion'; pos: Vec2; big: boolean }
  | { type: 'pickup'; kind: PowerUpKind }
  | { type: 'playerHit' }
  | { type: 'bossSpawn' }
  | { type: 'gameOver' }
  | { type: 'hitFlash'; pos: Vec2 };
