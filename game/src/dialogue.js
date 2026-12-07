// The Paper Lighthouse — dialogue presentation.
// One clear job: turn a dialogue line ({speaker, text}) into what the
// dialogue bar shows, with a colour per speaker so the player can tell
// Wren's thoughts from Old Tam's voice at a glance.

export const SPEAKER_COLORS = {
  Wren: '#ffe9a8',
  'Old Tam': '#a8d0e8',
};

export function speakerColor(speaker) {
  return SPEAKER_COLORS[speaker] ?? '#ffe9a8';
}

export function formatDialogueLine(dialogue) {
  return `${dialogue.speaker}: ${dialogue.text}`;
}

// The line Old Tam gives depends on the puzzle state — he remembers what
// the player has already done. The world module picks the line; this
// module only says which speaker colour it gets.
export function isTamLine(dialogue) {
  return dialogue.speaker === 'Old Tam';
}
