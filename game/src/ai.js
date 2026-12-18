// ai.js — The Auditor: readable intent first, then greedy-but-counterable plays.

import { comboCompletedBy } from "./combos.js";

// The intent badge shown above the Auditor's face-up hand during your turn,
// so every enemy turn can be read and countered before it happens.
export function readIntent(state) {
  const e = state.enemy;
  const dmgCards = e.hand.filter((c) => c.dmg);
  const totalDmg = dmgCards.reduce((sum, c) => sum + c.dmg, 0);
  const shieldCards = e.hand.filter((c) => c.shield || c.heal);
  const giltCards = e.hand.filter((c) => c.suit === "gilt");
  if (e.life <= 8 && shieldCards.length > 0) {
    return { kind: "defend", label: "INTENT: DEFEND",
             hint: "Hurt and holding Tide — poison or pierce slips past the ward." };
  }
  if (totalDmg >= 7) {
    return { kind: "attack", label: "INTENT: ATTACK",
             hint: `About ${totalDmg} damage in hand — shield up or finish the race.` };
  }
  if (giltCards.length >= 2) {
    return { kind: "greed", label: "INTENT: GREED",
             hint: "Hoarding Gilt for a big next round — strike while it counts coins." };
  }
  if (e.hand.some((c) => c.poison >= 2)) {
    return { kind: "poison", label: "INTENT: POISON",
             hint: "Thorn is coming — a fast kill beats a slow drip." };
  }
  return { kind: "attack", label: "INTENT: ATTACK",
           hint: "A measured hand. Watch the suits it pairs for a Ledger Entry." };
}

function scoreCard(state, card) {
  const e = state.enemy;
  const p = state.player;
  let score = card.cost * 0.4;
  if (card.dmg) score += card.dmg * (p.life <= card.dmg ? 3 : 1.15);
  if (card.pierce && p.shield > 0) score += 1.5;
  if (card.shield) score += card.shield * (e.life <= 10 ? 1.0 : 0.55);
  if (card.heal) score += Math.min(card.heal, e.maxLife - e.life) * 0.9;
  if (card.poison) score += card.poison * 1.25;
  if (card.draw) score += card.draw * 1.1;
  if (card.gain) score += card.gain * 0.9;
  if (comboCompletedBy(e.playedSuits, e.claimedCombos, card.suit)) score += 3.2;
  return score;
}

// Index of the Auditor's next play, or -1 when it passes. It favours combos
// and lethal, but never looks at your hand beyond your shield and life.
export function chooseEnemyPlay(state) {
  const e = state.enemy;
  let best = -1;
  let bestScore = 1.6; // pass rather than waste a card for almost nothing
  e.hand.forEach((card, i) => {
    if (card.cost > e.ember) return;
    const s = scoreCard(state, card);
    if (s > bestScore) { bestScore = s; best = i; }
  });
  return best;
}
