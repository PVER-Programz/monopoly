/* ============================================================================
 *  MAIN GAME LOOP, SETUP SCREEN & THEME LAB (js/game.js)
 * ============================================================================ */
let state = {
  players: [],
  current: 0,
  round: 1,
  active: false,
  phase: 'setup',
  lastLanded: null,
  lastRollTotal: 0,
  doublesStreak: 0,
  bonusRollPending: false,
  log: [],
  stats: { turns: 0, propertiesBought: 0, housesBuilt: 0 }
};

let setupSeats = [];

document.addEventListener('DOMContentLoaded', () => {
  window.ThemeManager.loadInitialTheme();
  window.FX.spawnAmbientMotes();
  initSetupSeats(3);
  renderSetupControls();
  renderBoard();
  renderDiceArena([3, 5], 'READY TO ROLL');
  bindGlobalEvents();
  refreshSoundButton();
  renderContinueButton();
});

function initSetupSeats(count) {
  const chars = window.CHARACTERS || [];
  setupSeats = Array.from({ length: count }, (_, i) => ({
    name: i === 0 ? 'You' : (chars[i]?.aiNames?.[0] || `Player ${i + 1}`),
    type: i === 0 ? 'human' : 'ai',
    charIndex: i % Math.max(1, chars.length)
  }));
}

function bindGlobalEvents() {
  const byId = (id) => document.getElementById(id);

  byId('count-minus').addEventListener('click', () => {
    if (setupSeats.length <= 2) return;
    setupSeats.pop();
    window.Sound.play('click');
    renderSetupControls();
  });

  byId('count-plus').addEventListener('click', () => {
    if (setupSeats.length >= 4) return;
    const i = setupSeats.length;
    const chars = window.CHARACTERS || [];
    const used = new Set(setupSeats.map((s) => s.charIndex));
    let nextChar = 0;
    for (let k = 0; k < chars.length; k++) {
      if (!used.has(k)) { nextChar = k; break; }
    }
    setupSeats.push({
      name: chars[nextChar]?.aiNames?.[0] || `Player ${i + 1}`,
      type: 'ai',
      charIndex: nextChar
    });
    window.Sound.play('click');
    renderSetupControls();
  });

  byId('start-game').addEventListener('click', startGame);
  byId('roll-button').addEventListener('click', takeTurn);
  byId('trade-button').addEventListener('click', openTrade);
  byId('save-button').addEventListener('click', saveGame);
  byId('new-game-button').addEventListener('click', confirmNewGame);
  byId('help-button').addEventListener('click', showHelp);
  byId('theme-lab-button').addEventListener('click', openThemeLab);

  byId('sound-toggle').addEventListener('click', () => {
    const on = window.Sound.toggle();
    refreshSoundButton();
    showToast(on ? 'Sound effects on' : 'Sound effects muted');
  });

  byId('modal-close').addEventListener('click', closeModal);
  byId('modal-layer').addEventListener('click', (e) => {
    if (e.target.id === 'modal-layer') closeModal();
  });

  // Keyboard shortcuts: Space/Enter rolls dice; Esc closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!byId('modal-layer').classList.contains('hidden')) closeModal();
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if ((e.code === 'Space' || e.key === 'Enter') && state.active) {
      if (!byId('modal-layer').classList.contains('hidden')) return;
      const p = state.players[state.current];
      if (p && !p.ai && state.phase === 'await-roll') {
        e.preventDefault();
        takeTurn();
      }
    }
  });
}

function refreshSoundButton() {
  const btn = document.getElementById('sound-toggle');
  if (!btn) return;
  const on = window.Sound.isEnabled();
  btn.textContent = on ? '🔊' : '🔇';
  btn.classList.toggle('active', on);
  btn.setAttribute('aria-label', on ? 'Mute sound' : 'Unmute sound');
}

function renderSetupControls() {
  const { h, clear } = window.DOM;
  const countEl = document.getElementById('player-count');
  if (countEl) countEl.textContent = String(setupSeats.length);

  const list = document.getElementById('player-configs');
  if (!list) return;
  clear(list);

  const chars = window.CHARACTERS || [];
  setupSeats.forEach((seat, idx) => {
    const ch = chars[seat.charIndex % chars.length] || chars[0];
    const cycleBtn = h('button', {
      type: 'button',
      className: 'char-cycle-btn',
      title: 'Click to change character',
      style: {
        background: `linear-gradient(145deg, ${ch.accent}, ${ch.color})`
      },
      onClick: () => {
        seat.charIndex = (seat.charIndex + 1) % chars.length;
        window.Sound.play('click');
        renderSetupControls();
      }
    },
      ch.image ? h('img', { src: ch.image, alt: ch.name }) : ch.icon,
      h('span', { className: 'char-cycle-hint' }, '↻')
    );

    const nameInput = h('input', {
      type: 'text',
      maxlength: '18',
      value: seat.name,
      'aria-label': `Player ${idx + 1} name`,
      onInput: (e) => { seat.name = e.target.value; }
    });

    const typeSelect = h('select', {
      'aria-label': `Player ${idx + 1} control`,
      onChange: (e) => { seat.type = e.target.value; }
    },
      h('option', { value: 'human', selected: seat.type === 'human' }, 'Human'),
      h('option', { value: 'ai', selected: seat.type === 'ai' }, 'Computer')
    );

    list.appendChild(h('div', { className: 'player-config-row' },
      cycleBtn,
      h('div', { className: 'player-config-meta' },
        nameInput,
        h('span', { className: 'char-sublabel' }, `${ch.name} · ${ch.tagline}`)
      ),
      typeSelect
    ));
  });
}

function renderContinueButton() {
  const existing = document.getElementById('continue-save-btn');
  if (existing) existing.remove();
  const saved = loadSavedGame();
  if (!saved) return;

  const btn = window.DOM.h('button', {
    id: 'continue-save-btn',
    className: 'secondary-button continue-button',
    onClick: () => {
      window.BOARD_SPACES.forEach((s, i) => {
        if (saved.houses && saved.houses[i]) s.houses = saved.houses[i];
        else delete s.houses;
      });
      state = {
        players: saved.players,
        current: saved.current || 0,
        round: saved.round || 1,
        active: true,
        phase: 'await-roll',
        lastLanded: null,
        lastRollTotal: 0,
        doublesStreak: 0,
        bonusRollPending: false,
        log: saved.log || [],
        stats: saved.stats || { turns: 0, propertiesBought: 0, housesBuilt: 0 }
      };
      enterGameScreen();
      const logBox = document.getElementById('game-log');
      window.DOM.clear(logBox);
      state.log.slice(-12).forEach((entry) => appendLog(entry.text || entry, entry.kind || ''));
      showSpaceInfo(state.players[state.current]?.position ?? 0);
      showToast('Welcome back! Game resumed.');
      scheduleAI();
    }
  }, `▶ CONTINUE SAVED GAME (Round ${saved.round || 1})`);

  document.querySelector('.setup-card')?.appendChild(btn);
}

function startGame() {
  if (setupSeats.every((s) => s.type === 'ai')) {
    showToast('Include at least one Human player!');
    return;
  }
  window.Sound.play('doubles');
  window.BOARD_SPACES.forEach((s) => delete s.houses);

  state = {
    players: makePlayers(setupSeats),
    current: 0,
    round: 1,
    active: true,
    phase: 'await-roll',
    lastLanded: null,
    lastRollTotal: 0,
    doublesStreak: 0,
    bonusRollPending: false,
    log: [],
    stats: { turns: 0, propertiesBought: 0, housesBuilt: 0 }
  };

  enterGameScreen();
  const logBox = document.getElementById('game-log');
  window.DOM.clear(logBox);
  log(`Game on! Everyone begins with ${window.DOM.formatMoney(window.THEME?.economy?.startingCash || 1500)}.`, 'buy');
  renderDiceArena([6, 6], 'LET’S ROLL');
  showSpaceInfo(0);
  window.FX.confetti();
  scheduleAI();
}

function enterGameScreen() {
  document.getElementById('setup-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  const statusEl = document.getElementById('save-status');
  if (statusEl) statusEl.textContent = 'Game live';
  renderBoard();
  renderPlayers();
  renderOwned();
  updateControls();
}

function updateControls() {
  const rollBtn = document.getElementById('roll-button');
  const p = state.players[state.current];
  if (rollBtn) {
    rollBtn.disabled = !state.active || state.phase !== 'await-roll' || !p || p.ai;
    const txt = document.getElementById('roll-button-text');
    if (txt) {
      txt.textContent = state.phase === 'moving'
        ? 'MOVING...'
        : (p && p.jail > 0 && !p.ai ? 'ROLL FOR DOUBLES' : (window.THEME?.labels?.rollButton || 'ROLL DICE'));
    }
  }

  // Jail quick actions for human players
  const jailBox = document.getElementById('jail-actions');
  if (jailBox) {
    window.DOM.clear(jailBox);
    if (state.active && state.phase === 'await-roll' && p && !p.ai && p.jail > 0) {
      const fine = window.THEME?.economy?.jailFine || 50;
      if (p.bailCards > 0) {
        jailBox.appendChild(window.DOM.h('button', {
          className: 'secondary-button',
          onClick: () => {
            p.bailCards--;
            p.jail = 0;
            window.Sound.play('doubles');
            log(`${p.name} used a free pass and stepped out!`, 'jail');
            renderPlayers();
            updateControls();
          }
        }, '🕊 USE FREE PASS'));
      }
      jailBox.appendChild(window.DOM.h('button', {
        className: 'secondary-button',
        disabled: p.cash < fine,
        onClick: () => {
          transfer(p, null, fine, 'bail fine');
          p.jail = 0;
          renderPlayers();
          updateControls();
        }
      }, `PAY ${window.DOM.formatMoney(fine)} FINE`));
    }
  }
}

async function takeTurn() {
  if (!state.active || state.phase !== 'await-roll') return;
  const p = state.players[state.current];
  if (!p || p.bankrupt) return;

  const rollBtn = document.getElementById('roll-button');
  state.phase = 'moving';
  state.stats.turns++;
  if (rollBtn) {
    rollBtn.classList.add('rolling');
    rollBtn.disabled = true;
  }
  updateControls();

  const dice = rollDice();
  const total = dice[0] + dice[1];
  const isDouble = dice[0] === dice[1];
  state.lastRollTotal = total;

  await animateDiceRoll(dice);
  if (rollBtn) rollBtn.classList.remove('rolling');

  log(`${p.name} rolled ${dice[0]} + ${dice[1]} (${total})${isDouble ? ' — DOUBLES!' : ''}.`);

  // Handle Jail state
  if (p.jail > 0) {
    if (isDouble) {
      p.jail = 0;
      state.doublesStreak = 0;
      state.bonusRollPending = false;
      window.FX.banner('FREE ON DOUBLES!');
      log(`${p.name} rolled doubles and walked right out!`, 'jail');
    } else {
      p.jail--;
      if (p.jail > 0) {
        log(`${p.name} stays in the visiting room (${p.jail} turn${p.jail === 1 ? '' : 's'} left).`, 'jail');
        state.bonusRollPending = false;
        advancePlayer();
        return;
      }
      const fine = window.THEME?.economy?.jailFine || 50;
      transfer(p, null, fine, 'jail exit fine');
      if (!state.active || p.bankrupt) return;
      log(`${p.name} paid ${window.DOM.formatMoney(fine)} and left the visiting room.`, 'jail');
    }
  } else if (isDouble) {
    state.doublesStreak++;
    const limit = window.THEME?.economy?.doublesToJail || 3;
    if (state.doublesStreak >= limit) {
      window.FX.banner('3× DOUBLES! JAIL!');
      sendToJail(p);
      state.doublesStreak = 0;
      state.bonusRollPending = false;
      advancePlayer();
      return;
    }
    state.bonusRollPending = true;
    window.FX.banner(window.THEME?.labels?.doublesBadge || 'DOUBLES! ROLL AGAIN');
  } else {
    state.doublesStreak = 0;
    state.bonusRollPending = false;
  }

  const passedStart = await hopPlayerBySteps(p, total);
  await resolveLanding(p, passedStart, total);
}

async function resolveLanding(p, passedStart, rollTotal = 0) {
  if (!state.active || p.bankrupt) return;

  if (passedStart) {
    const bonus = window.THEME?.economy?.passGoBonus || 200;
    transfer(null, p, bonus, window.THEME?.labels?.passGoToast || 'Passed Start');
    window.FX.burstAtElement(document.querySelector('.board-space[data-index="0"]'), ['#ffe082', '#4ae3a8', '#fff'], 22);
  }

  const idx = p.position;
  state.lastLanded = idx;
  const s = window.BOARD_SPACES[idx];
  renderPlayers();
  renderOwned();
  showSpaceInfo(idx);
  log(`${p.name} landed on ${s.name}.`);

  if (s.type === 'property' || s.type === 'railroad' || s.type === 'utility') {
    const owner = ownerOf(idx);
    if (owner === p) {
      finishAction();
      return;
    }
    if (owner) {
      const rent = getRent(idx, rollTotal);
      transfer(p, owner, rent, `rent at ${s.name}`);
      finishAction();
      return;
    }
    state.phase = 'await-action';
    renderPlayers();
    showSpaceInfo(idx);
    updateControls();
    if (p.ai) scheduleAI();
    return;
  }

  if (s.type === 'tax') {
    transfer(p, null, s.amount || 100, s.name);
    finishAction();
    return;
  }

  if (s.type === 'chance' || s.type === 'chest') {
    state.phase = 'await-action';
    drawCard(s.type);
    return;
  }

  if (s.type === 'gojail') {
    sendToJail(p);
    finishAction();
    return;
  }

  finishAction();
}

function buyProperty(index) {
  const p = state.players[state.current];
  const s = window.BOARD_SPACES[index];
  if (!p || !s || !['property', 'railroad', 'utility'].includes(s.type) || ownerOf(index)) return;
  if (p.cash < s.price) {
    auction(index);
    return;
  }
  p.cash -= s.price;
  p.properties.push(index);
  state.stats.propertiesBought++;
  window.Sound.play('buy');
  window.FX.floatingCash(p.id, -s.price);
  popBoughtTile(index, p.color);
  log(`${p.name} bought ${s.name} for ${window.DOM.formatMoney(s.price)}!`, 'buy');
  checkMonopolyCelebrate(p, index);
  renderPlayers();
  renderOwned();
  showSpaceInfo(index);
  finishAction();
}

function checkMonopolyCelebrate(player, spaceIdx) {
  if (spaceIdx === null || spaceIdx === undefined) return;
  const s = window.BOARD_SPACES[spaceIdx];
  if (s && s.color && ownsColorSet(player, s.color)) {
    window.Sound.play('monopoly');
    window.FX.confetti();
    window.FX.banner(`${s.groupName ? s.groupName.toUpperCase() + ' ' : ''}${window.THEME?.labels?.monopolyBadge || 'MONOPOLY!'}`);
    log(`🏆 ${player.name} completed the ${s.groupName || 'colour'} monopoly! Rent doubled & building unlocked!`, 'build');
  }
}

function auction(index) {
  const { h, formatMoney } = window.DOM;
  const s = window.BOARD_SPACES[index];
  const eligible = state.players.filter((pl) => !pl.bankrupt && pl.cash >= 10);
  if (!eligible.length) { finishAction(); return; }

  let topBid = 10;
  let winner = null;
  eligible.forEach((pl) => {
    if (pl.ai && aiShouldBuy(pl, index)) {
      const bid = Math.min(pl.cash, Math.max(10, Math.floor((s.price || 60) * (0.55 + Math.random() * 0.35))));
      if (bid > topBid) { topBid = bid; winner = pl; }
    }
  });

  const humans = eligible.filter((pl) => !pl.ai);
  if (!humans.length) {
    finishAuction(winner, topBid, index);
    return;
  }

  const bidderSel = h('select', { id: 'auction-player' },
    humans.map((pl) => h('option', { value: String(pl.id) }, `${pl.token} ${pl.name} (${formatMoney(pl.cash)})`))
  );
  const bidInput = h('input', {
    id: 'auction-bid',
    type: 'number',
    min: String(topBid + 10),
    value: String(Math.min(s.price || 200, topBid + 10))
  });

  showModal(h('div', {},
    h('div', { className: 'modal-eyebrow' }, `OPEN AUCTION · ${s.name.toUpperCase()}`),
    h('h2', {}, 'Going once, going twice…'),
    h('div', { className: 'auction-bid-display' },
      h('span', {}, winner ? `TOP CPU BID BY ${winner.name.toUpperCase()}` : 'STARTING BID'),
      h('strong', {}, formatMoney(winner ? topBid : 10))
    ),
    h('div', { className: 'modal-field-row' },
      h('div', {}, h('label', { className: 'modal-field-label' }, 'Bidder'), bidderSel),
      h('div', {}, h('label', { className: 'modal-field-label' }, 'Your Bid'), bidInput)
    ),
    h('div', { className: 'modal-buttons' },
      h('button', {
        className: 'secondary-button',
        onClick: () => { closeModal(); finishAuction(winner, topBid, index); }
      }, 'PASS'),
      h('button', {
        className: 'primary-button',
        onClick: () => {
          const bidder = state.players.find((pl) => pl.id === Number(bidderSel.value));
          const amount = window.DOM.parsePositiveInt(bidInput.value, 0, bidder ? bidder.cash : 0);
          if (!bidder || amount <= topBid || amount > bidder.cash) {
            showToast(`Bid must exceed ${formatMoney(topBid)} and fit your balance.`);
            return;
          }
          closeModal();
          finishAuction(bidder, amount, index);
        }
      }, 'PLACE BID →')
    )
  ));
}

function finishAuction(winner, price, index) {
  const s = window.BOARD_SPACES[index];
  if (winner) {
    winner.cash -= price;
    winner.properties.push(index);
    state.stats.propertiesBought++;
    window.Sound.play('buy');
    window.FX.floatingCash(winner.id, -price);
    popBoughtTile(index, winner.color);
    log(`${winner.name} won ${s.name} at auction for ${window.DOM.formatMoney(price)}!`, 'buy');
    checkMonopolyCelebrate(winner, index);
  } else {
    log(`${s.name} went unsold at auction.`);
  }
  renderPlayers();
  renderOwned();
  showSpaceInfo(index);
  finishAction();
}

function finishAction() {
  if (!state.active) return;
  const p = state.players[state.current];
  if (state.bonusRollPending && p && !p.bankrupt && p.jail === 0) {
    state.bonusRollPending = false;
    state.phase = 'await-roll';
    log(`${p.name} gets a bonus roll for doubles!`, 'build');
    renderPlayers();
    updateControls();
    scheduleAI();
    return;
  }
  advancePlayer();
}

function advancePlayer() {
  if (!state.active) return;
  const prev = state.current;
  let next = prev;
  let wrapped = false;
  for (let k = 0; k < state.players.length; k++) {
    next = (next + 1) % state.players.length;
    if (next === 0) wrapped = true;
    if (!state.players[next].bankrupt) break;
  }
  if (wrapped) state.round++;
  state.current = next;
  state.phase = 'await-roll';
  state.doublesStreak = 0;
  state.bonusRollPending = false;
  renderPlayers();
  renderOwned();
  updateControls();
  scheduleAI();
}

function sendToJail(p) {
  p.position = 10;
  p.jail = window.THEME?.economy?.maxJailTurns || 3;
  state.doublesStreak = 0;
  state.bonusRollPending = false;
  window.Sound.play('jail');
  window.FX.shake();
  syncTokenPositions(false);
  log(`${p.name} was sent to the Visiting Room!`, 'jail');
  renderPlayers();
}

function confirmNewGame() {
  const { h } = window.DOM;
  showModal(h('div', {},
    h('div', { className: 'modal-eyebrow' }, 'FRESH TABLE'),
    h('h2', {}, 'Return to Lobby?'),
    h('p', {}, 'Save first if you want to resume this match later. Head back to setup?'),
    h('div', { className: 'modal-buttons' },
      h('button', { className: 'secondary-button', onClick: closeModal }, 'KEEP PLAYING'),
      h('button', {
        className: 'primary-button',
        onClick: () => {
          closeModal();
          state.active = false;
          document.getElementById('game-screen').classList.add('hidden');
          document.getElementById('setup-screen').classList.remove('hidden');
          renderContinueButton();
        }
      }, 'LOBBY →')
    )
  ));
}

function showHelp() {
  const { h } = window.DOM;
  const lines = window.THEME?.rules?.help || [];
  showModal(h('div', {},
    h('div', { className: 'modal-eyebrow' }, window.THEME?.brand?.eyebrow || 'HOW TO PLAY'),
    h('h2', {}, 'How to Play'),
    lines.map((line) => h('p', {}, line)),
    h('div', { className: 'modal-buttons' },
      h('button', { className: 'primary-button', onClick: closeModal }, 'GOT IT →')
    )
  ));
}

/** Nerd-Level Theme Lab modal for inspecting, exporting, importing, or resetting themes. */
function openThemeLab() {
  const { h } = window.DOM;
  const isCustom = window.ThemeManager.isCustomActive();
  const groupColors = Array.from(new Set(window.BOARD_SPACES.map((s) => s.color).filter(Boolean)));

  const jsonBox = h('textarea', {
    id: 'theme-json-input',
    placeholder: 'Paste a theme pack JSON here to live-preview it (max 512 KB)...',
    'aria-label': 'Theme JSON input'
  });

  const fileInput = h('input', {
    type: 'file',
    accept: 'application/json,.json',
    style: { display: 'none' },
    onChange: (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 524288) {
        showToast('Theme file must be under 512 KB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          jsonBox.value = reader.result;
          showToast('JSON loaded — click APPLY THEME!');
        }
      };
      reader.readAsText(file);
    }
  });

  const applyFromBox = () => {
    const raw = jsonBox.value.trim();
    if (!raw) { showToast('Paste or choose a theme JSON file first.'); return; }
    try {
      window.ThemeManager.importThemeJSON(raw);
      renderSetupControls();
      renderBoard();
      renderPlayers();
      renderOwned();
      window.Sound.play('monopoly');
      showToast('Custom theme applied!');
      closeModal();
    } catch (err) {
      showToast(`Invalid theme: ${err.message || 'Check JSON syntax.'}`);
    }
  };

  const exportDownload = () => {
    const text = window.ThemeManager.exportThemeJSON();
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: `${window.THEME?.id || 'monsoon-theme'}.json` });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.Sound.play('cashIn');
    showToast('Theme JSON exported!');
  };

  showModal(h('div', {},
    h('div', { className: 'modal-eyebrow' }, 'NERD MODE · ASSETS ENGINE'),
    h('h2', {}, 'Theme Lab'),
    h('p', {}, 'Every stop, colour group, playable character, card deck, SVG, and sound effect lives in assets/. Export the active bundle to tweak it, or import a custom JSON theme live.'),
    h('div', { className: 'theme-preview-grid' },
      h('div', { className: 'theme-stat-box' }, h('strong', {}, window.THEME?.id || 'default'), h('small', {}, isCustom ? 'Custom JSON override active' : 'Loaded from assets/')),
      h('div', { className: 'theme-stat-box' }, h('strong', {}, `${window.BOARD_SPACES.length} stops · ${window.CHARACTERS.length} tokens`), h('small', {}, `${window.CHANCE_CARDS.length} Chance · ${window.CHEST_CARDS.length} Chest`))
    ),
    h('div', { className: 'swatch-row', title: 'Active property group colours' },
      groupColors.map((c) => h('span', { className: 'swatch', style: { background: c } }))
    ),
    jsonBox,
    fileInput,
    h('div', { className: 'modal-buttons' },
      h('button', { className: 'secondary-button', onClick: exportDownload }, '↓ EXPORT JSON'),
      h('button', { className: 'secondary-button', onClick: () => fileInput.click() }, '↑ LOAD FILE'),
      h('button', { className: 'primary-button', onClick: applyFromBox }, 'APPLY THEME')
    ),
    isCustom ? h('div', { className: 'modal-buttons', style: { marginTop: '8px' } },
      h('button', {
        className: 'secondary-button',
        onClick: () => {
          window.ThemeManager.resetThemeToAssets();
          renderSetupControls();
          renderBoard();
          renderPlayers();
          renderOwned();
          closeModal();
          showToast('Reset to default assets/ theme.');
        }
      }, '↺ RESET TO DEFAULT ASSETS/')
    ) : null
  ), true);
}

function endGame(winner) {
  state.active = false;
  clearSavedGame();
  window.Sound.play('win');
  window.FX.confetti();
  setTimeout(() => window.FX.confetti(), 600);

  const { h, formatMoney } = window.DOM;
  const ranked = state.players.slice().sort((a, b) => getNetWorth(b) - getNetWorth(a));
  const medals = ['🥇', '🥈', '🥉', '4️⃣'];

  showModal(h('div', {},
    h('div', { className: 'modal-eyebrow' }, 'CHAMPION OF THE CIRCUIT'),
    h('h2', {}, `${winner.token} ${winner.name} Wins!`),
    h('p', {}, `${state.stats.turns} rolls · ${state.stats.propertiesBought} deeds bought · ${state.stats.housesBuilt} buildings raised`),
    h('div', { className: 'standings-list' },
      ranked.map((pl, idx) => h('div', { className: `standing-row ${idx === 0 ? 'winner' : ''}` },
        h('span', {}, medals[idx] || `#${idx + 1}`),
        h('span', { style: { fontSize: '20px' } }, pl.token),
        h('strong', {}, pl.name),
        h('span', { style: { fontWeight: '800', color: '#ffe08a' } }, formatMoney(getNetWorth(pl)))
      ))
    ),
    h('div', { className: 'modal-buttons' },
      h('button', {
        className: 'primary-button',
        onClick: () => {
          closeModal();
          document.getElementById('game-screen').classList.add('hidden');
          document.getElementById('setup-screen').classList.remove('hidden');
          renderContinueButton();
        }
      }, 'PLAY AGAIN →')
    )
  ));
}

function log(message, kind = '') {
  state.log.push({ text: message, kind });
  if (state.log.length > 40) state.log.shift();
  appendLog(message, kind);
}

function appendLog(message, kind = '') {
  const el = document.getElementById('game-log');
  if (!el) return;
  const entry = window.DOM.h('div', { className: `log-entry ${kind ? `kind-${kind}` : ''}`.trim() }, message);
  el.prepend(entry);
  while (el.children.length > 18) el.lastChild.remove();
}

function showModal(contentNode, wide = false) {
  const card = document.getElementById('modal-card');
  const content = document.getElementById('modal-content');
  if (!card || !content) return;
  card.classList.toggle('wide', Boolean(wide));
  window.DOM.clear(content);
  if (contentNode instanceof Node) content.appendChild(contentNode);
  else content.textContent = String(contentNode || '');
  document.getElementById('modal-layer').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-layer').classList.add('hidden');
}

function showToast(message) {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const t = window.DOM.h('div', { className: 'toast' }, message);
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}
