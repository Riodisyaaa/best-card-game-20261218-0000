# Ember Ledger

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Riodisyaaa/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Riodisyaaa/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Bounty: https://make.fun/bounty/best-card-game-20261218-0000

A lantern-lit duel card game. You are the Lantern Keeper; across the table
sits **The Auditor**, keeper of the cold ledger. Both duelists start at
24 life with a five-card hand and 3 ember (energy), refilling each round
and growing to a maximum of 6. Reduce the Auditor to 0 life before it
stamps your page OVERDUE.

## The four suits

Every suit is told apart by colour **and** shape:

- **Ember** (orange triangle) — direct damage, some of it piercing shield.
- **Tide** (cyan droplet) — shield and healing.
- **Thorn** (green diamond) — poison that ticks at the start of a turn.
- **Gilt** (gold circle) — draw cards and gain extra ember.

Each card shows its ember cost (orange circle), its headline value (big
number), its suit glyph, name, and one-line effect.

## Ledger Entries (combos)

Playing two cards whose suits pair up in one turn triggers a named
**Ledger Entry** bonus, tracked in the combo ledger panel:

- Ember + Ember — **Double Ember**: +3 burn damage
- Tide + Tide — **Deep Tide**: +5 shield, heal 2
- Thorn + Thorn — **Briar Knot**: +2 poison
- Gilt + Gilt — **Golden Interest**: draw 2, +1 ember
- Tide + Thorn — **Leech Current**: deal 2, heal 3
- Ember + Gilt — **Gilded Spark**: +2 damage, draw 1

## Reading the Auditor

The Auditor's hand is face-up and its intent (ATTACK / DEFEND / GREED /
POISON) is labelled above it with a counter hint, so every enemy turn can
be read and answered: ward against the attack, poison through the ward,
or strike while it hoards Gilt.

## Controls

- **Mouse**: click a glowing card to play it; click END TURN when done.
- **Keyboard**: `1`–`5` play hand cards, `Space` or `E` ends the turn,
  `M` mutes the WebAudio blips, `Enter` starts from title/end screens.

## Running it

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome — no build step, no network requests, vanilla JS/CSS only.
Screenshot demo states: `?shot=title`, `?shot=table`, `?shot=win`,
`?shot=loss`.

`main.ts` (Node 22, standard library only) hands the entry in: it copies
`game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and
writes `dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.

Source layout: `game/src/deck.js` (cards and seeded decks),
`game/src/state.js` (duel state and turn flow), `game/src/combos.js`
(Ledger Entry rules), `game/src/ai.js` (the Auditor's intent and plays),
`game/src/render.js` (DOM rendering), `game/src/audio.js` (oscillator
sound), `game/src/main.js` (input and orchestration).

MIT licensed — see `LICENSE`.
