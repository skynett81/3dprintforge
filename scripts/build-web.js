#!/usr/bin/env node
// Builds the /v2 dashboard into public/v2 when it is missing or belongs to
// another app version. Git, Pterodactyl and updater installs get the source
// only; desktop builds and the Docker image ship it ready-made.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public', 'v2');
const TMP = join(ROOT, 'public', `v2-build-${process.pid}`);
const MARK = 'app-version.txt';
const { version } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

export function webIsCurrent(out = OUT, want = version) {
  try { return existsSync(join(out, 'index.html')) && readFileSync(join(out, MARK), 'utf8').trim() === want; }
  catch { return false; }
}

function run(what, cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: ['ignore', 'inherit', 'inherit'], ...opts });
  if (r.status !== 0) throw new Error(`${what} failed`);
}

function build() {
  // The build tools are devDependencies, also when NODE_ENV is production
  run('npm ci', 'npm', ['--prefix', 'frontend', 'ci', '--include=dev', '--no-audit', '--no-fund'],
    { shell: process.platform === 'win32' });
  try {
    // Never through a shell: it would split a path with spaces, and Vite empties
    // the folder it is given
    run('vite build', process.execPath, [join(ROOT, 'frontend', 'node_modules', 'vite', 'bin', 'vite.js'),
      'build', 'frontend', '--outDir', TMP, '--emptyOutDir']);
    writeFileSync(join(TMP, MARK), version + '\n');
    // Replace the old build only once the new one is complete
    rmSync(OUT, { recursive: true, force: true });
    renameSync(TMP, OUT);
  } finally {
    rmSync(TMP, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (webIsCurrent() && !process.argv.includes('--force')) {
    console.log('The /v2 dashboard is up to date');
  } else {
    try {
      build();
      console.log(`Built the /v2 dashboard for ${version}`);
    } catch (e) {
      console.error(`Could not build the /v2 dashboard: ${e.message}. The classic dashboard still works. Try again with: npm run build:web`);
      process.exit(1);
    }
  }
}
