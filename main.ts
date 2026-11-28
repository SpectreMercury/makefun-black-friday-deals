// Hands in Receipts, a Black Friday deal finder (Node 22, standard library only).
//
// The site is the static app/ folder beside this file: plain HTML, CSS and ES modules with its deals in
// app/deals-data.js, so it runs from its own files with no build step and no network request. This
// program copies app/ and screenshots/ to the output folder and writes dossier.json there with the
// kit's unchanged vendor/makefun-frontend.ts. It reads nothing but this repository and writes nothing
// but the output folder, so two runs write the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts     (outside the grader; /output inside it)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The scorer's own limits for this bounty: buildDossier refuses an entry the gate would refuse.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const repository = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function handInFolder(name: string): void {
  const from = join(repository, name);
  const to = join(output, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(output, { recursive: true });
handInFolder('app');
handInFolder('screenshots');
writeFileSync(join(output, 'dossier.json'), buildDossier(output, DOSSIER_LIMITS));
