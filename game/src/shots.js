// The screenshot scenes. A page with ?shot=<name> paints that state of the real world
// instead of running the loop, so a screenshot is a frame the game itself produced.
import { applyShot } from './world.js';

const SHOTS = new Set(['start', 'chest', 'lamp', 'calm']);

export function isShot(name) {
  return SHOTS.has(name);
}

/** Put the named scene into the world; an unknown name is the start. */
export function stageShot(world, name) {
  applyShot(world, name);
}
