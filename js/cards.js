/* ============================================================================
 *  CHANCE & COMMUNITY CHEST DECKS WITH 3D FLIP (js/cards.js)
 * ============================================================================ */
function drawCard(kind) {
  const { h } = window.DOM;
  const deck = kind === 'chance' ? window.CHANCE_CARDS : window.CHEST_CARDS;
  const meta = window.THEME?.decks?.[kind] || {
    badge: kind === 'chance' ? 'CHANCE' : 'COMMUNITY CHEST',
    subtitle: '',
    icon: kind === 'chance' ? '🪁' : '🎁'
  };
  const card = deck[window.DOM.randomInt(0, deck.length - 1)];
  const p = state.players[state.current];

  shakeCenterDeck(kind);
  window.Sound.play('cardFlip');

  const cardEl = h('div', { className: 'card-flip-stage' },
    h('div', { className: `drawn-card ${kind}` },
      h('span', { className: 'card-kind' }, `${meta.icon} ${meta.badge}${meta.subtitle ? ` · ${meta.subtitle}` : ''}`),
      card.rarity ? h('span', { className: 'card-rarity' }, card.rarity) : null,
      h('span', { className: 'card-icon' }, card.icon || meta.icon),
      h('strong', {}, card.title),
      h('p', {}, card.text)
    )
  );

  const btn = h('button', {
    className: 'primary-button',
    onClick: async () => {
      closeModal();
      await applyCard(card, p);
    }
  }, p.ai ? 'CONTINUE →' : 'AWESOME →');

  showModal(h('div', {},
    cardEl,
    h('div', { className: 'modal-buttons' }, btn)
  ));

  if (p.ai) {
    setTimeout(() => {
      if (!document.getElementById('modal-layer').classList.contains('hidden')) {
        closeModal();
        applyCard(card, p);
      }
    }, 1500);
  }
}

async function applyCard(card, p) {
  if (!state.active || !p) return;

  if (card.money) {
    transfer(card.money < 0 ? p : null, card.money > 0 ? p : null, Math.abs(card.money), card.title);
    if (card.money > 0) window.FX.confetti();
    finishAction();
    return;
  }

  if (card.collect) {
    let total = 0;
    state.players.forEach((other) => {
      if (other !== p && !other.bankrupt) {
        other.cash -= card.collect;
        window.FX.floatingCash(other.id, -card.collect);
        total += card.collect;
      }
    });
    if (total > 0) {
      p.cash += total;
      window.FX.floatingCash(p.id, total);
      window.Sound.play('cashIn');
      log(`${p.name} collected ${window.DOM.formatMoney(card.collect)} from each rival.`, 'card');
    }
    state.players.forEach((other) => { if (other.cash < 0) handleDebt(other, p); });
    renderPlayers();
    finishAction();
    return;
  }

  if (card.payEach) {
    let total = 0;
    state.players.forEach((other) => {
      if (other !== p && !other.bankrupt) {
        other.cash += card.payEach;
        window.FX.floatingCash(other.id, card.payEach);
        total += card.payEach;
      }
    });
    if (total > 0) {
      p.cash -= total;
      window.FX.floatingCash(p.id, -total);
      window.Sound.play('cashOut');
      log(`${p.name} paid ${window.DOM.formatMoney(card.payEach)} to each rival.`, 'card');
      if (p.cash < 0) handleDebt(p, null);
    }
    renderPlayers();
    finishAction();
    return;
  }

  if (card.bailCard) {
    p.bailCards = (p.bailCards || 0) + 1;
    log(`${p.name} received a Get Out of Jail Free pass!`, 'card');
    window.Sound.play('doubles');
    renderPlayers();
    finishAction();
    return;
  }

  if (card.jail) {
    sendToJail(p);
    finishAction();
    return;
  }

  if (card.repairs) {
    let cost = 0;
    const hRate = card.repairs.house ?? 25;
    const htRate = card.repairs.hotel ?? 100;
    p.properties.forEach((idx) => {
      const hCount = window.BOARD_SPACES[idx]?.houses || 0;
      cost += hCount === 5 ? htRate : hRate * hCount;
    });
    if (cost > 0) transfer(p, null, cost, card.title);
    else log(`${p.name} has no buildings to repair.`, 'card');
    finishAction();
    return;
  }

  if (typeof card.steps === 'number') {
    state.phase = 'moving';
    renderPlayers();
    const passed = await hopPlayerBySteps(p, card.steps);
    await resolveLanding(p, passed, state.lastRollTotal);
    return;
  }

  if (card.move !== undefined) {
    let target = 0;
    if (card.move === 'railroad') {
      const rails = window.BOARD_SPACES.map((s, i) => (s.type === 'railroad' ? i : -1)).filter((i) => i >= 0);
      target = rails.find((i) => i > p.position);
      if (target === undefined) target = rails[0] ?? 0;
    } else if (card.move === 'utility') {
      const utils = window.BOARD_SPACES.map((s, i) => (s.type === 'utility' ? i : -1)).filter((i) => i >= 0);
      target = utils.find((i) => i > p.position);
      if (target === undefined) target = utils[0] ?? 0;
    } else {
      target = ((card.move % 40) + 40) % 40;
    }

    const steps = (target - p.position + 40) % 40 || 40;
    state.phase = 'moving';
    renderPlayers();
    const passed = await hopPlayerBySteps(p, steps);
    await resolveLanding(p, passed || target === 0, state.lastRollTotal);
    return;
  }

  finishAction();
}
