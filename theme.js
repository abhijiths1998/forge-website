'use strict';
// Shared by every page: the chosen theme is remembered in this browser.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const press = (all, on) => all.forEach(b => b.setAttribute('aria-pressed', b === on));
// Forge's own themes (apps/forge_ui/lib/src/theme.dart); the first is the feature book's.
const THEMES = {
  'Still Water': ['#12172b', '#1c2340', '#313a5e', '#d9ddec', '#ffffff', '#a9b1cd', '#ff8a4a', '#1d0e05'],
  Midnight: ['#0d1118', '#171e2a', '#2c3747', '#d5dde8', '#ffffff', '#a0aec0', '#5cc8ff', '#04121b'],
  Ember: ['#21130e', '#331f17', '#553628', '#eeddd4', '#ffffff', '#cdb0a2', '#ff8a4c', '#1d0e05'],
  Aurora: ['#1b1130', '#291b47', '#443068', '#e2daee', '#ffffff', '#b8a8d2', '#4fe3c1', '#03211a'],
  'Rosé': ['#25121d', '#381d2d', '#5c334b', '#f0dbe5', '#ffffff', '#d0a9bb', '#ff7aa8', '#2a0412'],
  Mint: ['#eef8f4', '#dcf0e8', '#b9dccf', '#23473c', '#0c2a21', '#41665a', '#0f7d5f', '#ffffff'],
};
const VARS = ['bg', 'card', 'line', 'ink', 'head', 'soft', 'acc', 'on'];
let current;
function theme(name) {
  current = name;
  VARS.forEach((v, i) => document.documentElement.style.setProperty('--' + v, THEMES[name][i]));
  const all = $$('#themes button');
  press(all, all.find(b => b.dataset.n === name));
  try { localStorage.setItem('forge-theme', name); } catch { /* private window */ }
}
let kept = null;
try { kept = localStorage.getItem('forge-theme'); } catch { /* private window */ }
theme(Object.hasOwn(THEMES, kept ?? '') ? kept : 'Still Water');
