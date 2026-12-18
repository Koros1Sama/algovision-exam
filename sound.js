/* ==============================================================================
   AlgoVision v2 — Synthesized Web Audio Tactile Engine (Zero Audio Files)
   Muted by default · Pitch-mapped sorting tones · Safe AudioContext lifecycle
   Original AlgoVision: Eng. Mohammed Al-La'sani
   v2 Exam Cockpit & Upgrades: Abdulrahman Al-Mikhlafi
   ============================================================================== */
(function () {
  'use strict';

  var ctx = null;
  var enabled = false;

  try {
    enabled = localStorage.getItem('algovision_sound') === '1';
  } catch (_) {}

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        try { ctx.resume(); } catch (_) {}
      }
      return ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch (_) {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, duration, type, gainPeak, delay) {
    var ac = ensureCtx();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak || 0.055, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  window.AlgoSound = {
    isEnabled: function () {
      return enabled;
    },
    setEnabled: function (val) {
      enabled = Boolean(val);
      try { localStorage.setItem('algovision_sound', enabled ? '1' : '0'); } catch (_) {}
      if (enabled) {
        tone(523.25, 0.08, 'sine', 0.045, 0);
        tone(659.25, 0.11, 'sine', 0.045, 0.06);
      }
    },
    toggle: function () {
      this.setEnabled(!enabled);
      return enabled;
    },
    play: function (kind, pitchRatio) {
      if (!enabled) return;
      var r = typeof pitchRatio === 'number' && isFinite(pitchRatio)
        ? Math.max(0, Math.min(1, pitchRatio))
        : 0.45;
      if (kind === 'compare') {
        tone(280 + r * 420, 0.065, 'sine', 0.04, 0);
      } else if (kind === 'swap') {
        tone(340 + r * 260, 0.08, 'triangle', 0.055, 0);
        tone(460 + r * 300, 0.1, 'triangle', 0.05, 0.055);
      } else if (kind === 'hit') {
        tone(587.33, 0.09, 'sine', 0.05, 0);
        tone(783.99, 0.12, 'sine', 0.05, 0.06);
      } else if (kind === 'done') {
        tone(523.25, 0.1, 'sine', 0.05, 0);
        tone(659.25, 0.1, 'sine', 0.05, 0.07);
        tone(783.99, 0.18, 'sine', 0.055, 0.14);
      } else if (kind === 'miss') {
        tone(210, 0.08, 'triangle', 0.045, 0);
      } else if (kind === 'err') {
        tone(196, 0.12, 'sawtooth', 0.04, 0);
        tone(146.83, 0.2, 'sawtooth', 0.04, 0.09);
      } else {
        tone(380, 0.055, 'sine', 0.032, 0);
      }
    }
  };
})();
