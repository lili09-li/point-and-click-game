// The Paper Lighthouse — painted scene renderer.
// One clear job: draw everything the player sees on one canvas, in a
// painted dusk style: sky, sea, lighthouse, hotspots, the two characters,
// the dialogue bar and the inventory strip. No image files: every brush
// stroke is code, so the game loads nothing over the network.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DIALOGUE,
  DIALOGUE_Y,
  GROUND_Y,
  HOTSPOTS,
  INVENTORY_Y,
} from './config.js';
import { speakerColor } from './dialogue.js';

// Deterministic decoration: the same seed every run, so screenshots match.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const GULLS = Array.from({ length: 5 }, (_, i) => ({
  x: 120 + rand() * 900,
  y: 60 + rand() * 130,
  s: 0.7 + rand() * 0.7,
  phase: i * 1.3,
}));
const STARS = Array.from({ length: 60 }, () => ({
  x: rand() * CANVAS_WIDTH,
  y: rand() * 210,
  r: 0.6 + rand() * 1.4,
}));
const MOTES = Array.from({ length: 26 }, () => ({
  x: rand() * CANVAS_WIDTH,
  y: 120 + rand() * 420,
  r: 1 + rand() * 2.4,
  speed: 0.2 + rand() * 0.6,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, world, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  if (world.lanternLit) {
    sky.addColorStop(0, '#1b2340');
    sky.addColorStop(0.55, '#5b3a63');
    sky.addColorStop(1, '#e08a4e');
  } else {
    sky.addColorStop(0, '#232c52');
    sky.addColorStop(0.55, '#6b4470');
    sky.addColorStop(1, '#c96f3f');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 400);
  // Stars, fading in as the night deepens.
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  for (const star of STARS) {
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + star.x));
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low sun, half sunk behind the sea.
  const sun = ctx.createRadialGradient(880, 372, 8, 880, 372, 120);
  sun.addColorStop(0, 'rgba(255,214,140,0.95)');
  sun.addColorStop(0.4, 'rgba(255,150,80,0.55)');
  sun.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(740, 232, 280, 160);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath();
  ctx.arc(880, 378, 34, 0, Math.PI * 2);
  ctx.fill();
  // Painted clouds: soft overlapping strokes.
  ctx.fillStyle = 'rgba(255,190,150,0.28)';
  ellipse(ctx, 260, 120, 150, 26);
  ellipse(ctx, 340, 140, 120, 20);
  ellipse(ctx, 700, 90, 170, 24);
  ellipse(ctx, 1080, 150, 140, 22);
  ctx.fillStyle = 'rgba(70,50,90,0.35)';
  ellipse(ctx, 520, 210, 180, 22);
  ellipse(ctx, 1020, 240, 160, 20);
}

function drawSea(ctx, time) {
  const sea = ctx.createLinearGradient(0, 380, 0, 600);
  sea.addColorStop(0, '#e08a4e');
  sea.addColorStop(0.25, '#4f6f7d');
  sea.addColorStop(1, '#274b5c');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, CANVAS_WIDTH, 220);
  // Sun road on the water.
  ctx.fillStyle = 'rgba(255,200,120,0.35)';
  for (let i = 0; i < 7; i += 1) {
    const w = 60 + i * 34;
    const y = 396 + i * 22;
    const wobble = Math.sin(time * 0.8 + i * 2) * 8;
    ctx.fillRect(880 - w / 2 + wobble, y, w, 5);
  }
  // Wave strokes.
  ctx.strokeStyle = 'rgba(220,240,245,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const y = 410 + i * 16;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 32) {
      const yy = y + Math.sin(x * 0.02 + time + i) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Distant headland, a dark painted silhouette.
  ctx.fillStyle = '#2c3550';
  ctx.beginPath();
  ctx.moveTo(0, 392);
  ctx.quadraticCurveTo(90, 340, 210, 388);
  ctx.quadraticCurveTo(260, 400, 300, 392);
  ctx.lineTo(0, 400);
  ctx.closePath();
  ctx.fill();
}

function drawLighthouse(ctx, world, time) {
  // The paper lighthouse on the far cliff, right of frame.
  const x = 1060;
  ctx.fillStyle = '#3a2f42';
  ctx.beginPath();
  ctx.moveTo(x - 95, 392);
  ctx.lineTo(x - 55, 392);
  ctx.lineTo(x - 40, 180);
  ctx.lineTo(x + 40, 180);
  ctx.lineTo(x + 55, 392);
  ctx.closePath();
  ctx.fill();
  // Pale painted bands.
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(x - 48, 250, 96, 26);
  ctx.fillRect(x - 52, 320, 104, 22);
  // Lantern room.
  ctx.fillStyle = '#20263a';
  ctx.fillRect(x - 34, 140, 68, 42);
  const glow = world.lanternLit ? '#ffe9a8' : world.lanternOiled ? '#8a6f4d' : '#3d4458';
  ctx.fillStyle = glow;
  ctx.fillRect(x - 26, 148, 52, 26);
  ctx.fillStyle = '#20263a';
  ctx.beginPath();
  ctx.moveTo(x - 40, 140);
  ctx.lineTo(x, 112);
  ctx.lineTo(x + 40, 140);
  ctx.closePath();
  ctx.fill();
  // The sweeping beam, once the lantern is lit.
  if (world.lanternLit) {
    const angle = -0.5 + 0.45 * Math.sin(time * 0.5);
    ctx.save();
    ctx.translate(x, 161);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -760, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(-760, -70);
    ctx.lineTo(-760, 70);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Light motes drifting in the beam.
    ctx.fillStyle = 'rgba(255,240,190,0.8)';
    for (const mote of MOTES) {
      const my = mote.y + Math.sin(time * mote.speed + mote.x) * 12;
      ctx.beginPath();
      ctx.arc(mote.x, my, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGround(ctx) {
  // Wooden dock planks the characters stand on.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(0, GROUND_Y - 14, CANVAS_WIDTH, 14);
  ctx.fillStyle = '#6f4f30';
  for (let x = 0; x < CANVAS_WIDTH; x += 96) {
    ctx.fillRect(x, GROUND_Y - 14, 92, 14);
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(x + 92, GROUND_Y - 14, 4, 14);
    ctx.fillStyle = '#6f4f30';
  }
  ctx.fillStyle = '#3c2a16';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 12);
}

function drawLanternPost(ctx, world, time) {
  // Wooden post with the brass storm lantern hanging from it.
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(330, 210);
  ctx.lineTo(330, 430);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, 216);
  ctx.lineTo(392, 216);
  ctx.stroke();
  ctx.strokeStyle = '#2c1e0e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(392, 216);
  ctx.lineTo(392, 246);
  ctx.stroke();
  // Glow halo while the lantern burns or waits, oiled.
  if (world.lanternLit || world.lanternOiled) {
    const flicker = world.lanternLit ? 0.5 + 0.1 * Math.sin(time * 9) : 0.18;
    const halo = ctx.createRadialGradient(392, 300, 6, 392, 300, 120);
    halo.addColorStop(0, `rgba(255,214,130,${flicker})`);
    halo.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(272, 180, 240, 240);
  }
  // Brass lantern body.
  ctx.fillStyle = '#8a6a2f';
  roundRect(ctx, 366, 252, 52, 84, 10);
  ctx.fill();
  ctx.fillStyle = world.lanternLit ? '#ffe9a8' : world.lanternOiled ? '#c9a86a' : '#5d4a2a';
  roundRect(ctx, 374, 264, 36, 56, 6);
  ctx.fill();
  ctx.fillStyle = '#5d4218';
  ctx.fillRect(360, 244, 64, 10);
  ctx.fillRect(372, 336, 40, 8);
  if (world.lanternOiled && !world.lanternLit) {
    ctx.fillStyle = '#7a5c22';
    ctx.fillRect(378, 312, 28, 8);
  }
}

function drawChest(ctx, world) {
  const x = 700;
  const y = 500;
  ctx.fillStyle = '#4a2c14';
  roundRect(ctx, x, y, 140, 74, 8);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, x + 6, y + 6, 128, 30, 6);
  ctx.fill();
  // Lid: closed, or swung open once the key has done its work.
  if (world.chestOpen) {
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 6);
    ctx.lineTo(x - 26, y - 52);
    ctx.lineTo(x + 40, y - 66);
    ctx.lineTo(x + 70, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8d9a0';
    ellipse(ctx, x + 70, y + 22, 46, 12);
  } else {
    ctx.fillStyle = '#7a5230';
    roundRect(ctx, x, y - 16, 140, 26, 12);
    ctx.fill();
    ctx.fillStyle = '#d8b45a';
    ctx.beginPath();
    ctx.arc(x + 70, y + 4, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a2c14';
    ctx.beginPath();
    ctx.arc(x + 70, y + 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d8b45a';
  ctx.fillRect(x + 62, y + 30, 16, 22);
}

function drawTam(ctx, time) {
  const x = 168;
  const y = 468;
  const sway = Math.sin(time * 0.8) * 2;
  // Tall keeper in a blue coat, white beard, flat cap — reads by silhouette.
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 120);
  ctx.quadraticCurveTo(x - 30, y + 30, x - 12, y + 8);
  ctx.lineTo(x + 12, y + 8);
  ctx.quadraticCurveTo(x + 30, y + 30, x + 26, y + 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc8';
  ctx.beginPath();
  ctx.arc(x, y - 6, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f0e4';
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 2);
  ctx.quadraticCurveTo(x, y + 34 + sway, x + 12, y + 2);
  ctx.quadraticCurveTo(x, y + 12, x - 12, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22384f';
  ellipse(ctx, x, y - 18, 18, 7);
  ctx.fillRect(x - 18, y - 24, 36, 7);
  // A walking stick, and a warm lantern-light on his coat.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 20);
  ctx.lineTo(x + 38, y + 120);
  ctx.stroke();
}

function drawWren(ctx, world, time) {
  const x = world.wrenX;
  const y = GROUND_Y - 14;
  const walking = Math.abs(world.wrenTargetX - world.wrenX) > 2;
  const bob = walking ? Math.abs(Math.sin(time * 10)) * 4 : Math.sin(time * 1.6) * 1.5;
  const dir = world.wrenFacing;
  // Wren: a young cartographer in a teal cloak and a red scarf — the scarf
  // is her silhouette, so she reads at a glance against the dusk.
  ctx.fillStyle = '#2f6f6a';
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.quadraticCurveTo(x - 24, y - 62, x - 8, y - 78);
  ctx.lineTo(x + 8, y - 78);
  ctx.quadraticCurveTo(x + 24, y - 62, x + 20, y);
  ctx.closePath();
  ctx.fill();
  // Red scarf, fluttering behind her.
  ctx.fillStyle = '#c94f3d';
  ctx.beginPath();
  ctx.moveTo(x - 6 * dir, y - 76);
  ctx.quadraticCurveTo(x - 26 * dir, y - 66 + bob, x - 40 * dir, y - 58 + bob * 2);
  ctx.lineTo(x - 34 * dir, y - 48 + bob * 2);
  ctx.quadraticCurveTo(x - 16 * dir, y - 56, x + 4 * dir, y - 64);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, y - 90, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.arc(x, y - 94, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 13, y - 96, 26, 8);
  // Walking legs.
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 6;
  const step = walking ? Math.sin(time * 10) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 4);
  ctx.lineTo(x - 8 + step, y);
  ctx.moveTo(x + 4, y - 4);
  ctx.lineTo(x + 8 - step, y);
  ctx.stroke();
}

function drawHotspotHints(ctx, world, hoveredSpot, time) {
  for (const spot of HOTSPOTS) {
    const pulse = 0.5 + 0.3 * Math.sin(time * 2.4 + spot.x);
    const isHover = hoveredSpot && hoveredSpot.id === spot.id;
    ctx.strokeStyle = isHover
      ? 'rgba(255,230,160,0.95)'
      : `rgba(255,230,160,${pulse * 0.55})`;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (isHover) {
      ctx.fillStyle = 'rgba(20,24,40,0.88)';
      const label = world.selectedItem
        ? `${spot.label} — use ${world.selectedItem}`
        : spot.label;
      ctx.font = '600 15px system-ui, sans-serif';
      const w = ctx.measureText(label).width + 22;
      roundRect(ctx, spot.x - w / 2, spot.y - spot.r - 34, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, spot.x, spot.y - spot.r - 20);
    }
  }
  // Gulls.
  ctx.strokeStyle = 'rgba(30,30,44,0.8)';
  ctx.lineWidth = 2;
  for (const gull of GULLS) {
    const flap = Math.sin(time * 3 + gull.phase) * 5;
    const gx = gull.x + Math.sin(time * 0.2 + gull.phase) * 30;
    ctx.beginPath();
    ctx.moveTo(gx - 10 * gull.s, gull.y - flap);
    ctx.quadraticCurveTo(gx, gull.y + 3, gx + 10 * gull.s, gull.y - flap);
    ctx.stroke();
  }
}

export function drawItemIcon(ctx, itemId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'key') {
    ctx.strokeStyle = '#d8b45a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -4, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, -4);
    ctx.lineTo(16, -4);
    ctx.moveTo(11, -4);
    ctx.lineTo(11, 4);
    ctx.moveTo(16, -4);
    ctx.lineTo(16, 4);
    ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#7fb069';
    roundRect(ctx, -10, -14, 20, 28, 6);
    ctx.fill();
    ctx.fillStyle = '#4a7a3d';
    ctx.fillRect(-5, -20, 10, 8);
    ctx.fillStyle = 'rgba(255,240,180,0.85)';
    ctx.fillRect(-6, -4, 12, 12);
  } else if (itemId === 'flint') {
    ctx.fillStyle = '#8a8f98';
    ctx.beginPath();
    ctx.moveTo(-12, 10);
    ctx.lineTo(0, -14);
    ctx.lineTo(12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(8, -12, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDialogueBar(ctx, world) {
  ctx.fillStyle = 'rgba(16,20,36,0.92)';
  roundRect(ctx, 16, DIALOGUE_Y, CANVAS_WIDTH - 32, 48, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,160,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = speakerColor(world.dialogue.speaker);
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${world.dialogue.speaker}:`, 32, DIALOGUE_Y + 24);
  ctx.fillStyle = '#f4f0e4';
  ctx.font = '400 16px system-ui, sans-serif';
  const speakerWidth = ctx.measureText(`${world.dialogue.speaker}:`).width;
  ctx.fillText(world.dialogue.text, 32 + speakerWidth + 12, DIALOGUE_Y + 24, CANVAS_WIDTH - 90 - speakerWidth);
}

function drawInventoryStrip(ctx, world) {
  ctx.fillStyle = 'rgba(24,20,16,0.95)';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, CANVAS_HEIGHT - INVENTORY_Y);
  ctx.fillStyle = '#c9b896';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 32);
  world.inventory.forEach((item, i) => {
    const x = 150 + i * 190;
    const y = INVENTORY_Y + 32;
    const selected = world.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(255,214,130,0.28)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, x, INVENTORY_Y + 8, 176, 48, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9a8' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    drawItemIcon(ctx, item.id, x + 28, y, 24);
    ctx.fillStyle = '#f4f0e4';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(item.name, x + 52, y - 8);
    ctx.fillStyle = '#b8ab8d';
    ctx.font = '400 11px system-ui, sans-serif';
    ctx.fillText(item.blurb, x + 52, y + 10);
  });
  ctx.fillStyle = '#8a8272';
  ctx.font = '400 12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a hotspot · Tab cycles · 1-3 pick an item · M sound', CANVAS_WIDTH - 24, INVENTORY_Y + 32);
  ctx.textAlign = 'left';
}

function drawTitleBar(ctx, world) {
  ctx.fillStyle = 'rgba(16,20,36,0.72)';
  roundRect(ctx, 16, 14, 330, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Paper Lighthouse', 30, 32);
  ctx.fillStyle = '#d8cdb2';
  ctx.font = '400 12px system-ui, sans-serif';
  ctx.fillText('Light the lantern before the tide comes in', 30, 52);
  ctx.fillStyle = 'rgba(16,20,36,0.72)';
  roundRect(ctx, CANVAS_WIDTH - 196, 14, 180, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#f4f0e4';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Moves: ${world.moves}`, CANVAS_WIDTH - 32, 32);
  ctx.fillStyle = '#b8ab8d';
  ctx.font = '400 12px system-ui, sans-serif';
  const lit = world.lanternLit ? 'Lantern: LIT' : world.lanternOiled ? 'Lantern: oiled' : 'Lantern: dry';
  ctx.fillText(lit, CANVAS_WIDTH - 32, 52);
  ctx.textAlign = 'left';
}

function drawWinOverlay(ctx, world) {
  if (!world.lanternLit) return;
  ctx.fillStyle = 'rgba(20,16,8,0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, DIALOGUE_Y);
  ctx.fillStyle = 'rgba(16,20,36,0.92)';
  roundRect(ctx, 340, 180, 600, 190, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(DIALOGUE.winTitle, 640, 240);
  ctx.fillStyle = '#f4f0e4';
  ctx.font = '400 17px system-ui, sans-serif';
  ctx.fillText(DIALOGUE.winText, 640, 282);
  ctx.fillStyle = '#b8ab8d';
  ctx.font = '400 14px system-ui, sans-serif';
  const seconds = Math.max(1, Math.round(((world.wonAt ?? Date.now()) - world.startedAt) / 1000));
  ctx.fillText(`Solved in ${world.moves} moves · ${seconds}s — click to play again`, 640, 322);
  ctx.textAlign = 'left';
}

export function renderScene(ctx, world, time, hoveredSpot) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawSky(ctx, world, time);
  drawSea(ctx, time);
  drawLighthouse(ctx, world, time);
  drawGround(ctx);
  drawLanternPost(ctx, world, time);
  drawChest(ctx, world);
  drawTam(ctx, time);
  drawWren(ctx, world, time);
  drawHotspotHints(ctx, world, hoveredSpot, time);
  drawDialogueBar(ctx, world);
  drawInventoryStrip(ctx, world);
  drawTitleBar(ctx, world);
  drawWinOverlay(ctx, world);
}
