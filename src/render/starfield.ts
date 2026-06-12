import { ARENA_H, ARENA_W } from '../game/types';

interface Star { x: number; y: number; speed: number; size: number }

export class Starfield {
  private stars: Star[] = [];

  constructor(count: number) {
    for (let i = 0; i < count; i++) {
      const depth = Math.random();
      this.stars.push({
        x: Math.random() * ARENA_W,
        y: Math.random() * ARENA_H,
        speed: 20 + depth * 80,
        size: 0.5 + depth * 1.5,
      });
    }
  }

  update(dt: number): void {
    for (const s of this.stars) {
      s.y += s.speed * dt;
      if (s.y > ARENA_H) {
        s.y = 0;
        s.x = Math.random() * ARENA_W;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#8af';
    for (const s of this.stars) {
      ctx.globalAlpha = 0.2 + s.size / 2.5;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }
}
