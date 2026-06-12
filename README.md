# Neon Wave

A retro neon-vector space shooter for the browser. Endless waves of enemies,
a boss fight every 5th wave, timed power-up drops, and a high-score chase.

## How to play

- **WASD / arrows** move, **Space** shoots, **Escape** pauses, **M** mutes.
- On touch screens: **drag** anywhere to fly (the ship chases your finger and
  auto-fires); tap the **II** button to pause.
- Survive waves; every 5th wave is a boss with escalating attack phases.
- Enemies sometimes drop power-ups: 3-way spread, rapid fire, speed boost
  (10 s each), and a shield that absorbs one hit.
- 3 lives. High score is saved locally.

## Development

```bash
npm install
npm run dev      # start dev server
npm test         # run game-logic unit tests
npm run build    # typecheck + production build
```

Debug: append `?wave=4` to the URL to start right before the first boss.

Architecture: pure game logic in `src/game/` (deterministic, seeded RNG, no
DOM), fixed-timestep loop and input in `src/core/`, canvas renderer in
`src/render/`, HTML overlay UI in `src/ui/`, WebAudio SFX in `src/audio/`,
localStorage saves in `src/save/`. Design spec:
`docs/superpowers/specs/2026-06-12-neon-wave-design.md`.
