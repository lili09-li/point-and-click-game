// The Paper Lighthouse — game configuration.
// One clear job: every number, hotspot and line of dialogue the game uses,
// so the rest of the code reads the design instead of hard-coding it.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 588;
export const DIALOGUE_Y = 600;
export const INVENTORY_Y = 656;

export const GAME_TITLE = 'The Paper Lighthouse';
export const GAME_SUBTITLE = 'A point-and-click lantern mystery';

// Hotspots the player can click. x/y are canvas pixels, r is the click radius.
export const HOTSPOTS = [
  {
    id: 'lantern',
    label: 'Brass Lantern',
    hint: 'The storm lantern — dry, for now',
    x: 330,
    y: 330,
    r: 78,
    walkToX: 400,
  },
  {
    id: 'chest',
    label: 'Sea Chest',
    hint: 'An old sea chest, locked tight',
    x: 770,
    y: 522,
    r: 88,
    walkToX: 700,
  },
  {
    id: 'tam',
    label: 'Old Tam',
    hint: 'The lighthouse keeper',
    x: 168,
    y: 468,
    r: 82,
    walkToX: 250,
  },
];

// Inventory items. The strip starts with two objects, as the bounty asks;
// the flint striker joins it once the chest is opened.
export const STARTING_INVENTORY = [
  { id: 'key', name: 'Brass Key', blurb: 'Pocket-warm brass' },
  { id: 'oil', name: 'Oil Flask', blurb: 'Lamp oil, half full' },
];
export const FLINT_ITEM = { id: 'flint', name: 'Flint Striker', blurb: 'Strikes a spark' };

// Dialogue lines. Old Tam remembers what the player has already done:
// the line he gives depends on the puzzle state, not just on being clicked.
export const DIALOGUE = {
  intro: { speaker: 'Wren', text: 'The tide is coming in. I have to light the lantern before dark.' },
  lanternDry: { speaker: 'Wren', text: 'Dry as bone. This lantern needs oil before it will burn.' },
  lanternOiled: { speaker: 'Wren', text: 'The oil is in. Now it needs a spark — the flint striker, if I had one.' },
  playShot: { speaker: 'Wren', text: 'The oil is in — and the flint striker is in my hand. One spark.' },
  lanternLit: { speaker: 'Old Tam', text: 'There she shines. You did it, Wren — the light is back.' },
  chestLocked: { speaker: 'Wren', text: 'Locked tight. The brass key in my pocket should fit this.' },
  chestOpen: { speaker: 'Wren', text: 'A flint striker! Old Tam hides his best tools in the strangest places.' },
  chestEmpty: { speaker: 'Wren', text: 'Empty now, except for straw and the smell of salt.' },
  wrongUse: { speaker: 'Wren', text: 'That does not work here. Think, Wren — oil, then a spark.' },
  keyOnLantern: { speaker: 'Wren', text: 'A key will not light a lantern. Oil first, then a spark.' },
  tamFirst: { speaker: 'Old Tam', text: 'You came at a fine hour, Wren. My chest holds what you need — and the key is already yours.' },
  tamAfterChest: { speaker: 'Old Tam', text: 'You found the striker? Good. Fill the lantern with oil, then strike it.' },
  tamAfterOil: { speaker: 'Old Tam', text: 'Oil is in, I can smell it. One spark, child, and the whole bay can see us.' },
  tamAfterLight: { speaker: 'Old Tam', text: 'Sixty years I kept this light, and tonight it is yours. Well lit, Wren.' },
  winTitle: 'The light is back!',
  winText: 'The paper lighthouse burns again, and the tide turns home.',
};

export const WIN_STEPS_LABEL = (steps, seconds) =>
  `Solved in ${steps} moves · ${seconds}s — click anywhere to play again.`;
