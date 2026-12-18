// main.js — Ember Ledger entry point: input, turn orchestration, demo shot states.

import { newDuel, playCard, beginTurn, endPlayerTurn, logLine, demoTableState, demoEndState } from "./state.js";
import { readIntent, chooseEnemyPlay } from "./ai.js";
import { renderApp } from "./render.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const root = document.getElementById("app");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

let duelSeed = 20261218;
let state = initialState();

function initialState() {
  if (shot === "table") return demoTableState();
  if (shot === "win") return demoEndState("win");
  if (shot === "loss") return demoEndState("loss");
  const s = newDuel(duelSeed);
  s.phase = "title"; // normal play and ?shot=title both open on the title screen
  return s;
}

function draw() {
  renderApp(root, state, isMuted());
  state.shake = null;
  if (state.floaters.length) {
    const keep = state.floaters;
    setTimeout(() => { state.floaters = state.floaters.filter((f) => !keep.includes(f)); }, 1400);
  }
}

function startDuel() {
  duelSeed += 1;
  state = newDuel(duelSeed);
  state.phase = "table";
  state.banner = "Your move, Lantern Keeper. Pair suits for Ledger Entries!";
  state.intent = readIntent(state);
  logLine(state, "The duel begins. The Auditor shows its hand.");
  sfx.deal();
  draw();
}

function afterPlay(result, side) {
  if (!result) return;
  if (result.combo) { sfx.combo(); state.banner = `Ledger Entry: ${result.combo.name}!`; }
  else if (result.card.dmg) sfx.hit();
  else if (result.card.shield || result.card.heal) sfx.shield();
  else if (result.card.poison) sfx.poison();
  else sfx.play();
  if (state.winner) {
    if (state.winner === "player") sfx.win(); else sfx.lose();
  }
  void side;
  draw();
}

function playFromHand(index) {
  if (state.phase !== "table" || state.turn !== "player" || state.busy) return;
  const result = playCard(state, "player", index);
  if (result) afterPlay(result, "player");
}

function enemyTurn() {
  beginTurn(state, "enemy");
  state.banner = "The Auditor plays…";
  draw();
  if (state.winner) { afterPlay({ card: {}, combo: null }, "enemy"); return; }
  const step = () => {
    if (state.winner) { draw(); return; }
    const index = chooseEnemyPlay(state);
    if (index < 0) { finishRound(); return; }
    const result = playCard(state, "enemy", index);
    afterPlay(result, "enemy");
    if (!state.winner) setTimeout(step, 750);
  };
  setTimeout(step, 650);
}

function finishRound() {
  state.enemy.discard.push(...state.enemy.row);
  state.round += 1;
  state.busy = false;
  beginTurn(state, "player");
  if (state.winner) { draw(); return; }
  state.intent = readIntent(state);
  state.banner = `Round ${state.round} — ${state.intent.hint}`;
  sfx.turn();
  draw();
}

function endTurn() {
  if (state.phase !== "table" || state.turn !== "player" || state.busy) return;
  state.busy = true;
  endPlayerTurn(state);
  sfx.turn();
  draw();
  setTimeout(enemyTurn, 550);
}

root.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "start" || action === "restart") startDuel();
  else if (action === "play") playFromHand(Number(el.dataset.index));
  else if (action === "end") endTurn();
  else if (action === "mute") { setMuted(!isMuted()); draw(); }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "m" || event.key === "M") { setMuted(!isMuted()); draw(); return; }
  if (state.phase === "title" || state.phase === "win" || state.phase === "loss") {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); startDuel(); }
    return;
  }
  if (event.key >= "1" && event.key <= "8") playFromHand(Number(event.key) - 1);
  else if (event.key === " " || event.key === "e" || event.key === "E") {
    event.preventDefault();
    endTurn();
  }
});

draw();
