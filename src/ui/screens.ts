export class Screens {
  private title = document.querySelector('#title-screen') as HTMLElement;
  private pause = document.querySelector('#pause-screen') as HTMLElement;
  private gameOver = document.querySelector('#gameover-screen') as HTMLElement;
  private titleHigh = document.querySelector('#title-high') as HTMLElement;
  private finalScore = document.querySelector('#final-score') as HTMLElement;
  private highScore = document.querySelector('#high-score') as HTMLElement;

  showTitle(high: number): void {
    this.titleHigh.textContent = high > 0 ? `HIGH SCORE ${high}` : '';
    this.title.classList.remove('hidden');
  }
  hideTitle(): void { this.title.classList.add('hidden'); }

  showPause(): void { this.pause.classList.remove('hidden'); }
  hidePause(): void { this.pause.classList.add('hidden'); }

  showGameOver(score: number, high: number): void {
    this.finalScore.textContent = `SCORE ${score}`;
    this.highScore.textContent = `HIGH SCORE ${high}`;
    this.gameOver.classList.remove('hidden');
  }
  hideGameOver(): void { this.gameOver.classList.add('hidden'); }
}
