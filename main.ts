// Meadowbrook Garden — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into /output and writes
// /output/dossier.json with the vendored make.fun library, so the judge can
// read the game. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// When the dossier cannot be built, the program says why instead of writing
// a bad one: it walks the copied tree the same way the library does and
// lists every cap the tree breaks.
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES, buildDossier,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the gate enforces on this bounty: at most 4 screenshots of 256 KiB,
// a game tree of at most 993 entries and 48 MiB, and dossier text of 160 KiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const SHOT_MAX_BYTES = Math.min(CAPS.screenshots.max_bytes, DOSSIER_MAX_BYTES);
const SHOT_MAX_COUNT = Math.min(CAPS.screenshots.max, DOSSIER_MAX_IMAGES);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, CAPS));
  console.log('dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const problem of collectProblems(out)) console.error(`  ${problem}`);
  process.exitCode = 1;
}

/** Every gate problem in `out`, found by walking the copied tree. */
function collectProblems(dir) {
  const problems = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');

  let entries = 0;
  let bytes = 0;
  let indexBytes = -1;
  const walk = (path, rel) => {
    let items;
    try {
      items = readdirSync(path, { withFileTypes: true });
    } catch {
      problems.push(`dossier: ${rel || 'game/'} cannot be read`);
      return;
    }
    for (const item of items) {
      const childRel = rel ? `${rel}/${item.name}` : item.name;
      entries += 1;
      if (Buffer.byteLength(childRel) > GAME_PATH_MAX_BYTES) {
        problems.push(`dossier cap: game/${childRel} is over ${GAME_PATH_MAX_BYTES} bytes of path`);
      }
      const child = join(path, item.name);
      if (item.isDirectory()) walk(child, childRel);
      else if (item.isFile()) {
        const size = lstatSync(child).size;
        bytes += size;
        if (childRel === 'index.html') indexBytes = size;
      } else {
        problems.push(`dossier: game/${childRel} is not a plain file`);
      }
    }
  };

  if (!existsSync(gameDir)) {
    problems.push('dossier: game/ is missing');
  } else {
    walk(gameDir, '');
    if (entries > CAPS.game_max_files) problems.push(`dossier cap: game/ has ${entries} entries (max ${CAPS.game_max_files})`);
    if (bytes > CAPS.game_max_bytes) problems.push(`dossier cap: game/ is ${bytes} bytes (max ${CAPS.game_max_bytes})`);
    if (indexBytes === -1) problems.push('dossier: game/index.html is missing');
    else if (indexBytes > INDEX_HTML_MAX_BYTES) {
      problems.push(`dossier cap: game/index.html is ${indexBytes} bytes (max ${INDEX_HTML_MAX_BYTES})`);
    }
  }

  if (!existsSync(shotsDir)) {
    problems.push('dossier: screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
    if (shots.length === 0) problems.push('dossier: screenshots/ holds no image');
    if (shots.length > SHOT_MAX_COUNT) problems.push(`dossier cap: screenshots/ has ${shots.length} files (max ${SHOT_MAX_COUNT})`);
    const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > SHOT_MAX_BYTES) problems.push(`dossier cap: screenshots/${name} is ${size} bytes (max ${SHOT_MAX_BYTES})`);
      const head = readFileSync(join(shotsDir, name)).subarray(0, 8);
      const isPng = head.equals(pngHead);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return problems;
}
