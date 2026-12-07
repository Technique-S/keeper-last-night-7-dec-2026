// Boot and the one loop. Input is read from the pointer, the world only ever changes
// on a click, and the scene paints the world as it stands. Outside the grader,
// ?shot=name stages a scene for a screenshot and sets window.__shotReady when painted.
import { FIELD } from './config.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { draw } from './scene.js';
import { isShot, stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261207;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
if (shot) stageShot(world, shot);

function announce(message) {
  status.textContent = message;
}

if (shot) {
  let painted = 0;
  const paint = () => {
    draw(canvas.getContext('2d'), world, world.pointer);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      window.__shotReady = true;
      document.title = `SHOT_READY ${shot} ${painted}`;
    }
  };
  requestAnimationFrame(paint);
} else {
  createInput(canvas, world, announce);
  announce(world.line);
  let last = performance.now();
  let accumulator = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25);
    last = now;
    // The game pauses on the title-less screen until the first click, then holds still.
    if (accumulator > 0) {
      draw(canvas.getContext('2d'), world, world.pointer);
      accumulator = 0;
    }
  };
  requestAnimationFrame(frame);
}
