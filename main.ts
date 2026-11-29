// HomeLedger's entrypoint for the make.fun grader (Node 22, stdlib only).
//
// The site itself lives in app/ next to this file: static HTML, CSS and ES
// modules, opened at app/index.html with no build step and no network use.
// What this file does is package it: copy app/ and screenshots/ into the
// output directory and write dossier.json there with the vendored make.fun
// helper. The dossier is what the judge reads — screenshots, first-load
// files and bytes, and the source — so vendor/makefun-frontend.ts stays
// untouched: the scorer expects dossier.json byte-identical to its own copy.
//
// Run it locally like this:
//   node serve.ts                    # then open http://localhost:8080
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(source, dest) {
  cpSync(join(rootDir, source), join(targetDir, dest), { recursive: true });
}

mkdirSync(targetDir, { recursive: true });
copyTree('app', 'app');
mkdirSync(join(targetDir, 'screenshots'), { recursive: true });
if (existsSync(join(rootDir, 'screenshots'))) {
  copyTree('screenshots', 'screenshots');
}

// Limits mirror the scorer's own: text_max_bytes is the only one that shapes
// the bytes; the rest refuse an entry the scorer would refuse anyway — more
// than 4 screenshots or one over 256 KiB, or app/ past 993 entries / 16 MiB
// (app/ counts beside /output's own 1000-entry cap, its screenshots/ and
// dossier.json).
const dossier = buildDossier(targetDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(targetDir, 'dossier.json'), dossier);
