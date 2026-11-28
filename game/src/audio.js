// Sound, one job: every gobble, blip and bar of music, synthesized live
// with WebAudio oscillators. No audio files, no network, nothing to load.
// Audio starts only after a user gesture (browser autoplay policy).

const MELODY = [
  // A plucky little banjo-ish loop in C major pentatonic, 8 steps a bar.
  [523.25, 0.16], [587.33, 0.16], [659.25, 0.16], [783.99, 0.16],
  [659.25, 0.16], [587.33, 0.16], [523.25, 0.16], [392.0, 0.32],
  [523.25, 0.16], [659.25, 0.16], [783.99, 0.16], [880.0, 0.16],
  [783.99, 0.16], [659.25, 0.16], [587.33, 0.16], [523.25, 0.32],
];

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let step = 0;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.12;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, when = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(master);
    src.start(t0);
  }

  const sfx = {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    gobble() {
      // The turkey's panicked gobble: three fast descending quacks.
      tone(420, 0.09, 'square', 0.16, 0, 300);
      tone(380, 0.09, 'square', 0.16, 0.09, 280);
      tone(330, 0.12, 'square', 0.16, 0.18, 240);
    },
    pickup() {
      tone(880, 0.07, 'sine', 0.2);
      tone(1318.5, 0.1, 'sine', 0.2, 0.07);
    },
    spotted() {
      // Alarm: two rising stabs when the farmer sees the turkey.
      tone(220, 0.12, 'sawtooth', 0.18, 0, 440);
      tone(220, 0.12, 'sawtooth', 0.18, 0.14, 440);
    },
    hurt() {
      tone(300, 0.25, 'sawtooth', 0.2, 0, 90);
      noiseBurst(0.15, 0.12);
    },
    dash() {
      noiseBurst(0.12, 0.1);
      tone(500, 0.1, 'sine', 0.08, 0, 900);
    },
    caught() {
      // A sad little descending sting.
      tone(392, 0.22, 'triangle', 0.22);
      tone(311, 0.22, 'triangle', 0.22, 0.2);
      tone(233, 0.45, 'triangle', 0.22, 0.4);
    },
    escaped() {
      // A rising fanfare: freedom tastes like corn.
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, 0.22, 'triangle', 0.22, i * 0.12),
      );
    },
    stageClear() {
      tone(659.25, 0.12, 'triangle', 0.2);
      tone(783.99, 0.12, 'triangle', 0.2, 0.11);
      tone(1046.5, 0.25, 'triangle', 0.2, 0.22);
    },
  };

  function startMusic() {
    if (!ctx || musicTimer) return;
    musicTimer = setInterval(() => {
      if (muted) return;
      const [freq, dur] = MELODY[step % MELODY.length];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      osc.connect(g);
      g.connect(musicGain);
      osc.start();
      osc.stop(ctx.currentTime + dur + 0.05);
      step++;
    }, 170);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    sfx,
    startMusic,
    stopMusic,
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted: () => muted,
  };
}
