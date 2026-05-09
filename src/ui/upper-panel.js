import { getCharactersByTier, getCharacter } from '../data/characters.js';

function smallFace(character) {
  return `<span class="price-face"><img src="${character.image}" alt="${character.name}"></span>`;
}

export function renderUpperPanel() {
  const stich    = getCharacter('stich');
  const bella    = getCharacter('bella');
  const moek     = getCharacter('moek');
  const high     = getCharactersByTier('high');
  const mid      = getCharactersByTier('mid');
  const loek     = getCharacter('loek');

  const left  = [stich, bella, moek, high[0], high[1]];
  const right = [high[2], ...mid, loek];

  function prizeLabel(c) {
    if (c.tier === 'jackpot')  return '200';
    if (c.tier === 'jackpot2') return '100';
    if (c.tier === 'krisKras') return '20';
    if (c.tier === 'high')     return '50 / 10';
    if (c.tier === 'mid')      return '20 / 5';
    return '8 / 0-4';
  }

  return `
    <section class="upper-panel" id="upperPanel">
      <div class="price-board price-board-left">
        <div class="price-title">PRIJZEN</div>
        ${left.map((c) => `
          <div class="price-row">
            ${smallFace(c)}
            <span>${c.name}</span>
            <b>${prizeLabel(c)}</b>
          </div>
        `).join('')}
      </div>

      <div class="club-meter-ring" id="clubRing">
        ${Array.from({ length: 18 }, (_, i) => `<span class="ring-light ring-light-${i}"></span>`).join('')}
        <div class="club-meter-core">
          <span class="club-label">WINBANK</span>
          <span class="club-value led-display" id="clubMeterDisplay">000</span>
          <span class="club-max">MAX 200</span>
          <div class="feature-grid" id="featureGrid">
            ${Array.from({ length: 9 }, (_, i) => `<span class="feature-dot" data-dot="${i}"></span>`).join('')}
          </div>
        </div>
      </div>

      <div class="price-board price-board-right">
        <div class="price-title">KRIS-KRAS</div>
        ${right.map((c) => `
          <div class="price-row">
            ${smallFace(c)}
            <span>${c.name}</span>
            <b>${prizeLabel(c)}</b>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

export function setClubRingActive(active) {
  document.getElementById('clubRing')?.classList.toggle('ring-active', active);
}

export function pulseFeatureLights(mode = 'soft') {
  const grid = document.getElementById('featureGrid');
  if (!grid) return;
  grid.dataset.mode = mode;
  grid.classList.remove('feature-pulse');
  void grid.offsetWidth;
  grid.classList.add('feature-pulse');
}
