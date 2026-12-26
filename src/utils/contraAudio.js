/* 4-Channel NES-inspired Web Audio Synth (100% original, royalty-free, 0 KB assets) */

let audioCtx = null;
let noiseBuf = null;
let musicTimer = null;
let musicStep = 0;

export const getRetroAudioCtx = () => {
  if (!audioCtx || audioCtx.state === "closed") {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

/* Pre-generate white-noise buffer during loading phase (for drums, gunfire, explosions) */
export const initRetroAudioBuffers = async () => {
  const ctx = getRetroAudioCtx();
  if (!ctx) return false;
  if (!noiseBuf || noiseBuf.sampleRate !== ctx.sampleRate) {
    const len = Math.floor(ctx.sampleRate * 1.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    /* Slight stepped LFSR-style grit for authentic 8-bit NES noise texture */
    let hold = 0;
    for (let i = 0; i < len; i++) {
      if (i % 3 === 0) hold = Math.random() * 2 - 1;
      data[i] = hold;
    }
    noiseBuf = buf;
  }
  return true;
};

const playTone = (ctx, type, freqStart, freqEnd, duration, volume, delay = 0) => {
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(24, freqStart), t);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), t + duration);
  }
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.015);
};

const playNoise = (ctx, filterFreq, filterType, duration, volume, delay = 0) => {
  if (!noiseBuf) return;
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, t);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t, Math.random() * 0.4, duration + 0.02);
};

export const playRetroSfx = (kind, muted) => {
  if (muted) return;
  try {
    const ctx = getRetroAudioCtx();
    if (!ctx) return;
    if (!noiseBuf) {
      const len = Math.floor(ctx.sampleRate * 0.5);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      noiseBuf = buf;
    }

    switch (kind) {
      case "pew":
        playTone(ctx, "square", 720, 170, 0.075, 0.045);
        playNoise(ctx, 2200, "highpass", 0.035, 0.03);
        break;
      case "spread":
        playTone(ctx, "sawtooth", 560, 110, 0.11, 0.045);
        playTone(ctx, "square", 860, 210, 0.09, 0.03, 0.008);
        playNoise(ctx, 1600, "bandpass", 0.06, 0.05);
        break;
      case "laser":
        playTone(ctx, "sawtooth", 1280, 320, 0.13, 0.045);
        playTone(ctx, "square", 980, 480, 0.12, 0.025, 0.01);
        break;
      case "rapid":
        playTone(ctx, "square", 900, 280, 0.055, 0.04);
        break;
      case "jump":
        playTone(ctx, "triangle", 210, 560, 0.13, 0.075);
        break;
      case "pod":
        playTone(ctx, "square", 440, 880, 0.09, 0.05);
        playNoise(ctx, 1200, "bandpass", 0.09, 0.06);
        break;
      case "boom":
        playNoise(ctx, 460, "lowpass", 0.28, 0.14);
        playTone(ctx, "sawtooth", 140, 34, 0.24, 0.07);
        break;
      case "bridge":
        playNoise(ctx, 320, "lowpass", 0.42, 0.16);
        playTone(ctx, "triangle", 95, 28, 0.36, 0.08);
        break;
      case "hit":
        playNoise(ctx, 700, "bandpass", 0.14, 0.1);
        playTone(ctx, "sawtooth", 210, 72, 0.16, 0.09);
        break;
      case "powerup":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          playTone(ctx, "square", f, f, i === 3 ? 0.18 : 0.07, 0.055, i * 0.065)
        );
        break;
      case "checkpoint":
        [523.25, 659.25, 783.99].forEach((f, i) =>
          playTone(ctx, "triangle", f, f, i === 2 ? 0.22 : 0.09, 0.08, i * 0.075)
        );
        break;
      case "konami":
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) =>
          playTone(ctx, "square", f, f, i === 5 ? 0.3 : 0.07, 0.06, i * 0.06)
        );
        break;
      case "bossBoom":
        for (let i = 0; i < 5; i++) {
          playNoise(ctx, 380 - i * 40, "lowpass", 0.38, 0.14, i * 0.13);
          playTone(ctx, "sawtooth", 160 - i * 18, 30, 0.3, 0.06, i * 0.13);
        }
        break;
      case "win":
        [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
          playTone(ctx, "square", f, f, i === 6 ? 0.4 : 0.1, 0.055, i * 0.095)
        );
        break;
      case "gameover":
        [392, 349.23, 311.13, 261.63].forEach((f, i) =>
          playTone(ctx, "sawtooth", f, f * 0.88, 0.22, 0.055, i * 0.16)
        );
        break;
      default:
        break;
    }
  } catch {
    /* ignore */
  }
};

/* Original driving 8-bit action loop (E minor pentatonic arcade bass + lead + noise drums) */
const BASS_PATTERN = [
  82.41, 82.41, 164.81, 82.41, 82.41, 146.83, 82.41, 98.0,
  98.0, 98.0, 196.0, 98.0, 110.0, 110.0, 123.47, 110.0,
  82.41, 82.41, 164.81, 82.41, 82.41, 146.83, 82.41, 98.0,
  73.42, 73.42, 146.83, 73.42, 82.41, 98.0, 123.47, 110.0,
];

const LEAD_PATTERN = [
  329.63, 0, 392.0, 440.0, 0, 493.88, 440.0, 392.0,
  329.63, 0, 293.66, 329.63, 0, 0, 293.66, 0,
  392.0, 0, 493.88, 587.33, 0, 523.25, 493.88, 440.0,
  392.0, 0, 329.63, 392.0, 440.0, 493.88, 392.0, 0,
];

export const startRetroMusic = (isMutedFn) => {
  stopRetroMusic();
  musicStep = 0;
  const stepMs = 115; /* ~130 BPM 16th-note arcade drive */

  musicTimer = setInterval(() => {
    if (isMutedFn()) return;
    try {
      const ctx = getRetroAudioCtx();
      if (!ctx || ctx.state !== "running") return;

      const idx = musicStep % BASS_PATTERN.length;
      const bassFreq = BASS_PATTERN[idx];
      const leadFreq = LEAD_PATTERN[idx];

      /* Triangle bassline */
      playTone(ctx, "triangle", bassFreq, bassFreq, 0.095, 0.052);

      /* Square lead melody */
      if (leadFreq > 0) {
        playTone(ctx, "square", leadFreq, leadFreq, 0.08, 0.016);
      }

      /* Noise percussion (kick/snare/hat) */
      if (idx % 4 === 0) {
        playTone(ctx, "sine", 115, 42, 0.07, 0.055); /* kick */
      }
      if (idx % 4 === 2) {
        playNoise(ctx, 1400, "bandpass", 0.06, 0.032); /* snare */
      } else {
        playNoise(ctx, 5000, "highpass", 0.025, 0.012); /* hi-hat */
      }

      musicStep += 1;
    } catch {
      /* ignore */
    }
  }, stepMs);
};

export const stopRetroMusic = () => {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
};
