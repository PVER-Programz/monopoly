/* ============================================================================
 *  PLAYERS, CHARACTERS & PERSISTENT HOPPING TOKENS (js/players.js)
 * ============================================================================ */
function makePlayers(configs) {
  const chars = window.CHARACTERS || [];
  const startCash = window.THEME?.economy?.startingCash || 1500;
  return configs.map((cfg, i) => {
    const ch = chars[cfg.charIndex % chars.length] || chars[0];
    return {
      id: i,
      name: window.DOM.safeText(cfg.name, ch?.name || `Player ${i + 1}`, 18),
      charId: ch?.id || `char-${i}`,
      token: ch?.icon || '♟',
      tokenImage: ch?.image || '',
      tokenName: ch?.name || `Token ${i + 1}`,
      color: ch?.color || '#e8b34e',
      accent: ch?.accent || '#ffe07d',
      ai: cfg.type === 'ai',
      cash: startCash,
      position: 0,
      properties: [],
      jail: 0,
      bankrupt: false,
      bailCards: 0
    };
  });
}

function getNetWorth(player) {
  let total = player.cash;
  const houseRatio = window.THEME?.economy?.houseCostRatio || 0.5;
  for (const idx of player.properties) {
    const s = window.BOARD_SPACES[idx];
    if (!s) continue;
    total += s.price || 0;
    const hCount = s.houses || 0;
    if (hCount > 0) total += hCount * Math.ceil((s.price || 0) * houseRatio);
  }
  return total;
}

function getLeaderId() {
  const alive = state.players.filter((p) => !p.bankrupt);
  if (!alive.length) return -1;
  let best = alive[0];
  let bestVal = getNetWorth(best);
  for (const p of alive.slice(1)) {
    const val = getNetWorth(p);
    if (val > bestVal) {
      best = p;
      bestVal = val;
    }
  }
  return best.id;
}

function renderPlayers() {
  const { h, clear, formatMoney } = window.DOM;
  const list = document.getElementById('player-list');
  if (!list) return;
  clear(list);

  const leaderId = getLeaderId();
  const active = state.players[state.current];

  state.players.forEach((p, i) => {
    const isActive = i === state.current && state.active;
    const nw = getNetWorth(p);

    const avatar = h('div', {
      className: 'player-avatar',
      style: {
        background: `linear-gradient(145deg, ${p.color}33, ${p.color}18)`,
        '--player-color': p.color
      }
    },
      p.tokenImage
        ? h('img', { src: p.tokenImage, alt: p.tokenName })
        : p.token,
      (p.id === leaderId && !p.bankrupt && state.players.length > 1)
        ? h('span', { className: 'leader-crown', title: 'Net worth leader' }, '👑')
        : null
    );

    const titleLine = h('strong', {},
      p.name,
      p.ai ? ' · CPU' : '',
      p.jail > 0 ? h('span', { className: 'jail-pill' }, 'JAIL') : null,
      p.bailCards > 0 ? h('span', { className: 'bail-pill', title: 'Free pass' }, `🕊×${p.bailCards}`) : null
    );

    const locText = p.bankrupt
      ? 'Out of game'
      : (p.jail > 0 ? window.THEME?.labels?.jailSpace || 'Visiting Room' : (window.BOARD_SPACES[p.position]?.name || ''));

    const miniDots = h('div', { className: 'player-mini-bar' },
      p.properties.map((idx) => h('span', {
        className: 'mini-prop-dot',
        title: window.BOARD_SPACES[idx]?.name || '',
        style: { background: window.BOARD_SPACES[idx]?.color || '#d8c393' }
      }))
    );

    const card = h('div', {
      className: `player-card ${isActive ? 'active' : ''} ${p.bankrupt ? 'bankrupt' : ''}`,
      dataset: { playerId: String(p.id) },
      style: { '--player-color': p.color }
    },
      avatar,
      h('div', { className: 'player-meta' }, titleLine, h('small', {}, locText)),
      h('div', { className: 'player-stats' },
        h('span', { className: 'player-cash' }, formatMoney(p.cash)),
        h('span', { className: 'player-nw' }, `NW ${formatMoney(nw)}`)
      ),
      p.properties.length ? miniDots : null
    );

    list.appendChild(card);
  });

  // Top badges & turn indicator
  const badge = document.getElementById('players-badge');
  if (badge) badge.textContent = String(state.players.filter((p) => !p.bankrupt).length);

  const roundPill = document.getElementById('round-indicator');
  if (roundPill) roundPill.textContent = `Round ${state.round}`;

  const turnToken = document.getElementById('turn-token');
  const turnName = document.getElementById('turn-name');
  const turnMsg = document.getElementById('turn-message');
  if (active) {
    if (turnToken) {
      window.DOM.clear(turnToken);
      if (active.tokenImage) turnToken.appendChild(h('img', { src: active.tokenImage, alt: active.tokenName, style: { width: '24px', height: '24px', objectFit: 'contain' } }));
      else turnToken.textContent = active.token;
    }
    if (turnName) turnName.textContent = `${active.name}${active.ai ? ' (CPU)' : ''}`;
    if (turnMsg) {
      turnMsg.textContent = state.phase === 'moving'
        ? 'Hopping across the map...'
        : state.phase === 'await-action'
          ? 'Choose your next move'
          : active.jail > 0
            ? `Visiting room (${active.jail} turn${active.jail === 1 ? '' : 's'} left)`
            : 'Ready to roll!';
    }
  }

  // Update doubles streak pips
  const pipsWrap = document.getElementById('doubles-pips');
  if (pipsWrap) {
    const maxD = window.THEME?.economy?.doublesToJail || 3;
    window.DOM.clear(pipsWrap);
    for (let k = 0; k < maxD; k++) {
      pipsWrap.appendChild(h('span', { className: `doubles-pip ${k < state.doublesStreak ? 'lit' : ''}` }));
    }
  }

  syncTokenPositions(false);
  refreshBoardDecorations();
}

/** Keeps persistent token DOM nodes so only moving tokens animate. */
function syncTokenPositions(instant = false) {
  const { h } = window.DOM;
  const layer = document.getElementById('token-layer');
  if (!layer) return;

  const grouped = new Map();
  state.players.forEach((p) => {
    if (p.bankrupt) return;
    if (!grouped.has(p.position)) grouped.set(p.position, []);
    grouped.get(p.position).push(p.id);
  });

  // Remove tokens for players no longer alive
  layer.querySelectorAll('.board-token').forEach((node) => {
    const pid = Number(node.dataset.playerId);
    const player = state.players.find((p) => p.id === pid);
    if (!player || player.bankrupt) node.remove();
  });

  state.players.forEach((p) => {
    if (p.bankrupt) return;
    let el = layer.querySelector(`.board-token[data-player-id="${p.id}"]`);
    if (!el) {
      el = h('div', {
        className: 'board-token',
        dataset: { playerId: String(p.id) },
        title: p.name,
        style: { '--token-color': p.color }
      },
        p.tokenImage ? h('img', { src: p.tokenImage, alt: p.tokenName }) : p.token
      );
      layer.appendChild(el);
    }

    el.classList.toggle('active-turn', p.id === state.players[state.current]?.id);
    const group = grouped.get(p.position) || [p.id];
    const slot = group.indexOf(p.id);
    const pos = getTileCenterPercent(p.position, slot, group.length);

    if (instant) el.style.transition = 'none';
    el.style.left = pos.left;
    el.style.top = pos.top;
    if (instant) {
      void el.offsetWidth;
      el.style.transition = '';
    }
  });
}

/** Smoothly hops a player token clockwise one tile at a time. */
function hopPlayerBySteps(player, steps) {
  return new Promise((resolve) => {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (steps === 0) { resolve(false); return; }

    const direction = steps > 0 ? 1 : -1;
    const total = Math.abs(steps);
    let passedStart = false;

    if (reduced) {
      const next = ((player.position + steps) % 40 + 40) % 40;
      if (steps > 0 && player.position + steps >= 40) passedStart = true;
      player.position = next;
      syncTokenPositions(true);
      resolve(passedStart);
      return;
    }

    const delay = total > 12 ? 75 : 130;
    let done = 0;

    function stepOnce() {
      done++;
      const prev = player.position;
      player.position = (player.position + direction + 40) % 40;
      if (direction === 1 && prev === 39 && player.position === 0) {
        passedStart = true;
      }

      const tokenEl = document.querySelector(`.board-token[data-player-id="${player.id}"]`);
      if (tokenEl) {
        tokenEl.classList.remove('hopping');
        void tokenEl.offsetWidth;
        tokenEl.classList.add('hopping');
      }
      syncTokenPositions(false);
      pingTile(player.position);
      window.Sound.play('hop');

      if (done < total) {
        setTimeout(stepOnce, delay);
      } else {
        setTimeout(() => {
          if (tokenEl) tokenEl.classList.remove('hopping');
          resolve(passedStart);
        }, delay);
      }
    }

    stepOnce();
  });
}
