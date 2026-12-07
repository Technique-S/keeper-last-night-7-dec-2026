// The game's state and its one rule: three things in the room look usable, and each one
// says something different as the keeper remembers what you have done. A click on the
// ending replays; everything else only ever adds to the room.
import { HOTSPOTS, START_ITEMS } from './config.js';

const INTRO = "The storm is at the door. The lamp is dry. Hold the light.";
const LETTER = "\u201cLight the lamp before the tide turns. The boat comes when the light is steady.\u201d";

export function createWorld(seed) {
  const world = {
    seed: (seed >>> 0) || 20261207,
    chestOpen: false,
    letterRead: false,
    lampLit: false,
    items: [...START_ITEMS],
    line: INTRO,
    ended: false,
    pointer: { x: -1, y: -1, inside: false, hover: null },
  };
  return world;
}

export function reset(world) {
  world.chestOpen = false;
  world.letterRead = false;
  world.lampLit = false;
  world.items = [...START_ITEMS];
  world.line = INTRO;
  world.ended = false;
}

/** The hotspot under a point, or null. The boxes sit where the objects are drawn. */
export function hotspotAt(world, x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function interact(world, id) {
  if (world.ended) {
    reset(world);
    return;
  }
  if (id === 'chest') {
    if (!world.chestOpen) {
      world.chestOpen = true;
      world.line = "The lid creaks open. Inside: a folded letter, and the smell of old paper.";
    } else if (world.letterRead) {
      world.line = "The letter is already in your hand: light the lamp before the tide turns.";
    } else {
      world.letterRead = true;
      world.line = LETTER;
    }
    return;
  }
  if (id === 'lamp') {
    if (!world.lampLit) {
      world.lampLit = true;
      world.line = "You tip the oil can. The wick catches, and the room comes back.";
    } else if (world.letterRead) {
      world.line = "The lamp burns steady. The room is warm, and the storm is making less of a sound.";
    } else {
      world.line = "The lamp burns steady. You can hear the sea break itself against the rocks below.";
    }
    return;
  }
  if (id === 'window') {
    if (world.lampLit) {
      world.ended = true;
      world.line = "The sea has gone flat. There is a boat light on the horizon. You have lit the way.";
    } else {
      world.line = "The sea is mountain-high. The keeper swears the boat won't come in till dawn.";
    }
  }
}

/** The three scenes a screenshot asks for, plus the default start. */
export function applyShot(world, name) {
  reset(world);
  if (name === 'chest') {
    world.chestOpen = true;
    world.letterRead = true;
    world.line = LETTER;
  } else if (name === 'lamp') {
    world.chestOpen = true;
    world.letterRead = true;
    world.lampLit = true;
    world.line = "The lamp burns steady. The room is warm, and the storm is making less of a sound.";
  } else if (name === 'calm') {
    world.chestOpen = true;
    world.letterRead = true;
    world.lampLit = true;
    world.line = "The sea has gone flat. There is a boat light on the horizon. You have lit the way.";
    world.ended = true;
  }
}
