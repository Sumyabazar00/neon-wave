import { Input } from './core/input';
import { Loop } from './core/loop';
import { Game } from './game/game';
import { mulberry32 } from './game/rng';
import { TICK } from './game/types';
import { Renderer } from './render/renderer';

const canvas = document.querySelector('#game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const input = new Input(window);
const renderer = new Renderer(ctx);
const game = new Game(mulberry32((Date.now() % 0xffffffff) >>> 0));

// Hide overlay screens for now; Task 13 wires them properly.
document.querySelector('#title-screen')?.classList.add('hidden');

new Loop(
  TICK,
  (dt) => {
    game.tick(input.read(), dt);
    renderer.update(dt, game);
  },
  () => renderer.draw(game),
).start();
