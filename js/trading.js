/* ============================================================================
 *  PLAYER-TO-PLAYER & CPU TRADING (js/trading.js)
 * ============================================================================ */
function openTrade() {
  if (!state.active) return;
  const { h, formatMoney } = window.DOM;
  const p = state.players[state.current];
  const others = state.players.filter((x) => x !== p && !x.bankrupt);
  if (!others.length) return;

  const partnerSelect = h('select', { id: 'trade-partner' },
    others.map((x) => h('option', { value: String(x.id) }, `${x.token} ${x.name}${x.ai ? ' (CPU)' : ''} · ${formatMoney(x.cash)}`))
  );

  const cashInput = h('input', {
    id: 'trade-cash',
    type: 'number',
    min: '0',
    value: '0',
    placeholder: 'Cash offered'
  });

  const giveSelect = h('select', { id: 'trade-give' },
    h('option', { value: '' }, 'No property offered'),
    p.properties.map((idx) => h('option', { value: String(idx) }, `${window.BOARD_SPACES[idx].name} (${formatMoney(window.BOARD_SPACES[idx].price)})`))
  );

  const wantSelect = h('select', { id: 'trade-want' });

  function refreshWantOptions() {
    const targetId = Number(partnerSelect.value);
    const partner = state.players.find((x) => x.id === targetId);
    window.DOM.clear(wantSelect);
    wantSelect.appendChild(h('option', { value: '' }, 'No property requested'));
    if (partner) {
      partner.properties.forEach((idx) => {
        wantSelect.appendChild(h('option', { value: String(idx) }, `${window.BOARD_SPACES[idx].name} (${formatMoney(window.BOARD_SPACES[idx].price)})`));
      });
    }
  }
  partnerSelect.addEventListener('change', refreshWantOptions);
  refreshWantOptions();

  const sendBtn = h('button', {
    className: 'primary-button',
    onClick: () => {
      const partner = state.players.find((x) => x.id === Number(partnerSelect.value));
      const cash = window.DOM.parsePositiveInt(cashInput.value, 0, p.cash);
      const giveIdx = giveSelect.value !== '' ? Number(giveSelect.value) : null;
      const wantIdx = wantSelect.value !== '' ? Number(wantSelect.value) : null;

      if (!partner) return;
      if (cash === 0 && giveIdx === null && wantIdx === null) {
        showToast('Add cash or a property to propose a trade.');
        return;
      }

      if (partner.ai) {
        const offeredValue = cash + (giveIdx !== null ? (window.BOARD_SPACES[giveIdx]?.price || 0) : 0);
        const requestedValue = wantIdx !== null ? (window.BOARD_SPACES[wantIdx]?.price || 0) * 1.1 : 0;
        const accepts = offeredValue >= requestedValue;
        closeModal();
        if (!accepts) {
          window.Sound.play('cashOut');
          log(`${partner.name} declined ${p.name}'s trade offer.`, 'trade');
          showToast(`${partner.name} declined — try sweetening the deal!`);
          return;
        }
        executeTrade(p, partner, cash, giveIdx, wantIdx);
      } else {
        // Confirmation modal for human seat
        const desc = h('p', {},
          `${p.name} offers ${formatMoney(cash)}${giveIdx !== null ? ` + ${window.BOARD_SPACES[giveIdx].name}` : ''}` +
          `${wantIdx !== null ? ` in exchange for your ${window.BOARD_SPACES[wantIdx].name}.` : '.'}`
        );
        showModal(h('div', {},
          h('div', { className: 'modal-eyebrow' }, `OFFER FOR ${partner.name.toUpperCase()}`),
          h('h2', {}, 'Accept this trade?'),
          desc,
          h('div', { className: 'modal-buttons' },
            h('button', {
              className: 'secondary-button',
              onClick: () => {
                closeModal();
                log(`${partner.name} declined ${p.name}'s trade offer.`, 'trade');
              }
            }, 'DECLINE'),
            h('button', {
              className: 'primary-button',
              onClick: () => {
                closeModal();
                executeTrade(p, partner, cash, giveIdx, wantIdx);
              }
            }, 'ACCEPT DEAL →')
          )
        ));
      }
    }
  }, 'MAKE OFFER →');

  showModal(h('div', {},
    h('div', { className: 'modal-eyebrow' }, 'TABLE NEGOTIATION'),
    h('h2', {}, 'Propose a Trade'),
    h('p', {}, 'Swap landmarks, railways, and cash to unlock colour monopolies.'),
    h('div', { className: 'modal-field-row' },
      h('div', {}, h('label', { className: 'modal-field-label' }, 'Trade with'), partnerSelect),
      h('div', {}, h('label', { className: 'modal-field-label' }, `Cash offered (${window.THEME?.economy?.currencySymbol || '₹'})`), cashInput)
    ),
    h('div', { className: 'modal-field-row' },
      h('div', {}, h('label', { className: 'modal-field-label' }, 'You give'), giveSelect),
      h('div', {}, h('label', { className: 'modal-field-label' }, 'You receive'), wantSelect)
    ),
    h('div', { className: 'trade-hint' }, 'CPU rivals evaluate fair market value (110% of their property price).'),
    h('div', { className: 'modal-buttons' },
      h('button', { className: 'secondary-button', onClick: closeModal }, 'CANCEL'),
      sendBtn
    )
  ));
}

function executeTrade(from, to, cash, giveIdx, wantIdx) {
  if (cash > 0) {
    from.cash -= cash;
    to.cash += cash;
    window.FX.floatingCash(from.id, -cash);
    window.FX.floatingCash(to.id, cash);
  }
  if (giveIdx !== null) {
    const pos = from.properties.indexOf(giveIdx);
    if (pos !== -1) {
      from.properties.splice(pos, 1);
      to.properties.push(giveIdx);
    }
  }
  if (wantIdx !== null) {
    const pos = to.properties.indexOf(wantIdx);
    if (pos !== -1) {
      to.properties.splice(pos, 1);
      from.properties.push(wantIdx);
    }
  }
  window.Sound.play('buy');
  log(`${to.name} accepted ${from.name}'s trade!`, 'trade');
  showToast('Trade completed!');
  checkMonopolyCelebrate(from, wantIdx);
  checkMonopolyCelebrate(to, giveIdx);
  renderPlayers();
  renderOwned();
}
