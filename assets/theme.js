/**
 * ============================================================================
 *  MONSOON MILLIONAIRES — MASTER THEME CONFIG (assets/theme.js)
 * ============================================================================
 *  Edit this file (and its siblings in assets/) to completely re-skin the game
 *  into ANY theme — Cyberpunk, Hogwarts, Tokyo, Space Colony, Medieval, etc.!
 *
 *  Tip: You can also click "THEME LAB" inside the game to live-preview,
 *  export, or import a single combined theme JSON file.
 * ============================================================================
 */
window.GAME_ASSETS = window.GAME_ASSETS || {};

window.GAME_ASSETS.theme = {
  id: 'monsoon-millionaires',
  version: '2.0.0',

  // --- Brand & Title Screen Copy ---
  brand: {
    title: 'MONSOON',
    titleAccent: 'MILLIONAIRES',
    subtitle: 'A South Indian Property Game',
    tagline: 'Buy a little piece of somewhere lovely.',
    eyebrow: 'THE SOUTHERN CIRCUIT',
    heroHeadline: 'Make your mark',
    heroHeadlineAccent: 'on the map.',
    heroDescription:
      'From Bengaluru’s buzzing avenues to the breezy shores of Kochi — roll the dice, build landmark empires, complete colour monopolies, and outplay your rivals.',
    heroCoords: "13° 04' N · 80° 17' E",
    heroQuote: 'A little luck. A lot of ambition.',
    heroFooterLeft: 'INSPIRED BY THE COLOURS, CITIES & CULTURES OF SOUTH INDIA',
    heroFooterRight: 'CHENNAI · KOCHI · BENGALURU · HYDERABAD',
    boardNote: '40 STOPS · 5 STATES · 1 EMPIRE',
    markSymbol: '✺'
  },

  // --- Currency & Economy Rules ---
  economy: {
    currencySymbol: '₹',
    currencyLocale: 'en-IN',
    startingCash: 1500,
    passGoBonus: 200,
    jailFine: 50,
    maxJailTurns: 3,
    railroadBaseRent: 25,
    utilityMultipliers: [4, 10], // [1 owned, 2 owned]
    houseCostRatio: 0.5,         // house cost = Math.ceil(price * ratio)
    mortgageSellRatio: 0.5,      // liquidation value during debt
    doublesToJail: 3
  },

  // --- Deck Labels (displayed on board stacks & modals) ---
  decks: {
    chance: {
      label: 'CHANCE',
      subtitle: 'Wind in your sails',
      badge: 'CHANCE',
      icon: '🪁',
      accent: '#f08a4b'
    },
    chest: {
      label: 'CHEST',
      subtitle: 'Good things grow',
      badge: 'COMMUNITY CHEST',
      icon: '🎁',
      accent: '#4ec09b'
    }
  },

  // --- Visual Palette (mapped to CSS custom properties at runtime) ---
  // Classic Pogo-inspired bright mint-green board on deep billiard-emerald felt.
  // Safe formats: #rgb, #rrggbb, #rrggbbaa, rgba(...)
  palette: {
    tableBg: '#0b4a3e',
    tableGlow: '#177563',
    tableAccent: '#f2c14e',
    boardFrame: '#16382f',
    boardFrameTrim: '#e8c468',
    boardSurface: '#cde6d0',
    boardCenterBg: '#d4ebd6',
    boardLine: '#1d2f28',
    tileBg: '#f6faf3',
    tileCornerBg: '#eef6ea',
    ink: '#15241e',
    inkSoft: '#41574e',
    primary: '#249e4f',
    primaryDark: '#166e34',
    gold: '#f5be41',
    goldDark: '#bd8312',
    coral: '#d93829',
    surfaceGlass: 'rgba(11, 56, 47, 0.90)',
    surfaceCard: 'rgba(255, 255, 255, 0.96)',
    textLight: '#ffffff',
    textMuted: '#c5e3d8'
  },

  // --- Typography (must also be loaded in index.html or system-installed) ---
  fonts: {
    display: "'Playfair Display', Georgia, serif",
    ui: "'DM Sans', system-ui, sans-serif"
  },

  // --- Visual Art Paths (strictly relative to assets/) ---
  artwork: {
    centerEmblem: 'assets/board/center-emblem.svg',
    heroSkyline: 'assets/board/hero-skyline.svg'
  },

  // --- Quick Rules & Help Modal Paragraphs ---
  rules: {
    quick:
      'Roll doubles to go again! Complete a colour set to double rent and unlock houses & hotels. Pass Festival Start to collect ₹200.',
    help: [
      'Take turns rolling two dice and hopping clockwise around the 40-stop board. Collect your start bonus every time you pass Festival Start.',
      'Land on an unowned city, railway, or utility to buy it outright — or send it to an open auction where every player can bid.',
      'Own every stop in a colour group to form a Monopoly: base rent doubles immediately and you can build up to 4 houses and a grand hotel.',
      'Roll doubles to earn a bonus roll! Roll doubles three times in a row and you are whisked straight to the visiting room.',
      'Draw Chance and Community Chest cards for windfalls, surprise trips, repairs, and gifts. Click any tile on the board to inspect its full Title Deed.',
      'Trade properties and cash anytime with rivals. The last empire standing — or the highest net worth when everyone else falls — wins the crown.'
    ]
  },

  // --- Victory & Label Copy ---
  labels: {
    startSpace: 'Festival Start',
    jailSpace: 'Visiting Room',
    freeParking: 'Monsoon Break',
    rollButton: 'ROLL DICE',
    buyVerb: 'BUY',
    auctionVerb: 'AUCTION',
    continueVerb: 'CONTINUE',
    passGoToast: 'Passed Festival Start',
    doublesBadge: 'DOUBLES! ROLL AGAIN',
    monopolyBadge: 'MONOPOLY!'
  }
};
