import { dist, type Vec2 } from '../core/vec2';

export function circlesOverlap(aPos: Vec2, aRadius: number, bPos: Vec2, bRadius: number): boolean {
  return dist(aPos, bPos) <= aRadius + bRadius;
}
