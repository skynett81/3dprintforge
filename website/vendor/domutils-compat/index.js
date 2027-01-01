// cheerio-select and css-select 4/5 (used by Docusaurus and svgo) read these
// helpers off domutils, but domutils 4 - the only line with security fixes -
// dropped them. Remove this folder once neither package is in the tree.
export * from 'domutils-4';
export { hasChildren, isCDATA, isComment, isDocument, isTag, isText } from 'domhandler';
