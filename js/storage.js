/* ============================================================================
 *  LOCAL STORAGE PERSISTENCE (js/storage.js)
 * ============================================================================ */
const SAVE_KEY = 'monsoon-millionaires-save-v2';

function saveGame() {
  if (!state.active) return;
  try {
    const payload = {
      version: 2,
      round: state.round,
      current: state.current,
      players: state.players,
      log: state.log.slice(-30),
      houses: window.BOARD_SPACES.map((s) => s.houses || 0),
      stats: state.stats
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    window.Sound.play('click');
    showToast('Game saved on this device!');
    const el = document.getElementById('save-status');
    if (el) el.textContent = 'Saved just now';
  } catch {
    showToast('Save unavailable in this browser.');
  }
}

function loadSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !Array.isArray(s.players) || s.players.length < 2) return null;
    return s;
  } catch {
    return null;
  }
}

function clearSavedGame() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}
