/* ==========================================================================
   DRIFTLINE — Synthesized Tactile & Ambient Sound Engine
   ========================================================================== */

window.DriftAudio = (function () {
  'use strict';

  let ctx = null;
  let enabled = false;
  let theme = 'dark';

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(f1, f2, dur, type, vol, delay = 0) {
    const audio = ensure();
    if (!audio) return;
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }

  function play(kind) {
    if (!enabled) return;
    try {
      const dark = theme === 'dark';
      switch (kind) {
        case 'bubble':
          tone(dark ? 420 : 340, dark ? 760 : 580, 0.09, 'sine', 0.05);
          break;
        case 'dial':
          tone(dark ? 640 : 480, dark ? 520 : 320, 0.035, 'triangle', 0.04);
          break;
        case 'clip':
          tone(523.25, 659.25, 0.12, 'sine', 0.05);
          tone(783.99, 987.77, 0.14, 'sine', 0.04, 0.05);
          break;
        case 'flip':
          tone(dark ? 360 : 460, dark ? 540 : 320, 0.08, 'triangle', 0.045);
          break;
        case 'chime':
          [440, 554.37, 659.25, 880].forEach((f, idx) => {
            tone(f, f, 0.2, 'sine', 0.04, idx * 0.06);
          });
          break;
        default:
          tone(dark ? 520 : 400, dark ? 640 : 340, 0.05, 'sine', 0.04);
      }
    } catch (_) {
      // Fail quietly
    }
  }

  return {
    setEnabled(val) {
      enabled = Boolean(val);
      if (enabled) ensure();
    },
    setTheme(nextTheme) {
      theme = nextTheme === 'light' ? 'light' : 'dark';
    },
    play
  };
})();
