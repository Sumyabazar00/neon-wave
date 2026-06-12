// localStorage persistence. Failures degrade silently by design: high score
// and mute are background conveniences, never user-facing writes.
const HIGH_SCORE_KEY = 'neon-wave:high-score';
const MUTED_KEY = 'neon-wave:muted';

export function loadHighScore(): number {
  try {
    return Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): void {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    /* persistence is optional */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTED_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTED_KEY, muted ? '1' : '0');
  } catch {
    /* persistence is optional */
  }
}
