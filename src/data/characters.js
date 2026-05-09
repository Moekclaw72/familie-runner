export const CHARACTERS = [
  { id: 'stich',    name: 'Stich',    image: 'assets/familie/Stich.png',              tier: 'jackpot'  },
  { id: 'bella',    name: 'Bella',    image: 'assets/familie/Bella.png',              tier: 'jackpot2' },
  { id: 'moek',     name: 'Moek',     image: 'assets/familie/Moek.png',               tier: 'krisKras' },
  { id: 'kawita',   name: 'Kawita',   image: 'assets/familie/Kawita.png',             tier: 'high'     },
  { id: 'shreya',   name: 'Shreya',   image: 'assets/familie/Shreya.png',             tier: 'high'     },
  { id: 'geetha',   name: 'Geetha',   image: 'assets/familie/Geetha.png',             tier: 'high'     },
  { id: 'roy',      name: 'Roy',      image: 'assets/familie/Roy.png',                tier: 'mid'      },
  { id: 'sindy',    name: 'Sindy',    image: 'assets/familie/Sindy.png',              tier: 'mid'      },
  { id: 'richella', name: 'Richella', image: 'assets/familie/Richella.png',           tier: 'mid'      },
  { id: 'loek',     name: 'loek',     image: 'assets/familie/loek.png',               tier: 'bes'      },
  { id: 'naleya',   name: 'Naleya',   image: 'assets/familie/Naleya.png',             tier: 'low'      },
  { id: 'jennifer', name: 'Jennifer', image: 'assets/familie/Jennifer.png',           tier: 'low'      },
  { id: 'devan',    name: 'Devan',    image: 'assets/familie/Devan.png',              tier: 'low'      },
  { id: 'amaya',    name: 'Amaya',    image: 'assets/familie/Amaya.png',              tier: 'filler'   },
  { id: 'anisa',    name: 'Anisa',    image: 'assets/familie/Anisa.png',              tier: 'filler'   },
  { id: 'armando',  name: 'Armando',  image: 'assets/familie/Armando.png',            tier: 'filler'   },
  { id: 'berry',    name: 'Berry',    image: 'assets/familie/Berry.png',              tier: 'filler'   },
  { id: 'chella',   name: 'Chella',   image: 'assets/familie/Chella.png',             tier: 'filler'   },
  { id: 'chloe',    name: 'Chloe',    image: 'assets/familie/Chlo├®.png',  tier: 'filler'   },
  { id: 'daan',     name: 'Daan',     image: 'assets/familie/Daan.png',               tier: 'filler'   },
  { id: 'ervina',   name: 'Ervina',   image: 'assets/familie/Ervina.png',             tier: 'filler'   },
  { id: 'gaby',     name: 'Gaby',     image: 'assets/familie/Gaby.png',               tier: 'filler'   },
  { id: 'shira',    name: 'Shira',    image: 'assets/familie/Shira.png',              tier: 'filler'   },
];

export function getCharacter(idOrName) {
  const key = String(idOrName).toLowerCase();
  return CHARACTERS.find((c) => c.id === key || c.name.toLowerCase() === key);
}

export function getCharactersByTier(tier) {
  return CHARACTERS.filter((c) => c.tier === tier);
}
