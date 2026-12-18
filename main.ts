// main.ts — Ember Ledger hand-in: copies game/ and screenshots/ to the output
// directory and writes dossier.json with the kit's buildDossier library.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

// Clear the output CONTENTS only — the output directory itself is never deleted.
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

for (const part of ["game", "screenshots"]) {
  const source = join(repoDir, part);
  if (!existsSync(source)) throw new Error(`missing ${part}/ in repository`);
  cpSync(source, join(outputDir, part), { recursive: true });
}

// Caps mirror the bounty gate: 160 KiB dossier text, 4 screenshots of 256 KiB,
// and the game tree limits from the rules.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`Ember Ledger handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outputDir}`);
