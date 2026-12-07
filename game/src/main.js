// The Paper Lighthouse — game bootstrap and main loop.
// One clear job: start the game, keep the clock, and draw every frame.
// The game is static files only: no network request is ever made.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createSound } from './audio.js';
import { createInput } from './input.js';
import { renderScene } from './render.js';
import { applyShot } from './shots.js';
import { createWorld, resetWorld, updateWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const world = createWorld();
const sound = createSound();

// A screenshot stage (?shot=start|play|end) puts the game into a fixed
// state before the first frame, so the maker's screenshots are exact.
const params = new URLSearchParams(window.location.search);
applyShot(world, params.get('shot') ?? 'start');

const input = createInput(canvas, world, sound, () => {
  resetWorld(world);
  applyShot(world, params.get('shot') ?? 'start');
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
}

window.addEventListener('resize', fitCanvas);
fitCanvas();

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  updateWorld(world, dt);
  renderScene(ctx, world, now / 1000, input.hoveredSpot);
  // Read aloud, never shown: the current dialogue line, for screen readers.
  const line = `${world.dialogue.speaker}: ${world.dialogue.text}`;
  if (status.textContent !== line) status.textContent = line;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
