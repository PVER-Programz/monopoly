/* ============================================================================
 *  SAFE DOM & VALIDATION HELPERS (js/dom.js)
 *  Strict policy: zero innerHTML / outerHTML / insertAdjacentHTML / eval.
 * ============================================================================ */
(function () {
  'use strict';

  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    if (props) {
      for (const [key, val] of Object.entries(props)) {
        if (val === undefined || val === null || val === false) continue;
        if (key === 'className') {
          el.className = String(val);
        } else if (key === 'style' && typeof val === 'object') {
          for (const [sk, sv] of Object.entries(val)) {
            if (sv === undefined || sv === null) continue;
            if (sk.startsWith('--')) el.style.setProperty(sk, String(sv));
            else el.style[sk] = String(sv);
          }
        } else if (key === 'dataset' && typeof val === 'object') {
          for (const [dk, dv] of Object.entries(val)) {
            el.dataset[dk] = String(dv);
          }
        } else if (key.startsWith('on') && typeof val === 'function') {
          el.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (key === 'disabled' || key === 'selected' || key === 'hidden' || key === 'checked') {
          el[key] = Boolean(val);
        } else if (key === 'value') {
          el.value = String(val);
        } else {
          el.setAttribute(key, String(val));
        }
      }
    }
    appendChildren(el, children);
    return el;
  }

  function appendChildren(parent, children) {
    for (const child of children) {
      if (child === null || child === undefined || child === false) continue;
      if (Array.isArray(child)) {
        appendChildren(parent, child);
      } else if (child instanceof Node) {
        parent.appendChild(child);
      } else {
        parent.appendChild(document.createTextNode(String(child)));
      }
    }
  }

  function clear(el) {
    if (el) el.replaceChildren();
    return el;
  }

  function safeText(value, fallback = '', maxLen = 240) {
    if (typeof value !== 'string') return fallback;
    return value.trim().slice(0, maxLen);
  }

  function safeColor(value, fallback = '#244b40') {
    if (typeof value !== 'string') return fallback;
    const s = value.trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(s)) return s;
    if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(\s*,\s*(0|1|0?\.\d+))?\s*\)$/.test(s)) return s;
    return fallback;
  }

  /** Only permits clean relative paths inside assets/ with safe extensions. */
  function safeAssetPath(value) {
    if (typeof value !== 'string') return '';
    const s = value.trim().replace(/\\/g, '/');
    if (!s || s.includes('..') || s.includes(':') || s.startsWith('//') || s.startsWith('/')) return '';
    if (!/^assets\/[a-zA-Z0-9._\-\/]+\.(svg|png|jpg|jpeg|webp|gif|mp3|wav|ogg)$/i.test(s)) return '';
    return s;
  }

  function formatMoney(amount, symbol, locale) {
    const n = Math.round(Number(amount) || 0);
    const econ = (window.THEME && window.THEME.economy) || {};
    const sym = symbol !== undefined ? symbol : (econ.currencySymbol || '₹');
    const loc = locale !== undefined ? locale : (econ.currencyLocale || 'en-IN');
    const absStr = Math.abs(n).toLocaleString(loc);
    return n < 0 ? `−${sym}${absStr}` : `${sym}${absStr}`;
  }

  function parsePositiveInt(val, min = 0, max = 10000000) {
    const n = Math.floor(Number(val));
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function randomInt(min, max) {
    const range = max - min + 1;
    if (window.crypto && window.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return min + (buf[0] % range);
    }
    return min + Math.floor(Math.random() * range);
  }

  window.DOM = {
    h,
    clear,
    safeText,
    safeColor,
    safeAssetPath,
    formatMoney,
    parsePositiveInt,
    randomInt
  };
})();
