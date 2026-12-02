// Meadowbrook Garden — tiny WebAudio sound effects, no audio files.
// Each effect is a short oscillator blip shaped by a gain envelope.
// The context is created on the first user gesture; M toggles mute.

export function createSound() {
  return { context: null, muted: false };
}

function ensureContext(sound) {
  if (sound.context) return sound.context;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  try {
    sound.context = new Ctor();
  } catch {
    sound.context = null;
  }
  return sound.context;
}

function blip(sound, freqStart, freqEnd, seconds, kind, loudness) {
  if (sound.muted) return;
  const ctx = ensureContext(sound);
  if (!ctx || ctx.state === 'suspended') {
    if (ctx) ctx.resume().catch(() => {});
    if (!ctx || ctx.state === 'suspended') return;
  }
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = kind;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + seconds);
  gain.gain.setValueAtTime(loudness, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

export function playPlant(sound) {
  blip(sound, 320, 180, 0.12, 'triangle', 0.12);
}

export function playWater(sound) {
  blip(sound, 900, 300, 0.28, 'sine', 0.1);
  setTimeout(() => blip(sound, 1100, 400, 0.2, 'sine', 0.07), 70);
}

export function playHarvest(sound) {
  blip(sound, 520, 780, 0.1, 'triangle', 0.12);
  setTimeout(() => blip(sound, 780, 1040, 0.14, 'triangle', 0.12), 90);
}

export function playCoin(sound) {
  blip(sound, 880, 1320, 0.16, 'square', 0.05);
}

export function playWeed(sound) {
  blip(sound, 220, 90, 0.14, 'sawtooth', 0.08);
}

export function playDay(sound) {
  blip(sound, 440, 660, 0.2, 'sine', 0.09);
}

export function toggleMute(sound) {
  sound.muted = !sound.muted;
  return sound.muted;
}
