import { meterMarkup } from './meters.js';

export function renderControls(state) {
  return `
    <section class="status-panel">
      <div class="status-display led-display" id="statusDisplay">${state.lastMessage}</div>
      <div class="meters-row">
        ${meterMarkup('CREDIT', state.credit, 'creditDisplay')}
        ${meterMarkup('RONDE', state.round, 'roundDisplay')}
        ${meterMarkup('BONUS', state.bonus, 'bonusDisplay')}
      </div>
    </section>

    <section class="controls" id="controls">
      <button class="control-button feature" data-action="feature" type="button">BONUSSPEL</button>
      <button class="control-button start" data-action="start" type="button">START</button>
      <button class="mute-button" data-action="mute" type="button" aria-label="Geluid dempen">SOUND</button>
    </section>
  `;
}

export function updateStatus(message) {
  const node = document.getElementById('statusDisplay');
  if (!node) return;
  node.textContent = message;
  node.classList.remove('status-flash');
  void node.offsetWidth;
  node.classList.add('status-flash');
}

export function setControlState(state) {
  const isSpinning = state.mode === 'spinning' || state.mode === 'feature-spinning';
  document.querySelector('[data-action="start"]')?.toggleAttribute('disabled', isSpinning || state.credit <= 0);
  document.querySelector('[data-action="feature"]')?.toggleAttribute('disabled', isSpinning || state.club < 4);
  const mute = document.querySelector('[data-action="mute"]');
  if (mute) mute.classList.toggle('active', state.muted);
  const annuleer = document.getElementById('annuleerHoldBtn');
  if (annuleer) annuleer.disabled = isSpinning || !state.holds.some(Boolean);
}
