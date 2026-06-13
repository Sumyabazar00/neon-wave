import { Input } from './core/input';
import { Loop } from './core/loop';
import { axesToward, TouchControls } from './core/touch';
import { Game } from './game/game';
import { mulberry32 } from './game/rng';
import { TICK } from './game/types';
import { Renderer } from './render/renderer';
import { loadHighScore, loadMuted, saveHighScore, saveMuted } from './save/storage';
import { Hud } from './ui/hud';
import { Screens } from './ui/screens';
import { Sfx } from './audio/sfx';

const canvas = document.querySelector('#game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const input = new Input(window);
const touch = new TouchControls(canvas);
const stage = document.querySelector('#stage') as HTMLElement;

// Scale the whole stage (canvas + overlay) to fit, then center it in the
// viewport. The transform doesn't change the layout box, so we position
// explicitly from the scaled dimensions rather than relying on margin:auto
// (which collapses when the 480px box is wider than a phone screen).
function fitStage(): void {
  const scale = Math.min(1, window.innerWidth / 488, window.innerHeight / 664);
  const w = 480 * scale;
  const h = 640 * scale;
  stage.style.transform = `scale(${scale})`;
  stage.style.left = `${Math.max(0, (window.innerWidth - w) / 2)}px`;
  stage.style.top = `${Math.max(0, (window.innerHeight - h) / 2)}px`;
}
window.addEventListener('resize', fitStage);
fitStage();
const renderer = new Renderer(ctx);
const hud = new Hud();
const screens = new Screens();
const sfx = new Sfx();
sfx.muted = loadMuted();

type AppMode = 'title' | 'running' | 'paused' | 'gameover';
let mode: AppMode = 'title';
let highScore = loadHighScore();
let game = newGame();

function newGame(): Game {
  const g = new Game(mulberry32((Date.now() % 0xffffffff) >>> 0));
  // Debug helper: ?wave=4 starts just before the first boss.
  g.wave = Number(new URLSearchParams(location.search).get('wave')) || 0;
  return g;
}

function startRun(): void {
  game = newGame();
  screens.hideTitle();
  screens.hideGameOver();
  screens.hidePause();
  (document.activeElement as HTMLElement | null)?.blur(); // keep Space from re-clicking the button
  mode = 'running';
}

function togglePause(): void {
  if (mode === 'running') {
    mode = 'paused';
    screens.showPause();
  } else if (mode === 'paused') {
    mode = 'running';
    screens.hidePause();
  }
}

function update(dt: number): void {
  if (input.consumePause()) togglePause();
  if (mode !== 'running') return;
  const playerInput = touch.active
    ? { ...axesToward(game.player.pos, touch.target), fire: true } // drag to fly, auto-fire
    : input.read();
  game.tick(playerInput, dt);
  sfx.play(game.events);
  renderer.update(dt, game);
  hud.update(game);
  if (game.mode === 'gameover') {
    mode = 'gameover';
    if (game.score > highScore) {
      highScore = game.score;
      saveHighScore(highScore);
    }
    screens.showGameOver(game.score, highScore);
  }
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Enter' && (mode === 'title' || mode === 'gameover')) startRun();
  if (e.code === 'KeyM') {
    sfx.muted = !sfx.muted;
    saveMuted(sfx.muted);
  }
  if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
});
window.addEventListener('blur', () => {
  if (mode === 'running') togglePause();
});
document.querySelector('#start-btn')!.addEventListener('click', startRun);
document.querySelector('#restart-btn')!.addEventListener('click', startRun);
document.querySelector('#pause-btn')!.addEventListener('click', togglePause);
document.querySelector('#pause-screen')!.addEventListener('click', togglePause);

screens.showTitle(highScore);
new Loop(TICK, update, () => renderer.draw(game)).start();
