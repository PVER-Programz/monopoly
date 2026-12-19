/**
 * ============================================================================
 *  SOUND PACK CONFIG (assets/sounds/sound-pack.js)
 * ============================================================================
 *  Procedural Web Audio synthesizer presets so the game ships with crisp,
 *  tactile audio right out of the box (no MP3 downloads required!).
 *
 *  Want custom .mp3 / .wav / .ogg files instead? Drop them into assets/sounds/
 *  and set `file: 'assets/sounds/your-sound.mp3'` on any event below!
 * ============================================================================
 */
window.GAME_ASSETS = window.GAME_ASSETS || {};

window.GAME_ASSETS.sounds = {
  masterVolume: 0.28,
  events: {
    click:     { file: '', notes: [{ f: 620, d: 0.04, t: 'triangle', v: 0.25 }] },
    hop:       { file: '', notes: [{ f: 340, d: 0.055, t: 'sine', v: 0.22, slide: 520 }] },
    diceTick:  { file: '', notes: [{ f: 500, d: 0.03, t: 'square', v: 0.10 }] },
    diceLand:  { file: '', notes: [{ f: 190, d: 0.09, t: 'triangle', v: 0.45, slide: 90 }] },
    doubles:   { file: '', notes: [
      { f: 523, d: 0.08, t: 'triangle', v: 0.35, at: 0 },
      { f: 659, d: 0.08, t: 'triangle', v: 0.35, at: 0.07 },
      { f: 784, d: 0.14, t: 'triangle', v: 0.4, at: 0.14 }
    ]},
    buy:       { file: '', notes: [
      { f: 440, d: 0.08, t: 'triangle', v: 0.35, at: 0 },
      { f: 554, d: 0.09, t: 'triangle', v: 0.35, at: 0.07 },
      { f: 659, d: 0.18, t: 'triangle', v: 0.42, at: 0.14 }
    ]},
    cashIn:    { file: '', notes: [
      { f: 784, d: 0.08, t: 'sine', v: 0.32, at: 0 },
      { f: 1046, d: 0.18, t: 'sine', v: 0.35, at: 0.06 }
    ]},
    cashOut:   { file: '', notes: [
      { f: 330, d: 0.1, t: 'sawtooth', v: 0.18, at: 0, slide: 210 }
    ]},
    cardFlip:  { file: '', notes: [
      { f: 420, d: 0.07, t: 'sine', v: 0.25, at: 0, slide: 680 },
      { f: 680, d: 0.09, t: 'triangle', v: 0.22, at: 0.07 }
    ]},
    build:     { file: '', notes: [
      { f: 150, d: 0.08, t: 'triangle', v: 0.5, at: 0, slide: 85 },
      { f: 587, d: 0.12, t: 'triangle', v: 0.3, at: 0.08 }
    ]},
    monopoly:  { file: '', notes: [
      { f: 523, d: 0.1, t: 'triangle', v: 0.4, at: 0 },
      { f: 659, d: 0.1, t: 'triangle', v: 0.4, at: 0.09 },
      { f: 784, d: 0.1, t: 'triangle', v: 0.4, at: 0.18 },
      { f: 1046, d: 0.32, t: 'triangle', v: 0.5, at: 0.27 }
    ]},
    jail:      { file: '', notes: [
      { f: 220, d: 0.16, t: 'sawtooth', v: 0.26, at: 0, slide: 110 },
      { f: 146, d: 0.28, t: 'sawtooth', v: 0.24, at: 0.15, slide: 90 }
    ]},
    win:       { file: '', notes: [
      { f: 523, d: 0.12, t: 'triangle', v: 0.42, at: 0 },
      { f: 659, d: 0.12, t: 'triangle', v: 0.42, at: 0.1 },
      { f: 784, d: 0.12, t: 'triangle', v: 0.42, at: 0.2 },
      { f: 1046, d: 0.18, t: 'triangle', v: 0.48, at: 0.3 },
      { f: 1318, d: 0.45, t: 'triangle', v: 0.52, at: 0.42 }
    ]}
  }
};
