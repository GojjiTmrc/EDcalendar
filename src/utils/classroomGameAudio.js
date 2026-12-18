// Small synthesized sounds for the classroom games (no audio files needed).
// Everything is scheduled on the AudioContext clock so it stays in step with the animations.

let sharedCtx = null;
let noiseBuffer = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!sharedCtx) sharedCtx = new AC();
  if (sharedCtx.state === 'suspended') sharedCtx.resume().catch(() => {});
  return sharedCtx;
}

const level = (volumePercent) => Math.max(0, Math.min(100, volumePercent)) / 100;

/**
 * Opens an output bus (compressed, so many overlapping voices never clip).
 * build(ctx, bus, t0) schedules the voices; returns stop() to cut the sound early.
 */
function play(volumePercent, build) {
  const v = level(volumePercent);
  if (v <= 0) return () => {};
  try {
    const ctx = getCtx();
    if (!ctx) return () => {};
    const bus = ctx.createGain();
    bus.gain.value = v;
    const comp = ctx.createDynamicsCompressor();
    bus.connect(comp);
    comp.connect(ctx.destination);
    build(ctx, bus, ctx.currentTime + 0.02);
    return () => {
      bus.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      setTimeout(() => comp.disconnect(), 150);
    };
  } catch {
    return () => {}; // audio not available
  }
}

/** Gain node with a quick attack and exponential tail, already connected to the bus. */
function envelope(ctx, bus, t0, attack, duration, peak) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  gain.connect(bus);
  return gain;
}

/** Pitched voice; glideTo bends the pitch over the length of the note. */
function tone(ctx, bus, t0, { freq, glideTo, duration, peak, type = 'sine', attack = 0.008 }) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
  osc.connect(envelope(ctx, bus, t0, attack, duration, peak));
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

/** Filtered noise: swishes, clicks and whirrs. */
function noiseSource(ctx) {
  if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  return src;
}

function noise(ctx, bus, t0, { from, to, duration, peak, q = 1.2, attack = duration / 2 }) {
  const src = noiseSource(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + duration);
  src.connect(filter);
  filter.connect(envelope(ctx, bus, t0, attack, duration, peak));
  src.start(t0, Math.random() * 0.5);
  src.stop(t0 + duration + 0.05);
}

// Pentatonic scale: any sequence of these notes sounds pleasant
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

/**
 * One swish + one "plink" per name: the swish peaks when the name is moving fastest,
 * the plink sounds as it lands. Times are in milliseconds, matching the animation.
 */
export function playShuffle({ count, stagger, duration, volume = 60 }) {
  return play(volume, (ctx, bus, t0) => {
    for (let i = 0; i < count; i += 1) {
      const launch = t0 + (i * stagger) / 1000;
      const mid = launch + duration / 2000;
      noise(ctx, bus, mid - 0.14, { from: 500, to: 2600, duration: 0.28, peak: 0.15 });
      const freq = SCALE[i % SCALE.length];
      tone(ctx, bus, launch + (duration * 0.88) / 1000, { freq: freq * 0.75, glideTo: freq, duration: 0.16, peak: 0.2 });
    }
  });
}

/**
 * The wheel: a peg "clack" at each time in tickTimes (ms) plus a whirr that fades
 * as the wheel slows down over spinMs.
 */
export function playSpin({ tickTimes, spinMs, volume = 60 }) {
  return play(volume, (ctx, bus, t0) => {
    const seconds = spinMs / 1000;

    const src = noiseSource(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(1100, t0);
    filter.frequency.exponentialRampToValueAtTime(180, t0 + seconds);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.16, t0 + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(t0);
    src.stop(t0 + seconds + 0.05);

    tickTimes.forEach((ms) => {
      const t = t0 + ms / 1000;
      const slow = ms / spinMs; // later clacks are deeper and louder
      noise(ctx, bus, t, { from: 3200, to: 2200, duration: 0.025, peak: 0.25 + slow * 0.2, q: 2, attack: 0.002 });
      tone(ctx, bus, t, {
        freq: 1250 - slow * 350,
        glideTo: 500,
        duration: 0.06,
        peak: 0.1 + slow * 0.12,
        type: 'triangle',
        attack: 0.002,
      });
    });
  });
}

/** Result reveal: a soft boom, a rising run, a ringing chord and a sprinkle of sparkles. */
export function playWinFanfare(volumePercent = 60) {
  return play(volumePercent, (ctx, bus, t0) => {
    tone(ctx, bus, t0, { freq: 160, glideTo: 55, duration: 0.45, peak: 0.5 });
    noise(ctx, bus, t0, { from: 6000, to: 1500, duration: 0.5, peak: 0.12, attack: 0.005 });
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      tone(ctx, bus, t0 + i * 0.09, { freq, duration: 0.22, peak: 0.2, type: 'triangle' });
    });
    [1046.5, 1318.51, 1567.98].forEach((freq) => {
      tone(ctx, bus, t0 + 0.29, { freq, duration: 1.4, peak: 0.13, type: 'triangle' });
      tone(ctx, bus, t0 + 0.29, { freq: freq * 1.004, duration: 1.4, peak: 0.06 }); // shimmer
    });
    [2093, 2637, 3136, 2349, 3520, 4186].forEach((freq, i) => {
      tone(ctx, bus, t0 + 0.4 + i * 0.1, { freq, duration: 0.25, peak: 0.05 });
    });
  });
}

/** Short pop for reveals. */
export function playPop(volumePercent = 60) {
  return play(volumePercent, (ctx, bus, t0) => {
    tone(ctx, bus, t0, { freq: 740, duration: 0.12, peak: 0.15 });
  });
}
