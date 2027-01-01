// Writes changelog.html from releases/*.txt: `node tools/changelog.mjs`.
// A file is "# date: YYYY-MM-DD", then one "Title: text" a line (docs/releases in forge-os).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const parts = v => v.split('.').map(Number);
const newer = (a, b) => { for (let i = 0; i < 4; i++) { const d = (parts(b)[i] ?? 0) - (parts(a)[i] ?? 0); if (d) return d; } return 0; };
const versions = readdirSync(new URL('releases/', root)).filter(f => f.endsWith('.txt')).map(f => f.slice(0, -4)).sort(newer);
const one = (v, i) => {
  const lines = readFileSync(new URL(`releases/${v}.txt`, root), 'utf8').split('\n').filter(Boolean);
  const date = lines[0].match(/^# date: (\d{4}-\d\d-\d\d)$/)?.[1];
  if (!date) throw new Error(`releases/${v}.txt: the first line must be "# date: YYYY-MM-DD"`);
  const shown = new Date(date + 'T12:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const items = lines.filter(l => !l.startsWith('#')).map(l => { const at = l.indexOf(': '); if (at < 1) throw new Error(`${v}: ${l}`); return `<li><h3>${esc(l.slice(0, at))}</h3><p>${esc(l.slice(at + 2))}</p></li>`; });
  return `<section class="release" id="v${v}"><div class="when"><h2>${v}</h2><time datetime="${date}">${shown}</time>${i ? '' : '<b class="latest">Newest</b>'}</div><ul>${items.join('\n')}</ul></section>`;
};
writeFileSync(new URL('changelog.html', root), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>What's new in Forge OS</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="What changed in each version of Forge OS.">
<meta property="og:title" content="What's new in Forge OS">
<meta property="og:image" content="https://forgeos.page/img/share.jpg">
<meta property="og:url" content="https://forgeos.page/changelog.html">
<meta name="theme-color" content="#12172b">
<link rel="canonical" href="https://forgeos.page/changelog.html">
<link rel="icon" href="img/logo.svg">
<link rel="stylesheet" href="style.css">
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header>
  <a class="brand" href="./"><img src="img/logo.svg" alt="" width="36" height="36">Forge OS</a>
  <nav aria-label="Versions">${versions.slice(0, 6).map(v => `<a href="#v${v}">${v}</a>`).join('')}</nav>
  <a class="btn small" href="./#get">Get Forge</a>
</header>
<div class="top"><div class="wrap"><h1>What's new</h1><p>Every version of Forge OS, newest first. To get the newest, open Updates.</p></div></div>
<main id="main" class="wrap log">
${versions.map(one).join('\n')}
</main>
<footer class="wrap"><span><a href="./">Forge OS</a></span><span><a href="https://github.com/abhijiths1998/forge-os/releases">All files on GitHub</a></span></footer>
<script src="theme.js"></script>
</body>
</html>
`);
console.log(`changelog.html: ${versions.join(', ')}`);
