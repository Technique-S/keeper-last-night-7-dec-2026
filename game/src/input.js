// Mouse and touch point at the room, and a click on a hotspot says what the keeper says.
// Nothing here is a game rule: the rules are in world.js, the painting in scene.js.
import { FIELD, HOTSPOTS } from './config.js';
import { hotspotAt, interact } from './world.js';

function toLocal(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) * FIELD.width) / rect.width,
    y: ((evt.clientY - rect.top) * FIELD.height) / rect.height,
  };
}

function setPointer(canvas, world, evt) {
  const p = toLocal(canvas, evt);
  const inside = p.x >= 0 && p.y >= 0 && p.x <= FIELD.width && p.y <= FIELD.height;
  const hit = inside ? hotspotAt(world, p.x, p.y) : null;
  world.pointer = { x: p.x, y: p.y, inside, hover: hit ? hit.id : null };
  canvas.style.cursor = hit ? 'pointer' : 'default';
}

export function createInput(canvas, world, announce) {
  canvas.addEventListener('pointermove', (evt) => setPointer(canvas, world, evt));
  canvas.addEventListener('pointerleave', () => {
    world.pointer = { x: -1, y: -1, inside: false, hover: null };
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('pointerdown', (evt) => {
    const p = toLocal(canvas, evt);
    const hit = hotspotAt(world, p.x, p.y);
    if (hit) {
      interact(world, hit.id);
      announce(world.line);
    } else if (world.ended) {
      world.reset();
      announce(world.line);
    }
  });
  // Keyboard: space or enter plays again after the ending, and the game is playable
  // without a pointer for the part that only needs a click to begin.
  canvas.addEventListener('keydown', (evt) => {
    if (evt.key === ' ' || evt.key === 'Enter') {
      if (world.ended) {
        world.reset();
        announce(world.line);
      }
    }
  });
  canvas.tabIndex = 0;
  return world.pointer;
}

/** The hotspots as a list, for the panel and for anyone reading the code. */
export function hotspots() {
  return HOTSPOTS.map((h) => ({ id: h.id, x: h.x, y: h.y, w: h.w, h: h.h }));
}
