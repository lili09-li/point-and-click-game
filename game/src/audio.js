// The Paper Lighthouse — sound effects.
// One clear job: tiny synthesized sounds (no audio files, no network).
// A soft chime for picking something up, a low note for a locked door,
// and a warm arpeggio when the lantern lights. M toggles mute.

export function createSound() {
  return { context: null, muted: false };
}

function ensureContext(sound) {
  if (sound.context) return sound.context;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    sound.context = new AudioContext();
    return sound.context;
  } catch {
    return null;
  }
}

function tone(sound, frequency, startAt, duration, type = 'sine', volume = 0.12) {
  const ctx = ensureContext(sound);
  if (!ctx || sound.muted) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + duration + 0.05);
}

export function playClick(sound) {
  tone(sound, 520, 0, 0.08, 'triangle', 0.06);
}

export function playPickup(sound) {
  tone(sound, 660, 0, 0.12);
  tone(sound, 880, 0.09, 0.16);
}

export function playLocked(sound) {
  tone(sound, 180, 0, 0.18, 'square', 0.05);
  tone(sound, 140, 0.12, 0.2, 'square', 0.05);
}

export function playPour(sound) {
  tone(sound, 300, 0, 0.3, 'sine', 0.07);
  tone(sound, 420, 0.15, 0.3, 'sine', 0.06);
}

export function playLight(sound) {
  [523, 659, 784, 1047].forEach((freq, i) => tone(sound, freq, i * 0.11, 0.5, 'sine', 0.1));
}

export function toggleMute(sound) {
  sound.muted = !sound.muted;
  return sound.muted;
}
