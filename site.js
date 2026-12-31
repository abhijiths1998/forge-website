'use strict';
const still = matchMedia('(prefers-reduced-motion: reduce)');

// The time of day goes on by itself until the visitor chooses one.
const TIMES = ['dawn', 'day', 'dusk', 'night'];
let clock;
function time(t) {
  document.body.dataset.time = t;
  const all = $$('.times button');
  press(all, all.find(b => b.dataset.t === t));
}
$$('.times button').forEach(b => b.onclick = () => { clearInterval(clock); time(b.dataset.t); });
time('dusk');
if (!still.matches) clock = setInterval(() => {
  if (!document.hidden && scrollY < innerHeight) time(TIMES[(TIMES.indexOf(document.body.dataset.time) + 1) % 4]);
}, 7000);

// Light on the lake: short glints under the horizon.
{
  const c = $('#water'), x = c.getContext('2d'), glints = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() ** 1.5, s: Math.random() * 6.3, v: .5 + Math.random() }));
  let seen = true, last = 0;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(c);
  const draw = now => {
    requestAnimationFrame(draw);
    if (!seen || still.matches || now - last < 33) return;
    last = now;
    const w = c.clientWidth, h = c.clientHeight;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    x.clearRect(0, 0, w, h);
    // Where `cover` at 50% 60% puts the picture's horizon (60% down).
    const ih = Math.max(h, w * 9 / 16), top = (h - ih) * .6 + ih * .61;
    x.fillStyle = '#fff';
    for (const g of glints) {
      const a = Math.sin(now / 900 * g.v + g.s);
      if (a <= 0) continue;
      const len = (16 + 90 * g.y) * a;
      x.globalAlpha = a * .22;
      x.fillRect(g.x * w - len / 2, top + g.y * (h - top), len, 1 + g.y * 1.6);
    }
  };
  requestAnimationFrame(draw);
}

// Tabs over pictures.
$$('[data-tabs]').forEach(bar => {
  const shots = [...$('#' + bar.dataset.tabs).children], all = [...bar.children];
  const show = i => { shots.forEach((f, n) => f.classList.toggle('on', n === i)); press(all, all[i]); };
  all.forEach((b, i) => { b.onclick = () => show(i); });
  show(0);
});

$('#themes').innerHTML = Object.entries(THEMES).map(([n, c]) => `<button data-n="${n}"><i style="background:${c[0]};--c:${c[2]};--a:${c[6]}"></i>${n}</button>`).join('');
$$('#themes button').forEach(b => { b.onclick = () => theme(b.dataset.n); });
theme(current);
// The imitation of Striker: a few words, a change on this page, and Undo.
{
  const reply = $('#reply'), line = $('#line');
  const now = () => [document.body.dataset.time, $('#themes [aria-pressed=true]').dataset.n];
  const ask = text => {
    const t = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), [hour, look] = now();
    const has = w => new RegExp(`\\b${w}\\b`).test(t);
    const name = Object.keys(THEMES).find(n => has(n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) ?? (has('light') ? 'Mint' : has('dark') ? 'Midnight' : null);
    const at = TIMES.find(has) ?? (has('morning') ? 'dawn' : has('evening') || has('sunset') ? 'dusk' : null);
    if (!name && !at) { reply.textContent = 'This imitation only knows times of day and themes. Try one of the buttons.'; return; }
    clearInterval(clock);
    if (at) time(at);
    if (name) theme(name);
    reply.textContent = [name && `Theme: ${look} to ${name}.`, at && `The lake at the top: ${hour} to ${at}.`].filter(Boolean).join(' ') + ' ';
    const undo = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Undo', className: 'btn small' });
    undo.onclick = () => { time(hour); theme(look); reply.textContent = 'Back as it was.'; line.focus(); };
    reply.append(undo);
  };
  $('#say').onsubmit = e => { e.preventDefault(); ask(line.value || line.placeholder); };
  $('#chips').innerHTML = ['Turn on light mode', 'Use the Aurora theme', 'Make it night', 'Ember at sunset'].map(s => `<button type="button">${s}</button>`).join('');
  let typing;
  $$('#chips button').forEach(b => {
    b.onclick = () => {
      clearInterval(typing);
      const s = b.textContent;
      if (still.matches) { line.value = s; ask(s); return; }
      let n = 0;
      typing = setInterval(() => { line.value = s.slice(0, ++n); if (n >= s.length) { clearInterval(typing); ask(s); } }, 34);
    };
  });
}

$('#grid').innerHTML = `ingot Files,prospector Web,foundry Office,etch Notes that listen,daymark Calendar,bloomery Software store,firebrand Game library,cinder Small games,striker Assistant,mettle AI models,meniscus Terminal,anvil Developer tools,patina Themes,temper Settings,hallmark Screenshots,tongs Clipboard and emoji,bellows Voice typing,weld Phone link,diecast Websites as apps,smelter Opens other packages,mould Setups to switch,quench Cooling,stockpile Backup,firstheat Welcome`
  .split(',').map(s => { const [id, ...what] = s.split(' '); return `<li><img src="img/apps/${id}.svg" alt="" width="72" height="72"><b>${id[0].toUpperCase() + id.slice(1)}</b>${what.join(' ')}</li>`; }).join('');
