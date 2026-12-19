/* ============================================================================
 *  11×11 BOARD GEOMETRY & RENDERER (js/board.js)
 * ============================================================================ */
function boardPosition(index) {
  if (index === 0) return [10, 10, 'bottom'];
  if (index <= 9) return [10, 10 - index, 'bottom'];
  if (index === 10) return [10, 0, 'left'];
  if (index <= 19) return [20 - index, 0, 'left'];
  if (index === 20) return [0, 0, 'top'];
  if (index <= 29) return [0, index - 20, 'top'];
  if (index === 30) return [0, 10, 'right'];
  return [index - 30, 10, 'right'];
}

function renderBoard() {
  const { h, formatMoney } = window.DOM;
  const board = document.getElementById('board');
  if (!board) return;

  // Preserve center & token layer, rebuild only space tiles
  board.querySelectorAll('.board-space').forEach((node) => node.remove());

  const currSym = window.THEME?.economy?.currencySymbol || '₹';

  window.BOARD_SPACES.forEach((space, i) => {
    const [row, col, edge] = boardPosition(i);
    const isCorner = [0, 10, 20, 30].includes(i);
    const icon = space.icon || ({ property: '⌂', railroad: '🚆', utility: '⚡' }[space.type] || '');
    const displayName = space.shortName || space.name;

    const tile = h('div', {
      className: `board-space ${edge}-edge ${isCorner ? 'corner' : ''}`,
      dataset: { index: String(i) },
      title: `${space.name}${space.price ? ` · ${formatMoney(space.price)}` : ''}`,
      style: {
        gridRow: String(row + 1),
        gridColumn: String(col + 1),
        '--band': space.color || undefined
      },
      onClick: () => {
        window.Sound.play('click');
        showSpaceInfo(i);
      }
    });

    tile.appendChild(h('span', { className: 'owner-indicator' }));
    if (space.color && !isCorner) {
      tile.appendChild(h('span', { className: 'space-band' }));
    }

    const content = h('div', { className: 'space-content' });
    if (isCorner) {
      content.appendChild(h('span', { className: 'space-icon' }, icon));
      content.appendChild(h('span', { className: 'space-label' }, displayName));
      if (space.badge) {
        content.appendChild(h('span', { className: 'space-corner-badge' }, space.badge));
      } else if (i === 0) {
        content.appendChild(h('span', { className: 'space-corner-badge' }, `+${currSym}${window.THEME?.economy?.passGoBonus || 200}`));
      }
    } else {
      if (icon && space.type !== 'property') {
        content.appendChild(h('span', { className: 'space-icon' }, icon));
      }
      content.appendChild(h('span', { className: 'space-label' }, displayName));
      if (space.price) {
        content.appendChild(h('span', { className: 'space-cost' }, formatMoney(space.price)));
      } else if (space.amount) {
        content.appendChild(h('span', { className: 'space-cost' }, formatMoney(space.amount)));
      }
    }
    tile.appendChild(content);

    // Building pips row (for houses & hotels)
    const buildingRow = h('div', { className: 'building-row' });
    tile.appendChild(buildingRow);

    board.appendChild(tile);
  });

  // Ensure token floating layer stays mounted above tiles
  let tokenLayer = document.getElementById('token-layer');
  if (!tokenLayer) {
    tokenLayer = h('div', { id: 'token-layer', className: 'token-layer' });
    board.appendChild(tokenLayer);
  }

  refreshBoardDecorations();
  syncTokenPositions(true);
}

function refreshBoardDecorations() {
  const { h, clear } = window.DOM;
  const activePlayer = state.players[state.current];

  document.querySelectorAll('.board-space').forEach((el) => {
    const idx = Number(el.dataset.index);
    const space = window.BOARD_SPACES[idx];
    if (!space) return;
    const owner = ownerOf(idx);
    const ind = el.querySelector('.owner-indicator');

    if (ind) {
      ind.style.borderColor = owner ? owner.color : 'transparent';
    }
    el.classList.toggle('owned', Boolean(owner));
    el.classList.toggle('monopoly-tile', Boolean(owner && space.color && ownsColorSet(owner, space.color)));
    el.classList.toggle('current-location', Boolean(activePlayer && !activePlayer.bankrupt && activePlayer.position === idx));

    // Render 3D house/hotel pips
    const row = el.querySelector('.building-row');
    if (row) {
      clear(row);
      const level = space.houses || 0;
      if (level === 5) {
        row.appendChild(h('span', { className: 'hotel-pip', title: 'Hotel' }));
      } else {
        for (let k = 0; k < level; k++) {
          row.appendChild(h('span', { className: 'house-pip', title: `${level} house(s)` }));
        }
      }
    }
  });
}

function pingTile(index) {
  const tile = document.querySelector(`.board-space[data-index="${index}"]`);
  if (!tile) return;
  tile.classList.remove('ping');
  void tile.offsetWidth;
  tile.classList.add('ping');
  setTimeout(() => tile.classList.remove('ping'), 560);
}

function popBoughtTile(index, color) {
  const tile = document.querySelector(`.board-space[data-index="${index}"]`);
  if (!tile) return;
  tile.classList.remove('buy-pop');
  void tile.offsetWidth;
  tile.classList.add('buy-pop');
  window.FX.burstAtElement(tile, [color || '#e8b34e', '#ffe294', '#ffffff'], 20);
  setTimeout(() => tile.classList.remove('buy-pop'), 560);
}

function shakeCenterDeck(kind) {
  const el = document.getElementById(kind === 'chance' ? 'chance-deck' : 'chest-deck');
  if (!el) return;
  el.classList.remove('drawing');
  void el.offsetWidth;
  el.classList.add('drawing');
  setTimeout(() => el.classList.remove('drawing'), 460);
}

function getTileCenterPercent(index, slotIndex = 0, totalOnTile = 1) {
  const board = document.getElementById('board');
  const tile = document.querySelector(`.board-space[data-index="${index}"]`);
  if (!board || !tile) return { left: '50%', top: '50%' };

  const br = board.getBoundingClientRect();
  const tr = tile.getBoundingClientRect();
  if (!br.width || !br.height) return { left: '50%', top: '50%' };

  const offsets = [
    [0, 0],
    [-11, -8],
    [11, 8],
    [11, -8],
    [-11, 8]
  ];
  const off = totalOnTile <= 1 ? [0, 0] : (offsets[slotIndex % offsets.length] || [0, 0]);
  const cx = ((tr.left - br.left) + tr.width / 2 + off[0]) / br.width * 100;
  const cy = ((tr.top - br.top) + tr.height / 2 + off[1]) / br.height * 100;
  return { left: `${cx}%`, top: `${cy}%` };
}

window.addEventListener('resize', () => {
  if (typeof syncTokenPositions === 'function') syncTokenPositions(true);
});
