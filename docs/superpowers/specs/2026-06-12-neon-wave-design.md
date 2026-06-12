# Neon Wave — Design Spec

**Date:** 2026-06-12
**Project:** game-02 (learning series, follows game-01 Tiny City Builder)
**Status:** Approved

## Concept

A retro neon-vector vertical space shooter for the browser. The player's glowing
ship sits in a starfield arena; enemies pour in from the top in endlessly
escalating waves; every 5th wave is a boss fight with phased attacks. Timed
power-up drops, 3 lives, high-score chase. Keyboard only.

Working title: **Neon Wave**.

## Decisions (locked)

| Area | Decision |
|---|---|
| Platform | Browser — TypeScript + Vite + canvas, no game engine, ~zero runtime deps |
| Input | Keyboard only: WASD/arrows move, Space shoots, Escape pauses |
| Art | Neon vector, 100% code-drawn on canvas. No image assets |
| Structure | Endless waves; every 5th wave is a boss; score is the goal |
| Power-ups | Timed drops from kills (~8% chance), guaranteed from bosses |
| Audio | WebAudio-synthesized SFX, no audio files, mute toggle |
| Architecture | Pure game logic (no DOM) + canvas renderer + HTML overlay UI |

## Architecture

```
src/
  core/    fixed-timestep game loop (60 Hz update, rAF render with
           interpolation), keyboard input manager, vec2 math helpers
  game/    pure TS game state & rules — player, enemies, bullets, waves,
           bosses, power-ups, collision, scoring. No canvas/DOM imports.
  render/  canvas renderer: ship/enemy/boss vector shapes, neon glow
           (canvas shadow), starfield parallax, particles, screen shake
  ui/      HTML overlay HUD (score, lives, power-up timers, boss hp bar)
           and screens (title, pause, game over)
  audio/   WebAudio oscillator SFX: laser, explosion, pickup, boss alarm
tests/     vitest unit tests against src/game only
```

The `src/game` layer is the same pattern as game-01's `src/sim`: deterministic,
testable, renderer-agnostic. The loop steps game state at a fixed 60 Hz so
gameplay is framerate-independent; rendering interpolates between states.

## Gameplay rules

### Player
- 8-directional movement clamped to the play area; Space fires forward.
- 3 lives. On hit: lose a life, ~2 s blink invulnerability. 0 lives = game over.
- Escape toggles pause; the game also auto-pauses when the tab loses focus.

### Enemies (v1 roster)
| Type | Behavior | Role |
|---|---|---|
| Drifter | floats downward, no shooting | cannon fodder |
| Darter | fast sine-wave swoop across/down | dodging pressure |
| Gunner | descends, stops, fires aimed shots | threat to position |
| Splitter | on death splits into two fast minis | target-priority pressure |

Health, speed, and spawn counts scale with wave number.

### Wave generator
Each wave gets a point budget derived from its number and spends it on enemy
types and spawn formations (line, V, pincer-from-sides). Waves are generated,
not hand-authored — endless by construction. A wave ends when all its enemies
are destroyed or have left the screen.

### Bosses (waves 5, 10, 15, …)
- Large vector boss with an hp bar across the top of the screen.
- 2–3 attack phases triggered by hp thresholds, e.g. spread barrage → aimed
  bursts → minion-summon enrage.
- Boss archetypes cycle and re-scale with depth so the sequence never ends.
- Boss death: big explosion, guaranteed power-up drop, large score bonus.

### Power-ups (timed drops)
| Pickup | Effect | Duration |
|---|---|---|
| Spread | 3-way shot | 10 s |
| Rapid | doubled fire rate | 10 s |
| Speed | 1.5× movement | 10 s |
| Shield | absorbs one hit | until used |

~8% drop chance per kill, guaranteed from bosses. Active timers shown on HUD.
Picking up the same type refreshes its timer; different types stack.

### Scoring
Points per kill (by enemy type) + wave-clear bonus + boss bonus. High score
persisted to localStorage; storage failure is non-fatal (session-only score).

## Juice

Particle explosions, thruster trail, screen shake on player hit and boss death,
enemy hit-flash, neon glow everywhere. Retro SFX synthesized with WebAudio
oscillators; mute toggle persisted alongside the high score.

## Error handling

- localStorage read/write wrapped; failures degrade silently (background
  concern, not user-facing writes).
- Pause on `blur` so the fixed-timestep loop never has to catch up a huge gap;
  cap accumulated frame time as a second guard.
- Game-over screen always offers instant restart without page reload.

## Testing

Vitest unit tests on `src/game`: wave-budget spawner output, collision
detection, power-up application/expiry/refresh, boss phase transitions,
scoring, player death/respawn/invulnerability. Rendering, audio, and game feel
verified by playing.

## Out of scope (v1)

Touch/mobile input, gamepad, music tracks, multiple player ships, persistent
meta-progression, online leaderboards.

## v1.1 — Mobile support (added 2026-06-13)

- **Touch input via Pointer Events:** drag anywhere on the canvas to fly — the
  ship chases the finger at normal ship speed. Touch is converted to the same
  axis input the keyboard produces, so the game core is unchanged. Auto-fire
  while touching. The chase target sits 80 px above the finger so the thumb
  does not cover the ship.
- **Responsive scaling:** the whole stage (canvas + overlay UI) scales down
  with a CSS transform to fit the viewport; page scrolling and touch gestures
  on the stage are suppressed.
- **Pause button** in the HUD (phones have no Escape key); tapping the pause
  screen resumes.
- Everything else, including the remaining out-of-scope list, is unchanged.
