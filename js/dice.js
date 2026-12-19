/* ============================================================================
 *  3D PIP DICE & TUMBLING ANIMATION (js/dice.js)
 * ============================================================================ */
const PIP_PATTERNS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8]
};

function rollDice() {
  return [window.DOM.randomInt(1, 6), window.DOM.randomInt(1, 6)];
}

function createDieElement(value, classes = '') {
  const { h } = window.DOM;
  const active = PIP_PATTERNS[value] || PIP_PATTERNS[1];
  const dots = [];
  for (let i = 0; i < 9; i++) {
    dots.push(h('span', { className: `pip-dot ${active.includes(i) ? 'on' : ''}` }));
  }
  return h('div', { className: `pip-die ${classes}`.trim(), 'aria-label': `Die showing ${value}` }, dots);
}

function renderDiceArena(values, statusText, classes = '') {
  const { h, clear } = window.DOM;
  const arena = document.getElementById('dice-arena');
  if (!arena) return;
  clear(arena);
  const pair = h('div', { className: 'dice-pair' },
    createDieElement(values[0], classes),
    createDieElement(values[1], classes)
  );
  arena.appendChild(pair);
  if (statusText) {
    arena.appendChild(h('div', { className: 'dice-arena-status' }, statusText));
  }
}

/** Tumbling animation before revealing the final roll. */
function animateDiceRoll(finalDice) {
  return new Promise((resolve) => {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDouble = finalDice[0] === finalDice[1];
    const total = finalDice[0] + finalDice[1];

    if (reduced) {
      renderDiceArena(finalDice, `${finalDice[0]} + ${finalDice[1]} = ${total}${isDouble ? ' · DOUBLE!' : ''}`, isDouble ? 'landed doubles' : 'landed');
      window.Sound.play(isDouble ? 'doubles' : 'diceLand');
      resolve();
      return;
    }

    let ticks = 0;
    const totalTicks = 8;
    const timer = setInterval(() => {
      ticks++;
      if (ticks < totalTicks) {
        const fake = [window.DOM.randomInt(1, 6), window.DOM.randomInt(1, 6)];
        renderDiceArena(fake, 'ROLLING...', 'tumbling');
        window.Sound.play('diceTick');
      } else {
        clearInterval(timer);
        const label = isDouble
          ? `${total} · DOUBLES!`
          : `${finalDice[0]} + ${finalDice[1]} = ${total}`;
        renderDiceArena(finalDice, label, isDouble ? 'landed doubles' : 'landed');
        window.Sound.play(isDouble ? 'doubles' : 'diceLand');
        if (isDouble) {
          window.FX.burstAtElement(document.getElementById('dice-arena'), ['#ffe082', '#ffffff', '#ffb74d'], 24);
        }
        resolve();
      }
    }, 68);
  });
}
