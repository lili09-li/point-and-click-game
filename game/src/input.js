// The Paper Lighthouse — mouse and keyboard input.
// One clear job: turn pointer and key events into game actions — click a
// hotspot to walk there and use it, click an inventory slot to pick an
// item up, Tab to cycle hotspots, 1-3 to pick items, Esc to put an item
// away, M to mute. The cursor says what will answer back.

import { HOTSPOTS, INVENTORY_Y } from './config.js';
import { hotspotAt, selectInventoryItem, useHotspot, walkToHotspot } from './world.js';
import { playClick, playLight, playLocked, playPickup, playPour, toggleMute } from './audio.js';

function inventorySlotAt(world, x, y) {
  if (y < INVENTORY_Y + 8 || y > INVENTORY_Y + 56) return null;
  for (let i = 0; i < world.inventory.length; i += 1) {
    const slotX = 150 + i * 190;
    if (x >= slotX && x <= slotX + 176) return world.inventory[i].id;
  }
  return null;
}

function soundFor(result, sound) {
  if (result === 'lit') playLight(sound);
  else if (result === 'picked') playPickup(sound);
  else if (result === 'oiled') playPour(sound);
  else playClick(sound);
}

export function createInput(canvas, world, sound, onWinReset) {
  const input = { hoveredSpot: null, hoveredItem: null, focusedIndex: 0 };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = canvasPoint(event);
    input.hoveredSpot = hotspotAt(world, x, y);
    input.hoveredItem = inventorySlotAt(world, x, y);
    if (input.hoveredSpot || input.hoveredItem) {
      canvas.style.cursor = 'pointer';
    } else {
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('pointerleave', () => {
    input.hoveredSpot = null;
    input.hoveredItem = null;
  });

  canvas.addEventListener('click', (event) => {
    // After winning, any click starts a fresh game.
    if (world.lanternLit) {
      onWinReset();
      return;
    }
    const { x, y } = canvasPoint(event);
    const itemId = inventorySlotAt(world, x, y);
    if (itemId) {
      selectInventoryItem(world, itemId);
      playClick(sound);
      return;
    }
    const spot = hotspotAt(world, x, y);
    if (spot) {
      walkToHotspot(world, spot);
      const result = useHotspot(world, spot.id);
      if (result === 'talked' && world.dialogue.text.includes('Locked')) playLocked(sound);
      else soundFor(result, sound);
      return;
    }
    // Clicking the open ground just walks Wren there.
    if (y < 600) {
      world.wrenTargetX = Math.max(60, Math.min(1220, x));
      playClick(sound);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      input.focusedIndex = (input.focusedIndex + 1) % HOTSPOTS.length;
      input.hoveredSpot = HOTSPOTS[input.focusedIndex];
    } else if (event.key === 'Enter' || event.key === ' ') {
      const spot = input.hoveredSpot ?? HOTSPOTS[input.focusedIndex];
      if (spot && !world.lanternLit) {
        walkToHotspot(world, spot);
        soundFor(useHotspot(world, spot.id), sound);
      }
      event.preventDefault();
    } else if (event.key === 'Escape') {
      world.selectedItem = null;
    } else if (event.key >= '1' && event.key <= '3') {
      const item = world.inventory[Number(event.key) - 1];
      if (item) {
        selectInventoryItem(world, item.id);
        playClick(sound);
      }
    } else if (event.key === 'm' || event.key === 'M') {
      toggleMute(sound);
    } else if (event.key === 'r' || event.key === 'R') {
      onWinReset();
    }
  });

  return input;
}
