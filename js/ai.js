/* ============================================================================
 *  COMPUTER OPPONENT AI (js/ai.js)
 * ============================================================================ */
function aiShouldBuy(player, index) {
  const s = window.BOARD_SPACES[index];
  if (!s || !s.price) return false;
  if (player.cash < s.price + 60) return false;
  if (s.type === 'railroad') return player.cash > s.price + 120;
  if (s.type === 'utility') return player.cash > s.price + 200;

  const group = window.BOARD_SPACES.filter((x) => x.color && x.color === s.color);
  const ownedInGroup = player.properties.filter((i) => window.BOARD_SPACES[i]?.color === s.color).length;
  // Always snatch a monopoly finisher if affordable!
  if (group.length > 0 && group.length - ownedInGroup === 1) return true;
  return s.price <= 260 || player.cash > 700;
}

function aiTryBuild(player) {
  if (!player || !player.ai) return;
  for (const idx of player.properties) {
    const s = window.BOARD_SPACES[idx];
    if (s && s.type === 'property' && ownsColorSet(player, s.color) && (s.houses || 0) < 5) {
      const cost = getHouseCost(s);
      if (player.cash > cost + 220) {
        buildHouse(idx, true);
        return;
      }
    }
  }
}

function scheduleAI() {
  const p = state.players[state.current];
  if (!state.active || !p || !p.ai || p.bankrupt) return;

  setTimeout(() => {
    if (!state.active || state.players[state.current] !== p) return;

    if (state.phase === 'await-roll') {
      aiTryBuild(p);
      // Use free bail card or pay fine if cash is plentiful
      const fine = window.THEME?.economy?.jailFine || 50;
      if (p.jail > 0 && p.bailCards > 0) {
        p.bailCards--;
        p.jail = 0;
        log(`${p.name} used a free pass to exit the visiting room.`, 'jail');
      } else if (p.jail > 0 && p.cash > fine + 300) {
        transfer(p, null, fine, 'bail fine');
        p.jail = 0;
      }
      takeTurn();
    } else if (state.phase === 'await-action') {
      const idx = state.lastLanded;
      const s = window.BOARD_SPACES[idx];
      const owner = ownerOf(idx);
      if (s && ['property', 'railroad', 'utility'].includes(s.type) && !owner) {
        if (aiShouldBuy(p, idx)) {
          buyProperty(idx);
        } else {
          auction(idx);
        }
      } else {
        finishAction();
      }
    }
  }, 850);
}
