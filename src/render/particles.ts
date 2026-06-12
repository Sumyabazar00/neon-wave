import type { Vec2 } from '../core/vec2';

interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string }

export class Particles {
  private list: Particle[] = [];

  trail(pos: Vec2, color: string): void {
    this.list.push({
      x: pos.x + (Math.random() - 0.5) * 4,
      y: pos.y,
      vx: (Math.random() - 0.5) * 30,
      vy: 60 + Math.random() * 60,
      life: 0.25,
      max: 0.25,
      color,
    });
  }

  burst(pos: Vec2, count: number, color: string): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 160;
      const life = 0.3 + Math.random() * 0.5;
      this.list.push({ x: pos.x, y: pos.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, max: life, color });
    }
  }

  update(dt: number): void {
    for (const p of this.list) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.list = this.list.filter((p) => p.life > 0);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const p of this.list) {
      ctx.globalAlpha = p.life / p.max;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;
  }
}
