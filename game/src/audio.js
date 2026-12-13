export function createAudio() {
  let ctx = null;

  function init() {
    if (ctx) return true;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
        return true;
      }
    } catch (e) {
      // Audio not supported or blocked
    }
    return false;
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.1, delay = 0) {
    try {
      if (!init() || !ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      // Ignore audio errors in headless/no-audio environments
    }
  }

  function playNotes(notes, noteDuration = 0.08, type = 'sine', gainVal = 0.1) {
    try {
      if (!init() || !ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      notes.forEach((freq, i) => {
        if (freq > 0) {
          playTone(freq, noteDuration, type, gainVal, i * noteDuration);
        }
      });
    } catch (e) {
      // Ignore
    }
  }

  return {
    start() {
      playTone(440, 0.1, 'sine', 0.1);
    },
    click() {
      playTone(520, 0.04, 'triangle', 0.08);
    },
    move() {
      playNotes([300, 450], 0.05, 'sine', 0.08);
    },
    attack() {
      try {
        if (!init() || !ctx) return;
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.2);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      } catch (e) {
        // Ignore
      }
    },
    hit() {
      try {
        if (!init() || !ctx) return;
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(40, now + 0.15);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      } catch (e) {
        // Ignore
      }
    },
    heal() {
      playNotes([440, 550, 660, 880], 0.07, 'sine', 0.1);
    },
    victory() {
      playNotes([523.25, 659.25, 783.99, 1046.5], 0.12, 'triangle', 0.12);
    },
    defeat() {
      playNotes([440, 392, 349.23, 293.66], 0.18, 'sawtooth', 0.12);
    },
    select() {
      playNotes([587.33, 880], 0.06, 'sine', 0.08);
    },
    error() {
      playNotes([220, 180], 0.1, 'sawtooth', 0.1);
    }
  };
}
