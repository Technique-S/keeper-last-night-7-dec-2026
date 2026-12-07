// The painted room. One draw() call paints everything: the stone wall and planks, the
// storm window, the keeper, the chest, the table and lamp, the rug, the speech bubble and
// the pack strip. Everything is drawn from the world's own state, so the screenshots are
// the game's own pixels and never an image the game did not draw.
import { FIELD, PALETTE, ROOM, HOTSPOTS, ITEMS } from './config.js';
import { createRandom } from './random.js';

let rand = createRandom(20261207);

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrap(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---------------------------------------------------------------- room shell

function drawWall(ctx) {
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, FIELD.width, 470);
  // Stone blocks, offset per row, each a little lighter or darker than its neighbours.
  const rows = 14;
  const rowH = 470 / rows;
  const colW = 118;
  for (let row = 0; row < rows; row += 1) {
    const offset = row % 2 === 0 ? 0 : colW / 2;
    for (let col = -1; col < 9; col += 1) {
      const x = col * colW + offset + 7;
      const y = row * rowH + 6;
      const w = colW - 14;
      const h = rowH - 12;
      const shade = 0.94 + rand.range(-0.09, 0.09);
      ctx.fillStyle = `rgb(${Math.round(35 * shade)},${Math.round(43 * shade)},${Math.round(58 * shade)})`;
      roundRect(ctx, x, y, w, h, 4);
      ctx.fill();
      ctx.strokeStyle = PALETTE.mortar;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // Wainscot: a darker rail and a wood panel below it.
  ctx.fillStyle = '#1b2029';
  ctx.fillRect(0, 424, FIELD.width, 46);
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 440, FIELD.width, 30);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 440.5, FIELD.width - 2, 29);
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, 470, 0, FIELD.height);
  g.addColorStop(0, '#3a2c1f');
  g.addColorStop(1, '#241a12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, FIELD.width, FIELD.height - 470);
  // Planks run away from a vanishing point near the window's centre.
  const vanishX = 760;
  const vanishY = 470;
  const planks = 17;
  for (let i = 0; i <= planks; i += 1) {
    const t = i / planks;
    const bottomX = -260 + (FIELD.width + 520) * t;
    ctx.beginPath();
    ctx.moveTo(bottomX, FIELD.height);
    ctx.lineTo(vanishX + (bottomX - vanishX) * 0.16, vanishY);
    ctx.strokeStyle = 'rgba(20,13,8,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Board seams across the foreground, thinner as they recede.
  for (let row = 0; row < 5; row += 1) {
    const y = 500 + row * 44;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y - 10);
    ctx.strokeStyle = 'rgba(18,12,8,0.45)';
    ctx.lineWidth = 2 - row * 0.25;
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- the window

function drawWindow(ctx, lit) {
  const w = ROOM.window;
  // Mullions and frame first, so the sky sits inside.
  ctx.fillStyle = PALETTE.frame;
  ctx.fillRect(w.x - 14, w.y - 14, w.w + 28, w.h + 28);
  const sky = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(w.x, w.y, w.w, w.h);

  // Moon and its spill on the water.
  const mx = w.x + w.w - 62;
  const my = w.y + 58;
  const moon = ctx.createRadialGradient(mx, my, 4, mx, my, 96);
  moon.addColorStop(0, 'rgba(226,236,255,0.55)');
  moon.addColorStop(1, 'rgba(226,236,255,0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(mx, my, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dfe8f7';
  ctx.beginPath();
  ctx.arc(mx, my, 24, 0, Math.PI * 2);
  ctx.fill();

  // Sea: churning in the storm, flat and silver once the lamp is lit.
  const seaTop = w.y + 118;
  const seaH = w.h - 118 - 16;
  const sea = ctx.createLinearGradient(0, seaTop, 0, w.y + w.h - 8);
  sea.addColorStop(0, PALETTE.sea);
  sea.addColorStop(1, '#070d16');
  ctx.fillStyle = sea;
  ctx.fillRect(w.x + 4, seaTop, w.w - 8, seaH);

  const calm = lit;
  const waves = calm ? 4 : 9;
  for (let i = 0; i < waves; i += 1) {
    const y = seaTop + 12 + (i * (seaH - 24)) / Math.max(1, waves - 1);
    ctx.beginPath();
    ctx.moveTo(w.x + 10, y);
    const span = calm ? 46 : 26;
    for (let x = 0; x <= w.w - 20; x += span) {
      ctx.quadraticCurveTo(
        w.x + 10 + x + span / 2,
        y + (i % 2 === 0 ? -5 : 5) + (calm ? 0 : 3),
        w.x + 10 + x + span,
        y,
      );
    }
    ctx.strokeStyle = calm ? 'rgba(150,180,205,0.42)' : 'rgba(110,145,175,0.30)';
    ctx.lineWidth = calm ? 2.4 : 1.8;
    ctx.stroke();
  }
  // Foam on the nearer edge; heavier in the storm.
  ctx.strokeStyle = calm ? 'rgba(200,220,238,0.6)' : 'rgba(150,180,205,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w.x + 12, w.y + w.h - 30);
  ctx.lineTo(w.x + w.w - 12, w.y + w.h - 30);
  ctx.stroke();

  // Rain, slanting down-right; fewer drops once the room is warm and the sea is calm.
  const drops = calm ? 26 : 70;
  ctx.strokeStyle = PALETTE.rain;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < drops; i += 1) {
    const x = w.x + 8 + ((i * 137.5) % (w.w - 16));
    const y = w.y + 8 + ((i * 89.75) % (w.h - 20));
    const len = calm ? 7 : 15;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + len);
    ctx.stroke();
  }

  // Mullions.
  ctx.fillStyle = PALETTE.frame;
  ctx.fillRect(w.x + w.w / 2 - 6, w.y, 12, w.h);
  ctx.fillRect(w.x, w.y + w.h / 2 - 5, w.w, 10);
  // Sill.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(w.x - 24, w.y + w.h + 8, w.w + 48, 16);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(w.x - 24, w.y + w.h + 8, w.w + 48, 16);
}

// ---------------------------------------------------------------- the keeper

function drawKeeper(ctx, lit) {
  const k = ROOM.keeper;
  const x = lit ? k.x - 18 : k.x;
  const feet = k.feet;
  const h = k.height;
  // A soft rim of lamplight on the side that faces the table.
  ctx.save();
  ctx.shadowColor = 'rgba(255,190,110,0.55)';
  ctx.shadowBlur = lit ? 26 : 6;
  // Boots and legs.
  ctx.fillStyle = PALETTE.keeper;
  ctx.fillRect(x - 26, feet - 54, 20, 54);
  ctx.fillRect(x + 8, feet - 54, 20, 54);
  ctx.fillRect(x - 32, feet - 22, 34, 14);
  ctx.fillRect(x + 12, feet - 22, 34, 14);
  // Coat, flaring slightly toward the hem.
  ctx.beginPath();
  ctx.moveTo(x - 34, feet - 132);
  ctx.lineTo(x + 34, feet - 132);
  ctx.lineTo(x + 44, feet - 16);
  ctx.lineTo(x - 44, feet - 16);
  ctx.closePath();
  ctx.fill();
  // Arms: one holds the bucket out to the side.
  ctx.fillRect(x - 52, feet - 122, 22, 74);
  ctx.fillRect(x + 30, feet - 118, 22, 66);
  // Bucket.
  ctx.fillStyle = '#2a2f3a';
  ctx.beginPath();
  ctx.ellipse(x + 52, feet - 34, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 34, feet - 46, 36, 14);
  // Head and hat: a wide brim and a crown, reading as a silhouette.
  ctx.fillStyle = PALETTE.keeper;
  ctx.beginPath();
  ctx.arc(x, feet - 152, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, feet - 178, 46, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 24, feet - 214, 48, 40);
  // Rim light along the coat's left edge when the lamp is lit.
  if (lit) {
    ctx.strokeStyle = PALETTE.keeperRim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 34, feet - 128);
    ctx.lineTo(x - 44, feet - 20);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- chest, table, lamp

function drawChest(ctx, open) {
  const c = ROOM.chest;
  // Body.
  ctx.fillStyle = PALETTE.chest;
  roundRect(ctx, c.x, c.y + 62, c.w, c.h - 62, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Planks and bands.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    const y = c.y + 62 + (i * (c.h - 62)) / 4;
    ctx.beginPath();
    ctx.moveTo(c.x + 4, y);
    ctx.lineTo(c.x + c.w - 4, y);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(c.x + 22, c.y + 66, 14, c.h - 72);
  ctx.fillRect(c.x + c.w - 36, c.y + 66, 14, c.h - 72);
  // Lid: closed, or tipped back when the key has turned.
  if (open) {
    ctx.beginPath();
    ctx.moveTo(c.x - 6, c.y + 68);
    ctx.lineTo(c.x + c.w + 6, c.y + 68);
    ctx.lineTo(c.x + c.w - 18, c.y - 74);
    ctx.lineTo(c.x + 18, c.y - 74);
    ctx.closePath();
    ctx.fillStyle = PALETTE.chestLight;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // The letter lying inside.
    ctx.fillStyle = PALETTE.paper;
    ctx.save();
    ctx.translate(c.x + c.w / 2, c.y + 40);
    ctx.rotate(-0.05);
    ctx.fillRect(-74, -46, 148, 92);
    ctx.strokeStyle = 'rgba(60,45,25,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-74, -46, 148, 92);
    ctx.strokeStyle = 'rgba(60,45,25,0.35)';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-58, -26 + i * 16);
      ctx.lineTo(58, -26 + i * 16);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.fillStyle = PALETTE.chestLight;
    roundRect(ctx, c.x - 6, c.y - 22, c.w + 12, 92, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // The lock plate.
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(c.x + c.w / 2 - 16, c.y + 96, 32, 40);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(c.x + c.w / 2 - 6, c.y + 104, 12, 16);
  }
}

function drawLamp(ctx, lit) {
  const x = ROOM.lamp.x;
  const baseY = ROOM.lamp.baseY;
  // Table.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(ROOM.table.x, ROOM.table.y, ROOM.table.w, ROOM.table.h);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(ROOM.table.x, ROOM.table.y, ROOM.table.w, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(ROOM.table.x + 10, ROOM.table.y + 14, 12, ROOM.table.h - 14);
  ctx.fillRect(ROOM.table.x + ROOM.table.w - 22, ROOM.table.y + 14, 12, ROOM.table.h - 14);
  ctx.fillRect(ROOM.table.x + 26, ROOM.table.y + ROOM.table.h - 26, 16, 26);
  ctx.fillRect(ROOM.table.x + ROOM.table.w - 42, ROOM.table.y + ROOM.table.h - 26, 16, 26);

  if (lit) {
    const glow = ctx.createRadialGradient(x, baseY - 84, 6, x, baseY - 84, 250);
    glow.addColorStop(0, 'rgba(255,205,130,0.5)');
    glow.addColorStop(0.45, 'rgba(255,180,90,0.18)');
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 260, baseY - 340, 520, 420);
  }
  // Base, stem, chimney.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.ellipse(x, baseY, 40, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 9, baseY - 46, 18, 46);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 14, baseY - 54, 28, 12);
  // Chimney glass.
  ctx.fillStyle = lit ? 'rgba(255,214,150,0.9)' : 'rgba(12,20,34,0.95)';
  ctx.beginPath();
  ctx.moveTo(x - 17, baseY - 54);
  ctx.lineTo(x - 13, baseY - 104);
  ctx.lineTo(x + 13, baseY - 104);
  ctx.lineTo(x + 17, baseY - 54);
  ctx.closePath();
  ctx.fill();
  // Flame, and the wick's glow when lit.
  if (lit) {
    const f = ctx.createRadialGradient(x, baseY - 100, 2, x, baseY - 100, 46);
    f.addColorStop(0, 'rgba(255,244,200,0.95)');
    f.addColorStop(0.45, 'rgba(255,196,96,0.75)');
    f.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = f;
    ctx.beginPath();
    ctx.arc(x, baseY - 100, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff2c8';
    ctx.beginPath();
    ctx.ellipse(x, baseY - 102, 7, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a2a18';
    ctx.beginPath();
    ctx.ellipse(x, baseY - 102, 6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Light pool on the table and floor.
  if (lit) {
    const pool = ctx.createRadialGradient(x, baseY + 10, 4, x, baseY + 10, 220);
    pool.addColorStop(0, 'rgba(255,196,120,0.28)');
    pool.addColorStop(1, 'rgba(255,180,100,0)');
    ctx.fillStyle = pool;
    ctx.fillRect(x - 230, baseY - 40, 460, 200);
  }
}

// ---------------------------------------------------------------- rug, pack, bubble

function drawRug(ctx) {
  const r = ROOM.rug;
  ctx.save();
  ctx.fillStyle = PALETTE.rug;
  roundRect(ctx, r.x, r.y, r.w, r.h, 26);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugLine;
  ctx.lineWidth = 5;
  roundRect(ctx, r.x + 12, r.y + 12, r.w - 24, r.h - 24, 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  roundRect(ctx, r.x + 30, r.y + 30, r.w - 60, r.h - 60, 12);
  ctx.stroke();
  ctx.restore();
}

function drawItemIcon(ctx, kind, x, y, lit) {
  if (kind === 'brass key') {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 8, y - 4, 26, 7);
    ctx.fillRect(x + 22, y + 3, 8, 7);
  } else {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x - 14, y - 18, 28, 36, 4);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x - 20, y - 26, 40, 12, 4);
    ctx.fillRect(x - 4, y - 34, 8, 12);
  }
}

function drawPack(ctx, items, lit) {
  const bar = ROOM.inventory;
  ctx.fillStyle = PALETTE.ui;
  ctx.fillRect(0, bar.y, FIELD.width, bar.h);
  ctx.fillStyle = PALETTE.uiLine;
  ctx.fillRect(0, bar.y, FIELD.width, 3);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 17px ${PALETTE.font}`;
  ctx.fillText('PACK', 26, bar.y + 36);
  let x = 118;
  for (const name of items) {
    drawItemIcon(ctx, name, x, bar.y + 26, lit);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `18px ${PALETTE.font}`;
    ctx.fillText(name, x + 44, bar.y + 33);
    x += 210;
  }
  if (lit) {
    // The lamp's light falls across the pack's edge.
    const sheen = ctx.createLinearGradient(0, bar.y, 0, bar.y + bar.h);
    sheen.addColorStop(0, 'rgba(255,200,130,0.10)');
    sheen.addColorStop(1, 'rgba(255,200,130,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, bar.y, FIELD.width, bar.h);
  }
}

function drawBubble(ctx, text) {
  const b = ROOM.bubble;
  ctx.save();
  // Shadow and body.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, b.x + 4, b.y + 6, b.w, b.h, 20);
  ctx.fill();
  ctx.fillStyle = PALETTE.bubble;
  roundRect(ctx, b.x, b.y, b.w, b.h, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,35,25,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Tail to the keeper.
  ctx.beginPath();
  ctx.moveTo(b.x + b.w - 300, b.y + b.h - 6);
  ctx.lineTo(b.x + b.w - 236, b.y + b.h + 34);
  ctx.lineTo(b.x + b.w - 168, b.y + b.h - 4);
  ctx.closePath();
  ctx.fillStyle = PALETTE.bubble;
  ctx.fill();
  ctx.stroke();
  // Text.
  const metrics = { font: `600 27px ${PALETTE.font}`, lineHeight: 36, pad: 34 };
  ctx.font = metrics.font;
  const lines = wrap(ctx, text, b.w - metrics.pad * 2).slice(0, 4);
  ctx.fillStyle = PALETTE.bubbleInk;
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    ctx.fillText(line, b.x + metrics.pad, b.y + metrics.pad + metrics.lineHeight * i + 10);
  });
  ctx.restore();
}

function drawEnding(ctx, text) {
  ctx.fillStyle = 'rgba(6,8,14,0.74)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = 'rgba(16,21,30,0.96)';
  roundRect(ctx, 300, 210, 680, 300, 22);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  roundRect(ctx, 300, 210, 680, 300, 22);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `700 40px ${PALETTE.font}`;
  ctx.fillText('The lamp holds.', 640, 300);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `24px ${PALETTE.font}`;
  const lines = wrap(ctx, text, 580);
  lines.slice(0, 6).forEach((line, i) => ctx.fillText(line, 640, 360 + i * 36));
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `19px ${PALETTE.font}`;
  ctx.fillText('Click anywhere to play again', 640, 470);
  ctx.textAlign = 'start';
}

// ---------------------------------------------------------------- entry point

export function draw(ctx, world, pointer) {
  rand = createRandom(world.seed || 20261207);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawWall(ctx);
  drawFloor(ctx);
  drawRug(ctx);
  drawWindow(ctx, world.lampLit);
  drawKeeper(ctx, world.lampLit);
  drawChest(ctx, world.chestOpen);
  drawLamp(ctx, world.lampLit);

  // Hover feedback: a soft outline and a cursor change are the only UI the game shows.
  if (pointer && pointer.inside) {
    for (const h of HOTSPOTS) {
      if (h.id === pointer.hover) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,214,150,0.85)';
        ctx.lineWidth = 4;
        ctx.setLineDash([14, 10]);
        roundRect(ctx, h.x + 6, h.y + 6, h.w - 12, h.h - 12, 18);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  if (world.ended) {
    drawEnding(ctx, world.line);
  } else {
    drawBubble(ctx, world.line);
  }
  drawPack(ctx, world.items, world.lampLit);
}
