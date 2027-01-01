// Docusaurus and html-webpack-plugin require() html-minifier-terser, which has
// unpatched advisories and no fixed release. html-minifier is maintained again
// and has the same minify(html, options) API, but is ESM-only, so load it lazily.
// Remove this folder once neither package depends on html-minifier-terser.
exports.minify = async (html, options) => (await import('html-minifier')).minify(html, options);
