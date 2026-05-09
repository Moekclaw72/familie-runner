function imageStrip(symbols = []) {
  return `
    <div class="popup-symbols">
      ${symbols.map((s) => `<img src="${s.image}" alt="${s.name}">`).join('')}
    </div>
  `;
}

export function renderPopupRoot() {
  return `<div id="popupRoot" class="popup-root" aria-live="polite"></div><div id="confettiRoot" class="confetti-root"></div>`;
}

export function closePopup() {
  const root = document.getElementById('popupRoot');
  if (!root) return;
  root.classList.remove('show');
  root.innerHTML = '';
}

export function showIntro(onPlay) {
  showPopup(`
    <div class="popup-card intro-card">
      <p class="popup-kicker">FOR FUN ONLY - GEEN ECHT GELD</p>
      <h2>Welkom bij Familie Runner</h2>
      <p>Start de familie-arcadekast en speel met punten, lampjes en portretten.</p>
      <button class="popup-button primary" data-popup-action="play" type="button">SPEEL</button>
    </div>
  `);
  document.querySelector('[data-popup-action="play"]')?.addEventListener('click', onPlay);
}

export function showJackpotPopup(win, onClose) {
  fireConfetti();
  const isTop = win.kind === 'jackpot';
  showPopup(`
    <div class="popup-card jackpot-card">
      <p class="popup-kicker">${isTop ? 'ALLE LAMPEN AAN!' : '2e JACKPOT!'}</p>
      <h2>${win.title}</h2>
      ${imageStrip(win.symbols)}
      <div class="jackpot-value led-display">${isTop ? '200' : '100'}</div>
      <button class="popup-button primary" data-popup-action="ok" type="button">NAAR WINBANK</button>
    </div>
  `);
  document.querySelector('[data-popup-action="ok"]')?.addEventListener('click', onClose);
}

export function showPrizeToast(title, symbols, amount) {
  showPopup(`
    <div class="popup-card win-card">
      <p class="popup-kicker">WINBANK +${amount}</p>
      <h2>${title}</h2>
      ${imageStrip(symbols)}
      <div class="jackpot-value led-display">${String(amount).padStart(3, '0')}</div>
    </div>
  `);
  window.setTimeout(closePopup, 1200);
}

export function showMysteryPopup(symbols, amount, onClose) {
  fireConfetti();
  showPopup(`
    <div class="popup-card mystery-card">
      <p class="popup-kicker">MYSTERIE PRIJS!</p>
      <h2>3x ${symbols[0].name}</h2>
      ${imageStrip(symbols)}
      <div class="jackpot-value led-display mystery-reveal">${String(amount).padStart(3, '0')}</div>
      <button class="popup-button primary" data-popup-action="ok" type="button">NAAR WINBANK</button>
    </div>
  `);
  document.querySelector('[data-popup-action="ok"]')?.addEventListener('click', onClose);
}

export function showBesBonus(onDone) {
  showPopup(`
    <div class="popup-card bonus-card small-card">
      <p class="popup-kicker">0 OF 4</p>
      <h2>LOEK GEEFT 4 GRATIS CREDITS!</h2>
      <div class="jackpot-value led-display" style="color:var(--gold-hot)">+4</div>
    </div>
  `);
  window.setTimeout(() => {
    closePopup();
    onDone?.();
  }, 1400);
}

export function showBonusPopup(onDone) {
  showPopup(`
    <div class="popup-card bonus-card">
      <p class="popup-kicker">BONUS</p>
      <h2>De honden doen mee!</h2>
      <div class="bonus-dogs">
        <img src="assets/familie/Stich.png" alt="Stich">
        <img src="assets/familie/Bella.png" alt="Bella">
      </div>
    </div>
  `);
  window.setTimeout(() => {
    closePopup();
    onDone?.();
  }, 1400);
}

function showPopup(html) {
  const root = document.getElementById('popupRoot');
  if (!root) return;
  root.innerHTML = html;
  root.classList.add('show');
}

function fireConfetti() {
  const root = document.getElementById('confettiRoot');
  if (!root) return;
  root.innerHTML = Array.from({ length: 80 }, (_, i) =>
    `<span style="--x:${Math.random() * 100};--d:${0.8 + Math.random() * 1.2};--r:${Math.random() * 360};--i:${i % 5}"></span>`
  ).join('');
  window.setTimeout(() => { root.innerHTML = ''; }, 2400);
}
