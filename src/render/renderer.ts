import type { Vec2 } from '../core/vec2';
import type { Game } from '../game/game';
import { ARENA_H, ARENA_W, type Enemy, type PowerUpKind } from '../game/types';
import { Particles } from './particles';
import { Starfield } from './starfield';

const COLORS = {
  player: '#0ff',
  hostileBullet: '#f44',
  drifter: '#f55',
  darter: '#fa0',
  gunner: '#f0f',
  splitter: '#5f5',
  mini: '#5f5',
  boss: '#f0f',
  drop: '#ff0',
} as const;

const ENEMY_SIDES: Record<Enemy['kind'], number> = { drifter: 6, darter: 3, gunner: 4, splitter: 5, mini: 3 };
const DROP_LETTER: Record<PowerUpKind, string> = { spread: '3', rapid: 'R', speed: 'V', shield: 'S' };

export class Renderer {
  private starfield = new Starfield(90);
  private particles = new Particles();
  private shake = 0;

  constructor(private readonly ctx: CanvasRenderingContext2D) {}

  update(dt: number, game: Game): void {
    this.starfield.update(dt);
    this.particles.update(dt);
    this.shake = Math.max(0, this.shake - dt * 24);
    for (const ev of game.events) {
      if (ev.type === 'explosion') {
        this.particles.burst(ev.pos, ev.big ? 80 : 18, ev.big ? COLORS.boss : COLORS.darter);
        if (ev.big) this.shake = 14;
      }
      if (ev.type === 'playerHit') {
        this.shake = 9;
        this.particles.burst(game.player.pos, 30, COLORS.player);
      }
      if (ev.type === 'hitFlash') this.particles.burst(ev.pos, 4, '#fff');
    }
    this.particles.trail({ x: game.player.pos.x, y: game.player.pos.y + 12 }, '#08f');
  }

  draw(game: Game): void {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ARENA_W, ARENA_H);
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);

    this.starfield.draw(ctx);
    for (const d of game.drops) this.drawDrop(d.pos, DROP_LETTER[d.kind]);
    for (const e of game.enemies) this.drawEnemy(e);
    if (game.boss) this.drawBoss(game.boss.pos, game.boss.radius, game.boss.age);
    this.drawPlayer(game);
    for (const b of game.bullets) this.drawBullet(b.pos, b.radius, b.friendly);
    this.particles.draw(ctx);
  }

  private neon(color: string, body: () => void): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2;
    body();
    ctx.restore();
  }

  private poly(pos: Vec2, radius: number, sides: number, rotation: number): void {
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = rotation + (i / sides) * Math.PI * 2;
      const x = pos.x + Math.cos(a) * radius;
      const y = pos.y + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  private drawPlayer(game: Game): void {
    const p = game.player;
    if (p.invuln > 0 && Math.floor(p.invuln * 10) % 2 === 0) return; // blink while invulnerable
    this.neon(COLORS.player, () => {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.moveTo(p.pos.x, p.pos.y - 14);
      ctx.lineTo(p.pos.x - 10, p.pos.y + 10);
      ctx.lineTo(p.pos.x, p.pos.y + 5);
      ctx.lineTo(p.pos.x + 10, p.pos.y + 10);
      ctx.closePath();
      ctx.stroke();
      if (p.effects.shield) {
        ctx.beginPath();
        ctx.arc(p.pos.x, p.pos.y, 18, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  private drawEnemy(e: Enemy): void {
    this.neon(COLORS[e.kind], () => this.poly(e.pos, e.radius, ENEMY_SIDES[e.kind], e.age));
  }

  private drawBoss(pos: Vec2, radius: number, age: number): void {
    this.neon(COLORS.boss, () => {
      this.poly(pos, radius, 8, age * 0.3);
      this.poly(pos, radius * 0.6, 8, -age * 0.3 + Math.PI / 8);
    });
  }

  private drawBullet(pos: Vec2, radius: number, friendly: boolean): void {
    this.neon(friendly ? COLORS.player : COLORS.hostileBullet, () => {
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  private drawDrop(pos: Vec2, letter: string): void {
    this.neon(COLORS.drop, () => {
      this.poly(pos, 12, 4, Math.PI / 4);
      this.ctx.shadowBlur = 0;
      this.ctx.font = '10px ui-monospace, Consolas, monospace';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(letter, pos.x, pos.y);
    });
  }
}
