/* Morcos, a cica. Saját SVG-rajz öt hangulattal: idle, happy, offended, wise, sleep.
   A bundás rétegek külön elemek, így mozgatáskor a telefonnak nem kell újrarajzolnia őket. */
(function () {
'use strict';
const BODY = 'M240 170C322 170 366 204 396 262C424 318 434 376 408 410C396 426 370 430 340 430H140C110 430 84 426 72 410C46 376 56 318 84 262C114 204 158 170 240 170Z';
const HEAD = 'M240 64C290 64 324 82 337 118C348 140 362 164 357 190C349 228 304 246 240 246C176 246 131 228 123 190C118 164 132 140 143 118C156 82 190 64 240 64Z';
const LEG = 'M112 418C104 380 106 336 126 308C146 288 176 300 184 334C190 364 186 396 184 418Z';
const EAR = 'M200 72C176 57 146 48 122 52C112 54 110 62 114 72C121 93 134 112 150 124Z';
const TAIL = 'M352 428C402 434 450 420 454 384C456 362 436 354 426 368C416 388 392 396 356 396Z';
const G = {
  body: k => `<radialGradient id="${k}body" gradientUnits="userSpaceOnUse" cx="235" cy="275" r="215"><stop offset="0" stop-color="#98a1b0"/><stop offset=".55" stop-color="#7a8494"/><stop offset="1" stop-color="#4d5563"/></radialGradient>`,
  head: k => `<radialGradient id="${k}head" gradientUnits="userSpaceOnUse" cx="232" cy="130" r="135"><stop offset="0" stop-color="#99a2b1"/><stop offset=".6" stop-color="#7f8999"/><stop offset="1" stop-color="#5a6270"/></radialGradient>`,
  leg: k => `<linearGradient id="${k}leg" x1="0" x2="1"><stop offset="0" stop-color="#596170"/><stop offset=".45" stop-color="#8b94a3"/><stop offset="1" stop-color="#5b6371"/></linearGradient>`,
  paw: k => `<linearGradient id="${k}paw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a1a9b6"/><stop offset="1" stop-color="#68717f"/></linearGradient>`,
  ear: k => `<linearGradient id="${k}ear" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a7382"/><stop offset="1" stop-color="#7f8999"/></linearGradient><linearGradient id="${k}earin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#94808b"/><stop offset="1" stop-color="#4c4a56"/></linearGradient>`,
  iris: k => `<radialGradient id="${k}iris"><stop offset=".25" stop-color="#ffcf4d"/><stop offset=".7" stop-color="#f2a01c"/><stop offset="1" stop-color="#a95c08"/></radialGradient><linearGradient id="${k}lidsh" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#1d1205" stop-opacity=".6"/><stop offset="1" stop-color="#1d1205" stop-opacity="0"/></linearGradient>`,
  puff: k => `<radialGradient id="${k}puff"><stop offset="0" stop-color="#b9c0cb"/><stop offset=".6" stop-color="#a5adba" stop-opacity=".75"/><stop offset="1" stop-color="#8a93a2" stop-opacity="0"/></radialGradient>`,
  dark: k => `<radialGradient id="${k}dark"><stop offset="0" stop-color="#2e3440" stop-opacity=".62"/><stop offset="1" stop-color="#2e3440" stop-opacity="0"/></radialGradient>`,
  sh: k => `<radialGradient id="${k}sh"><stop offset="0" stop-color="#000" stop-opacity=".4"/><stop offset=".7" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`
};
/* Szemek és száj hangulatonként. brow: [bal, jobb] szemöldök; mindkettő a bal szem tükrözhető rajza. */
const BROW_LOW = ['M-26 -23C-12 -32 10 -29 27 -13', 8, .5], BROW_SOFT = ['M-24 -20C-10 -36 12 -36 24 -22', 4, .3], BROW_UP = ['M-27 -28C-13 -47 11 -46 25 -30', 8, .5];
const CLOSED = 'M-25 2C-12 13 10 15 24 9';
const MOUTH_SAD = 'M240 187V199C232 203 218 206 208 217M240 199C248 203 262 206 272 217';
const MOODS = {
  idle: { shape: 'M-25 -4C-19 -22 11 -20 24 2C20 26 -18 28 -25 -4Z', lid: 'M-26 -5C-19 -22 11 -20 25 3', lw: 5.5, p: [-3, 3, 10, 13], hl: [3.6, 3.2, 1.5, .5], brow: [BROW_LOW, BROW_LOW], shut: CLOSED, mouth: MOUTH_SAD },
  happy: { shape: 'M-25 1C-22 -27 16 -30 25 2C19 21 -17 22 -25 1Z', lid: 'M-25 1C-22 -27 16 -30 25 2', lw: 4, p: [0, -2, 15, 16], hl: [5, 4.6, 2.6, .9], brow: [BROW_SOFT, BROW_SOFT], shut: 'M-24 9C-14 -5 13 -6 24 8', mouth: 'M240 187V197C234 210 214 212 200 198q-5-3-6-8M240 197C246 210 266 212 280 198q5-3 6-8' },
  offended: { shape: 'M-25 -2C-18 -16 12 -14 24 3C19 22 -18 24 -25 -2Z', lid: 'M-26 -3C-18 -16 12 -14 25 4', lw: 6, p: [10, 1, 9, 11], hl: [3.2, 2.8, 1.4, .5], brow: [BROW_LOW, BROW_UP], shut: CLOSED, mouth: 'M240 187V200M218 210C228 201 250 200 266 207' },
  wise: { shape: 'M-25 -1C-15 -11 14 -11 24 1C19 23 -18 24 -25 -1Z', lid: 'M-26 -2C-15 -12 14 -12 25 1', lw: 6, p: [0, 7, 11, 12], hl: [3.2, 2.6, 1.4, .5], brow: [BROW_SOFT, BROW_UP], shut: CLOSED, mouth: 'M240 187V199C233 207 219 207 210 201M240 199C247 207 261 207 270 201' },
  sleep: { asleep: true, brow: [BROW_SOFT, BROW_SOFT], shut: CLOSED, mouth: 'M240 187V199C233 206 221 206 213 202M240 199C247 206 259 206 267 202' }
};
const mir = s => `<g transform="translate(480 0) scale(-1 1)">${s}</g>`;
const svg = s => `<svg viewBox="14 24 456 424" aria-hidden="true" focusable="false">${s}</svg>`;

function eye(k, mood, x, m) {
  const c = MOODS[mood], id = `${k}${mood}${x}`, b = c.brow[m > 0 ? 0 : 1];
  let o = `<g transform="translate(${x} 148)">`;
  if (!c.asleep) {
    const [px, py, rx, ry] = c.p, h = c.hl;
    o += `<clipPath id="${id}"><path transform="scale(${m} 1)" d="${c.shape}"/></clipPath><g class="open"><path transform="scale(${m} 1)" d="${c.shape}" fill="#262a33" stroke="#262a33" stroke-width="6" stroke-linejoin="round"/>
    <g clip-path="url(#${id})"><circle cx="${px}" cy="${py}" r="34" fill="url(#${k}iris)"/><circle cx="${px}" cy="${py}" r="16" fill="none" stroke="#a85a08" stroke-width="11" stroke-dasharray="1 3.2" opacity=".28"/>
    <ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="#14161c"/><rect x="-30" y="-30" width="60" height="36" fill="url(#${k}lidsh)"/>
    <ellipse cx="${px + 5}" cy="${py - 7}" rx="${h[0]}" ry="${h[1]}" fill="#fff"/><circle cx="${px - 6}" cy="${py + 7}" r="${h[2]}" fill="#fff" opacity="${h[3]}"/></g>
    <path transform="scale(${m} 1)" d="${c.lid}" fill="none" stroke="#262a33" stroke-width="${c.lw}" stroke-linecap="round"/></g>`;
  }
  return o + `<path class="shut" transform="scale(${m} 1)" d="${c.shut}" fill="none" stroke="#262a33" stroke-width="5" stroke-linecap="round"/>
    <path transform="scale(${m} 1)" d="${b[0]}" fill="none" stroke="#4b5362" stroke-width="${b[1]}" stroke-linecap="round" opacity="${b[2]}"/></g>`;
}
function markup(k) {
  const leg = `<path class="furL" d="${LEG}" fill="url(#${k}leg)"/><path class="furP" d="M112 416C104 400 112 389 126 386C140 381 160 381 172 387C188 392 192 404 186 418C178 432 122 433 112 416Z" fill="url(#${k}paw)"/>
    <path d="M134 429C130 420 130 412 133 405M150 431C148 421 148 412 150 404M167 429C168 420 168 412 165 405" stroke="#454c59" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`;
  const ear = kk => `<defs>${G.ear(kk)}</defs>`, earIn = kk => `<path class="furE" d="${EAR}" fill="url(#${kk}ear)"/><path d="M180 74C162 65 142 60 125 61C127 79 138 97 151 108C158 94 168 83 180 74Z" fill="url(#${kk}earin)"/>
    <path d="M152 112C148 98 142 86 134 76M160 104C156 92 150 82 143 72M169 95C166 86 161 78 155 70" stroke="#aab2bf" stroke-width="1.6" fill="none" opacity=".75"/>`;
  const wh = `<path d="M196 196C160 188 124 188 92 198M195 202C162 202 128 208 100 222M198 208C172 214 146 226 126 242M197 190C166 176 136 170 108 172" fill="none" stroke="#eef1f5" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>
    <path d="M192 192h.1M185 199h.1M194 203h.1M203 196h.1M202 208h.1" stroke="#4b5260" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>`;
  const faces = Object.keys(MOODS).map(m => `<g class="mood ${m}">${eye(k, m, 192, 1)}${eye(k, m, 288, -1)}</g>`).join('');
  const mouths = Object.keys(MOODS).map(m => `<path class="mood ${m}" d="${MOODS[m].mouth}" stroke="#343a46" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return `<div class="ly">${svg(`<defs>${G.sh(k)}</defs><ellipse cx="244" cy="430" rx="212" ry="15" fill="url(#${k}sh)"/>`)}</div>
  <div class="ly c-tail">${svg(`<path class="furT" d="${TAIL}" fill="#616a79"/>`)}</div>
  <div class="ly c-body">${svg(`<defs>${G.body(k)}${G.leg(k)}${G.paw(k)}${G.dark(k)}${G.puff(k + 'b')}<clipPath id="${k}bc"><path d="${BODY}"/></clipPath></defs>
    <path class="furB" d="${BODY}" fill="url(#${k}body)"/><g clip-path="url(#${k}bc)"><ellipse cx="240" cy="240" rx="132" ry="52" fill="url(#${k}dark)"/><ellipse cx="240" cy="432" rx="95" ry="34" fill="url(#${k}dark)"/>
    <ellipse cx="98" cy="372" rx="26" ry="76" fill="url(#${k}dark)" opacity=".7"/><ellipse cx="382" cy="372" rx="26" ry="76" fill="url(#${k}dark)" opacity=".7"/><ellipse cx="240" cy="322" rx="62" ry="80" fill="url(#${k}bpuff)" opacity=".7"/></g>
    <g class="chest"></g>${leg}${mir(leg)}`)}</div>
  <div class="ly c-pose"><div class="ly c-head">
    <div class="ly c-earL">${svg(ear(k + 'l') + earIn(k + 'l'))}</div><div class="ly c-earR">${svg(ear(k + 'r') + mir(earIn(k + 'r')))}</div>
    <div class="ly">${svg(`<defs>${G.head(k)}</defs><path class="furH" d="${HEAD}" fill="url(#${k}head)"/>`)}</div>
    <div class="ly">${svg(`<defs>${G.iris(k)}${G.puff(k)}</defs><ellipse cx="240" cy="136" rx="17" ry="42" fill="url(#${k}puff)" opacity=".5"/>
      <path d="M224 84C226 94 227 102 226 112M240 80V108M256 84C254 94 253 102 254 112" stroke="#566070" stroke-width="5" fill="none" stroke-linecap="round" opacity=".3"/>${faces}
      <ellipse cx="240" cy="224" rx="28" ry="15" fill="url(#${k}puff)" opacity=".8"/><ellipse cx="216" cy="200" rx="36" ry="26" fill="url(#${k}puff)"/><ellipse cx="264" cy="200" rx="36" ry="26" fill="url(#${k}puff)"/>${mouths}
      <path d="M227 173C232 169 248 169 253 173C254 181 246 186 240 188C234 186 226 181 227 173Z" fill="#3b404c"/><path d="M232 173.5Q240 171 248 173.5" stroke="#828a99" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M232 180q3-2 4 1M248 180q-3-2-4 1" stroke="#171a21" stroke-width="2" fill="none" stroke-linecap="round"/>${wh}${mir(wh)}`)}</div>
  </div></div><div class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></div>`;
}

/* Bunda: rövid szőrszálak a felületen és a körvonalon. Rögzített véletlen, mindig ugyanaz. */
function fur(root) {
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const NS = 'http://www.w3.org/2000/svg';
  const add = (after, d, c, w, o) => { const p = document.createElementNS(NS, 'path'); for (const [a, b] of [['d', d], ['stroke', c], ['stroke-width', w], ['opacity', o], ['fill', 'none'], ['stroke-linecap', 'round']]) p.setAttribute(a, b); after.after(p); };
  const hair = (x, y, a, l) => { const b = a + (R() - .5) * .5; return `M${x.toFixed(1)} ${y.toFixed(1)}q${(Math.cos(a) * l * .5).toFixed(1)} ${(Math.sin(a) * l * .5).toFixed(1)} ${(Math.cos(b) * l).toFixed(1)} ${(Math.sin(b) * l).toFixed(1)}`; };
  const flow = { B: (x, y) => Math.atan2(1.1, (x - 240) / 170), H: (x, y) => Math.atan2(y - 172, (x - 240) * 1.15), L: () => Math.PI / 2, E: () => -2.5, T: () => 0, P: () => Math.PI / 2 };
  const cfg = { B: [1100, 11, 7], H: [800, 7.5, 5.5], L: [170, 8, 4.5], E: [60, 6, 4.5], T: [90, 9, 4.5], P: [70, 5, 4.5] };
  for (const t in cfg) root.querySelectorAll('.fur' + t).forEach(p => {
    const [num, len, edge] = cfg[t], b = p.getBBox(), pt = p.ownerSVGElement.createSVGPoint(), tones = ['', '', ''];
    for (let made = 0, guard = 0; made < num && guard < num * 4; guard++) {
      const x = pt.x = b.x + R() * b.width, y = pt.y = b.y + R() * b.height;
      if (p.isPointInFill(pt)) tones[made++ % 3] += hair(x, y, flow[t](x, y) + (R() - .5) * .5, len * (.7 + R() * .6));
    }
    ['#4c5462', '#aeb6c3', '#666f7e'].forEach((c, i) => add(p, tones[i], c, 1.3, [.34, .42, .4][i]));
    const L = p.getTotalLength(), e = ['', ''];
    for (let q = 0, i = 0; q < L; q += 2.1, i++) {
      const a = p.getPointAtLength(q), c = p.getPointAtLength((q + 1) % L);
      if (a.y > 424) continue;
      const n = Math.atan2(c.y - a.y, c.x - a.x) - Math.PI / 2, f = flow[t](a.x, a.y);
      const dir = Math.atan2(Math.sin(n) + Math.sin(f) * .9, Math.cos(n) + Math.cos(f) * .9);
      e[i % 2] += hair(a.x - Math.cos(n) * 3, a.y - Math.sin(n) * 3, t === 'E' || t === 'T' ? n + .5 : dir, edge * (.7 + R() * .6));
    }
    add(p, e[0], '#636c7b', 1.9, .95); add(p, e[1], '#7b8493', 1.7, .95);
  });
  const g = root.querySelector('.chest'), m = document.createElementNS(NS, 'path'); g.append(m); let l = '', d = '';
  for (let i = 0; i < 260; i++) { const u = R() * 2 - 1, y = 246 + R() * 118, w = 78 * (1 - (y - 246) / 210), h = hair(240 + u * w, y, Math.PI / 2 - u * .35, 15 + R() * 13); if (i % 5 < 3) l += h; else d += h; }
  add(m, l, '#bcc3ce', 1.6, .55); add(m, d, '#59616f', 1.5, .4); m.remove();
}

let tpl = null, n = 0;
const LABEL = { idle: 'Morcos, a cica figyel', happy: 'Morcos, a cica örül', offended: 'Morcos, a cica sértődötten néz', wise: 'Morcos, a cica segít', sleep: 'Morcos, a cica alszik' };
window.Cat = {
  mount(el, mood = 'idle') {
    if (!tpl) {
      const t = document.createElement('div'); t.className = 'cat'; t.style.cssText = 'position:absolute;visibility:hidden;width:300px;left:-999px;top:0';
      t.innerHTML = markup('KATT'); document.body.append(t); fur(t); tpl = t.innerHTML; t.remove();
    }
    el.classList.add('cat'); el.setAttribute('role', 'img');
    el.innerHTML = tpl.replaceAll('KATT', 'k' + (++n)); this.mood(el, mood);
  },
  mood(el, mood) { el.dataset.mood = mood; el.setAttribute('aria-label', LABEL[mood]); }
};
})();
