// Copies three.js from node_modules into ../public/js/lib for the classic UI,
// which loads it straight from disk without a bundler. Run after bumping three:
//   npm --prefix frontend run vendor:three
// three stopped shipping minified builds in r188, so minify here.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { minifySync } from 'vite';

const three = join(import.meta.dirname, '..', 'node_modules', 'three');
const lib = join(import.meta.dirname, '..', '..', 'public', 'js', 'lib');

for (const name of ['core', 'module']) {
  const { code, errors } = minifySync(`three.${name}.js`, readFileSync(join(three, 'build', `three.${name}.js`), 'utf8'), { module: true });
  if (errors?.length) throw new Error(`three.${name}.js: ${errors[0].message}`);
  writeFileSync(
    join(lib, `three.${name}.min.js`),
    `/**\n * @license\n * Copyright 2010-2026 Three.js Authors\n * SPDX-License-Identifier: MIT\n */\n${code.replaceAll('./three.core.js', './three.core.min.js')}`,
  );
}
copyFileSync(join(three, 'examples', 'jsm', 'controls', 'OrbitControls.js'), join(lib, 'OrbitControls.js'));
