# Local adapters for the docs site

Docusaurus pins two packages whose security fixes only exist under another name
or in a newer major. These adapters contain no upstream code; they forward to the
fixed packages, which are ordinary npm dependencies in `../package.json`.
`overrides` in that file points the old names here.

## html-minifier-adapter

- **Replaces:** `html-minifier-terser` (all versions up to 8.0.0 have open
  advisories, no fixed release).
- **Forwards to:** `html-minifier`, the original project, maintained again since
  version 5 and fixed in 5.6.4.
- **Why an adapter:** Docusaurus and html-webpack-plugin load it with `require()`,
  and `html-minifier` only exports an ES module.
- **Remove when:** `npm ls html-minifier-terser` shows that neither
  `@docusaurus/bundler` nor `html-webpack-plugin` depends on it.

## domutils-compat

- **Replaces:** `domutils` 2 and 3 (fixed in 4.1.0 only).
- **Forwards to:** `domutils` 4, installed as `domutils-4`, plus the node checks
  (`isTag` and friends) that version 4 left to `domhandler`.
- **Why an adapter:** `cheerio-select` and `css-select` 4/5 read those checks off
  `domutils`.
- **Remove when:** `npm ls domutils` shows only packages that accept version 4.

After changing or removing one, run `npm run build` and check the blog feeds
(`build/blog/rss.xml`).

## License

The adapters are part of 3DPrintForge (AGPL-3.0-only, see `../../LICENSE`).
`html-minifier` is MIT; `domutils` and `domhandler` are BSD-2-Clause. Their
license texts ship with the packages in `node_modules`.
