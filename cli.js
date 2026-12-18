#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { parse, report } = require('./core');

try {
  const [input, output, lang='en'] = process.argv.slice(2);
  if (!input || !output || !['en','zh'].includes(lang)) {
    throw new Error('Usage: node cli.js input.json report.html [en|zh]');
  }
  if (fs.statSync(input).size > 24000000) throw new Error('Draft exceeds 24 MB.');
  const data = parse(fs.readFileSync(input, 'utf8'));
  const css = fs.readFileSync(path.join(__dirname, 'report.css'), 'utf8');
  const art = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, 'examples/tile.svg')).toString('base64');
  const html = `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SiteNote</title><style>body{margin:0}${css}</style><body>${report(data, lang==='zh', art)}</body></html>`;
  fs.writeFileSync(output, html, {flag:'wx'});
  console.log('Report saved to ' + output);
} catch (err) {
  console.error(err instanceof SyntaxError ? 'Invalid JSON draft.' : err.message);
  process.exitCode=1;
}
