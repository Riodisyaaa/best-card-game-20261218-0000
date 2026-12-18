// render.js — DOM rendering: cards, table, ledger panel, title and end screens.

import { SUITS, suitGlyph } from "./deck.js";
import { COMBOS } from "./combos.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const classes = ["card", `suit-${card.suit}`, opts.size || "hand"];
  if (opts.playable) classes.push("playable");
  if (opts.dim) classes.push("dim");
  if (opts.fresh) classes.push("fresh");
  const keyHint = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : "";
  const action = opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : "";
  return `<button type="button" class="${classes.join(" ")}" ${action}
      style="--suit:${suit.color};--suit-dark:${suit.dark}" title="${esc(card.name)} — ${esc(card.text)}">
    <span class="card-top"><span class="cost">${card.cost}</span><span class="value">${card.value}</span></span>
    <span class="card-art">${suitGlyph(card.suit, opts.size === "hand" ? 38 : 27)}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-suit">${suit.name.toUpperCase()}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${keyHint}
  </button>`;
}

function emberPips(who) {
  let pips = "";
  for (let i = 0; i < who.maxEmber; i++) {
    pips += `<span class="pip ${i < who.ember ? "lit" : ""}"></span>`;
  }
  return `<span class="pips" title="Ember ${who.ember}/${who.maxEmber}">${pips}</span>
          <span class="ember-num">${who.ember}/${who.maxEmber}</span>`;
}

function lifeBar(who) {
  const pct = Math.max(0, Math.min(100, (who.life / who.maxLife) * 100));
  return `<div class="life-wrap"><div class="life-fill" style="width:${pct}%"></div>
    <span class="life-num">♥ ${Math.max(0, who.life)} / ${who.maxLife}</span></div>`;
}

function statusChips(who) {
  const chips = [];
  if (who.shield > 0) chips.push(`<span class="chip shield-chip">⛨ SHIELD ${who.shield}</span>`);
  if (who.poison > 0) chips.push(`<span class="chip poison-chip">◆ POISON ${who.poison}</span>`);
  return chips.join("");
}

function duelistBar(state, side) {
  const who = side === "player" ? state.player : state.enemy;
  const shake = state.shake === side ? " shake" : "";
  const floats = state.floaters.filter((f) => f.side === side)
    .map((f) => `<span class="floater ${f.kind}">${esc(f.text)}</span>`).join("");
  const intent = side === "enemy" && state.intent && state.phase === "table"
    ? `<span class="intent intent-${state.intent.kind}" title="${esc(state.intent.hint)}">${esc(state.intent.label)}</span>` : "";
  return `<div class="duelist ${side}-bar${shake}">
    <div class="portrait portrait-${side}">${side === "enemy" ? "◉" : "▲"}</div>
    <div class="duelist-main">
      <div class="duelist-name">${esc(who.name)}${side === "player" ? ` <small>${esc(who.title)}</small>` : ""} ${intent}</div>
      ${lifeBar(who)}
    </div>
    <div class="duelist-side">${statusChips(who)} ${emberPips(who)}
      <span class="pile-counts">Deck ${who.deck.length} · Disc ${who.discard.length}</span>
    </div>
    <div class="floaters">${floats}</div>
  </div>`;
}

function handRow(state, side) {
  const who = side === "player" ? state.player : state.enemy;
  const isPlayerTurn = state.phase === "table" && state.turn === "player" && !state.busy;
  const cards = who.hand.map((card, i) => {
    if (side === "player") {
      const playable = isPlayerTurn && card.cost <= who.ember;
      return cardHtml(card, { size: "hand", playable, dim: isPlayerTurn && !playable,
        action: playable ? "play" : "", index: i, keyHint: i + 1,
        fresh: card.uid === state.lastPlayedUid });
    }
    return cardHtml(card, { size: "mini" });
  }).join("");
  return `<div class="hand hand-${side}">${cards || '<span class="empty-hand">no cards</span>'}</div>`;
}

function playedRow(state, side) {
  const who = side === "player" ? state.player : state.enemy;
  const cards = who.row.map((card) =>
    cardHtml(card, { size: "row", fresh: card.uid === state.lastPlayedUid })).join("");
  const label = side === "player" ? "YOUR ROW" : "AUDITOR'S ROW";
  return `<div class="played-row"><span class="row-label">${label}</span>${cards || '<span class="row-empty">—</span>'}</div>`;
}

export function ledgerPanel(state) {
  const rows = COMBOS.map((combo) => {
    const made = state.ledger[combo.key] || 0;
    const flash = state.recentCombo === combo.key ? " flash" : "";
    const glyphs = combo.suits.map((s) => suitGlyph(s, 20)).join('<span class="plus">+</span>');
    return `<div class="ledger-row${flash}${made ? " made" : ""}">
      <span class="ledger-glyphs">${glyphs}</span>
      <span class="ledger-text"><b>${combo.name}</b><small>${combo.text.replace(/^[▲💧◆●+]+ ?/, "")}</small></span>
      ${made ? `<span class="ledger-count">×${made}</span>` : ""}
    </div>`;
  }).join("");
  return `<aside class="panel ledger-panel">
    <h2>📒 COMBO LEDGER</h2>
    <p class="panel-note">Pair these suits in one turn for a Ledger Entry bonus.</p>
    ${rows}
  </aside>`;
}

export function sidePanel(state) {
  const suits = Object.values(SUITS).map((s) =>
    `<div class="suit-row">${suitGlyph(s.id, 24)}<span><b style="color:${s.color}">${s.name}</b>
     <small>${s.role} — ${s.blurb}</small></span></div>`).join("");
  const intent = state.intent
    ? `<div class="intent-box intent-${state.intent.kind}"><b>${esc(state.intent.label)}</b>
       <p>${esc(state.intent.hint)}</p></div>` : "";
  const log = state.log.map((l) => `<div class="log-line">${esc(l)}</div>`).join("");
  return `<aside class="panel side-panel">
    <h2>THE FOUR SUITS</h2>${suits}
    ${intent}
    <h2 class="log-title">BATTLE LOG</h2>
    <div class="log">${log || '<div class="log-line">The lanterns are lit.</div>'}</div>
  </aside>`;
}

export function tableHtml(state, muted) {
  const canEnd = state.phase === "table" && state.turn === "player" && !state.busy;
  return `<div class="table-screen">
    <header class="topbar">
      <span class="brand">▲ EMBER LEDGER</span>
      <span class="round-badge">ROUND ${state.round}</span>
      <span class="turn-badge">${state.turn === "player" ? "YOUR TURN" : "AUDITOR'S TURN"}</span>
      <span class="top-actions">
        <button type="button" data-action="mute">${muted ? "🔇 Sound off" : "🔊 Sound on"}</button>
        <button type="button" data-action="restart">↻ New duel</button>
      </span>
    </header>
    <div class="table-grid">
      ${ledgerPanel(state)}
      <main class="board">
        ${duelistBar(state, "enemy")}
        ${handRow(state, "enemy")}
        ${playedRow(state, "enemy")}
        <div class="banner">${esc(state.banner || "Play cards, pair suits, then end your turn.")}</div>
        ${playedRow(state, "player")}
        ${handRow(state, "player")}
        <div class="controls">
          <span class="controls-hint">Click a card or press <b>1–5</b> · <b>Space</b> ends turn</span>
          <button type="button" class="end-turn" data-action="end" ${canEnd ? "" : "disabled"}>END TURN ▸</button>
        </div>
        ${duelistBar(state, "player")}
      </main>
      ${sidePanel(state)}
    </div>
  </div>`;
}

export function titleHtml() {
  const suits = Object.values(SUITS).map((s) =>
    `<div class="title-suit">${suitGlyph(s.id, 54)}<b style="color:${s.color}">${s.name.toUpperCase()}</b>
     <small>${s.role}</small></div>`).join("");
  const combos = COMBOS.map((c) =>
    `<span class="title-combo">${c.suits.map((s) => suitGlyph(s, 18)).join("+")} ${c.name}</span>`).join("");
  return `<div class="title-screen">
    <div class="lanterns"><span></span><span></span><span></span><span></span><span></span></div>
    <p class="title-kicker">A LANTERN-LIT DUEL OF DEBTS</p>
    <h1 class="game-title">EMBER<br>LEDGER</h1>
    <p class="title-sub">Out-duel <b>The Auditor</b>: 24 life each, a hand of five,
      and a combo ledger that pays out when you pair the right suits.</p>
    <div class="title-suits">${suits}</div>
    <div class="howto">
      <div><b>1 · PLAY</b><span>Click a card (or keys 1–5). Cost is the orange number; value is the big one.</span></div>
      <div><b>2 · PAIR</b><span>Two suits in one turn trigger a Ledger Entry bonus.</span></div>
      <div><b>3 · READ</b><span>The Auditor's hand is face-up and its intent is labelled — counter it.</span></div>
    </div>
    <div class="title-combos">${combos}</div>
    <button type="button" class="start-btn" data-action="start">▶ &nbsp;START DUEL</button>
    <p class="title-foot">Keyboard + mouse · Space ends your turn · M mutes</p>
  </div>`;
}

export function endHtml(state) {
  const won = state.phase === "win";
  const tally = COMBOS.filter((c) => state.ledger[c.key])
    .map((c) => `<span class="tally-row">${c.suits.map((s) => suitGlyph(s, 20)).join("+")}
      ${c.name} <b>×${state.ledger[c.key]}</b></span>`).join("");
  const sparks = won
    ? `<div class="sparks">${"<span></span>".repeat(18)}</div>` : "";
  return `<div class="end-screen ${won ? "won" : "lost"}">
    ${sparks}
    <p class="title-kicker">${won ? "THE LEDGER BALANCES IN YOUR FAVOUR" : "THE AUDITOR CLOSES THE BOOK"}</p>
    <h1 class="end-title">${won ? "✦ VICTORY ✦" : "DEFEAT"}</h1>
    <p class="end-sub">${won
      ? "The Auditor stamps your page PAID IN FULL and the lanterns flare gold."
      : "Your page is stamped OVERDUE. The lanterns gutter… but the ledger reopens."}</p>
    <div class="end-stats">
      <div><b>${state.round}</b><small>ROUNDS</small></div>
      <div><b>${Math.max(0, state.player.life)} ♥</b><small>YOUR LIFE LEFT</small></div>
      <div><b>${state.player.damageDealt}</b><small>DAMAGE DEALT</small></div>
      <div><b>${state.player.combosMade}</b><small>LEDGER ENTRIES</small></div>
    </div>
    <div class="end-tally"><h3>FINAL LEDGER TALLY</h3>${tally || "<span>No entries recorded.</span>"}</div>
    <div class="end-score">You ${Math.max(0, state.player.life)} ♥ &nbsp;—&nbsp; The Auditor ${Math.max(0, state.enemy.life)} ♥</div>
    <button type="button" class="start-btn" data-action="start">${won ? "▶ &nbsp;PLAY AGAIN" : "↻ &nbsp;TRY AGAIN"}</button>
  </div>`;
}

export function renderApp(root, state, muted) {
  if (state.phase === "title") root.innerHTML = titleHtml();
  else if (state.phase === "win" || state.phase === "loss") root.innerHTML = endHtml(state);
  else root.innerHTML = tableHtml(state, muted);
}
