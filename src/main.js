import { CHARACTERS, getCharacter, getCharactersByTier } from './data/characters.js';
import { randomSymbol } from './data/symbols.js';
import { state, setState, patchState, setMessage, addClub, spendClub, spendCredit, resetState } from './game/state.js';
import { initAudio, isMuted, setMuted, sounds, startHum } from './game/audio.js';
import { buildSpinResult, spinReels } from './game/reels.js';
import { evaluateSpin, holdMaskForWin } from './game/engine.js';
import { FEATURE_COST, canStartFeature } from './game/feature.js';
import { renderUpperPanel, pulseFeatureLights, setClubRingActive } from './ui/upper-panel.js';
import {
  renderReelsPanel,
  setAllHolds,
  setReelSpinning,
  setWinLine,
  setKrisKrasWin,
  tickReel,
  updateReel,
  getReelGrid,
} from './ui/reels-ui.js';
import { renderControls, setControlState, updateStatus } from './ui/controls.js';
import { animateMeter, updateMeter } from './ui/meters.js';
import {
  closePopup,
  renderPopupRoot,
  showBesBonus,
  showBonusPopup,
  showIntro,
  showJackpotPopup,
  showMysteryPopup,
  showPrizeToast,
} from './ui/popups.js';

const app = document.getElementById('app');
let cancelSpin = null;

function boot() {
  patchState({
    reels: [randomSymbol(), randomSymbol(), randomSymbol()],
    debug: new URLSearchParams(window.location.search).has('debug'),
  });
  renderApp();
  bindEvents();
  updateEverything();
  showIntro(() => {
    initAudio();
    startHum();
    sounds.click();
    closePopup();
    patchState({ mode: 'idle', lastMessage: 'Druk op START voor een draai' });
    updateEverything();
  });
}

function renderApp() {
  app.innerHTML = `
    <main class="cabinet" id="cabinet">
      <header class="marquee">
        <div class="title">FAMILIE RUNNER</div>
        <div class="title-sub">FAMILIE ARCADE - GEEN ECHT GELD</div>
      </header>
      ${renderUpperPanel()}
      ${renderReelsPanel(state.reels)}
      ${renderControls(state)}
      ${renderDebugPanel()}
    </main>
    ${renderPopupRoot()}
  `;
}

function renderDebugPanel() {
  return `
    <aside class="debug-panel ${state.debug ? 'show' : ''}" id="debugPanel">
      <strong>DEBUG</strong>
      <button data-debug="stich" type="button">Force 3x Stich (200)</button>
      <button data-debug="bella" type="button">Force 3x Bella (100)</button>
      <button data-debug="mystery" type="button">Force Mysterie (Moek)</button>
      <button data-debug="high" type="button">Force High win</button>
      <button data-debug="bes" type="button">Force Bes op rol 1 (0/4)</button>
      <button data-debug="club" type="button">+100 Winbank</button>
      <button data-debug="reset" type="button">Reset game</button>
    </aside>
  `;
}

function bindEvents() {
  app.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    initAudio();
    startHum();
    sounds.click();

    if (button.dataset.action) handleAction(button.dataset.action);
    if (button.dataset.hold) toggleHold(Number(button.dataset.hold));
    if (button.dataset.debug) handleDebug(button.dataset.debug);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'd') return;
    setState('debug', !state.debug);
    document.getElementById('debugPanel')?.classList.toggle('show', state.debug);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setMuted(true);
    else setMuted(state.muted);
  });
}

function handleAction(action) {
  if (action === 'start') startBaseSpin();
  if (action === 'feature') startFeatureSpin();
  if (action === 'annuleer-hold') annuleerHold();
  if (action === 'mute') {
    const next = !isMuted();
    setMuted(next);
    setState('muted', next);
    updateEverything();
  }
}

function startBaseSpin() {
  if (state.mode !== 'idle') return;
  if (!spendCredit(1)) {
    setMessage('Geen credits meer');
    updateEverything();
    return;
  }
  setMessage('Rollen draaien...');
  beginSpin({ feature: false, holds: [...state.holds] });
}

function startFeatureSpin() {
  if (state.mode !== 'idle' || !canStartFeature(state.club)) return;
  spendClub(FEATURE_COST);
  sounds.feature();
  pulseFeatureLights('feature');
  setMessage('BONUSSPEL: lage symbolen zijn wild');
  beginSpin({ feature: true, holds: [false, false, false] });
}

function annuleerHold() {
  if (state.mode !== 'idle') return;
  if (!state.holds.some(Boolean)) return;
  patchState({ holds: [false, false, false] });
  updateEverything();
}

function beginSpin({ feature, holds }) {
  closePopup();
  cancelSpin?.();
  const mode = feature ? 'feature-spinning' : 'spinning';
  const result = buildSpinResult({
    current: state.reels,
    holds,
    forced: state.forcedResult,
  });
  patchState({
    mode,
    forcedResult: null,
    holds: feature ? [false, false, false] : holds,
    pendingWin: null,
    round: state.round + 1,
  });
  setClubRingActive(feature);
  document.getElementById('cabinet')?.classList.toggle('feature-mode', feature);
  setWinLine(null);
  setKrisKrasWin(null);
  setAllHolds(state.holds, true);
  [0, 1, 2].forEach((index) => setReelSpinning(index, true));

  cancelSpin = spinReels({
    result,
    current: state.reels,
    holds: feature ? [false, false, false] : holds,
    onTick: (index, symbol, held) => {
      tickReel(index, symbol);
      if (!held) sounds.reelTick();
    },
    onStop: (index, slot) => {
      updateReel(index, slot);
      setReelSpinning(index, false);
      sounds.reelStop();
    },
    onDone: (slots) => finishSpin(slots, feature),
  });
}

function finishSpin(slots, feature) {
  const symbols = slots.map((s) => s.mid);
  const grid = getReelGrid();
  const win = evaluateSpin(symbols, grid, { feature });
  const stats = {
    ...state.stats,
    spins: state.stats.spins + 1,
    wins: state.stats.wins + (win ? 1 : 0),
    jackpots: state.stats.jackpots + (win?.kind === 'jackpot' ? 1 : 0),
  };
  patchState({
    reels: symbols,
    stats,
    mode: 'idle',
    holds: win && !feature ? holdMaskForWin(symbols, win) : [false, false, false],
  });
  setAllHolds(state.holds, feature);
  setClubRingActive(false);
  document.getElementById('cabinet')?.classList.toggle('feature-mode', false);

  if (!win) {
    setWinLine('miss');
    setKrisKrasWin(null);
    sounds.lose();
    setMessage(feature ? 'Geen bonus' : 'Geen prijs');
    updateEverything();
    const gotBes = checkBesBonus(symbols);
    if (!gotBes) maybeBonus();
    return;
  }

  // Route win-line visual
  const isKrisKras = win.winLine === 'kk1' || win.winLine === 'kk2';
  setWinLine(isKrisKras ? null : 'hit');
  setKrisKrasWin(isKrisKras ? win.winLine : null);

  if (feature) {
    addClub(win.amount);
    sounds.win();
    pulseFeatureLights('feature');
    setMessage(`${win.title}: +${win.amount} naar Winbank`);
    updateEverything();
    showPrizeToast(win.title, win.symbols, win.amount);
    return;
  }

  if (win.kind === 'jackpot' || win.kind === 'jackpot2') {
    sounds.jackpot();
    addClub(win.amount);
    setMessage(`${win.title} naar Winbank!`);
    updateEverything();
    document.getElementById('cabinet')?.classList.add('jackpot-shake');
    window.setTimeout(() => document.getElementById('cabinet')?.classList.remove('jackpot-shake'), 1200);
    showJackpotPopup(win, () => {
      closePopup();
      setMessage('Jackpot verzameld in Winbank');
      updateEverything();
    });
    return;
  }

  if (win.kind === 'mystery') {
    sounds.jackpot();
    addClub(win.amount);
    setMessage(`MYSTERIE PRIJS! +${win.amount} naar Winbank`);
    updateEverything();
    document.getElementById('cabinet')?.classList.add('jackpot-shake');
    window.setTimeout(() => document.getElementById('cabinet')?.classList.remove('jackpot-shake'), 1200);
    showMysteryPopup(win.symbols, win.amount, () => {
      closePopup();
      setMessage('Mysterie prijs verzameld in Winbank');
      updateEverything();
    });
    return;
  }

  // Regular win: direct to winbank, show brief toast
  const before = state.club;
  addClub(win.amount);
  sounds.win();
  const lineLabel = isKrisKras ? ' (kris-kras)' : '';
  setMessage(`${win.title}${lineLabel}: +${win.amount} naar Winbank`);
  updateEverything();
  animateMeter('clubMeterDisplay', before, state.club);
  showPrizeToast(win.title, win.symbols, win.amount);
}

// 0/4 mechanic: loek (bes) on left reel = 25% chance of 4 free credits
function checkBesBonus(symbols) {
  if (symbols[0]?.id !== 'loek') return false;
  if (Math.random() >= 0.25) return false;
  patchState({ credit: state.credit + 4 });
  sounds.collect();
  setMessage('0 OF 4! LOEK GEEFT 4 GRATIS CREDITS!');
  updateMeter('creditDisplay', state.credit);
  showBesBonus(() => setMessage('Druk op START voor een draai'));
  return true;
}

function toggleHold(index) {
  if (state.mode !== 'idle' || !state.reels[index]) return;
  if (state.holds[index]) return; // eenmaal ingedrukt = niet meer terug
  const holds = [...state.holds];
  holds[index] = true;
  patchState({ holds });
  sounds.click();
  updateEverything();
}

function maybeBonus() {
  if (Math.random() > 0.08) return;
  setState('bonus', state.bonus + 1);
  sounds.dogBonus();
  updateEverything();
  showBonusPopup(() => setMessage('Druk op START voor een draai'));
}

function handleDebug(action) {
  if (action === 'stich') {
    const s = { type: 'character', ...getCharacter('stich') };
    setState('forcedResult', [s, s, s]);
    setMessage('Debug: 3x Stich (jackpot 200)');
  }
  if (action === 'bella') {
    const s = { type: 'character', ...getCharacter('bella') };
    setState('forcedResult', [s, s, s]);
    setMessage('Debug: 3x Bella (100)');
  }
  if (action === 'mystery') {
    const s = { type: 'character', ...getCharacter('moek') };
    setState('forcedResult', [s, s, s]);
    setMessage('Debug: 3x Moek (mysterie prijs)');
  }
  if (action === 'high') {
    const s = { type: 'character', ...getCharactersByTier('high')[0] };
    setState('forcedResult', [s, s, s]);
    setMessage('Debug: High win');
  }
  if (action === 'bes') {
    const loek = { type: 'character', ...getCharacter('loek') };
    setState('forcedResult', [loek, randomSymbol(), randomSymbol()]);
    setMessage('Debug: Bes op rol 1 (0/4 kans)');
  }
  if (action === 'club') {
    addClub(100);
    setMessage('Debug: +100 Winbank');
  }
  if (action === 'reset') {
    resetState();
    const freshSlots = [0, 1, 2].map(() => ({
      mid: randomSymbol(),
      top: randomSymbol(),
      bot: randomSymbol(),
    }));
    patchState({ reels: freshSlots.map((s) => s.mid), mode: 'idle', debug: true });
    [0, 1, 2].forEach((index) => updateReel(index, freshSlots[index]));
    closePopup();
    setMessage('Debug: reset klaar');
  }
  updateEverything();
}

function updateEverything() {
  updateMeter('creditDisplay', state.credit);
  updateMeter('roundDisplay', state.round);
  updateMeter('bonusDisplay', state.bonus);
  updateMeter('clubMeterDisplay', state.club);
  updateStatus(state.lastMessage);
  setAllHolds(state.holds, state.mode !== 'idle');
  setControlState(state);
  document.getElementById('debugPanel')?.classList.toggle('show', state.debug);
}

console.log(`Familie Runner boot: ${CHARACTERS.length} familiebeelden geladen`);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
