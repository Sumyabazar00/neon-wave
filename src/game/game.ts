import { vec } from '../core/vec2';
import { createBoss, updateBoss, type Boss } from './boss';
import { circlesOverlap } from './collision';
import { createEnemy, splitterChildren, updateEnemy } from './enemies';
import { createPlayer, updatePlayer, type Player, type PlayerInput } from './player';
import { applyPickup, POWERUP_KINDS, rollDrop } from './powerups';
import type { Rng } from './rng';
import { ARENA_H, ARENA_W, type Bullet, type Drop, type Enemy, type GameEvent } from './types';
import { generateWave, isBossWave, type SpawnPlan } from './waves';

export type Mode = 'playing' | 'gameover';

const DROP_FALL_SPEED = 80;
const DROP_RADIUS = 12;

export class Game {
  mode: Mode = 'playing';
  wave = 0;
  score = 0;
  lives = 3;
  player: Player = createPlayer();
  enemies: Enemy[] = [];
  bullets: Bullet[] = [];
  drops: Drop[] = [];
  boss: Boss | null = null;
  events: GameEvent[] = [];
  queue: SpawnPlan[] = [];
  spawnTimer = 0;
  private pendingEnemies: Enemy[] = [];
  private hostileCleared = false;

  constructor(private readonly rng: Rng) {}

  tick(input: PlayerInput, dt: number): void {
    this.events = [];
    if (this.mode !== 'playing') return;

    this.advanceWaveIfClear();
    this.spawnQueued(dt);

    const bulletsBefore = this.bullets.length;
    updatePlayer(this.player, input, dt, (b) => this.bullets.push(b));
    if (this.bullets.length > bulletsBefore) this.events.push({ type: 'shot' });

    for (const e of this.enemies) updateEnemy(e, dt, this.player.pos, (b) => this.bullets.push(b));
    if (this.boss) updateBoss(this.boss, dt, this.player.pos, (b) => this.bullets.push(b), () => this.summonMinis());

    for (const b of this.bullets) {
      b.pos.x += b.vel.x * dt;
      b.pos.y += b.vel.y * dt;
    }
    for (const d of this.drops) d.pos.y += DROP_FALL_SPEED * dt;

    this.resolveHits();
    this.cull();
  }

  private advanceWaveIfClear(): void {
    if (this.boss || this.queue.length > 0 || this.enemies.length > 0) return;
    if (this.wave > 0) this.score += 50 + 10 * this.wave; // wave-clear bonus
    this.wave += 1;
    this.spawnTimer = 0;
    if (isBossWave(this.wave)) {
      this.boss = createBoss(this.wave);
      this.events.push({ type: 'bossSpawn' });
    } else {
      this.queue = generateWave(this.wave, this.rng);
    }
  }

  private spawnQueued(dt: number): void {
    this.spawnTimer += dt;
    while (this.queue.length > 0 && this.queue[0].delay <= this.spawnTimer) {
      const plan = this.queue.shift()!;
      this.enemies.push(createEnemy(plan.kind, plan.x, this.wave));
    }
  }

  private summonMinis(): void {
    if (!this.boss) return;
    for (const side of [-1, 1]) {
      const mini = createEnemy('mini', this.boss.pos.x + side * 50, this.wave);
      mini.pos.y = this.boss.pos.y + 30;
      this.enemies.push(mini);
    }
  }

  private resolveHits(): void {
    const survivingBullets: Bullet[] = [];
    for (const b of this.bullets) {
      let consumed = false;
      if (b.friendly) {
        for (const e of this.enemies) {
          if (e.hp > 0 && circlesOverlap(b.pos, b.radius, e.pos, e.radius)) {
            e.hp -= 1;
            consumed = true;
            if (e.hp <= 0) this.killEnemy(e);
            else this.events.push({ type: 'hitFlash', pos: { ...e.pos } });
            break;
          }
        }
        if (!consumed && this.boss && circlesOverlap(b.pos, b.radius, this.boss.pos, this.boss.radius)) {
          this.boss.hp -= 1;
          consumed = true;
          if (this.boss.hp <= 0) this.killBoss();
          else this.events.push({ type: 'hitFlash', pos: { ...b.pos } });
        }
      } else if (circlesOverlap(b.pos, b.radius, this.player.pos, this.player.radius)) {
        consumed = true;
        this.hitPlayer();
      }
      if (!consumed) survivingBullets.push(b);
    }
    this.bullets = survivingBullets;

    this.enemies = this.enemies.filter((e) => e.hp > 0);
    this.enemies.push(...this.pendingEnemies);
    this.pendingEnemies = [];

    for (const e of this.enemies) {
      if (circlesOverlap(e.pos, e.radius, this.player.pos, this.player.radius)) {
        e.hp = 0;
        this.killEnemy(e); // score, explosion event, splitter split, drop roll
        this.hitPlayer();
      }
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0);

    if (this.boss && circlesOverlap(this.boss.pos, this.boss.radius, this.player.pos, this.player.radius)) {
      this.hitPlayer();
    }

    if (this.hostileCleared) {
      this.bullets = this.bullets.filter((b) => b.friendly);
      this.hostileCleared = false;
    }

    const remainingDrops: Drop[] = [];
    for (const d of this.drops) {
      if (circlesOverlap(d.pos, DROP_RADIUS, this.player.pos, this.player.radius)) {
        applyPickup(this.player.effects, d.kind);
        this.events.push({ type: 'pickup', kind: d.kind });
      } else {
        remainingDrops.push(d);
      }
    }
    this.drops = remainingDrops;
  }

  private killEnemy(e: Enemy): void {
    this.score += e.score;
    this.events.push({ type: 'explosion', pos: { ...e.pos }, big: false });
    if (e.kind === 'splitter') this.pendingEnemies.push(...splitterChildren(e, this.wave));
    const drop = rollDrop(this.rng);
    if (drop) this.drops.push({ kind: drop, pos: { ...e.pos } });
  }

  private killBoss(): void {
    const b = this.boss!;
    this.score += 100 * this.wave;
    this.events.push({ type: 'explosion', pos: { ...b.pos }, big: true });
    this.drops.push({ kind: POWERUP_KINDS[Math.floor(this.rng() * POWERUP_KINDS.length)], pos: { ...b.pos } });
    this.boss = null;
  }

  private hitPlayer(): void {
    if (this.player.invuln > 0) return;
    this.events.push({ type: 'playerHit' });
    if (this.player.effects.shield) {
      this.player.effects.shield = false;
      this.player.invuln = 1;
      return;
    }
    this.lives -= 1;
    if (this.lives <= 0) {
      this.mode = 'gameover';
      this.events.push({ type: 'gameOver' });
      return;
    }
    this.player.invuln = 2;
    this.player.pos = vec(ARENA_W / 2, ARENA_H - 60);
    this.hostileCleared = true; // mercy: clear hostile bullets after a death
  }

  private cull(): void {
    this.bullets = this.bullets.filter(
      (b) => b.pos.x > -20 && b.pos.x < ARENA_W + 20 && b.pos.y > -20 && b.pos.y < ARENA_H + 20,
    );
    this.enemies = this.enemies.filter((e) => e.pos.y < ARENA_H + 40);
    this.drops = this.drops.filter((d) => d.pos.y < ARENA_H + 20);
  }
}
