import type { Vec2 } from './vec2';
import { ARENA_H, ARENA_W } from '../game/types';

export interface MoveAxes { moveX: number; moveY: number }

const DEADZONE = 8;

// Converts "where the finger wants the ship" into the same axis input the
// keyboard produces, so the game core never knows touch exists.
export function axesToward(from: Vec2, to: Vec2, deadzone = DEADZONE): MoveAxes {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return {
    moveX: Math.abs(dx) > deadzone ? Math.sign(dx) : 0,
    moveY: Math.abs(dy) > deadzone ? Math.sign(dy) : 0,
  };
}

const FINGER_OFFSET_Y = -80; // the ship flies above the finger, not under it

export class TouchControls {
  active = false;
  target: Vec2 = { x: ARENA_W / 2, y: ARENA_H - 60 };

  constructor(private readonly canvas: HTMLCanvasElement) {
    canvas.addEventListener('pointerdown', (e) => {
      this.active = true;
      this.setTarget(e);
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* capture is an enhancement; some pointers (synthetic events) reject it */
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (this.active) this.setTarget(e);
    });
    const end = (): void => {
      this.active = false;
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }

  private setTarget(e: PointerEvent): void {
    // getBoundingClientRect reflects the stage's CSS scale, so this maps
    // screen pixels back to arena coordinates at any zoom level.
    const rect = this.canvas.getBoundingClientRect();
    this.target = {
      x: ((e.clientX - rect.left) / rect.width) * ARENA_W,
      y: ((e.clientY - rect.top) / rect.height) * ARENA_H + FINGER_OFFSET_Y,
    };
  }
}
