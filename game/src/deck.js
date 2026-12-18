// deck.js — card definitions, suit identity, and seeded deck building for Ember Ledger.

export const SUITS = {
  ember: { id: "ember", name: "Ember", role: "Damage", color: "#ff7a2f", dark: "#7a2d08",
           blurb: "Burn the Auditor down." },
  tide:  { id: "tide",  name: "Tide",  role: "Shield + Heal", color: "#35c4d8", dark: "#0b4a5a",
           blurb: "Hold the line, mend the ledger." },
  thorn: { id: "thorn", name: "Thorn", role: "Poison + Tempo", color: "#7ed957", dark: "#245c14",
           blurb: "Poison ticks every round." },
  gilt:  { id: "gilt",  name: "Gilt",  role: "Draw + Ember", color: "#f2c94c", dark: "#6e4f05",
           blurb: "Cards and energy, compounded." },
};

// Inline SVG suit glyphs: every suit is told apart by colour AND shape.
export function suitGlyph(suitId, size = 34) {
  const c = SUITS[suitId].color;
  const shapes = {
    ember: `<path d="M50 6 L92 88 L8 88 Z" fill="${c}"/><path d="M50 38 L70 80 L30 80 Z" fill="#ffd9a0"/>`,
    tide: `<path d="M50 4 C50 4 12 46 12 66 A38 30 0 0 0 88 66 C88 46 50 4 50 4Z" fill="${c}"/><ellipse cx="38" cy="66" rx="10" ry="14" fill="#d8f6fb"/>`,
    thorn: `<path d="M50 4 L90 50 L50 96 L10 50 Z" fill="${c}"/><path d="M50 26 L72 50 L50 74 L28 50 Z" fill="#e6ffd9"/>`,
    gilt: `<circle cx="50" cy="50" r="42" fill="${c}"/><circle cx="50" cy="50" r="26" fill="none" stroke="#fff3c4" stroke-width="7"/>`,
  };
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${shapes[suitId]}</svg>`;
}

// value = the big number printed on the card (its headline strength).
export const CARD_POOL = [
  { id: "cinder-lash",   name: "Cinder Lash",   suit: "ember", cost: 1, value: 3, dmg: 3, text: "Deal 3 damage." },
  { id: "lantern-flare", name: "Lantern Flare", suit: "ember", cost: 2, value: 5, dmg: 5, text: "Deal 5 damage." },
  { id: "kiln-heart",    name: "Kiln Heart",    suit: "ember", cost: 3, value: 8, dmg: 8, text: "Deal 8 damage." },
  { id: "spark-needle",  name: "Spark Needle",  suit: "ember", cost: 1, value: 2, dmg: 2, pierce: true, text: "Deal 2, ignores shield." },
  { id: "ashfall",       name: "Ashfall",       suit: "ember", cost: 2, value: 4, dmg: 4, poison: 1, text: "Deal 4. Poison 1." },
  { id: "tide-ward",     name: "Tide Ward",     suit: "tide",  cost: 1, value: 4, shield: 4, text: "Gain 4 shield." },
  { id: "moonwell",      name: "Moonwell",      suit: "tide",  cost: 2, value: 4, heal: 4, shield: 2, text: "Heal 4. Shield 2." },
  { id: "deep-current",  name: "Deep Current",  suit: "tide",  cost: 3, value: 9, shield: 9, text: "Gain 9 shield." },
  { id: "rain-ledger",   name: "Rain Ledger",   suit: "tide",  cost: 1, value: 2, heal: 2, draw: 1, text: "Heal 2. Draw 1." },
  { id: "briar-prick",   name: "Briar Prick",   suit: "thorn", cost: 1, value: 2, poison: 2, text: "Poison 2." },
  { id: "thorn-snare",   name: "Thorn Snare",   suit: "thorn", cost: 2, value: 3, dmg: 2, poison: 2, text: "Deal 2. Poison 2." },
  { id: "widow-vine",    name: "Widow Vine",    suit: "thorn", cost: 3, value: 4, poison: 4, text: "Poison 4." },
  { id: "sap-drain",     name: "Sap Drain",     suit: "thorn", cost: 2, value: 3, dmg: 3, heal: 3, text: "Deal 3. Heal 3." },
  { id: "gilt-page",     name: "Gilt Page",     suit: "gilt",  cost: 1, value: 2, draw: 2, text: "Draw 2 cards." },
  { id: "coin-spark",    name: "Coin Spark",    suit: "gilt",  cost: 0, value: 1, gain: 1, text: "Gain 1 ember." },
  { id: "interest",      name: "Interest Due",  suit: "gilt",  cost: 2, value: 3, draw: 1, gain: 2, text: "Draw 1. Gain 2 ember." },
  { id: "golden-seal",   name: "Golden Seal",   suit: "gilt",  cost: 3, value: 6, dmg: 4, draw: 2, text: "Deal 4. Draw 2." },
  { id: "ember-tithe",   name: "Ember Tithe",   suit: "gilt",  cost: 1, value: 3, dmg: 3, gain: 1, text: "Deal 3. Gain 1 ember." },
];

const COPIES = {
  "cinder-lash": 3, "lantern-flare": 3, "kiln-heart": 2, "spark-needle": 2, "ashfall": 2,
  "tide-ward": 3, "moonwell": 2, "deep-current": 2, "rain-ledger": 2,
  "briar-prick": 3, "thorn-snare": 2, "widow-vine": 2, "sap-drain": 2,
  "gilt-page": 2, "coin-spark": 2, "interest": 2, "golden-seal": 1, "ember-tithe": 2,
};

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

// Deterministic seeded RNG (mulberry32) so a duel replays identically from its seed.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let uidCounter = 0;
export function buildDeck(rng) {
  const deck = [];
  for (const def of CARD_POOL) {
    for (let i = 0; i < (COPIES[def.id] || 1); i++) {
      deck.push({ ...def, uid: `u${uidCounter++}` });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
