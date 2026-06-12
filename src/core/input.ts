import type { PlayerInput } from '../game/player';

interface KeyEventTarget {
  addEventListener(type: string, handler: (e: { code: string }) => void): void;
}

const LEFT = ['ArrowLeft', 'KeyA'];
const RIGHT = ['ArrowRight', 'KeyD'];
const UP = ['ArrowUp', 'KeyW'];
const DOWN = ['ArrowDown', 'KeyS'];

export class Input {
  private down = new Set<string>();
  private pausePressed = false;

  constructor(target: KeyEventTarget) {
    target.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') this.pausePressed = true;
      this.down.add(e.code);
    });
    target.addEventListener('keyup', (e) => {
      this.down.delete(e.code);
    });
  }

  private axis(neg: string[], pos: string[]): number {
    const n = neg.some((c) => this.down.has(c)) ? 1 : 0;
    const p = pos.some((c) => this.down.has(c)) ? 1 : 0;
    return p - n;
  }

  read(): PlayerInput {
    return {
      moveX: this.axis(LEFT, RIGHT),
      moveY: this.axis(UP, DOWN),
      fire: this.down.has('Space'),
    };
  }

  consumePause(): boolean {
    const pressed = this.pausePressed;
    this.pausePressed = false;
    return pressed;
  }
}
