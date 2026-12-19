/* ============================================================================
 *  THEME LOADER & MODDING ENGINE (js/theme.js)
 *  Loads assets/theme.js, places.js, characters.js, decks.js, sound-pack.js
 *  and strictly validates any imported custom theme pack JSON.
 * ============================================================================ */
(function () {
  'use strict';

  const { safeText, safeColor, safeAssetPath } = window.DOM;

  const PALETTE_CSS_MAP = {
    tableBg: '--table-bg',
    tableGlow: '--table-glow',
    tableAccent: '--table-accent',
    boardFrame: '--board-frame',
    boardFrameTrim: '--board-frame-trim',
    boardSurface: '--board-surface',
    boardCenterBg: '--board-center-bg',
    boardLine: '--board-line',
    tileBg: '--tile-bg',
    tileCornerBg: '--tile-corner-bg',
    ink: '--ink',
    inkSoft: '--ink-soft',
    primary: '--primary',
    primaryDark: '--primary-dark',
    gold: '--gold',
    goldDark: '--gold-dark',
    coral: '--coral',
    surfaceGlass: '--surface-glass',
    surfaceCard: '--surface-card',
    textLight: '--text-light',
    textMuted: '--text-muted'
  };

  const VALID_SPACE_TYPES = new Set([
    'go', 'property', 'railroad', 'utility', 'chance', 'chest', 'tax', 'jail', 'free', 'gojail'
  ]);

  const DEFAULT_CUSTOM_THEME_KEY = 'monsoon-custom-theme-v1';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeThemeBundle(raw) {
    const base = window.GAME_ASSETS || {};
    const srcTheme = (raw && raw.theme) || base.theme || {};
    const defTheme = base.theme || {};

    const theme = {
      id: safeText(srcTheme.id, defTheme.id || 'custom-theme', 60),
      version: safeText(srcTheme.version, defTheme.version || '1.0.0', 20),
      brand: Object.assign({}, defTheme.brand, sanitizeStringMap(srcTheme.brand, 260)),
      economy: Object.assign({}, defTheme.economy, sanitizeEconomy(srcTheme.economy, defTheme.economy)),
      decks: {
        chance: Object.assign({}, defTheme.decks?.chance, sanitizeDeckMeta(srcTheme.decks?.chance)),
        chest: Object.assign({}, defTheme.decks?.chest, sanitizeDeckMeta(srcTheme.decks?.chest))
      },
      palette: Object.assign({}, defTheme.palette),
      fonts: Object.assign({}, defTheme.fonts),
      artwork: {
        centerEmblem: safeAssetPath(srcTheme.artwork?.centerEmblem) || safeAssetPath(defTheme.artwork?.centerEmblem),
        heroSkyline: safeAssetPath(srcTheme.artwork?.heroSkyline) || safeAssetPath(defTheme.artwork?.heroSkyline)
      },
      rules: {
        quick: safeText(srcTheme.rules?.quick, defTheme.rules?.quick || '', 300),
        help: Array.isArray(srcTheme.rules?.help) && srcTheme.rules.help.length
          ? srcTheme.rules.help.slice(0, 10).map((line) => safeText(line, '', 360)).filter(Boolean)
          : (defTheme.rules?.help || []).slice()
      },
      labels: Object.assign({}, defTheme.labels, sanitizeStringMap(srcTheme.labels, 80))
    };

    if (srcTheme.palette && typeof srcTheme.palette === 'object') {
      for (const [k, v] of Object.entries(srcTheme.palette)) {
        if (PALETTE_CSS_MAP[k]) {
          theme.palette[k] = safeColor(v, theme.palette[k]);
        }
      }
    }

    const srcPlaces = Array.isArray(raw?.places) && raw.places.length === 40
      ? raw.places
      : (base.places || []);
    const places = srcPlaces.map((p, idx) => sanitizePlace(p, idx));

    const srcChars = Array.isArray(raw?.characters) && raw.characters.length >= 2
      ? raw.characters
      : (base.characters || []);
    const characters = srcChars.slice(0, 12).map((c, idx) => sanitizeCharacter(c, idx));

    const rawChance = Array.isArray(raw?.cards?.chance) && raw.cards.chance.length
      ? raw.cards.chance
      : (base.cards?.chance || []);
    const rawChest = Array.isArray(raw?.cards?.chest) && raw.cards.chest.length
      ? raw.cards.chest
      : (base.cards?.chest || []);

    const cards = {
      chance: rawChance.slice(0, 40).map(sanitizeCard),
      chest: rawChest.slice(0, 40).map(sanitizeCard)
    };

    return { theme, places, characters, cards };
  }

  function sanitizeStringMap(obj, maxLen) {
    const out = {};
    if (!obj || typeof obj !== 'object') return out;
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string') out[k] = safeText(v, '', maxLen);
    }
    return out;
  }

  function sanitizeEconomy(src, def = {}) {
    if (!src || typeof src !== 'object') return {};
    const num = (v, fallback, min, max) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
    };
    return {
      currencySymbol: safeText(src.currencySymbol, def.currencySymbol || '₹', 4),
      currencyLocale: safeText(src.currencyLocale, def.currencyLocale || 'en-IN', 12),
      startingCash: Math.round(num(src.startingCash, def.startingCash || 1500, 100, 10000000)),
      passGoBonus: Math.round(num(src.passGoBonus, def.passGoBonus || 200, 0, 1000000)),
      jailFine: Math.round(num(src.jailFine, def.jailFine || 50, 0, 100000)),
      maxJailTurns: Math.round(num(src.maxJailTurns, def.maxJailTurns || 3, 1, 5)),
      railroadBaseRent: Math.round(num(src.railroadBaseRent, def.railroadBaseRent || 25, 1, 100000)),
      utilityMultipliers: Array.isArray(src.utilityMultipliers) && src.utilityMultipliers.length === 2
        ? [num(src.utilityMultipliers[0], 4, 1, 100), num(src.utilityMultipliers[1], 10, 1, 200)]
        : (def.utilityMultipliers || [4, 10]),
      houseCostRatio: num(src.houseCostRatio, def.houseCostRatio || 0.5, 0.1, 2),
      mortgageSellRatio: num(src.mortgageSellRatio, def.mortgageSellRatio || 0.5, 0.1, 1),
      doublesToJail: Math.round(num(src.doublesToJail, def.doublesToJail || 3, 2, 5))
    };
  }

  function sanitizeDeckMeta(src) {
    if (!src || typeof src !== 'object') return {};
    const out = {};
    if (typeof src.label === 'string') out.label = safeText(src.label, 'DECK', 20);
    if (typeof src.subtitle === 'string') out.subtitle = safeText(src.subtitle, '', 60);
    if (typeof src.badge === 'string') out.badge = safeText(src.badge, 'CARD', 24);
    if (typeof src.icon === 'string') out.icon = safeText(src.icon, '🎴', 6);
    if (typeof src.accent === 'string') out.accent = safeColor(src.accent, '#e8b34e');
    return out;
  }

  function sanitizePlace(p, idx) {
    const src = p && typeof p === 'object' ? p : {};
    const type = VALID_SPACE_TYPES.has(src.type) ? src.type : 'free';
    const name = safeText(src.name, `Stop ${idx}`, 48);
    const out = {
      type,
      name,
      shortName: safeText(src.shortName, name, 18),
      icon: safeText(src.icon, '', 6),
      badge: safeText(src.badge, '', 24),
      state: safeText(src.state, '', 32),
      groupName: safeText(src.groupName, '', 32),
      description: safeText(src.description, '', 240),
      image: safeAssetPath(src.image)
    };
    if (src.color) out.color = safeColor(src.color, '#7a6f5d');
    if (src.price !== undefined) out.price = Math.max(0, Math.round(Number(src.price) || 0));
    if (src.amount !== undefined) out.amount = Math.max(0, Math.round(Number(src.amount) || 0));
    if (Array.isArray(src.rent) && src.rent.length >= 1) {
      out.rent = src.rent.slice(0, 6).map((r) => Math.max(0, Math.round(Number(r) || 0)));
      while (out.rent.length < 6) out.rent.push(out.rent[out.rent.length - 1] || 0);
    }
    return out;
  }

  function sanitizeCharacter(c, idx) {
    const src = c && typeof c === 'object' ? c : {};
    return {
      id: safeText(src.id, `char-${idx}`, 28),
      name: safeText(src.name, `Character ${idx + 1}`, 28),
      tagline: safeText(src.tagline, 'Ready to roll', 60),
      icon: safeText(src.icon, '♟', 6),
      color: safeColor(src.color, '#e0a52c'),
      accent: safeColor(src.accent, '#ffe07d'),
      image: safeAssetPath(src.image),
      aiNames: Array.isArray(src.aiNames) && src.aiNames.length
        ? src.aiNames.slice(0, 6).map((n) => safeText(n, 'Bot', 20)).filter(Boolean)
        : [`Bot ${idx + 1}`]
    };
  }

  function sanitizeCard(c) {
    const src = c && typeof c === 'object' ? c : {};
    const out = {
      icon: safeText(src.icon, '✨', 6),
      rarity: safeText(src.rarity, 'EVENT', 16),
      title: safeText(src.title, 'Surprise!', 48),
      text: safeText(src.text, '', 200)
    };
    if (typeof src.money === 'number' && Number.isFinite(src.money)) out.money = Math.round(src.money);
    if (typeof src.collect === 'number' && Number.isFinite(src.collect)) out.collect = Math.max(0, Math.round(src.collect));
    if (typeof src.payEach === 'number' && Number.isFinite(src.payEach)) out.payEach = Math.max(0, Math.round(src.payEach));
    if (typeof src.steps === 'number' && Number.isFinite(src.steps)) out.steps = Math.round(src.steps);
    if (src.move === 'railroad' || src.move === 'utility') out.move = src.move;
    else if (typeof src.move === 'number' && Number.isFinite(src.move)) out.move = ((Math.round(src.move) % 40) + 40) % 40;
    if (src.jail === true) out.jail = true;
    if (src.bailCard === true) out.bailCard = true;
    if (src.repairs && typeof src.repairs === 'object') {
      out.repairs = {
        house: Math.max(0, Math.round(Number(src.repairs.house) || 25)),
        hotel: Math.max(0, Math.round(Number(src.repairs.hotel) || 100))
      };
    } else if (src.repairs === true) {
      out.repairs = { house: 25, hotel: 100 };
    }
    return out;
  }

  function applyTheme(bundle) {
    const root = document.documentElement;
    window.THEME = bundle.theme;
    window.BOARD_SPACES = bundle.places;
    window.CHARACTERS = bundle.characters;
    window.CHANCE_CARDS = bundle.cards.chance;
    window.CHEST_CARDS = bundle.cards.chest;

    // Apply CSS custom properties from palette
    for (const [key, cssVar] of Object.entries(PALETTE_CSS_MAP)) {
      if (bundle.theme.palette[key]) {
        root.style.setProperty(cssVar, bundle.theme.palette[key]);
      }
    }

    // Apply typography variables if present
    if (bundle.theme.fonts?.display) root.style.setProperty('--font-display', bundle.theme.fonts.display);
    if (bundle.theme.fonts?.ui) root.style.setProperty('--font-ui', bundle.theme.fonts.ui);

    // Update page title & brand copy safely
    const b = bundle.theme.brand || {};
    document.title = `${b.title || 'MONSOON'} ${b.titleAccent || 'MILLIONAIRES'} — ${b.subtitle || ''}`.trim();

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };

    setText('brand-mark', b.markSymbol || '✺');
    setText('brand-title', b.title || 'MONSOON');
    setText('brand-accent', b.titleAccent || 'MILLIONAIRES');
    setText('brand-subtitle', b.subtitle || '');
    setText('hero-eyebrow', b.eyebrow || '');
    setText('hero-headline', b.heroHeadline || '');
    setText('hero-headline-accent', b.heroHeadlineAccent || '');
    setText('hero-description', b.heroDescription || '');
    setText('hero-coords', b.heroCoords || '');
    setText('hero-quote', b.heroQuote || '');
    setText('hero-footer-left', b.heroFooterLeft || '');
    setText('hero-footer-right', b.heroFooterRight || '');
    setText('hero-stamp-symbol', bundle.theme.economy?.currencySymbol || '₹');
    setText('board-note-text', b.boardNote || '');
    setText('quick-rules-text', bundle.theme.rules?.quick || '');
    setText('theme-pill-label', bundle.theme.id || 'default');

    // Update SVG artwork paths
    const heroImg = document.getElementById('hero-skyline-img');
    if (heroImg && bundle.theme.artwork?.heroSkyline) {
      heroImg.setAttribute('src', bundle.theme.artwork.heroSkyline);
    }
    const emblemImg = document.getElementById('center-emblem-img');
    if (emblemImg && bundle.theme.artwork?.centerEmblem) {
      emblemImg.setAttribute('src', bundle.theme.artwork.centerEmblem);
    }

    // Update floating preview tokens on setup screen
    const chars = bundle.characters;
    if (chars.length) {
      setText('hero-token-a', chars[0]?.icon || '🐅');
      setText('hero-token-b', chars[1]?.icon || '🦚');
      setText('hero-token-c', chars[2]?.icon || '🪷');
    }

    // Update center board branding & miniature decks
    setText('center-title-main', b.title || 'MONSOON');
    setText('center-title-accent', b.titleAccent || 'MILLIONAIRES');
    setText('center-tagline', b.subtitle || '');
    setText('chance-deck-icon', bundle.theme.decks?.chance?.icon || '🪁');
    setText('chance-deck-label', bundle.theme.decks?.chance?.label || 'CHANCE');
    setText('chest-deck-icon', bundle.theme.decks?.chest?.icon || '🎁');
    setText('chest-deck-label', bundle.theme.decks?.chest?.label || 'CHEST');
  }

  function loadInitialTheme() {
    let custom = null;
    try {
      const saved = localStorage.getItem(DEFAULT_CUSTOM_THEME_KEY);
      if (saved && saved.length < 524288) {
        custom = JSON.parse(saved);
      }
    } catch {
      custom = null;
    }
    const bundle = sanitizeThemeBundle(custom || window.GAME_ASSETS || {});
    applyTheme(bundle);
    return bundle;
  }

  function exportThemeJSON() {
    const bundle = {
      theme: clone(window.THEME),
      places: clone(window.BOARD_SPACES),
      characters: clone(window.CHARACTERS),
      cards: {
        chance: clone(window.CHANCE_CARDS),
        chest: clone(window.CHEST_CARDS)
      }
    };
    return JSON.stringify(bundle, null, 2);
  }

  function importThemeJSON(rawText) {
    if (typeof rawText !== 'string' || rawText.length > 524288) {
      throw new Error('Theme JSON must be under 512 KB.');
    }
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid theme JSON structure.');
    }
    const bundle = sanitizeThemeBundle(parsed);
    try {
      localStorage.setItem(DEFAULT_CUSTOM_THEME_KEY, JSON.stringify(bundle));
    } catch {
      // Storage quota full — still apply for current session
    }
    applyTheme(bundle);
    return bundle;
  }

  function resetThemeToAssets() {
    try {
      localStorage.removeItem(DEFAULT_CUSTOM_THEME_KEY);
    } catch {
      // Ignore storage access errors
    }
    const bundle = sanitizeThemeBundle(window.GAME_ASSETS || {});
    applyTheme(bundle);
    return bundle;
  }

  window.ThemeManager = {
    loadInitialTheme,
    applyTheme,
    exportThemeJSON,
    importThemeJSON,
    resetThemeToAssets,
    isCustomActive: () => {
      try { return Boolean(localStorage.getItem(DEFAULT_CUSTOM_THEME_KEY)); } catch { return false; }
    }
  };
})();
