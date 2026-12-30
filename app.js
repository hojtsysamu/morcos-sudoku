/* Morcos Sudoku – felület, mentés, statisztika. Minden adat a telefonon marad. */
(function () {
'use strict';
const S = Sudoku, $ = id => document.getElementById(id);
const NAMES = { konnyu: 'Könnyű', kozepes: 'Közepes', nehez: 'Nehéz', szakerto: 'Szakértő' };
const ABOUT = { konnyu: 'Laza bemelegítés', kozepes: 'Már figyelni kell', nehez: 'Jegyzetelni érdemes', szakerto: 'Igazi fejtörő' };
const THEMES = { vilagos: 'Világos', sotet: 'Sötét', menta: 'Menta', levendula: 'Levendula', barack: 'Barack' };
const OPTIONS = [
  ['errors', 'Hibák jelzése', 'A rossz számok pirosak lesznek'],
  ['clean', 'Jegyzetek takarítása', 'Beíráskor törli a feleslegessé vált jegyzeteket'],
  ['same', 'Azonos számok kiemelése', ''],
  ['timer', 'Időmérő mutatása', ''],
  ['buzz', 'Rezgés', '']
];
const pick = a => a[Math.floor(Math.random() * a.length)];
const SAY = {
  home: ['Na, megjöttél végre?', 'Foglaltam neked helyet.', 'Nem hiányoztál. Vagyis… kicsit.', 'Egy sudoku, aztán vacsora?'],
  start: ['Lássuk, mit tudsz.', 'Figyelek. Szigorúan.', 'Kezdd ott, ahol a legtöbb a szám.', 'Csak nyugodtan, ráérünk.'],
  back: ['Itt hagytuk abba. Vigyáztam rá.', 'Őriztem a helyed.'],
  error: ['Hmpf. Ezt nézd meg még egyszer.', 'Nem jó, de ettől még jól haladsz.', 'Ejnye. Mindenkivel előfordul.', 'Majdnem. Próbálj mást, menni fog.', 'Ezt most nem láttam. Javítsd ki gyorsan.'],
  good: ['Szép. De el ne bízd magad.', 'Látod, megy ez.', 'Elismerően bólintok.'],
  stuck: ['Elakadtál? Nézz rá egy másik blokkra.', 'Semmi baj, a nehezén rágódni kell.', 'Kérj egy tippet, nem árulom el senkinek.'],
  hint: ['Na gyere, megmutatom.', 'Figyelj, ezt így látom.', 'Bölcs dolog segítséget kérni.'],
  reveal: ['Ezt most elárultam.', 'Tessék. Egyszer belefér.'],
  full: ['Betelt a tábla, de valahol hiba van.'],
  win: ['Ezt szépen megoldottad. Büszke vagyok rád.', 'Remek munka. Megérdemelsz egy simogatást. Én is.', 'Tudtam, hogy menni fog.'],
  wake: ['Nem aludtam. Csak pihentettem a szemem.', 'Mi az? Ja, folytatjuk.']
};

/* ---------- mentés ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('morcos.' + k)) || d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem('morcos.' + k, JSON.stringify(v)); } catch { /* betelt vagy tiltott tár: a játék attól még megy */ } };
const set = Object.assign({ theme: 'vilagos', errors: true, clean: true, same: true, timer: true, buzz: true }, load('beallitas', {}));
let stats = load('stat', {}), queue = load('sor', {}), G = load('jatek', null);
if (G && !(G.v && G.v.length === 81 && G.n && G.sol && G.sol.length === 81 && NAMES[G.level])) G = null;
const save = () => store('jatek', G);

/* ---------- feladványok előre gyártása a háttérben ---------- */
let worker = null, wait = [];
try {
  worker = new Worker('worker.js');
  worker.onmessage = e => { const w = wait.shift(); if (w) w.done(e.data); };
  worker.onerror = () => { worker = null; const w = wait; wait = []; w.forEach(x => x.done(S.generate(x.level))); };
} catch { worker = null; }
const produce = level => new Promise(done => {
  if (!worker) return setTimeout(() => done(S.generate(level)), 30);
  wait.push({ level, done }); worker.postMessage(level);
});
async function fillQueue() { for (const l in NAMES) if (!queue[l]) { const p = await produce(l); queue[l] = p; store('sor', queue); } }

/* ---------- cica ---------- */
let moodTimer = 0, idleSec = 0;
function cat(mood, text, ms) {
  clearTimeout(moodTimer); Cat.mood($('catGame'), mood); if (text !== undefined) $('say').textContent = text;
  if (ms) moodTimer = setTimeout(() => Cat.mood($('catGame'), 'idle'), ms);
}
const buzz = p => { if (set.buzz && navigator.vibrate) navigator.vibrate(p); };

/* ---------- tábla ---------- */
let sel = -1, noteMode = false, H = null, paused = false, dialog = null, screen = 'home', good = 0;
const cells = [];
for (let i = 0; i < 81; i++) {
  const b = document.createElement('button'), r = S.rowOf(i), c = S.colOf(i);
  b.className = 'cell'; b.dataset.i = i; cells.push(b); $('board').append(b);
  b.baseClass = 'cell' + (c === 2 || c === 5 ? ' r' : '') + (r === 2 || r === 5 ? ' b' : '') + (c === 8 ? ' lastc' : '') + (r === 8 ? ' lastr' : '');
}
for (let d = 1; d <= 9; d++) { const b = document.createElement('button'); b.dataset.d = d; b.append(String(d), document.createElement('small')); $('pad').append(b); }
$('pad').insertAdjacentHTML('beforeend', '<button id="tErase"><svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4"/></svg>Törlés</button>');

const given = i => G.p[i] !== '0';
const wrong = i => G.v[i] && G.v[i] !== +G.sol[i];
const noteHtml = (mask, strike, hl) => { let o = '<span class="notes">'; for (let d = 1; d <= 9; d++) { const m = S.bit(d); o += `<span${strike & m ? ' class="x"' : hl & m ? ' class="hl"' : ''}>${mask & m ? d : ''}</span>`; } return o + '</span>'; };

function render() {
  if (!G) return;
  const cls = Array.from({ length: 81 }, () => []), over = {};
  if (H) decorate(H.steps[H.i], cls, over);
  else if (sel >= 0) {
    for (const p of S.PEERS[sel]) cls[p].push('peer');
    if (set.same && G.v[sel]) G.v.forEach((d, i) => { if (d === G.v[sel]) cls[i].push('same'); });
    cls[sel].push('sel');
  }
  const cur = !H && set.same && sel >= 0 ? G.v[sel] : 0;
  for (let i = 0; i < 81; i++) {
    const b = cells[i], d = G.v[i], bad = set.errors && wrong(i);
    b.className = b.baseClass + (given(i) ? ' given' : G.rev.includes(i) ? ' rev' : '') + (bad ? ' err' : '') + (cls[i].length ? ' ' + cls[i].join(' ') : '');
    const h = d ? String(d) : over[i] || (G.n[i] ? noteHtml(G.n[i], 0, cur ? S.bit(cur) : 0) : '');
    if (b.shown !== h) { b.innerHTML = h; b.shown = h; }
    b.setAttribute('aria-label', `${S.cellName(i)}, ${d ? d + (given(i) ? ', megadott' : bad ? ', hibás' : '') : G.n[i] ? 'jegyzet: ' + S.digits(G.n[i]).join(', ') : 'üres'}`);
    b.setAttribute('aria-pressed', i === sel);
  }
  for (const b of $('pad').children) if (b.dataset.d) {
    const left = 9 - G.v.filter(x => x === +b.dataset.d).length;
    b.lastChild.textContent = left > 0 ? left + ' maradt' : 'kész'; b.classList.toggle('done', left <= 0);
  }
  $('tUndo').disabled = !G.h.length; $('tNote').setAttribute('aria-pressed', noteMode);
  $('gLevel').textContent = NAMES[G.level]; tick();
}
const fmt = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
function tick() { $('gTime').textContent = set.timer && G ? fmt(G.t) : ''; }

/* ---------- lépések ---------- */
const snap = () => { G.h.push([G.v.join(''), G.n.join(), G.rev.join()]); if (G.h.length > 300) G.h.shift(); };
function put(i, d, how) {
  snap(); G.v[i] = d; G.n[i] = 0;
  if (how === 'reveal') G.rev.push(i);
  if (set.clean && d === +G.sol[i]) for (const p of S.PEERS[i]) G.n[p] &= ~S.bit(d);
  const full = !G.v.includes(0);
  if (full && !G.v.some((_, k) => wrong(k))) return win();
  if (wrong(i) && set.errors) { G.err++; good = 0; cat('offended', pick(SAY.error), 4500); buzz([40, 60, 40]); }
  else if (full) { cat('offended', pick(SAY.full), 6000); buzz([40, 60, 40]); }
  else { buzz(12); if (!how) { if (++good % 8 === 0 && set.errors) cat('idle', pick(SAY.good)); else if ($('catGame').dataset.mood !== 'idle') cat('idle', ''); } }
  save(); render();
}
function press(d) {
  if (!G || H || paused) return;
  if (sel < 0) return cat('idle', 'Előbb válassz ki egy mezőt.');
  if (given(sel) || G.rev.includes(sel)) return;
  if (noteMode) {
    if (G.v[sel]) return cat('idle', 'Ide már írtál számot. Előbb töröld.');
    snap(); G.n[sel] ^= S.bit(d); buzz(8); save(); return render();
  }
  if (G.v[sel] === d) return erase();
  put(sel, d);
}
function erase() {
  if (!G || H || paused || sel < 0 || given(sel) || G.rev.includes(sel) || (!G.v[sel] && !G.n[sel])) return;
  snap(); G.v[sel] = 0; G.n[sel] = 0; buzz(12); save(); render();
}
function undo() {
  if (!G || H || paused || !G.h.length) return;
  const [v, n, r] = G.h.pop(); G.v = [...v].map(Number); G.n = n.split(',').map(Number); G.rev = r ? r.split(',').map(Number) : [];
  save(); render();
}
function reveal() {
  if (paused || H) return;
  if (sel < 0 || (G.v[sel] && !wrong(sel))) return cat('wise', 'Válassz ki egy üres mezőt, és felfedem.', 4000);
  const i = sel; G.reveals++; cat('wise', pick(SAY.reveal), 3500); put(i, +G.sol[i], 'reveal');
}

/* ---------- tipp ---------- */
function hint() {
  if (paused || H) return;
  const bad = G.v.findIndex((_, i) => wrong(i));
  if (bad >= 0) H = { i: 0, steps: [{ t: 'bad', cell: bad }] };
  else { const s = S.hint(G.v); if (!s) return; H = { i: 0, steps: s }; }
  G.hints++; save(); cat('wise', pick(SAY.hint)); showHint();
}
function showHint() {
  const s = H.steps[H.i], end = H.i === H.steps.length - 1;
  $('hint').hidden = false; for (const e of document.querySelectorAll('.tools,.pad')) e.inert = true;
  $('hTitle').textContent = H.steps.length > 1 ? `Tipp (${H.i + 1}/${H.steps.length})` : 'Tipp';
  $('hText').textContent = s.t === 'bad' ? `Előbb javítsunk: a kiemelt mezőben (${S.cellName(s.cell)}) ${S.theNum(G.v[s.cell])} hibás.` : S.explain(s);
  $('hText').scrollTop = 0; $('hPrev').hidden = !H.i;
  $('hNext').textContent = s.t === 'bad' ? 'Törlöm' : end ? `Beírom ${S.theNum(s.d)}t` : 'Tovább';
  render();
}
function closeHint() { H = null; $('hint').hidden = true; for (const e of document.querySelectorAll('.tools,.pad')) e.inert = false; cat('idle', ''); render(); }
function hintNext() {
  const s = H.steps[H.i];
  if (H.i < H.steps.length - 1) { H.i++; return showHint(); }
  closeHint(); sel = s.cell;
  if (s.t === 'bad') erase(); else put(s.cell, s.d, 'hint');
}
function decorate(s, cls, over) {
  const mark = (a, c) => a.forEach(i => cls[i].push(c));
  if (s.t === 'bad') return mark([s.cell], 'h-elim');
  const units = s.lines || (s.unit !== undefined ? [s.unit, ...(s.unit2 !== undefined ? [s.unit2] : [])] : []);
  units.forEach(u => mark(S.UNITS[u], 'h-unit'));
  if (s.elim) {
    s.cells.forEach(i => { cls[i].push('h-pat'); over[i] = noteHtml(s.cands[i], 0, s.mask); });
    for (const [i, m] of s.elim) { cls[i].push(s.cells.includes(i) ? 'h-pat' : 'h-elim'); over[i] = noteHtml(s.cands[i], m, s.cells.includes(i) ? s.mask : 0); }
    return;
  }
  if (!s.after) { // melyik beírt számok zárják ki a többi mezőt
    if (s.t === 'hidden') { const e = S.UNITS[s.unit].filter(i => !G.v[i] && i !== s.cell); G.v.forEach((d, i) => { if (d === s.d && e.some(x => S.PEERS[x].includes(i))) cls[i].push('h-block'); }); }
    if (s.t === 'naked') { const seen = new Set(); S.PEERS[s.cell].forEach(i => { if (G.v[i] && !seen.has(G.v[i])) { seen.add(G.v[i]); cls[i].push('h-block'); } }); }
  }
  cls[s.cell].push('h-goal'); over[s.cell] = `<span class="goal">${s.d}</span>`;
}

/* ---------- játék indítása, vége ---------- */
async function start(level) {
  closeDialog(); $('levels').inert = true; $('homeSay').textContent = 'Egy pillanat, kitalálok egy jót…';
  let p = queue[level]; if (p) delete queue[level]; else p = await produce(level);
  store('sor', queue); $('levels').inert = false;
  G = { level, p: p.puzzle, sol: p.solution, v: [...p.puzzle].map(Number), n: new Array(81).fill(0), rev: [], h: [], t: 0, err: 0, hints: 0, reveals: 0 };
  const s = stats[level] = stats[level] || { started: 0, done: 0, total: 0, best: 0, solo: 0 }; s.started++; store('stat', stats);
  save(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  openGame(pick(SAY.start)); fillQueue();
}
function openGame(text) {
  sel = -1; H = null; noteMode = false; paused = false; good = 0; idleSec = 0; $('hint').hidden = true; $('paused').hidden = true;
  show('game'); render(); cat('idle', text);
}
function win() {
  const s = stats[G.level], solo = !G.hints && !G.reveals, best = solo && (!s.best || G.t < s.best);
  s.done++; s.total += G.t; if (solo) { s.solo++; if (best) s.best = G.t; }
  store('stat', stats); const g = G; render(); G = null; store('jatek', null); buzz([30, 50, 30, 50, 80]); cat('happy', '');
  openDialog(`<div id="catWin"></div><h2 class="center">Megoldottad!</h2><p class="center">${pick(SAY.win)}</p>
    <div class="facts center"><div><b>${fmt(g.t)}</b><span>${best ? 'új legjobb idő' : 'idő'}</span></div><div><b>${g.err}</b><span>hiba</span></div><div><b>${g.hints + g.reveals}</b><span>segítség</span></div></div>
    <button class="big primary" data-new="${g.level}">Még egy ${NAMES[g.level].toLowerCase()}</button><button class="big" data-home>Kezdőlap</button>`, 'win');
  Cat.mount($('catWin'), 'happy');
}
function pause(on) {
  if (!G || screen !== 'game' || on === paused) return; if (H) closeHint();
  paused = on; $('paused').hidden = !on; $('board').inert = on; if (on) { save(); cat('sleep', 'Szundítok egyet.'); } else { idleSec = 0; cat('idle', pick(SAY.wake)); }
}

/* ---------- képernyők, ablakok, Vissza gomb ---------- */
const guard = () => { if (!(history.state && history.state.g)) history.pushState({ g: 1 }, ''); };
function show(name) {
  screen = name; $('home').hidden = name !== 'home'; $('game').hidden = name !== 'game';
  if (name === 'game') guard();
  else {
    if (G) { if (H) closeHint(); save(); } paused = false; $('board').inert = false;
    $('homeSay').textContent = pick(SAY.home); const b = $('bCont'); b.hidden = !G;
    if (G) b.textContent = `Folytatás: ${NAMES[G.level].toLowerCase()}, ${fmt(G.t)}`;
  }
}
let before = null;
function openDialog(html, name) { if (!dialog) before = document.activeElement; dialog = name; $('dlg').innerHTML = html; $('dlg').scrollTop = 0; $('veil').hidden = false; $('home').inert = $('game').inert = true; guard(); $('dlg').focus({ preventScroll: true }); }
function closeDialog() { if (!dialog) return; dialog = null; $('veil').hidden = true; $('dlg').innerHTML = ''; $('home').inert = $('game').inert = false; if (before && before.isConnected) before.focus({ preventScroll: true }); }
function dismiss() { const w = dialog === 'win'; closeDialog(); if (w) show('home'); }
addEventListener('popstate', () => {
  if (dialog) dismiss(); else if (H) closeHint(); else if (screen === 'game') show('home');
  if (screen === 'game') guard();
});
const row = (id, t, d) => `<button class="row" role="switch" data-opt="${id}" aria-checked="${!!set[id]}"><span>${t}${d ? `<small>${d}</small>` : ''}</span><span class="sw"></span></button>`;
function settings() {
  openDialog(`<h2>Beállítások</h2><h3>Téma</h3><div class="themes">${Object.keys(THEMES).map(t => `<button data-theme="${t}" data-set-theme aria-pressed="${set.theme === t}"><i></i>${THEMES[t]}</button>`).join('')}</div>
    <div>${OPTIONS.map(o => row(...o)).join('')}</div><button class="big primary" data-close>Kész</button>`, 'set');
}
function statistics() {
  const L = Object.keys(NAMES), sum = L.reduce((a, l) => a + ((stats[l] || {}).done || 0), 0);
  openDialog(`<h2>Statisztika</h2><p>${sum ? `Eddig ${sum} feladványt oldottál meg.` : 'Még nincs megoldott feladványod. Morcos türelmesen vár.'}</p>
    <table><tr><th>Szint</th><th>Megoldva</th><th>Átlag</th><th>Legjobb*</th></tr>${L.map(l => { const s = stats[l] || {}; return `<tr><td>${NAMES[l]}</td><td>${s.done || 0} / ${s.started || 0}</td><td>${s.done ? fmt(Math.round(s.total / s.done)) : '–'}</td><td>${s.best ? fmt(s.best) : '–'}</td></tr>`; }).join('')}</table>
    <p class="soft">* Csak a tipp és felfedés nélkül megoldott játékok számítanak. A „megoldva” oszlop második száma az elkezdett játékoké.</p>
    <button class="big primary" data-close>Kész</button><button class="big" data-reset>Statisztika törlése</button>`, 'stat');
}
function askNew(level) {
  if (!G) return start(level);
  openDialog(`<h2>Új játékot kezdesz?</h2><p>A félbehagyott ${NAMES[G.level].toLowerCase()} játékod elvész.</p><button class="big primary" data-close>Mégsem</button><button class="big" data-new="${level}">Igen, új ${NAMES[level].toLowerCase()} játék</button>`, 'new');
}
function theme() {
  document.documentElement.dataset.theme = set.theme;
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
}

/* ---------- események ---------- */
$('dlg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('close' in d) dismiss();
  else if (d.new) start(d.new);
  else if ('home' in d) dismiss();
  else if ('setTheme' in d) { set.theme = d.theme; store('beallitas', set); theme(); for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); }
  else if (d.opt) { set[d.opt] = !set[d.opt]; b.setAttribute('aria-checked', set[d.opt]); store('beallitas', set); render(); }
  else if ('reset' in d) { if (d.sure) { stats = {}; store('stat', stats); statistics(); } else { d.sure = 1; b.textContent = 'Biztosan törlöd? Nem vonható vissza.'; } }
});
$('veil').addEventListener('click', e => { if (e.target === $('veil') && dialog !== 'win') dismiss(); });
$('levels').innerHTML = Object.keys(NAMES).map(l => `<button data-l="${l}">${NAMES[l]}<small>${ABOUT[l]}</small></button>`).join('');
$('levels').addEventListener('click', e => { const b = e.target.closest('button'); if (b) askNew(b.dataset.l); });
$('board').addEventListener('click', e => { const b = e.target.closest('.cell'); if (!b || !G) return; if (H) closeHint(); sel = +b.dataset.i; render(); });
$('pad').addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.dataset.d ? press(+b.dataset.d) : erase(); });
const on = (id, f) => $(id).addEventListener('click', f);
on('bCont', () => openGame(pick(SAY.back))); on('bStats', statistics); on('bSet', settings); on('bSet2', settings);
on('bBack', () => show('home')); on('bPause', () => pause(!paused)); on('paused', () => pause(false));
on('tUndo', undo); on('tHint', hint); on('tReveal', reveal); on('tNote', () => { if (!paused) { noteMode = !noteMode; render(); } });
on('hClose', closeHint); on('hNext', hintNext); on('hPrev', () => { H.i--; showHint(); });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (dialog) dismiss(); else if (H) closeHint(); return; }
  if (dialog || screen !== 'game' || !G || e.ctrlKey || e.metaKey) return;
  const mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (/^[1-9]$/.test(e.key)) press(+e.key); else if (e.key === 'Backspace' || e.key === 'Delete') erase();
  else if (mv && !H) { e.preventDefault(); sel = sel < 0 ? 40 : (sel + mv + 81) % 81; render(); cells[sel].focus(); }
});

/* Tétlenség: előbb bátorít, aztán elalszik. */
function wake() { if (idleSec >= 90 && G && !paused && !H && screen === 'game') cat('idle', pick(SAY.wake)); idleSec = 0; }
addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
setInterval(() => {
  if (!G || screen !== 'game' || document.hidden || paused || dialog) return;
  G.t++; tick(); if (G.t % 5 === 0) save();
  if (H) { idleSec = 0; return; }
  idleSec++; if (idleSec === 40) cat('idle', pick(SAY.stuck)); if (idleSec === 90) cat('sleep', '');
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && G) save(); });
addEventListener('pagehide', () => { if (G) save(); });

/* ---------- indulás ---------- */
theme(); Cat.mount($('catHome')); Cat.mount($('catGame')); show('home'); fillQueue();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
