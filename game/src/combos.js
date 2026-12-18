// combos.js — the Ledger Entries: named bonuses for pairing suits in one turn.

export const COMBOS = [
  { key: "ember+ember", suits: ["ember", "ember"], name: "Double Ember",
    text: "▲+▲  +3 burn damage", apply: { dmg: 3 } },
  { key: "tide+tide", suits: ["tide", "tide"], name: "Deep Tide",
    text: "💧+💧  +5 shield, heal 2", apply: { shield: 5, heal: 2 } },
  { key: "thorn+thorn", suits: ["thorn", "thorn"], name: "Briar Knot",
    text: "◆+◆  +2 poison", apply: { poison: 2 } },
  { key: "gilt+gilt", suits: ["gilt", "gilt"], name: "Golden Interest",
    text: "●+●  draw 2, +1 ember", apply: { draw: 2, gain: 1 } },
  { key: "tide+thorn", suits: ["tide", "thorn"], name: "Leech Current",
    text: "💧+◆  deal 2, heal 3", apply: { dmg: 2, heal: 3 } },
  { key: "ember+gilt", suits: ["ember", "gilt"], name: "Gilded Spark",
    text: "▲+●  +2 damage, draw 1", apply: { dmg: 2, draw: 1 } },
];

export function comboKeyFor(suitA, suitB) {
  const pair = [suitA, suitB].sort();
  const found = COMBOS.find((c) => [...c.suits].sort().join("+") === pair.join("+"));
  return found ? found.key : null;
}

export function comboByKey(key) {
  return COMBOS.find((c) => c.key === key) || null;
}

// Which combo (if any) does playing `suit` now complete, given suits already
// played this turn and combos already claimed this turn?
export function comboCompletedBy(playedSuits, claimedKeys, suit) {
  for (const prev of playedSuits) {
    const key = comboKeyFor(prev, suit);
    if (key && !claimedKeys.includes(key)) return comboByKey(key);
  }
  return null;
}
