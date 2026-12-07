// The Paper Lighthouse — world state and puzzle logic.
// One clear job: hold the game state and decide what happens when the
// player uses an inventory item on a hotspot, or clicks a hotspot bare.
// The puzzle is a short chain, not guesswork: oil, then a spark.

import { DIALOGUE, FLINT_ITEM, HOTSPOTS, STARTING_INVENTORY } from './config.js';

export function createWorld() {
  return {
    // Puzzle flags, in the order the story solves them.
    chestOpen: false,
    hasFlint: false,
    lanternOiled: false,
    lanternLit: false,
    // How many times the player talked to Old Tam.
    tamTalks: 0,
    // Inventory: the strip starts with two objects.
    inventory: STARTING_INVENTORY.map((item) => ({ ...item })),
    selectedItem: null,
    // Dialogue line shown in the dialogue bar.
    dialogue: { ...DIALOGUE.intro },
    // Wren's walk target; the renderer moves her toward it.
    wrenX: 640,
    wrenTargetX: 640,
    wrenFacing: -1,
    // Win bookkeeping.
    moves: 0,
    startedAt: Date.now(),
    wonAt: null,
  };
}

export function resetWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
}

export function hotspotAt(world, x, y) {
  for (const spot of HOTSPOTS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

export function selectInventoryItem(world, itemId) {
  world.selectedItem = world.selectedItem === itemId ? null : itemId;
}

function say(world, line) {
  world.dialogue = { ...line };
}

// What happens when the player clicks a hotspot. Returns 'lit' on the
// winning move, 'picked' when an item is gained, otherwise 'talked'.
export function useHotspot(world, spotId) {
  const item = world.selectedItem;
  world.moves += 1;

  if (spotId === 'lantern') {
    if (world.lanternLit) {
      say(world, DIALOGUE.lanternLit);
      return 'talked';
    }
    if (item === 'oil' && !world.lanternOiled) {
      world.lanternOiled = true;
      world.selectedItem = null;
      say(world, DIALOGUE.lanternOiled);
      return 'oiled';
    }
    if (item === 'flint' && world.lanternOiled) {
      world.lanternLit = true;
      world.wonAt = Date.now();
      world.selectedItem = null;
      say(world, DIALOGUE.lanternLit);
      return 'lit';
    }
    if (item === 'key') {
      say(world, DIALOGUE.keyOnLantern);
      world.selectedItem = null;
      return 'talked';
    }
    if (item) {
      say(world, DIALOGUE.wrongUse);
      world.selectedItem = null;
      return 'talked';
    }
    say(world, world.lanternOiled ? DIALOGUE.lanternOiled : DIALOGUE.lanternDry);
    return 'talked';
  }

  if (spotId === 'chest') {
    if (world.chestOpen) {
      say(world, DIALOGUE.chestEmpty);
      return 'talked';
    }
    if (item === 'key') {
      world.chestOpen = true;
      world.hasFlint = true;
      world.inventory.push({ ...FLINT_ITEM });
      world.selectedItem = null;
      say(world, DIALOGUE.chestOpen);
      return 'picked';
    }
    if (item) {
      say(world, DIALOGUE.wrongUse);
      world.selectedItem = null;
      return 'talked';
    }
    say(world, DIALOGUE.chestLocked);
    return 'talked';
  }

  // Old Tam: he remembers what the player has already done.
  world.tamTalks += 1;
  if (world.lanternLit) say(world, DIALOGUE.tamAfterLight);
  else if (world.lanternOiled) say(world, DIALOGUE.tamAfterOil);
  else if (world.chestOpen) say(world, DIALOGUE.tamAfterChest);
  else say(world, DIALOGUE.tamFirst);
  world.selectedItem = null;
  return 'talked';
}

// Walk Wren toward her target; call once per frame with the elapsed seconds.
export function updateWorld(world, dtSeconds) {
  const dx = world.wrenTargetX - world.wrenX;
  if (Math.abs(dx) < 2) {
    world.wrenX = world.wrenTargetX;
    return;
  }
  world.wrenFacing = dx > 0 ? 1 : -1;
  world.wrenX += Math.sign(dx) * Math.min(Math.abs(dx), 260 * dtSeconds);
}

export function walkToHotspot(world, spot) {
  world.wrenTargetX = spot.walkToX;
}

export function winSeconds(world) {
  if (!world.wonAt) return 0;
  return Math.max(1, Math.round((world.wonAt - world.startedAt) / 1000));
}
