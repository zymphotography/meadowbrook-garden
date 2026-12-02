// Meadowbrook Garden — the hand-in program.
//
// The game is the static files beside this file: game/ (game/index.html and
// the scripts a desktop browser loads offline, no network at play time) and
// screenshots/ (four staged renders, the first the cover). This program hands
// the entry in by copying both folders into the output directory and writing
// dossier.json there, built from the same files with the vendored
// buildDossier, so the summary the judge reads matches the game exactly.
//
// It runs in the grader's fresh container as an unprivileged user, the
// repository mounted read-only and the output directory writable. One thing
// it must never do is remove the output directory itself: deleting it would
// need write access to its parent, which the grader does not grant, and the
// run would die with EACCES. So this program only creates directories and
// copies files into the output directory, and never deletes anything.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   (without MAKEFUN_OUTPUT_DIR the output directory is /output)

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

/** The directory this file sits in: the repository root. */
const repoDir = dirname(fileURLToPath(import.meta.url));

/** Where the hand-in goes. */
const destDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** A screenshot's byte cap, from the bounty's gate. */
const SHOT_MAX_BYTES = 262144;

/** Print a message and stop with a failing exit. */
const die = (message: string): never => {
  console.error(`main.ts: ${message}`);
  process.exit(1);
};

const gameDir = join(repoDir, 'game');
if (!existsSync(gameDir)) die('game/ is missing: the playable game, game/index.html at its root');

const shotsDir = join(repoDir, 'screenshots');
if (!existsSync(shotsDir)) die('screenshots/ is missing: the four staged renders of the game');

// Name an oversized screenshot before the dossier step would refuse it.
for (const name of readdirSync(shotsDir).sort()) {
  if (name.startsWith('.')) continue;
  const size = statSync(join(shotsDir, name)).size;
  if (size > SHOT_MAX_BYTES) die(`screenshots/${name} is ${size} bytes, over the ${SHOT_MAX_BYTES} allowed`);
}

// Create the output directory and copy the entry into it.
mkdirSync(destDir, { recursive: true });
cpSync(gameDir, join(destDir, 'game'), { recursive: true });
cpSync(shotsDir, join(destDir, 'screenshots'), { recursive: true });

// The dossier, from the same caps the scorer's gate uses: only the text cap
// shapes the bytes; the others refuse an entry the scorer would refuse.
let dossier: Uint8Array;
try {
  dossier = buildDossier(destDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: SHOT_MAX_BYTES },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
} catch (err) {
  if (err instanceof DossierError) die(`no dossier.json written: ${err.message}`);
  throw err;
}
writeFileSync(join(destDir, 'dossier.json'), dossier);

console.log(`Meadowbrook Garden handed in to ${destDir}`);
