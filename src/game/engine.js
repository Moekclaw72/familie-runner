import { evaluateBaseWin, evaluateFeatureWin } from '../data/symbols.js';

// grid = [{top, mid, bot}, ...] — only used for base (kris-kras) evaluation
export function evaluateSpin(symbols, grid, { feature = false } = {}) {
  return feature ? evaluateFeatureWin(symbols) : evaluateBaseWin(symbols, grid);
}

export function holdMaskForWin(symbols, win) {
  if (!win || !win.symbol) return [false, false, false];
  // Auto-hold only applies to the main payline (mid row)
  if (win.winLine && win.winLine !== 'mid') return [false, false, false];
  return symbols.map((symbol) => symbol.type === 'character' && symbol.id === win.symbol.id);
}

export function labelForSymbols(symbols) {
  return symbols.map((symbol) => symbol.name).join(' & ');
}
