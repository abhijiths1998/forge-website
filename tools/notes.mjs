// Fetches the notes of every published Forge OS release into releases/<version>.txt:
// `node tools/notes.mjs`, then `node tools/changelog.mjs`. Drafts and test versions are left out.
// A version that is gone from GitHub keeps its file here.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../releases/', import.meta.url);
const headers = { accept: 'application/vnd.github+json', 'user-agent': 'forge-website' };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const answer = await fetch('https://api.github.com/repos/abhijiths1998/forge-os/releases?per_page=100', { headers });
if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
const releases = (await answer.json()).filter(r => !r.draft && !r.prerelease && /^v\d+(\.\d+){1,3}$/.test(r.tag_name));
if (!releases.length) throw new Error('GitHub lists no published release');
const wrong = [];
for (const r of releases) {
  const version = r.tag_name.slice(1);
  const lines = (r.body ?? '').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  // Better an old page than a broken one: notes in another form stop the run.
  const bad = lines.find(l => !/^[^:]{1,80}: \S/.test(l));
  if (!lines.length || bad) { wrong.push(`${r.tag_name}: ${bad ? `not "Title: text": ${bad}` : 'no notes'}`); continue; }
  const text = [`# date: ${r.published_at.slice(0, 10)}`, ...lines, ''].join('\n');
  const file = new URL(`${version}.txt`, root);
  if (existsSync(file) && readFileSync(file, 'utf8') === text) continue;
  writeFileSync(file, text);
  console.log(`${version}: notes updated`);
}
if (wrong.length) throw new Error(wrong.join('\n'));
console.log(`${releases.length} releases checked`);
