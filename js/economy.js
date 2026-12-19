/* ============================================================================
 *  ECONOMY, DEBT LIQUIDATION & BANKRUPTCY (js/economy.js)
 * ============================================================================ */
function transfer(from, to, amount, reason = '') {
  const val = Math.max(0, Math.round(Number(amount) || 0));
  if (!val) return;

  if (from) {
    from.cash -= val;
    window.FX.floatingCash(from.id, -val);
  }
  if (to) {
    to.cash += val;
    window.FX.floatingCash(to.id, val);
  }

  const fmt = window.DOM.formatMoney(val);
  if (from && to) {
    log(`${from.name} paid ${fmt} to ${to.name}${reason ? ` — ${reason}` : ''}.`, 'rent');
    if (val >= 120) window.FX.shake();
    window.Sound.play('cashOut');
  } else if (from && !to) {
    log(`${from.name} paid ${fmt} to the bank${reason ? ` — ${reason}` : ''}.`, 'rent');
    window.Sound.play('cashOut');
  } else if (!from && to) {
    log(`${to.name} collected ${fmt}${reason ? ` — ${reason}` : ''}.`, 'buy');
    window.Sound.play('cashIn');
  }

  if (from && from.cash < 0) {
    handleDebt(from, to);
  }
  renderPlayers();
  renderOwned();
}

function handleDebt(player, creditor) {
  if (player.cash >= 0) return;

  const sellRatio = window.THEME?.economy?.mortgageSellRatio || 0.5;
  const sellOrder = player.properties
    .slice()
    .sort((a, b) => (window.BOARD_SPACES[a]?.price || 0) - (window.BOARD_SPACES[b]?.price || 0));

  while (player.cash < 0 && sellOrder.length) {
    const idx = sellOrder.shift();
    const s = window.BOARD_SPACES[idx];
    if (!s) continue;

    // Sell houses first if any
    if ((s.houses || 0) > 0) {
      const refund = Math.floor(getHouseCost(s) * sellRatio);
      s.houses--;
      player.cash += refund;
      log(`${player.name} sold a building at ${s.name} for ${window.DOM.formatMoney(refund)}.`, 'rent');
      sellOrder.unshift(idx);
      continue;
    }

    const pos = player.properties.indexOf(idx);
    if (pos !== -1) player.properties.splice(pos, 1);
    const value = Math.floor((s.price || 0) * sellRatio);
    player.cash += value;
    log(`${player.name} mortgaged ${s.name} for ${window.DOM.formatMoney(value)}.`, 'rent');
  }

  if (player.cash < 0) {
    player.properties.forEach((idx) => {
      if (creditor && !creditor.bankrupt) creditor.properties.push(idx);
      else delete window.BOARD_SPACES[idx].houses;
    });
    player.properties = [];
    player.cash = 0;
    player.bankrupt = true;
    window.FX.shake();
    window.Sound.play('jail');
    log(`${player.name} went bankrupt and left the table!`, 'jail');

    const alive = state.players.filter((p) => !p.bankrupt);
    if (alive.length === 1) {
      setTimeout(() => endGame(alive[0]), 650);
    }
  }
}
