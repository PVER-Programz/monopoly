/**
 * ============================================================================
 *  CHANCE & COMMUNITY CHEST DECKS (assets/cards/decks.js)
 * ============================================================================
 *  Edit, expand, or swap entire event decks for your theme here!
 *
 *  Supported card effects (pick one per card):
 *    money:   number          — positive to collect, negative to pay bank
 *    collect: number          — collect this amount from every other player
 *    payEach: number          — pay this amount to every other player
 *    move:    number          — move to exact board index (0–39)
 *    move:    'railroad'      — advance to nearest transit stop
 *    move:    'utility'       — advance to nearest utility stop
 *    steps:   number          — move forward/backward by exact tile count
 *    jail:    true            — send directly to jail (index 10)
 *    repairs: { house, hotel } — pay per house and per hotel owned
 *    bailCard: true           — grants a Get Out of Jail Free pass
 * ============================================================================
 */
window.GAME_ASSETS = window.GAME_ASSETS || {};

window.GAME_ASSETS.cards = {
  chance: [
    {
      icon: '🛕',
      rarity: 'LUCKY',
      title: 'Auspicious Visit',
      text: 'Your morning temple offering brings glowing fortune. Collect ₹100.',
      money: 100
    },
    {
      icon: '🛺',
      rarity: 'DETOUR',
      title: 'Missed the Last Bus!',
      text: 'A heroic midnight auto dash across town costs ₹50.',
      money: -50
    },
    {
      icon: '🥭',
      rarity: 'BOOM',
      title: 'Golden Mango Season',
      text: 'Your orchard delivers a record harvest. Collect ₹150!',
      money: 150
    },
    {
      icon: '🚆',
      rarity: 'JOURNEY',
      title: 'Express Connection',
      text: 'Advance to the next railway hub. Collect ₹200 if you pass Festival Start.',
      move: 'railroad'
    },
    {
      icon: '🪁',
      rarity: 'FESTIVAL',
      title: 'Chennai Kite Festival',
      text: 'Fly straight to Chennai! Collect ₹200 if you pass Festival Start.',
      move: 29
    },
    {
      icon: '🧱',
      rarity: 'UPKEEP',
      title: 'Monsoon Roof Repairs',
      text: 'Pay ₹25 for every house and ₹100 for every hotel in your portfolio.',
      repairs: { house: 25, hotel: 100 }
    },
    {
      icon: '✨',
      rarity: 'RARE',
      title: 'Pilgrimage Express',
      text: 'Advance straight to Festival Start and collect your ₹200 bonus!',
      move: 0
    },
    {
      icon: '🚨',
      rarity: 'OOPS',
      title: 'Lost in the Bazaar',
      text: 'Go directly to the Visiting Room. Do not pass Festival Start.',
      jail: true
    },
    {
      icon: '🎶',
      rarity: 'HONOUR',
      title: 'Carnatic Encore',
      text: 'Standing ovation at the sabha! Collect a ₹75 prize.',
      money: 75
    },
    {
      icon: '🕊',
      rarity: 'PASS',
      title: 'Governor’s Pardon',
      text: 'Keep this golden pass to leave the Visiting Room free on a future turn.',
      bailCard: true
    },
    {
      icon: '🌊',
      rarity: 'JOURNEY',
      title: 'Breezy Coast Dash',
      text: 'Jump ahead 3 stops to catch the sunset breeze.',
      steps: 3
    },
    {
      icon: '💎',
      rarity: 'JACKPOT',
      title: 'Golconda Discovery',
      text: 'Advance directly to Golconda Heights — the jewel of the board!',
      move: 39
    }
  ],

  chest: [
    {
      icon: '🎉',
      rarity: 'CELEBRATE',
      title: 'Grand Wedding Season',
      text: 'A joyous feast and generous blessings from relatives. Collect ₹100.',
      money: 100
    },
    {
      icon: '🏥',
      rarity: 'FEE',
      title: 'Ayurvedic Retreat',
      text: 'Well worth the rest, though it sets you back ₹50.',
      money: -50
    },
    {
      icon: '🌾',
      rarity: 'JACKPOT',
      title: 'Bumper Harvest',
      text: 'The monsoon rains blessed every field. Collect ₹200!',
      money: 200
    },
    {
      icon: '🎓',
      rarity: 'COMMUNITY',
      title: 'Scholarship Grant',
      text: 'You fund a bright local scholar’s semester. Pay ₹50.',
      money: -50
    },
    {
      icon: '🧺',
      rarity: 'TRADE',
      title: 'Weekend Craft Market',
      text: 'Your handloom stall sells out before noon! Collect ₹75.',
      money: 75
    },
    {
      icon: '🪔',
      rarity: 'GIFT',
      title: 'Festival Mithai Box',
      text: 'Neighbours send festive gifts your way. Collect ₹50.',
      money: 50
    },
    {
      icon: '🚧',
      rarity: 'UPKEEP',
      title: 'Street Lantern Fund',
      text: 'Contribute ₹40 to upgrade your avenue’s glowing lanterns.',
      money: -40
    },
    {
      icon: '🌳',
      rarity: 'GRANT',
      title: 'Green City Award',
      text: 'Your shaded courtyards earn a civic sustainability grant of ₹100.',
      money: 100
    },
    {
      icon: '🤝',
      rarity: 'SOCIAL',
      title: 'Chit Fund Payout',
      text: 'It’s your turn! Collect ₹15 from every other player at the table.',
      collect: 15
    },
    {
      icon: '☕',
      rarity: 'SOCIAL',
      title: 'Filter Coffee Round',
      text: 'Be a gracious host and treat every other player to ₹10 worth of coffee.',
      payEach: 10
    },
    {
      icon: '🚨',
      rarity: 'OOPS',
      title: 'Ticket Mix-Up',
      text: 'Go directly to the Visiting Room. Do not pass Festival Start.',
      jail: true
    },
    {
      icon: '🕊',
      rarity: 'PASS',
      title: 'VIP Visitor Pass',
      text: 'Save this pass to step out of the Visiting Room anytime for free.',
      bailCard: true
    }
  ]
};
