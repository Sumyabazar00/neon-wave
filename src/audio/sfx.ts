import type { GameEvent } from '../game/types';

export class Sfx {
  muted = false;
  play(_events: GameEvent[]): void {
    /* implemented in the audio task */
  }
}
