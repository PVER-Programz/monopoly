/**
 * ============================================================================
 *  PLAYABLE CHARACTERS & TOKENS (assets/tokens/characters.js)
 * ============================================================================
 *  Add, rename, recolour, or swap characters here!
 *  Players can pick any character on the setup screen.
 *
 *  Fields:
 *    id        — unique lowercase slug
 *    name      — short character title
 *    tagline   — fun one-liner shown in the lobby
 *    icon      — emoji or single crisp glyph fallback
 *    color     — primary player colour (hex) used for borders, badges, ownership
 *    accent    — secondary colour (hex) for medallion gradient highlights
 *    image     — optional relative path (e.g. 'assets/tokens/tiger.png')
 *    aiNames   — fun default names when a CPU plays this character
 * ============================================================================
 */
window.GAME_ASSETS = window.GAME_ASSETS || {};

window.GAME_ASSETS.characters = [
  {
    id: 'tiger',
    name: 'Royal Tiger',
    tagline: 'Bold bidder, fierce mogul',
    icon: '🐅',
    color: '#e05a3f',
    accent: '#ff9a62',
    image: '',
    aiNames: ['Raja', 'Kaveri Bot', 'Shera']
  },
  {
    id: 'peacock',
    name: 'Emerald Peacock',
    tagline: 'Style, poise & clever trades',
    icon: '🦚',
    color: '#1da68e',
    accent: '#63e2c6',
    image: '',
    aiNames: ['Mayura', 'Vayu Bot', 'Neela']
  },
  {
    id: 'lotus',
    name: 'Mystic Lotus',
    tagline: 'Patient builder, golden timing',
    icon: '🪷',
    color: '#b05ca8',
    accent: '#f09cd6',
    image: '',
    aiNames: ['Padma', 'Surya Bot', 'Aarya']
  },
  {
    id: 'elephant',
    name: 'Temple Elephant',
    tagline: 'Unstoppable empire energy',
    icon: '🐘',
    color: '#e0a52c',
    accent: '#ffe07d',
    image: '',
    aiNames: ['Gaja', 'Deccan Bot', 'Vikram']
  },
  {
    id: 'auto',
    name: 'Golden Auto',
    tagline: 'Fast lane, zero brakes',
    icon: '🛺',
    color: '#3c8ce0',
    accent: '#7cd0ff',
    image: '',
    aiNames: ['Meter AI', 'Bazaar Turbo', 'Zippy']
  },
  {
    id: 'sailboat',
    name: 'Backwater Boat',
    tagline: 'Smooth sailing to monopolies',
    icon: '⛵',
    color: '#7a63e0',
    accent: '#b4a5ff',
    image: '',
    aiNames: ['Vembanad AI', 'Lagoon', 'Nautical']
  }
];
