// The Keeper's Last Night - tuning numbers and colours in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size or the device pixel ratio.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: the loop updates on a fixed clock. */
export const STEP = 1 / 60;

/** The room's stone and wood, night against the lamp's one warm light. */
export const PALETTE = {
  wall: '#232b3a',
  wallAlt: '#26303f',
  mortar: '#171d27',
  wainscot: '#2a211b',
  floor: '#33261c',
  floorAlt: '#2c211a',
  floorLine: '#1d1510',
  frame: '#1a1f29',
  wood: '#4a2f20',
  woodDark: '#33200f',
  woodLight: '#5d3b28',
  brass: '#c99a4b',
  brassDark: '#8a6a30',
  glass: '#0d1626',
  glassLit: '#ffcf7a',
  skyTop: '#0a1020',
  skyBottom: '#22324d',
  sea: '#0d1a2b',
  seaLight: '#2b4a66',
  foam: '#7f9dbb',
  rain: 'rgba(190, 210, 235, 0.28)',
  keeper: '#0e131c',
  keeperRim: '#ffb85c',
  chest: '#4a2f1d',
  chestDark: '#2f1d11',
  chestLight: '#63402a',
  rug: '#4a2430',
  rugAlt: '#5d2f3c',
  rugLine: '#7d4552',
  paper: '#ece6d4',
  paperInk: '#2a2418',
  bubble: '#f4f0e4',
  bubbleInk: '#1c2129',
  ui: '#141a24',
  uiLine: '#2c3648',
  text: '#e8e2d2',
  muted: '#8f99a8',
  glow: 'rgba(255, 190, 110, 0.55)',
  font: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
};

/** The room's geometry: window, chest, table and lamp, in 1280x720 coordinates. */
export const ROOM = {
  window: { x: 830, y: 130, w: 320, h: 270 },
  keeper: { x: 980, feet: 566, height: 190 },
  chest: { x: 170, y: 392, w: 268, h: 186 },
  table: { x: 500, y: 430, w: 330, h: 26 },
  lamp: { x: 650, baseY: 424 },
  rug: { x: 196, y: 588, w: 404, h: 104 },
  inventory: { y: 664, h: 56 },
  bubble: { x: 268, y: 54, w: 748, h: 148 },
};

/** The three things in the room that look usable, as click boxes. */
export const HOTSPOTS = [
  { id: 'chest', x: 168, y: 386, w: 274, h: 198 },
  { id: 'lamp', x: 556, y: 318, w: 196, h: 164 },
  { id: 'window', x: 822, y: 122, w: 336, h: 286 },
];

export const ITEMS = {
  key: { name: 'brass key' },
  oil: { name: 'oil can' },
};

/** The two objects the pack carries at the start of every game. */
export const START_ITEMS = ['brass key', 'oil can'];
