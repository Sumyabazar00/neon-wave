import type { Game } from '../game/game';

const EFFECT_LABEL = { spread: 'SPREAD', rapid: 'RAPID', speed: 'SPEED' } as const;

export class Hud {
  private score = document.querySelector('#score') as HTMLElement;
  private lives = document.querySelector('#lives') as HTMLElement;
  private effects = document.querySelector('#effects') as HTMLElement;
  private bossBar = document.querySelector('#bossbar') as HTMLElement;
  private bossFill = document.querySelector('#bossbar div') as HTMLElement;

  update(game: Game): void {
    this.score.textContent = `SCORE ${game.score}  WAVE ${game.wave}`;
    this.lives.textContent = `LIVES x${game.lives}`;

    const parts: string[] = [];
    const fx = game.player.effects;
    for (const key of ['spread', 'rapid', 'speed'] as const) {
      if (fx[key] > 0) parts.push(`${EFFECT_LABEL[key]} ${Math.ceil(fx[key])}`);
    }
    if (fx.shield) parts.push('SHIELD');
    this.effects.textContent = parts.join('  ');

    if (game.boss) {
      this.bossBar.style.display = 'block';
      this.bossFill.style.width = `${(game.boss.hp / game.boss.maxHp) * 100}%`;
    } else {
      this.bossBar.style.display = 'none';
    }
  }
}
