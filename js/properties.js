/* ============================================================================
 *  PROPERTIES, RENT LADDERS & TITLE DEED INSPECTOR (js/properties.js)
 * ============================================================================ */
function ownerOf(index) {
  return state.players.find((p) => !p.bankrupt && p.properties.includes(index)) || null;
}

function ownsColorSet(player, color) {
  if (!color) return false;
  const set = window.BOARD_SPACES
    .map((s, i) => (s.color === color ? i : null))
    .filter((i) => i !== null);
  return set.length > 0 && set.every((i) => player.properties.includes(i));
}

function getRent(index, rollTotal = 7) {
  const s = window.BOARD_SPACES[index];
  const owner = ownerOf(index);
  if (!owner || !s) return 0;

  if (s.type === 'railroad') {
    const base = window.THEME?.economy?.railroadBaseRent || 25;
    const count = owner.properties.filter((i) => window.BOARD_SPACES[i]?.type === 'railroad').length;
    return base * Math.pow(2, Math.max(0, count - 1));
  }

  if (s.type === 'utility') {
    const mults = window.THEME?.economy?.utilityMultipliers || [4, 10];
    const count = owner.properties.filter((i) => window.BOARD_SPACES[i]?.type === 'utility').length;
    return Math.max(1, rollTotal) * (count >= 2 ? mults[1] : mults[0]);
  }

  if (s.type === 'property' && Array.isArray(s.rent)) {
    const level = s.houses || 0;
    let rent = s.rent[level] ?? s.rent[0];
    if (level === 0 && ownsColorSet(owner, s.color)) rent *= 2;
    return rent;
  }

  return 0;
}

function getHouseCost(space) {
  const ratio = window.THEME?.economy?.houseCostRatio || 0.5;
  return Math.ceil((space.price || 0) * ratio);
}

function renderOwned() {
  const { h, clear, formatMoney } = window.DOM;
  const p = state.players[state.current];
  if (!p) return;

  const totalEl = document.getElementById('owned-total');
  if (totalEl) totalEl.textContent = String(p.properties.length);

  const list = document.getElementById('owned-list');
  if (!list) return;
  clear(list);

  if (!p.properties.length) {
    list.appendChild(h('div', { className: 'empty-owned' }, 'No deeds yet — roll and claim your first landmark!'));
    return;
  }

  // Sort by color group / board index for neat scanning
  const sorted = p.properties.slice().sort((a, b) => a - b);

  sorted.forEach((idx) => {
    const s = window.BOARD_SPACES[idx];
    if (!s) return;
    const level = s.houses || 0;
    const canBuild = s.type === 'property' && s.color && ownsColorSet(p, s.color) && level < 5 && !p.ai;
    const cost = getHouseCost(s);

    const row = h('div', {
      className: 'owned-row',
      onClick: (e) => {
        if (e.target.closest('.build-button')) return;
        showSpaceInfo(idx);
      }
    },
      h('span', { className: 'owned-name' },
        h('span', { className: 'owned-bar', style: { background: s.color || '#c7ad78' } }),
        h('span', { className: 'owned-name-text' }, s.name),
        level > 0 ? h('span', { className: 'owned-level' }, level === 5 ? '🏨' : `🏠${level}`) : null
      ),
      canBuild
        ? h('button', {
            className: 'build-button',
            title: `Build for ${formatMoney(cost)}`,
            onClick: () => buildHouse(idx)
          }, `+ ${formatMoney(cost)}`)
        : h('span', { className: 'owned-price' }, formatMoney(s.price || 0))
    );

    list.appendChild(row);
  });
}

function buildHouse(index, silent = false) {
  const p = state.players[state.current];
  const s = window.BOARD_SPACES[index];
  if (!p || !s || s.type !== 'property' || !ownsColorSet(p, s.color)) return false;
  const level = s.houses || 0;
  if (level >= 5) return false;

  const cost = getHouseCost(s);
  if (p.cash < cost) {
    if (!silent) showToast(`You need ${window.DOM.formatMoney(cost)} to build here.`);
    return false;
  }

  p.cash -= cost;
  s.houses = level + 1;
  state.stats.housesBuilt++;

  const label = s.houses === 5 ? 'a grand hotel' : `house #${s.houses}`;
  log(`${p.name} built ${label} at ${s.name} for ${window.DOM.formatMoney(cost)}.`, 'build');
  window.Sound.play('build');
  window.FX.floatingCash(p.id, -cost);
  window.FX.burstAtElement(document.querySelector(`.board-space[data-index="${index}"]`), ['#54e8a6', '#ffe082', '#fff'], 18);

  if (s.houses === 5) {
    window.FX.banner(`🏨 HOTEL AT ${s.shortName.toUpperCase()}!`);
  }

  renderPlayers();
  renderOwned();
  showSpaceInfo(index);
  return true;
}

/** Renders a full stylized Title Deed card in the right-hand inspector. */
function showSpaceInfo(index) {
  const { h, clear, formatMoney } = window.DOM;
  const container = document.getElementById('inspector');
  if (!container) return;
  clear(container);

  const s = window.BOARD_SPACES[index];
  const p = state.players[state.current];

  if (!s) {
    container.appendChild(h('div', { className: 'deed-card' },
      h('div', { className: 'deed-header', style: { '--deed-color': '#1f8a6e' } },
        h('div', { className: 'deed-group' }, 'WELCOME TO THE TABLE'),
        h('h2', {}, 'Ready to Roll'),
        h('div', { className: 'deed-region' }, window.THEME?.brand?.subtitle || '')
      ),
      h('div', { className: 'deed-body' },
        h('p', { className: 'deed-desc' }, 'Roll the dice to begin your journey — or click any stop on the board to inspect its full Title Deed.'),
        p ? h('div', { className: 'deed-meta-strip' },
          h('div', {}, h('span', {}, 'BALANCE'), h('strong', {}, formatMoney(p.cash))),
          h('div', {}, h('span', {}, 'PROPERTIES'), h('strong', {}, `${p.properties.length}`))
        ) : null
      )
    ));
    return;
  }

  const owner = ownerOf(index);
  const headerColor = s.color || (
    s.type === 'railroad' ? '#2c3f4d' :
    s.type === 'utility' ? '#9e7521' :
    s.type === 'chance' ? '#c85a32' :
    s.type === 'chest' ? '#1f7a62' :
    s.type === 'tax' ? '#943c3c' : '#214d43'
  );

  const groupLabel = s.groupName || ({
    property: 'TITLE DEED',
    railroad: 'TRANSIT HUB',
    utility: 'UTILITY',
    chance: window.THEME?.decks?.chance?.badge || 'CHANCE',
    chest: window.THEME?.decks?.chest?.badge || 'COMMUNITY CHEST',
    tax: 'MUNICIPAL TAX',
    go: 'START STOP',
    jail: 'VISITING ROOM',
    free: 'FREE BREAK',
    gojail: 'DETOUR'
  }[s.type] || 'STOP');

  const card = h('div', { className: 'deed-card' });

  card.appendChild(h('div', { className: 'deed-header', style: { '--deed-color': headerColor } },
    h('div', { className: 'deed-group' }, groupLabel),
    h('h2', {}, s.name),
    s.state ? h('div', { className: 'deed-region' }, s.state) : null
  ));

  if (s.image) {
    card.appendChild(h('img', { className: 'deed-art-img', src: s.image, alt: s.name }));
  }

  const body = h('div', { className: 'deed-body' });
  if (s.description) {
    body.appendChild(h('p', { className: 'deed-desc' }, s.description));
  }

  if (owner) {
    body.appendChild(h('div', {
      className: 'owner-banner',
      style: { background: owner.color }
    }, `${owner.token} Owned by ${owner.name}${(s.houses || 0) === 5 ? ' · HOTEL' : (s.houses || 0) > 0 ? ` · ${s.houses}H` : ''}`));
  }

  if (s.price) {
    const houseCost = s.type === 'property' ? getHouseCost(s) : null;
    body.appendChild(h('div', { className: 'deed-meta-strip' },
      h('div', {}, h('span', {}, 'PRICE'), h('strong', {}, formatMoney(s.price))),
      h('div', {}, h('span', {}, houseCost ? 'HOUSE COST' : 'CURRENT RENT'),
        h('strong', {}, houseCost ? formatMoney(houseCost) : (owner ? formatMoney(getRent(index, state.lastRollTotal)) : '—')))
    ));
  } else if (s.amount) {
    body.appendChild(h('div', { className: 'deed-meta-strip' },
      h('div', {}, h('span', {}, 'FEE DUE'), h('strong', {}, formatMoney(s.amount))),
      h('div', {}, h('span', {}, 'PAID TO'), h('strong', {}, 'Bank'))
    ));
  }

  // Rent ladder for buyable properties
  if (s.type === 'property' && Array.isArray(s.rent)) {
    const ladder = h('div', { className: 'rent-ladder' });
    const level = s.houses || 0;
    const isMono = Boolean(owner && ownsColorSet(owner, s.color));
    const rows = [
      ['Base rent', s.rent[0], owner && level === 0 && !isMono],
      ['Full set (2×)', s.rent[0] * 2, owner && level === 0 && isMono],
      ['1 house', s.rent[1], owner && level === 1],
      ['2 houses', s.rent[2], owner && level === 2],
      ['3 houses', s.rent[3], owner && level === 3],
      ['4 houses', s.rent[4], owner && level === 4],
      ['Grand hotel', s.rent[5], owner && level === 5]
    ];
    rows.forEach(([label, val, hi]) => {
      ladder.appendChild(h('div', { className: `rent-row ${hi ? 'highlight' : ''}` },
        h('span', {}, label),
        h('strong', {}, formatMoney(val))
      ));
    });
    body.appendChild(ladder);
  } else if (s.type === 'railroad') {
    const base = window.THEME?.economy?.railroadBaseRent || 25;
    const ladder = h('div', { className: 'rent-ladder' });
    [1, 2, 3, 4].forEach((n) => {
      ladder.appendChild(h('div', { className: 'rent-row' },
        h('span', {}, `${n} station${n > 1 ? 's' : ''}`),
        h('strong', {}, formatMoney(base * Math.pow(2, n - 1)))
      ));
    });
    body.appendChild(ladder);
  } else if (s.type === 'utility') {
    const m = window.THEME?.economy?.utilityMultipliers || [4, 10];
    const ladder = h('div', { className: 'rent-ladder' });
    ladder.appendChild(h('div', { className: 'rent-row' }, h('span', {}, '1 utility owned'), h('strong', {}, `${m[0]}× dice`)));
    ladder.appendChild(h('div', { className: 'rent-row' }, h('span', {}, '2 utilities owned'), h('strong', {}, `${m[1]}× dice`)));
    body.appendChild(ladder);
  }

  // Contextual action buttons when player has just landed here
  const actionBox = h('div', { className: 'inspector-actions' });
  const isActionStop = state.active && state.phase === 'await-action' && state.lastLanded === index && p && !p.ai;

  if (isActionStop && ['property', 'railroad', 'utility'].includes(s.type) && !owner) {
    const canAfford = p.cash >= (s.price || 0);
    actionBox.appendChild(h('button', {
      className: 'primary-button',
      disabled: !canAfford,
      onClick: () => buyProperty(index)
    }, `${window.THEME?.labels?.buyVerb || 'BUY'} FOR ${formatMoney(s.price)} →`));
    actionBox.appendChild(h('button', {
      className: 'secondary-button',
      onClick: () => auction(index)
    }, `PASS · ${window.THEME?.labels?.auctionVerb || 'AUCTION'}`));
  } else if (isActionStop) {
    actionBox.appendChild(h('button', {
      className: 'primary-button',
      onClick: () => finishAction()
    }, `${window.THEME?.labels?.continueVerb || 'CONTINUE'} →`));
  } else if (owner && p && owner.id === p.id && !p.ai && s.type === 'property' && ownsColorSet(p, s.color) && (s.houses || 0) < 5) {
    const cost = getHouseCost(s);
    actionBox.appendChild(h('button', {
      className: 'primary-button',
      disabled: p.cash < cost,
      onClick: () => buildHouse(index)
    }, `BUILD ${(s.houses || 0) === 4 ? 'HOTEL' : 'HOUSE'} · ${formatMoney(cost)}`));
  }

  if (actionBox.children.length) body.appendChild(actionBox);
  card.appendChild(body);
  container.appendChild(card);
}
