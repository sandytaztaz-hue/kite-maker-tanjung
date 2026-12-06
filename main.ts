// main.ts — hand-in program for The Kite-Maker of Tanjung.
// Copies game/ and screenshots/ into the output directory and writes
// output/dossier.json with buildDossier from ./vendor/makefun-game.ts.
// Runs on Node 22, standard library only.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  let dossier: Uint8Array;
  try {
    dossier = buildDossier(outDir, caps);
  } catch (err) {
    if (err instanceof DossierError) {
      const refusals = (err as DossierError & { refusals?: string[] }).refusals;
      if (refusals && refusals.length > 0) {
        for (const r of refusals) console.error(r);
      } else {
        console.error(err.message);
      }
      process.exit(1);
    }
    throw err;
  }
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier written: ${dossier.length} bytes to ${join(outDir, 'dossier.json')}`);
}

main();

// Determinism: the same repo tree always produces the same dossier bytes,
// so the two grader runs match byte for byte.
export {};
