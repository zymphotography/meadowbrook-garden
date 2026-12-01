// Small synthesised sounds, no audio files: a blip for planting, a splash
// for watering, a two-note chime for harvest, a ding for coins. M mutes.
export function createSound() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const Audio = window.AudioContext ?? window.webkitAudioContext;
      if (!Audio) return null;
      context = new Audio();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, at, dur, type, vol) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ctx.currentTime + at);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + dur + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    plant() {
      tone(220, 0, 0.12, 'triangle', 0.18);
      tone(330, 0.07, 0.14, 'triangle', 0.14);
    },
    water() {
      tone(520, 0, 0.1, 'sine', 0.1);
      tone(420, 0.08, 0.12, 'sine', 0.1);
      tone(340, 0.16, 0.14, 'sine', 0.1);
    },
    harvest() {
      tone(523, 0, 0.12, 'triangle', 0.18);
      tone(784, 0.09, 0.2, 'triangle', 0.18);
    },
    coin() {
      tone(988, 0, 0.1, 'sine', 0.12);
      tone(1319, 0.07, 0.16, 'sine', 0.12);
    },
    error() {
      tone(140, 0, 0.16, 'square', 0.08);
    },
    day() {
      tone(392, 0, 0.14, 'triangle', 0.12);
      tone(523, 0.12, 0.18, 'triangle', 0.12);
    },
  };
}
