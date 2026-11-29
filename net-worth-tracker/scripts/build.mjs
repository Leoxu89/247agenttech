import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// The retirement planner lives at the repo root (../retirement.html) so it can also be
// used as a standalone offline page. Keep a copy here so this folder deploys on its own.
if (existsSync('../retirement.html')) copyFileSync('../retirement.html', 'app/retirement.html');

const ownership = readFileSync('shared/ownership.js', 'utf8');
const html = readFileSync('app/index.html', 'utf8').replace('/* OWNERSHIP_HELPERS */', ownership);
// Served by the tracker, the planner reads snapshots live from the same origin.
const planner = readFileSync('app/retirement.html', 'utf8')
  .replace('<script>\n"use strict";', '<script>window.NW_LIVE_URL="/api/snapshots";</script>\n<script>\n"use strict";');
if (!planner.includes('window.NW_LIVE_URL=')) throw Error('Could not enable live data in the retirement planner.');
const auth = readFileSync('server/access.js', 'utf8');
const worker = readFileSync('server/worker.js', 'utf8');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/worker.mjs', 'const dashboard = ' + JSON.stringify(html) + ';\nconst planner = ' + JSON.stringify(planner) + ';\n' + auth + '\n' + ownership + '\n' + worker);
