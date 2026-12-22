// Tiny Web Audio synth: short effects plus a filtered-noise waterfall bed. No audio files.
type Sfx = 'jump' | 'land' | 'crack' | 'break' | 'splash' | 'rock' | 'gust' | 'chime' | 'trap' | 'bigfall';

const KEY = 'baahubali-imc:sound';
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambience: AudioBufferSourceNode | null = null;
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();

export const soundOn = () => enabled;

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = enabled ? 0.5 : 0;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const b = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) d[i] = last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; // brown-ish
  return b;
}

function tone(type: OscillatorType, from: number, to: number, dur: number, vol: number, delay = 0) {
  const c = audio();
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + dur);
}

function noise(dur: number, vol: number, freq: number) {
  const c = audio();
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, dur);
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(vol * 6, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  src.connect(f).connect(g).connect(master!);
  src.start();
}

export function play(s: Sfx) {
  if (!enabled) return;
  try {
    if (s === 'jump') tone('triangle', 220, 440, 0.12, 0.15);
    if (s === 'land') noise(0.08, 0.2, 600);
    if (s === 'crack') tone('square', 900, 300, 0.06, 0.06);
    if (s === 'break') (noise(0.25, 0.3, 1800), tone('sawtooth', 300, 80, 0.2, 0.08));
    if (s === 'splash') noise(0.7, 0.5, 2400);
    if (s === 'rock') (tone('sine', 120, 40, 0.3, 0.4), noise(0.2, 0.3, 500));
    if (s === 'gust') noise(1.0, 0.25, 900);
    if (s === 'trap') tone('square', 500, 120, 0.25, 0.08);
    if (s === 'bigfall') tone('sawtooth', 600, 90, 0.6, 0.07);
    if (s === 'chime') [880, 1175, 1568].forEach((f, i) => tone('sine', f, f, 0.6, 0.1, i * 0.12));
  } catch {
    // audio is optional
  }
}

export function startAmbience() {
  if (!enabled || ambience) return;
  try {
    const c = audio();
    ambience = c.createBufferSource();
    ambience.buffer = noiseBuffer(c, 4);
    ambience.loop = true;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 700;
    const g = c.createGain();
    g.gain.value = 0.35;
    ambience.connect(f).connect(g).connect(master!);
    ambience.start();
  } catch {
    ambience = null;
  }
}

export function setSound(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // not persisted
  }
  if (master) master.gain.value = on ? 0.5 : 0;
  if (on) startAmbience();
}
