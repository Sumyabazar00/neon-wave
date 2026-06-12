import type { Rng } from './rng';
import { ARENA_W, type EnemyKind } from './types';

export interface SpawnPlan {
  kind: EnemyKind;
  x: number;
  delay: number; // seconds after the wave starts
}

export const COST = { drifter: 1, darter: 2, gunner: 3, splitter: 3 } as const;
type BuyableKind = keyof typeof COST;

const MARGIN = 40;

export function isBossWave(wave: number): boolean {
  return wave > 0 && wave % 5 === 0;
}

export function budgetFor(wave: number): number {
  return 5 + wave * 3;
}

type Formation = 'line' | 'v' | 'pincer';
const FORMATIONS: Formation[] = ['line', 'v', 'pincer'];

function placeGroup(size: number, rng: Rng): { x: number; delay: number }[] {
  const form = FORMATIONS[Math.floor(rng() * FORMATIONS.length)];
  const span = ARENA_W - MARGIN * 2;
  const spots: { x: number; delay: number }[] = [];
  for (let i = 0; i < size; i++) {
    const t = size === 1 ? 0.5 : i / (size - 1);
    if (form === 'line') spots.push({ x: MARGIN + t * span, delay: 0 });
    else if (form === 'v') spots.push({ x: MARGIN + t * span, delay: 0.6 * Math.abs(t - 0.5) });
    else spots.push({ x: i % 2 === 0 ? MARGIN : ARENA_W - MARGIN, delay: 0.25 * Math.floor(i / 2) });
  }
  return spots;
}

export function generateWave(wave: number, rng: Rng): SpawnPlan[] {
  const plans: SpawnPlan[] = [];
  let budget = budgetFor(wave);
  let groupDelay = 0;
  const kinds = Object.keys(COST) as BuyableKind[];

  while (budget >= 1) {
    const affordable = kinds.filter((k) => COST[k] <= budget);
    const kind = affordable[Math.floor(rng() * affordable.length)];
    const cap = kind === 'drifter' ? 4 : 2;
    const size = Math.min(cap, Math.floor(budget / COST[kind]));
    for (const spot of placeGroup(size, rng)) {
      plans.push({ kind, x: spot.x, delay: groupDelay + spot.delay });
    }
    budget -= size * COST[kind];
    groupDelay += 1.2;
  }
  return plans;
}
