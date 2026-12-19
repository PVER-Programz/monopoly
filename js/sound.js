/* ============================================================================
 *  PROCEDURAL WEB AUDIO SOUND ENGINE (js/sound.js)
 *  Reads assets/sounds/sound-pack.js. Plays optional custom audio files when
 *  configured, or crisp synthesized notes with zero external dependencies.
 * ============================================================================ */
(function () {
  'use strict';

  const SOUND_KEY = 'monsoon-sound-enabled-v1';
  let ctx = null;
  let enabled = true;
  const audioCache = new Map();

  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved === '0') enabled = false;
  } catch {
    enabled = true;
  }

  function ensureContext() {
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

  function play(eventName) {
    if (!enabled) return;
    const pack = (window.GAME_ASSETS && window.GAME_ASSETS.sounds) || {};
    const evt = pack.events && pack.events[eventName];
    if (!evt) return;

    const masterVol = typeof pack.masterVolume === 'number' ? pack.masterVolume : 0.28;

    // Optional external audio file override (validated safe relative path)
    if (evt.file) {
      const safePath = window.DOM.safeAssetPath(evt.file);
      if (safePath) {
        let audio = audioCache.get(safePath);
        if (!audio) {
          audio = new Audio(safePath);
          audioCache.set(safePath, audio);
        }
        audio.volume = Math.min(1, masterVol * 1.8);
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
    }

    // Procedural Web Audio synth notes
    const audioCtx = ensureContext();
    if (!audioCtx || !Array.isArray(evt.notes)) return;

    const now = audioCtx.currentTime;
    for (const note of evt.notes) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = now + (note.at || 0);
      const dur = Math.max(0.02, note.d || 0.08);
      const peak = Math.max(0.001, (note.v || 0.3) * masterVol);

      osc.type = ['sine', 'triangle', 'square', 'sawtooth'].includes(note.t) ? note.t : 'triangle';
      osc.frequency.setValueAtTime(Math.max(60, note.f || 440), start);
      if (note.slide) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(60, note.slide), start + dur);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }
  }

  function isEnabled() { return enabled; }

  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem(SOUND_KEY, enabled ? '1' : '0'); } catch {}
    if (enabled) play('click');
    return enabled;
  }

  window.Sound = { play, isEnabled, toggle };
})();
