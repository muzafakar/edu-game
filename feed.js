/* Feed the friends: put the right number of snacks in the basket and send it to a hungry friend. */
let F = null;
// min, max: how many snacks a friend can ask for; count: the voice counts along as she fills the basket; ask: count the snacks and pick the number
// start: some snacks are already in the basket; plus: the snacks are on two plates
const FEED = [{ max: 3, count: 1 }, { max: 5, count: 1 }, { max: 5 }, { max: 5, ask: 1 },
  { min: 4, max: 9 }, { min: 4, max: 9, ask: 1 }, { min: 4, max: 9, start: 1 }, { min: 3, max: 9, ask: 1, plus: 1 }];
const big = () => FEED[F.lv].max > 5; // more snacks, drawn smaller
const snacks = () => big() ? 10 : 6; // on the tray: always at least one more than anyone asks for

const foodSvg = k => `<svg viewBox="0 0 48 48" aria-hidden="true">${FOODS[PALS[k].food].svg}</svg>`;
const foodName = (k, n) => { const f = FOODS[PALS[k].food][save.lang]; return Array.isArray(f) ? f[n === 1 ? 0 : 1] : f; };
const countScore = d => { const s = save.count[d]; return s ? (s[0] + 1) / (s[1] + 2) : .5; };

// Friends she has met come first; also used by the train
const guests = () => { const met = mix(save.friends); return line([...met, ...mix(Object.keys(PALS).filter(k => !met.includes(k)))]); };
function newFeedRound() {
  mode = 'feed';
  F = { lv: save.feed, i: 0, pals: guests(), ok: 0, all: 0, n: 0 };
  newGuest();
}
function newGuest() {
  const L = FEED[F.lv], all = Array.from({ length: L.max }, (_, i) => i + 1);
  F.n = mix(all).filter(d => d !== F.n && d >= (L.min || 1)).sort((a, b) => countScore(a) - countScore(b) + (Math.random() - .5) * .6)[0];
  const part = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  F.put = L.start ? Array.from({ length: part(1, F.n - 1) }, (_, i) => i) : []; // tray places now in the basket
  F.a = L.plus ? part(Math.max(1, F.n - 6), Math.min(6, F.n - 1)) : 0; // snacks on the first plate, six at most on each
  F.in = 0; // snacks eaten so far
  F.open = false; F.tried = false;
  F.keys = L.ask ? mix([F.n, ...mix(all.filter(d => d !== F.n && Math.abs(d - F.n) <= (big() ? 2 : 9))).slice(0, 2)]) : [];
  go('feed'); feedPrompt();
}
function feedPrompt() {
  const w = t(), k = F.pals[F.i], name = PALS[k][save.lang];
  say(F.open ? name : FEED[F.lv].plus ? w.howManyAll(foodName(k, 2)) : FEED[F.lv].ask ? w.howMany(foodName(k, 2)) : w.hungry(name, w.num[F.n], foodName(k, F.n)));
}
// Only the first answer for each friend counts towards progress
function record(right) {
  if (F.tried) return;
  F.tried = true; F.all++;
  const s = save.count[F.n] ??= [0, 0]; s[1]++; if (right) { s[0]++; F.ok++; }
  store();
}

/* ---------- Drawing ---------- */
const bit = (k, x, y, size, more = '') => `<svg ${more} x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 48 48"><path d="M0 0h48v48H0z" fill="none" pointer-events="all"/>${FOODS[PALS[k].food].svg}</svg>`;
const spot = (k, i, more) => big() ? bit(k, 257 + (i % 3) * 43, 209 + Math.floor(i / 3) * 52, 42, more) : bit(k, 259 + (i % 2) * 64, 207 + Math.floor(i / 2) * 69, 60, more);
const inBasket = () => F.put.map((id, i) => spot(F.pals[F.i], i, `data-out="${id}"`)).join('');
const BASKET = `<path d="M264 230V196a57 50 0 0 1 114 0v34" fill="none" stroke="#a8652f" stroke-width="11"/><rect x="250" y="196" width="142" height="226" rx="34" fill="#e2ab62"/><path d="M252 240h138M252 285h138M252 330h138M252 375h138M288 198v222M321 198v222M354 198v222" stroke="#cf9147" stroke-width="5"/><rect x="250" y="196" width="142" height="226" rx="34" fill="none" stroke="#a8652f" stroke-width="8"/>`;
const PLATE = (y, h) => `<rect x="250" y="${y}" width="142" height="${h}" rx="26" fill="#c98549" stroke="#7a4526" stroke-width="5"/>`;
const plates = k => Array.from({ length: F.n }, (_, i) => { const j = i < F.a ? i : i - F.a; return bit(k, 257 + (j % 3) * 43, (i < F.a ? 204 : 322) + Math.floor(j / 3) * 47, 42); }).join('');
const tummy = () => F.in ? `<ellipse cx="100" cy="188" rx="46" ry="37" fill="#fff" stroke="${PALS[F.pals[F.i]].d}" stroke-width="3"/>` + Array.from({ length: F.in }, (_, i) => big() ? bit(F.pals[F.i], 62 + (i % 4) * 19, 160 + Math.floor(i / 4) * 19, 18) : bit(F.pals[F.i], 60 + (i % 3) * 27, 161 + Math.floor(i / 3) * 27, 26)).join('') : '';
function feedScene() {
  const k = F.pals[F.i], ask = FEED[F.lv].ask, plus = FEED[F.lv].plus && !F.open, mat = F.open ? '' : plus ? plates(k) : ask ? Array.from({ length: F.n }, (_, i) => spot(k, i)).join('') : inBasket();
  return `<path d="M44 366h312l40 76H4z" fill="#e2405f"/><path d="M96 366 70 442M148 366l-12 76M200 366v76M252 366l12 76M304 366l26 76" stroke="#fff" stroke-width="13" opacity=".8"/><path d="M26 402h348" stroke="#fff" stroke-width="11" opacity=".8"/>
  <g transform="translate(${F.open ? 36 : -2} 112) scale(1.3)"><g id="guest">${pal(k)}
    <g id="mouth"><ellipse cx="${k === 'elephant' ? 74 : 100}" cy="113" rx="19" ry="16" fill="#7c1f35"/><ellipse cx="${k === 'elephant' ? 74 : 100}" cy="122" rx="11" ry="6" fill="#ff8a9b"/></g>
    <g id="tum">${tummy()}</g></g></g>
  <path d="M276 104l-26 36 52-26z" fill="#fff6dc"/><rect x="250" y="6" width="142" height="112" rx="34" fill="#fff6dc"/>
  <text x="${ask ? 321 : 292}" y="${plus ? 83 : 95}" text-anchor="middle" font-size="${plus ? 62 : 92}" font-weight="600" fill="#2b2140">${plus ? `${F.a}+${F.n - F.a}` : ask && !F.open ? '?' : F.n}</text>${ask ? '' : bit(k, 326, 36, 54)}
  ${F.open ? '' : `<g id="basket">${plus ? PLATE(196, 108) + PLATE(314, 108) : ask ? PLATE(196, 226) : BASKET}<g id="mat">${mat}</g></g>`}`;
}
const SEND = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 24V5M15 13l9-9 9 9" fill="none" stroke="#2b2140" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 27h40l-5 17H9z" fill="#e2ab62" stroke="#7a4526" stroke-width="3.5" stroke-linejoin="round"/><path d="M17 28l2 15M31 28l-2 15M7 35h34" stroke="#a8652f" stroke-width="2.5"/></svg>';
function feedPad() {
  const w = t(), k = F.pals[F.i], L = FEED[F.lv];
  if (F.open) return `<h1>${F.n} ${foodName(k, F.n)}</h1><button class="go" data-next aria-label="${w.next}">${I.next}</button>`;
  if (L.ask) return `<div class="keys big">${F.keys.map(d => `<button class="key" data-d="${d}">${d}</button>`).join('')}</div>`;
  return `<div id="picnic" class="${big() ? 'many' : ''}"><div id="tray">${Array.from({ length: snacks() }, (_, i) => `<button class="food ${F.put.includes(i) ? 'gone' : ''}" data-food="${i}" aria-label="${foodName(k, 1)}">${foodSvg(k)}</button>`).join('')}</div><button class="done" data-send aria-label="${w.send}">${SEND}</button></div>`;
}
function react(cls, ms) { // play a short reaction on the friend
  const s = $('#scene'); s.classList.remove(cls); void s.getBoundingClientRect(); s.classList.add(cls);
  later(() => s.classList.remove(cls), ms);
}

/* ---------- Playing: tray -> basket -> send ---------- */
const canFeed = () => scr === 'feed' && !F.open && !busy && !FEED[F.lv].ask;
function flyTo(b, x, y, landed) { // from the tray to a point on the screen
  const a = b.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(b).transform);
  b.classList.remove('held'); b.classList.add('fly'); b.style.transform = `translate(${m.e + x - a.x - a.width / 2}px,${m.f + y - a.y - a.height / 2}px) scale(.7)`;
  later(() => { b.classList.remove('fly'); b.classList.add('gone'); b.style.transform = ''; landed(); }, 280);
}
function give(b) { // the snack flies from the tray into the basket
  if (!canFeed() || b.matches('.gone,.fly')) return putBack(b);
  const g = $('#basket').getBoundingClientRect();
  flyTo(b, g.x + g.width / 2, g.y + g.height * .6, () => { F.put.push(+b.dataset.food); basketChanged(); });
}
function takeOut(i) { // tapping a snack in the basket puts it back on the tray
  if (!canFeed() || !F.put.includes(i)) return;
  F.put = F.put.filter(x => x !== i);
  const b = $(`[data-food="${i}"]`); b.classList.remove('gone'); b.classList.add('back');
  basketChanged();
}
function basketChanged() {
  $('#mat').innerHTML = inBasket(); notes([440 + F.put.length * 50], .08);
  if (FEED[F.lv].count && F.put.length) say(t().num[F.put.length]);
}
function putBack(b) { b.classList.remove('held'); b.style.transform = ''; }
function send() {
  if (!canFeed() || $('.food.fly')) return; // a snack is still on its way to the basket
  if (!F.put.length) { notes(WRONG, .17, .3); return react('nope', 500); }
  const right = F.put.length === F.n;
  record(right); busy = true; $('#scene').classList.add('sent');
  if (right) { later(() => notes([523, 784], .08), 450); return eatAll(700); }
  later(() => { notes(WRONG, .17, .3); react('nope', 500); }, 550);
  later(() => { $('#scene').classList.remove('sent'); busy = false; }, 1200); // the basket comes back to be fixed
}
function eatAll(wait) {
  for (let i = 0; i < F.n; i++) later(bite, wait + i * 1000); // time to hear each number
  later(full, wait + F.n * 1000 + 100);
}
function bite() {
  F.in++; $('#mat').lastElementChild.remove(); $('#tum').innerHTML = tummy();
  react('gape', 260); react('chomp', 350); notes([523 + F.in * 50], .08); say(t().num[F.in]);
}
function answer(d, el) {
  if (busy || F.open) return;
  record(d === F.n);
  if (d !== F.n) { notes(WRONG, .17, .3); el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); return; }
  busy = true; notes([523, 784], .08); el.classList.add('yes'); say(t().num[d]);
  eatAll(1050);
}
function full() {
  const w = t(), k = F.pals[F.i];
  busy = false; F.open = true; scene(); top_(); pad();
  $('#scene').classList.add('happy'); notes([392, 523, 659, 784, 1047]);
  later(() => say(w.full(w.num[F.n], foodName(k, F.n))), 600);
}
function nextGuest() {
  if (++F.i < F.pals.length) return newGuest();
  grade('feed', F, FEED.length);
  goodNight(t().fedSay);
}

/* ---------- Dragging snacks and carriages: a drop anywhere on the picture counts, and so does a tap ---------- */
let drag = null;
const onStage = e => { const r = $('#stage').getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
$('#pad').addEventListener('pointerdown', e => {
  const b = e.target.closest('.food');
  if (!b || drag || !(b.dataset.car ? canLoad() : canFeed()) || b.matches('.gone,.fly')) return;
  drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY, far: false };
  b.setPointerCapture(e.pointerId); b.classList.remove('back'); b.classList.add('held');
});
addEventListener('pointermove', e => {
  if (drag?.id !== e.pointerId) return;
  const x = e.clientX - drag.x, y = e.clientY - drag.y;
  if (Math.hypot(x, y) > 12) drag.far = true;
  drag.b.style.transform = `translate(${x}px,${y}px) scale(1.15)`;
});
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => {
  if (drag?.id !== e.pointerId) return;
  const d = drag; drag = null;
  if (!d.b.isConnected) return;
  if (x === 'pointerup' && (!d.far || onStage(e))) d.b.dataset.car ? load(d.b, d.far && e) : give(d.b); else putBack(d.b);
});
