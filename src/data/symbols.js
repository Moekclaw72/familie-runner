import { CHARACTERS } from './characters.js';

export const TIERS = {
  jackpot:  { label: 'JACKPOT',    threeOfKind: 200, twoOfKind: null, weight: 1 },
  jackpot2: { label: '2e JACKPOT', threeOfKind: 100, twoOfKind: null, weight: 2 },
  krisKras: { label: 'KRIS-KRAS',  threeOfKind: 20,  twoOfKind: null, weight: 3 },
  high:     { label: 'HIGH',       threeOfKind: 50,  twoOfKind: 10,   weight: 4 },
  mid:      { label: 'MID',        threeOfKind: 20,  twoOfKind: 5,    weight: 6 },
  bes:      { label: 'BES',        threeOfKind: 8,   twoOfKind: null, weight: 8 },
  low:      { label: 'LOW',        threeOfKind: 8,   twoOfKind: 2,    weight: 8 },
  filler:   { label: '',           threeOfKind: 4,   twoOfKind: null, weight: 10 },
};

let pool;

export function buildSymbolPool() {
  if (pool) return pool;
  pool = [];
  CHARACTERS.forEach((c) => {
    for (let i = 0; i < TIERS[c.tier].weight; i++) {
      pool.push({ type: 'character', ...c });
    }
  });
  return pool;
}

export function cloneSymbol(s) { return { ...s }; }

export function randomSymbol() {
  const symbols = buildSymbolPool();
  return cloneSymbol(symbols[Math.floor(Math.random() * symbols.length)]);
}

function sameCharacter(symbols) {
  return symbols.every((s) => s.type === 'character' && s.id === symbols[0].id);
}

function countById(symbols) {
  return symbols.reduce((counts, s) => {
    if (s.type === 'character') counts[s.id] = (counts[s.id] || 0) + 1;
    return counts;
  }, {});
}

const MYSTERY_AMOUNTS = [10, 15, 20, 25, 30, 40, 50, 60, 80];

export function evaluateBaseWin(symbols) {
  if (!symbols || symbols.length !== 3) return null;

  if (sameCharacter(symbols) && symbols[0].tier === 'jackpot') {
    return { kind: 'jackpot', title: '3x STICH! JACKPOT!', amount: 200, symbol: symbols[0], symbols };
  }

  if (sameCharacter(symbols) && symbols[0].tier === 'jackpot2') {
    return { kind: 'jackpot2', title: '3x BELLA! 2e JACKPOT!', amount: 100, symbol: symbols[0], symbols };
  }

  if (sameCharacter(symbols) && symbols[0].tier === 'krisKras') {
    const amount = MYSTERY_AMOUNTS[Math.floor(Math.random() * MYSTERY_AMOUNTS.length)];
    return { kind: 'mystery', title: 'MYSTERIE PRIJS!', amount, symbol: symbols[0], symbols };
  }

  if (sameCharacter(symbols)) {
    const tier = TIERS[symbols[0].tier];
    return { kind: 'three', title: `3x ${symbols[0].name}`, amount: tier.threeOfKind, symbol: symbols[0], symbols };
  }

  const counts = countById(symbols);
  const pairId = Object.keys(counts).find((id) => counts[id] === 2);
  if (pairId) {
    const symbol = symbols.find((s) => s.id === pairId);
    const tier = TIERS[symbol.tier];
    if (tier.twoOfKind) {
      return { kind: 'two', title: `2x ${symbol.name}`, amount: tier.twoOfKind, symbol, symbols };
    }
  }

  return null;
}

// In feature/bonus mode: bes/low/filler act as wild
export function evaluateFeatureWin(symbols) {
  if (!symbols || symbols.length !== 3) return null;

  const WILD_TIERS = new Set(['bes', 'low', 'filler']);
  const nonWild = symbols.filter((s) => !WILD_TIERS.has(s.tier));
  const wildCount = symbols.length - nonWild.length;

  if (nonWild.length === 0) {
    return { kind: 'feature-wild', title: 'KRIS-KRAS BONUS', amount: 16, symbols };
  }

  const target = nonWild[0];
  const allMatch = nonWild.every((s) => s.id === target.id);
  if (!allMatch || target.tier === 'jackpot' || target.tier === 'jackpot2') return null;

  if (nonWild.length + wildCount >= 3) {
    const amounts = { krisKras: 20, high: 50, mid: 20 };
    const amount = amounts[target.tier] ?? 8;
    return { kind: 'feature-three', title: `BONUS ${target.name}`, amount, symbol: target, symbols };
  }

  return null;
}
