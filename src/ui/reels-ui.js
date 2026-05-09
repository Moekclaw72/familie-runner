import { randomSymbol } from '../data/symbols.js';

// currentGrid[reelIndex] = { top, mid, bot }
const currentGrid = [
  { top: null, mid: null, bot: null },
  { top: null, mid: null, bot: null },
  { top: null, mid: null, bot: null },
];

function symbolMarkup(symbol) {
  if (!symbol) return `<div class="symbol-card empty"><span>?</span></div>`;
  if (symbol.type === 'joker') {
    return `
      <div class="symbol-card joker">
        <span class="joker-big">?</span>
        <span class="symbol-name">CRISS-CROSS</span>
      </div>
    `;
  }
  return `
    <div class="symbol-card ${symbol.tier}">
      <img src="${symbol.image}" alt="${symbol.name}">
      <span class="symbol-name">${symbol.name}</span>
    </div>
  `;
}

function reelHTML(index, slot) {
  return `
    <div class="reel-slot top-slot" id="reelSlot${index}-top">${symbolMarkup(slot.top)}</div>
    <div class="reel-slot mid-slot" id="reelSlot${index}-mid">${symbolMarkup(slot.mid)}</div>
    <div class="reel-slot bot-slot" id="reelSlot${index}-bot">${symbolMarkup(slot.bot)}</div>
  `;
}

export function renderReelsPanel(reels) {
  const initialSlots = reels.map((mid, index) => {
    const top = randomSymbol();
    const bot = randomSymbol();
    currentGrid[index] = { top, mid, bot };
    return { top, mid, bot };
  });

  return `
    <section class="lower-panel" id="lowerPanel">
      <div class="reel-stage">
        <div class="win-line" id="winLine"></div>
        <svg class="kk-svg" id="kkSvg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <line class="kk-line" id="kkLine1" x1="20%" y1="18.5%" x2="80%" y2="81.5%"/>
          <line class="kk-line" id="kkLine2" x1="20%" y1="81.5%" x2="80%" y2="18.5%"/>
        </svg>
        ${[0, 1, 2].map((index) => `
          <div class="reel-shell" id="reelShell${index}">
            <div class="reel-track" id="reel${index}">
              ${reelHTML(index, initialSlots[index])}
            </div>
          </div>
        `).join('')}
      </div>
      <div class="hold-row">
        ${[0, 1, 2].map((index) => `<button class="hold-button" data-hold="${index}" type="button">HOLD ${index + 1}</button>`).join('')}
      </div>
      <div class="hold-cancel-row">
        <button class="hold-cancel-button" data-action="annuleer-hold" type="button" id="annuleerHoldBtn">HOLD WISSEN</button>
      </div>
    </section>
  `;
}

export function getReelGrid() {
  return currentGrid.map((slot) => ({ ...slot }));
}

// Called during spinning ticks — only updates the mid slot visually
export function tickReel(index, symbol) {
  const midNode = document.getElementById(`reelSlot${index}-mid`);
  if (midNode) midNode.innerHTML = symbolMarkup(symbol);
}

// Called when a reel stops — commits the full slot to the grid and DOM
export function updateReel(index, slot) {
  const topNode = document.getElementById(`reelSlot${index}-top`);
  const midNode = document.getElementById(`reelSlot${index}-mid`);
  const botNode = document.getElementById(`reelSlot${index}-bot`);
  if (!midNode) return;

  currentGrid[index] = { top: slot.top, mid: slot.mid, bot: slot.bot };

  if (topNode) topNode.innerHTML = symbolMarkup(slot.top);
  midNode.innerHTML = symbolMarkup(slot.mid);
  if (botNode) botNode.innerHTML = symbolMarkup(slot.bot);
}

export function setReelSpinning(index, active) {
  document.getElementById(`reelShell${index}`)?.classList.toggle('spinning', active);
}

export function setHoldActive(index, active, disabled = false) {
  const button = document.querySelector(`[data-hold="${index}"]`);
  if (!button) return;
  button.classList.toggle('active', active);
  button.disabled = disabled;
}

export function setAllHolds(holds, disabled = false) {
  holds.forEach((active, index) => setHoldActive(index, active, disabled));
}

export function setWinLine(state) {
  const line = document.getElementById('winLine');
  if (!line) return;
  line.classList.remove('hit', 'miss');
  if (state) {
    void line.offsetWidth;
    line.classList.add(state);
  }
}

export function setKrisKrasWin(lineId) {
  const line1 = document.getElementById('kkLine1');
  const line2 = document.getElementById('kkLine2');
  if (!line1 || !line2) return;
  line1.classList.remove('hit');
  line2.classList.remove('hit');
  if (!lineId) return;
  if (lineId === 'kk1' || lineId === 'both') {
    void line1.getBoundingClientRect();
    line1.classList.add('hit');
  }
  if (lineId === 'kk2' || lineId === 'both') {
    void line2.getBoundingClientRect();
    line2.classList.add('hit');
  }
}
