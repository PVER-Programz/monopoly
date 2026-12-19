/**
 * ============================================================================
 *  PLAYABLE BOARD SPACES — 40-STOP CIRCUIT (assets/properties/places.js)
 * ============================================================================
 *  Re-theme the entire map right here! Keep exactly 40 entries (indices 0–39),
 *  running clockwise starting from Bottom-Right corner (0).
 *
 *  Supported space types:
 *    'go'       — Start tile (awards passGoBonus)
 *    'property' — Buyable landmark with color group & 6-level rent ladder:
 *                 [base, 1 house, 2 houses, 3 houses, 4 houses, hotel]
 *    'railroad' — Transit hub (rent doubles per station owned)
 *    'utility'  — Utility (rent = diceRoll × utilityMultipliers)
 *    'chance'   — Draws from assets/cards/decks.js -> chance
 *    'chest'    — Draws from assets/cards/decks.js -> chest
 *    'tax'      — Fixed fee (`amount`)
 *    'jail'     — Just Visiting / Jail corner (index 10)
 *    'free'     — Free Parking / breather corner (index 20)
 *    'gojail'   — Sends player to index 10 (index 30)
 *
 *  Optional per-space fields:
 *    groupName: 'Kerala Coast'   — Shown on the Title Deed header
 *    image:     'assets/properties/kochi.png' — Optional card artwork (safe relative path)
 *    description: 'Flavor text for the Title Deed card'
 * ============================================================================
 */
window.GAME_ASSETS = window.GAME_ASSETS || {};

window.GAME_ASSETS.places = [
  {
    type: 'go',
    name: 'Festival Start',
    shortName: 'START',
    icon: '✺',
    badge: 'COLLECT ₹200',
    description: 'Every grand circuit begins in a burst of marigold and music. Collect your bonus as you pass!'
  },
  {
    type: 'property',
    name: 'Kochi',
    shortName: 'Kochi',
    state: 'Kerala',
    groupName: 'Malabar Plum',
    color: '#7f5b9c',
    price: 60,
    rent: [2, 10, 30, 90, 160, 250],
    icon: '⛵',
    description: 'Chinese fishing nets, spice warehouses, and breezy sunset cafés along the Arabian Sea.'
  },
  {
    type: 'chest',
    name: 'Community Chest',
    shortName: 'Chest',
    icon: '🎁',
    description: 'Draw a Community Chest card for neighbourhood gifts, celebrations, or surprise fees.'
  },
  {
    type: 'property',
    name: 'Kozhikode',
    shortName: 'Kozhikode',
    state: 'Kerala',
    groupName: 'Malabar Plum',
    color: '#7f5b9c',
    price: 60,
    rent: [4, 20, 60, 180, 320, 450],
    icon: '🏖️',
    description: 'The historic city of spices, warm hospitality, and legendary coastal halwa.'
  },
  {
    type: 'tax',
    name: 'Houseboat Upkeep',
    shortName: 'Upkeep Tax',
    amount: 200,
    icon: '🛶',
    description: 'Keep the backwaters gleaming and the teak decks polished. Pay ₹200 to the bank.'
  },
  {
    type: 'railroad',
    name: 'Coastal Railway',
    shortName: 'Coastal Rail',
    price: 200,
    icon: '🚆',
    description: 'Scenic bridges over emerald lagoons linking port towns from end to end.'
  },
  {
    type: 'property',
    name: 'Thrissur',
    shortName: 'Thrissur',
    state: 'Kerala',
    groupName: 'Sandalwood Mist',
    color: '#3f9bb3',
    price: 100,
    rent: [6, 30, 90, 270, 400, 550],
    icon: '🥁',
    description: 'Cultural capital of booming temple drums, gold bazaars, and glittering Pooram nights.'
  },
  {
    type: 'chance',
    name: 'Chance',
    shortName: 'Chance',
    icon: '🪁',
    description: 'Let the monsoon wind carry your fortunes! Draw a Chance card.'
  },
  {
    type: 'property',
    name: 'Mysuru',
    shortName: 'Mysuru',
    state: 'Karnataka',
    groupName: 'Sandalwood Mist',
    color: '#3f9bb3',
    price: 100,
    rent: [6, 30, 90, 270, 400, 550],
    icon: '🪔',
    description: 'Silk avenues, sandalwood markets, and lantern-lit royal boulevards.'
  },
  {
    type: 'property',
    name: 'Mangaluru',
    shortName: 'Mangaluru',
    state: 'Karnataka',
    groupName: 'Sandalwood Mist',
    color: '#3f9bb3',
    price: 120,
    rent: [8, 40, 100, 300, 450, 600],
    icon: '🌊',
    description: 'Red-tiled rooftops, bustling harbour trade, and golden dusk waves.'
  },
  {
    type: 'jail',
    name: 'Just Visiting',
    shortName: 'JAIL / VISIT',
    icon: '🕊',
    description: 'Passing through? Say hello and roll onward. Sent here? Roll doubles or pay ₹50 to leave.'
  },
  {
    type: 'property',
    name: 'Hubballi',
    shortName: 'Hubballi',
    state: 'Karnataka',
    groupName: 'Terracotta Silk',
    color: '#d45a79',
    price: 140,
    rent: [10, 50, 150, 450, 625, 750],
    icon: '🏛️',
    description: 'A thriving rail and textile junction connecting the Deccan heartland.'
  },
  {
    type: 'utility',
    name: 'Solar Power Co.',
    shortName: 'Solar Power',
    price: 150,
    icon: '☀️',
    description: 'Bright southern skies keep every lamp glowing. Rent scales with your dice roll.'
  },
  {
    type: 'property',
    name: 'Mysuru Palace',
    shortName: 'Palace',
    state: 'Karnataka',
    groupName: 'Terracotta Silk',
    color: '#d45a79',
    price: 140,
    rent: [10, 50, 150, 450, 625, 750],
    icon: '🏰',
    description: 'Ninety-seven thousand glowing bulbs crowning carved domes and courtyards.'
  },
  {
    type: 'property',
    name: 'Bengaluru',
    shortName: 'Bengaluru',
    state: 'Karnataka',
    groupName: 'Terracotta Silk',
    color: '#d45a79',
    price: 160,
    rent: [12, 60, 180, 500, 700, 900],
    icon: '🌸',
    description: 'Garden boulevards, blooming jacarandas, craft coffee, and towering tech parks.'
  },
  {
    type: 'railroad',
    name: 'Nilgiri Express',
    shortName: 'Nilgiri Rail',
    price: 200,
    icon: '🚂',
    description: 'The iconic blue mountain train puffing up through mist and tea gardens.'
  },
  {
    type: 'property',
    name: 'Vijayawada',
    shortName: 'Vijayawada',
    state: 'Andhra Pradesh',
    groupName: 'Spice Amber',
    color: '#e5862e',
    price: 180,
    rent: [14, 70, 200, 550, 750, 950],
    icon: '🌉',
    description: 'Busy riverfront markets perched along the gleaming sweep of the Krishna.'
  },
  {
    type: 'chest',
    name: 'Community Chest',
    shortName: 'Chest',
    icon: '🎁',
    description: 'Open the carved cedar chest to claim your surprise.'
  },
  {
    type: 'property',
    name: 'Visakhapatnam',
    shortName: 'Vizag',
    state: 'Andhra Pradesh',
    groupName: 'Spice Amber',
    color: '#e5862e',
    price: 180,
    rent: [14, 70, 200, 550, 750, 950],
    icon: '⚓',
    description: 'Emerald hills plunging straight into the Bay of Bengal’s jewel-blue surf.'
  },
  {
    type: 'property',
    name: 'Tirupati',
    shortName: 'Tirupati',
    state: 'Andhra Pradesh',
    groupName: 'Spice Amber',
    color: '#e5862e',
    price: 200,
    rent: [16, 80, 220, 600, 800, 1000],
    icon: '🛕',
    description: 'Sacred hilltop sanctuary drawing pilgrims from every corner of the land.'
  },
  {
    type: 'free',
    name: 'Monsoon Break',
    shortName: 'BREAK',
    icon: '🌴',
    description: 'Sip hot filter coffee under swaying palms while the rain cools the courtyard.'
  },
  {
    type: 'property',
    name: 'Tirunelveli',
    shortName: 'Tirunelveli',
    state: 'Tamil Nadu',
    groupName: 'Chola Vermilion',
    color: '#d9483b',
    price: 220,
    rent: [18, 90, 250, 700, 875, 1050],
    icon: '🌾',
    description: 'Lush paddy plains, sweet river water, and soaring carved gopurams.'
  },
  {
    type: 'chance',
    name: 'Chance',
    shortName: 'Chance',
    icon: '🪁',
    description: 'Catch the golden gust — good luck awaits inside the envelope.'
  },
  {
    type: 'property',
    name: 'Madurai',
    shortName: 'Madurai',
    state: 'Tamil Nadu',
    groupName: 'Chola Vermilion',
    color: '#d9483b',
    price: 220,
    rent: [18, 90, 250, 700, 875, 1050],
    icon: '🌺',
    description: 'The sleepless temple city glowing with jasmine garlands and kaleidoscopic towers.'
  },
  {
    type: 'property',
    name: 'Coimbatore',
    shortName: 'Coimbatore',
    state: 'Tamil Nadu',
    groupName: 'Chola Vermilion',
    color: '#d9483b',
    price: 240,
    rent: [20, 100, 300, 750, 925, 1100],
    icon: '⚙️',
    description: 'Crisp mountain air meets entrepreneurial grit at the foot of the Western Ghats.'
  },
  {
    type: 'railroad',
    name: 'Temple Town Express',
    shortName: 'Temple Rail',
    price: 200,
    icon: '🚆',
    description: 'Overnight lantern coaches linking heritage corridors across the south.'
  },
  {
    type: 'property',
    name: 'Thanjavur',
    shortName: 'Thanjavur',
    state: 'Tamil Nadu',
    groupName: 'Turmeric Gold',
    color: '#d9ab24',
    price: 260,
    rent: [22, 110, 330, 800, 975, 1150],
    icon: '🎨',
    description: 'Timeless bronze art, classical ragas, and monumental Chola stonework.'
  },
  {
    type: 'property',
    name: 'Ooty',
    shortName: 'Ooty',
    state: 'Tamil Nadu',
    groupName: 'Turmeric Gold',
    color: '#d9ab24',
    price: 260,
    rent: [22, 110, 330, 800, 975, 1150],
    icon: '⛰️',
    description: 'Rolling emerald tea estates, botanical gardens, and cool eucalyptus mist.'
  },
  {
    type: 'utility',
    name: 'Monsoon Waterworks',
    shortName: 'Waterworks',
    price: 150,
    icon: '💧',
    description: 'Ancient stepwells and modern reservoirs keeping every estate lush.'
  },
  {
    type: 'property',
    name: 'Chennai',
    shortName: 'Chennai',
    state: 'Tamil Nadu',
    groupName: 'Turmeric Gold',
    color: '#d9ab24',
    price: 280,
    rent: [24, 120, 360, 850, 1025, 1200],
    icon: '🌅',
    description: 'Marina Beach sunrises, Carnatic melodies, and grand coastal heritage.'
  },
  {
    type: 'gojail',
    name: 'Off to Jail',
    shortName: 'GO TO JAIL',
    icon: '🚨',
    description: 'Caught speeding past the bazaar! Head straight to the visiting room.'
  },
  {
    type: 'property',
    name: 'Warangal',
    shortName: 'Warangal',
    state: 'Telangana',
    groupName: 'Cardamom Emerald',
    color: '#2d936c',
    price: 300,
    rent: [26, 130, 390, 900, 1100, 1275],
    icon: '🗿',
    description: 'Carved Kakatiya stone arches standing sentinel over ancient lakes.'
  },
  {
    type: 'property',
    name: 'Nizamabad',
    shortName: 'Nizamabad',
    state: 'Telangana',
    groupName: 'Cardamom Emerald',
    color: '#2d936c',
    price: 300,
    rent: [26, 130, 390, 900, 1100, 1275],
    icon: '🌿',
    description: 'Golden turmeric harvests and proud hilltop forts rising from the plains.'
  },
  {
    type: 'chest',
    name: 'Community Chest',
    shortName: 'Chest',
    icon: '🎁',
    description: 'A gift from the guild — flip the card to reveal your reward.'
  },
  {
    type: 'property',
    name: 'Hyderabad',
    shortName: 'Hyderabad',
    state: 'Telangana',
    groupName: 'Cardamom Emerald',
    color: '#2d936c',
    price: 320,
    rent: [28, 150, 450, 1000, 1200, 1400],
    icon: '💎',
    description: 'City of pearls, twinkling tech towers, and late-night Irani chai.'
  },
  {
    type: 'railroad',
    name: 'Deccan Mail',
    shortName: 'Deccan Rail',
    price: 200,
    icon: '🚂',
    description: 'Swift steel express hurtling across the historic Deccan plateau.'
  },
  {
    type: 'chance',
    name: 'Chance',
    shortName: 'Chance',
    icon: '🪁',
    description: 'Fortune favours the boldest mogul at the table.'
  },
  {
    type: 'property',
    name: 'Charminar Quarter',
    shortName: 'Charminar',
    state: 'Telangana',
    groupName: 'Royal Indigo',
    color: '#3454a3',
    price: 350,
    rent: [35, 175, 500, 1100, 1300, 1500],
    icon: '🕌',
    description: 'Four soaring minarets crowning shimmering bangle lanes and royal bazaars.'
  },
  {
    type: 'tax',
    name: 'Festival Fund',
    shortName: 'Festival Tax',
    amount: 100,
    icon: '🪔',
    description: 'Light up the lanterns for the grand season finale. Pay ₹100 to the bank.'
  },
  {
    type: 'property',
    name: 'Golconda Heights',
    shortName: 'Golconda',
    state: 'Telangana',
    groupName: 'Royal Indigo',
    color: '#3454a3',
    price: 400,
    rent: [50, 200, 600, 1400, 1700, 2000],
    icon: '👑',
    description: 'The jewel in the southern crown — legendary fortress views and unmatched prestige.'
  }
];
