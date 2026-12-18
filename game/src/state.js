// state.js — duel state, turn flow, and card effect resolution for Ember Ledger.

import { buildDeck, makeRng, cardById } from "./deck.js";
import { comboCompletedBy } from "./combos.js";

export const START_LIFE = 24;
export const HAND_SIZE = 5;
export const MAX_EMBER = 6;

function makeDuelist(name, title, deck) {
  return {
    name, title, life: START_LIFE, maxLife: START_LIFE, shield: 0, poison: 0,
    ember: 3, maxEmber: 3, hand: [], deck, discard: [], row: [],
    playedSuits: [], claimedCombos: [], damageDealt: 0, combosMade: 0,
  };
}

export function newDuel(seed = 20261218) {
  const rng = makeRng(seed);
  const state = {
    seed, rng, round: 1, phase: "title", turn: "player", busy: false,
    player: makeDuelist("You", "Lantern Keeper", buildDeck(rng)),
    enemy: makeDuelist("The Auditor", "Keeper of the Cold Ledger", buildDeck(rng)),
    log: [], banner: "", recentCombo: null, floaters: [], intent: null,
    winner: null, ledger: {}, lastPlayedUid: null, shake: null,
  };
  drawCards(state, state.player, HAND_SIZE);
  drawCards(state, state.enemy, HAND_SIZE);
  return state;
}

export function logLine(state, text) {
  state.log.unshift(text);
  if (state.log.length > 7) state.log.pop();
}

export function drawCards(state, who, count) {
  for (let i = 0; i < count; i++) {
    if (who.hand.length >= 8) return;
    if (who.deck.length === 0) {
      if (who.discard.length === 0) return;
      who.deck = who.discard.splice(0);
      for (let k = who.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        [who.deck[k], who.deck[j]] = [who.deck[j], who.deck[k]];
      }
      logLine(state, `${who.name} reshuffles the discard pile.`);
    }
    who.hand.push(who.deck.pop());
  }
}

function addFloater(state, side, text, kind) {
  state.floaters.push({ side, text, kind, id: Math.random().toString(36).slice(2) });
  if (state.floaters.length > 4) state.floaters.shift();
}

export function dealDamage(state, attacker, defender, amount, pierce = false) {
  if (amount <= 0) return 0;
  let remaining = amount;
  if (!pierce && defender.shield > 0) {
    const blocked = Math.min(defender.shield, remaining);
    defender.shield -= blocked;
    remaining -= blocked;
    if (blocked > 0) addFloater(state, defender === state.player ? "player" : "enemy", `-${blocked} shield`, "shield");
  }
  defender.life -= remaining;
  attacker.damageDealt += remaining;
  if (remaining > 0) {
    addFloater(state, defender === state.player ? "player" : "enemy", `-${remaining}`, "dmg");
    state.shake = defender === state.player ? "player" : "enemy";
  }
  checkEnd(state);
  return remaining;
}

function applyEffect(state, actor, foe, eff, sourceName) {
  if (eff.dmg) dealDamage(state, actor, foe, eff.dmg, !!eff.pierce);
  if (state.winner) return;
  if (eff.shield) { actor.shield = Math.min(14, actor.shield + eff.shield); addFloater(state, actor === state.player ? "player" : "enemy", `+${eff.shield} shield`, "shield"); }
  if (eff.heal) {
    const healed = Math.min(actor.maxLife - actor.life, eff.heal);
    actor.life += healed;
    if (healed > 0) addFloater(state, actor === state.player ? "player" : "enemy", `+${healed} life`, "heal");
  }
  if (eff.poison) { foe.poison += eff.poison; addFloater(state, foe === state.player ? "player" : "enemy", `poison ${foe.poison}`, "poison"); }
  if (eff.gain) actor.ember = Math.min(MAX_EMBER + 2, actor.ember + eff.gain);
  if (eff.draw) drawCards(state, actor, eff.draw);
  void sourceName;
}

// Play hand[index] for `side` ("player" | "enemy"). Returns events for sound/animation.
export function playCard(state, side, index) {
  const actor = side === "player" ? state.player : state.enemy;
  const foe = side === "player" ? state.enemy : state.player;
  const card = actor.hand[index];
  if (!card || card.cost > actor.ember || state.winner) return null;
  actor.hand.splice(index, 1);
  actor.ember -= card.cost;
  actor.row.push(card);
  state.lastPlayedUid = card.uid;
  logLine(state, `${actor.name} plays ${card.name} (${card.value}).`);
  applyEffect(state, actor, foe, card, card.name);

  let combo = null;
  if (!state.winner) {
    combo = comboCompletedBy(actor.playedSuits, actor.claimedCombos, card.suit);
    if (combo) {
      actor.claimedCombos.push(combo.key);
      actor.combosMade += 1;
      state.recentCombo = combo.key;
      state.ledger[combo.key] = (state.ledger[combo.key] || 0) + 1;
      logLine(state, `Ledger Entry: ${combo.name}!`);
      applyEffect(state, actor, foe, combo.apply, combo.name);
    }
  }
  actor.playedSuits.push(card.suit);
  return { card, combo };
}

export function checkEnd(state) {
  if (state.winner) return;
  if (state.enemy.life <= 0) { state.winner = "player"; state.phase = "win"; }
  else if (state.player.life <= 0) { state.winner = "enemy"; state.phase = "loss"; }
}

// Start-of-turn upkeep: poison ticks, shield settles, ember refills, draw up.
export function beginTurn(state, side) {
  const who = side === "player" ? state.player : state.enemy;
  const foe = side === "player" ? state.enemy : state.player;
  state.turn = side;
  who.playedSuits = [];
  who.claimedCombos = [];
  who.row = [];
  if (who.poison > 0) {
    logLine(state, `Poison bites ${who.name} for ${who.poison}.`);
    dealDamage(state, foe, who, who.poison, true);
    who.poison = Math.max(0, who.poison - 1);
    if (state.winner) return;
  }
  who.shield = Math.max(0, who.shield - 2);
  if (side === "player" && state.round > 1) {
    who.maxEmber = Math.min(MAX_EMBER, who.maxEmber + 1);
  }
  if (side === "enemy") who.maxEmber = Math.min(MAX_EMBER, 2 + state.round);
  who.ember = who.maxEmber;
  drawCards(state, who, Math.max(0, HAND_SIZE - who.hand.length));
}

export function endPlayerTurn(state) {
  state.player.discard.push(...state.player.row);
  state.banner = "The Auditor audits your ledger…";
}

// A rich, honest mid-game position built from the game's own cards and rules,
// used by the ?shot=table screenshot state.
export function demoTableState() {
  const s = newDuel(777);
  s.phase = "table"; s.round = 4; s.turn = "player";
  const take = (ids) => ids.map((id, i) => ({ ...cardById(id), uid: `demo-${id}-${i}` }));
  s.player.life = 17; s.player.shield = 6; s.player.poison = 1;
  s.player.ember = 3; s.player.maxEmber = 6; s.player.damageDealt = 13; s.player.combosMade = 2;
  s.player.hand = take(["lantern-flare", "tide-ward", "briar-prick", "gilt-page", "kiln-heart"]);
  s.player.row = take(["cinder-lash", "ember-tithe"]);
  s.player.playedSuits = ["ember", "gilt"];
  s.enemy.life = 11; s.enemy.shield = 4; s.enemy.poison = 3;
  s.enemy.ember = 5; s.enemy.maxEmber = 6; s.enemy.damageDealt = 9; s.enemy.combosMade = 1;
  s.enemy.hand = take(["ashfall", "deep-current", "thorn-snare", "interest", "spark-needle"]);
  s.enemy.row = take(["tide-ward", "briar-prick"]);
  s.recentCombo = "ember+gilt";
  s.ledger = { "ember+gilt": 1, "ember+ember": 1, "thorn+thorn": 1 };
  s.intent = { kind: "attack", label: "INTENT: ATTACK", hint: "Heavy Ember in hand — a Tide ward now blunts it." };
  s.banner = "Ledger Entry: Gilded Spark!  +2 damage, draw 1";
  s.log = [
    "Ledger Entry: Gilded Spark!",
    "You play Ember Tithe (3).",
    "You play Cinder Lash (3).",
    "Poison bites The Auditor for 3.",
    "The Auditor plays Briar Prick (2).",
  ];
  return s;
}

export function demoEndState(kind) {
  const s = demoTableState();
  if (kind === "win") {
    s.phase = "win"; s.winner = "player";
    s.enemy.life = 0; s.player.life = 14; s.round = 6;
    s.player.damageDealt = 27; s.player.combosMade = 5; s.enemy.combosMade = 2;
  } else {
    s.phase = "loss"; s.winner = "enemy";
    s.player.life = 0; s.enemy.life = 9; s.round = 7;
    s.player.damageDealt = 18; s.player.combosMade = 3; s.enemy.combosMade = 4;
  }
  s.banner = "";
  return s;
}
