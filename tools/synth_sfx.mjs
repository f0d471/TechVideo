// Pure Node.js procedural 48 kHz 16-bit PCM WAV sound-design generator.
// Synthesizes clean, subtle hardware/cinema micro-SFX into videos/_shared/sfx/*.wav.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './common.mjs';

const SR = 48000;

const writeWav = (filePath, samples) => {
  const numSamples = samples.length;
  const dataBytes = numSamples * 2;
  const buf = Buffer.alloc(44 + dataBytes);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // Mono
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28); // Byte rate
  buf.writeUInt16LE(2, 32); // Block align
  buf.writeUInt16LE(16, 34); // Bits per sample
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
};

const synth = (durationSec, fn) => {
  const n = Math.floor(SR * durationSec);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = fn(i / SR, i, n);
  }
  return out;
};

// Deterministic pseudo-random noise for reproducible renders
const hashNoise = (i) => {
  let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 2147483648 - 1;
};

export const generateAllSfx = () => {
  const sfxDir = path.join(ROOT, 'videos', '_shared', 'sfx');
  fs.mkdirSync(sfxDir, {recursive: true});

  // 1. tick.wav: Crisp high-precision clock edge transient
  writeWav(
    path.join(sfxDir, 'tick.wav'),
    synth(0.06, (t) => {
      const env = Math.exp(-t * 140);
      return (Math.sin(2 * Math.PI * 2400 * t) * 0.65 + hashNoise(Math.floor(t * SR)) * 0.25) * env * 0.55;
    }),
  );

  // 2. latch.wav: Tactile dual-transient hardware register lock
  writeWav(
    path.join(sfxDir, 'latch.wav'),
    synth(0.12, (t) => {
      const e1 = Math.exp(-t * 110);
      const e2 = t > 0.022 ? Math.exp(-(t - 0.022) * 85) : 0;
      const c1 = Math.sin(2 * Math.PI * 1450 * t) * e1;
      const c2 = Math.sin(2 * Math.PI * 2180 * Math.max(0, t - 0.022)) * e2;
      return (c1 * 0.5 + c2 * 0.65) * 0.5;
    }),
  );

  // 3. pulse.wav: Smooth harmonic dataflow sweep
  writeWav(
    path.join(sfxDir, 'pulse.wav'),
    synth(0.28, (t) => {
      const env = Math.sin(Math.PI * Math.min(1, t / 0.28)) * Math.exp(-t * 7.5);
      const freq = 320 + 480 * (1 - Math.exp(-t * 14));
      return (Math.sin(2 * Math.PI * freq * t) + 0.35 * Math.sin(2 * Math.PI * freq * 1.5 * t)) * env * 0.4;
    }),
  );

  // 4. whoosh.wav: Low-pass filtered air movement for camera pan/zoom
  {
    const n = Math.floor(SR * 0.42);
    const out = new Float64Array(n);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const progress = t / 0.42;
      const env = Math.sin(Math.PI * progress) ** 1.8;
      const alpha = 0.03 + 0.16 * env;
      lp += alpha * (hashNoise(i) - lp);
      out[i] = lp * env * 0.7;
    }
    writeWav(path.join(sfxDir, 'whoosh.wav'), out);
  }

  // 5. reveal.wav: Warm fifth interval harmonic shimmer for insight/formula reveal
  writeWav(
    path.join(sfxDir, 'reveal.wav'),
    synth(0.85, (t) => {
      const attack = Math.min(1, t / 0.03);
      const decay = Math.exp(-t * 4.2);
      const f1 = Math.sin(2 * Math.PI * 440 * t);
      const f2 = Math.sin(2 * Math.PI * 659.25 * t) * 0.75;
      const f3 = Math.sin(2 * Math.PI * 880 * t) * 0.4;
      return (f1 + f2 + f3) * attack * decay * 0.25;
    }),
  );

  // 6. subdrop.wav: Deep subtle sub-bass anchor for chapter transitions
  writeWav(
    path.join(sfxDir, 'subdrop.wav'),
    synth(0.9, (t) => {
      const attack = Math.min(1, t / 0.02);
      const decay = Math.exp(-t * 3.8);
      const phase = 2 * Math.PI * (95 * t - 28 * t * t);
      return Math.sin(phase) * attack * decay * 0.55;
    }),
  );

  // 7. ambient.wav: Seamless 6-second loopable subtle warm dark-lab drone
  writeWav(
    path.join(sfxDir, 'ambient.wav'),
    synth(6.0, (t) => {
      // Exact integer cycles over 6.0s for zero-click looping (55 Hz = 330 cycles, 82.5 Hz = 495 cycles, 110 Hz = 660 cycles)
      const mod = 0.85 + 0.15 * Math.sin((2 * Math.PI * t) / 6.0);
      const w1 = Math.sin(2 * Math.PI * 55 * t) * 0.45;
      const w2 = Math.sin(2 * Math.PI * 82.5 * t) * 0.28;
      const w3 = Math.sin(2 * Math.PI * 110 * t + Math.sin((2 * Math.PI * t) / 6.0)) * 0.18;
      return (w1 + w2 + w3) * mod * 0.22;
    }),
  );

  console.log('Generated 7 procedural SFX tracks in videos/_shared/sfx/');
};

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  generateAllSfx();
}
