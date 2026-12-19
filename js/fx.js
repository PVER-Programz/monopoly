/* ============================================================================
 *  VISUAL EFFECTS & GAME JUICE (js/fx.js)
 *  Canvas confetti bursts, tile sparkle pops, floating currency deltas,
 *  celebration banners, screen shake, and ambient drifting motes.
 * ============================================================================ */
(function () {
  'use strict';

  const { h, formatMoney } = window.DOM;
  let canvas = null;
  let ctx = null;
  let particles = [];
  let rafId = null;

  function prefersReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('fx-canvas');
      if (canvas) ctx = canvas.getContext('2d');
    }
    if (canvas) {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const ht = window.innerHeight;
      if (canvas.width !== w * dpr || canvas.height !== ht * dpr) {
        canvas.width = w * dpr;
        canvas.height = ht * dpr;
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    return Boolean(ctx);
  }

  function tick() {
    if (!ctx || !particles.length) {
      if (ctx) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      rafId = null;
      return;
    }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      }
      ctx.restore();
    }
    rafId = requestAnimationFrame(tick);
  }

  function burst(x, y, colors, count = 26) {
    if (prefersReduced() || !ensureCanvas()) return;
    const palette = colors && colors.length ? colors : ['#ffd966', '#4ae3a8', '#ff8566', '#ffffff', '#63d2ff'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 2.6 + Math.random() * 5.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        gravity: 0.19,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.28,
        life: 1,
        decay: 0.016 + Math.random() * 0.014,
        color: palette[i % palette.length],
        shape: Math.random() > 0.35 ? 'rect' : 'circle'
      });
    }
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function burstAtElement(el, colors, count = 24) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, colors, count);
  }

  function confetti() {
    if (prefersReduced()) return;
    const w = window.innerWidth;
    const ht = window.innerHeight;
    burst(w * 0.28, ht * 0.32, ['#ffd966', '#ff8566', '#4ae3a8', '#fff'], 42);
    setTimeout(() => burst(w * 0.72, ht * 0.32, ['#63e2c6', '#ffd966', '#b4a5ff', '#fff'], 42), 140);
    setTimeout(() => burst(w * 0.5, ht * 0.22, ['#ffd966', '#ff6b59', '#4ae3a8', '#fff'], 52), 280);
  }

  function floatingCash(playerId, amount) {
    if (!amount) return;
    const card = document.querySelector(`.player-card[data-player-id="${playerId}"]`);
    if (!card) return;
    const r = card.getBoundingClientRect();
    const prefix = amount > 0 ? '+' : '';
    const pill = h('div', {
      className: `cash-delta ${amount > 0 ? 'pos' : 'neg'}`,
      style: {
        left: `${r.left + r.width * 0.78}px`,
        top: `${r.top + r.height * 0.2}px`
      }
    }, `${prefix}${formatMoney(amount)}`);
    document.body.appendChild(pill);
    setTimeout(() => pill.remove(), 1300);
  }

  function banner(text) {
    const old = document.querySelector('.event-banner');
    if (old) old.remove();
    const el = h('div', { className: 'event-banner' }, text);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }

  function shake(selector = '.board-frame') {
    if (prefersReduced()) return;
    const el = document.querySelector(selector);
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 400);
  }

  function spawnAmbientMotes() {
    const layer = document.getElementById('ambient-bg');
    if (!layer || layer.children.length > 0 || prefersReduced()) return;
    const specs = [
      { l: '8%', t: '18%', s: 64, d: '0s' },
      { l: '82%', t: '12%', s: 82, d: '-4s' },
      { l: '15%', t: '72%', s: 52, d: '-8s' },
      { l: '88%', t: '68%', s: 70, d: '-2s' },
      { l: '48%', t: '85%', s: 58, d: '-6s' },
      { l: '64%', t: '24%', s: 44, d: '-10s' }
    ];
    specs.forEach((m) => {
      layer.appendChild(h('div', {
        className: 'ambient-mote',
        style: { left: m.l, top: m.t, width: `${m.s}px`, height: `${m.s}px`, animationDelay: m.d }
      }));
    });
  }

  window.FX = { burst, burstAtElement, confetti, floatingCash, banner, shake, spawnAmbientMotes };
})();
