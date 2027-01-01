/* Animal train: hook the numbered carriages to the engine in the right order, then send the train off. */
let TR = null;
// max: highest number, len: carriages on the train, step: counting by twos, back: counting down
// given: carriages already hooked on at the front, holes: only these many are missing, spare: extra carriages that don't belong
const TRAIN = [{ max: 5, len: 3 }, { max: 7, len: 4 }, { max: 9, len: 5 }, { max: 9, len: 5, holes: 3, spare: 1 },
  { max: 9, len: 5, back: 1, given: 1 }, { max: 9, len: 4, step: 2, given: 2, spare: 2 }];
const HUES = ['#e2405f', '#3f8fd6', '#ee8a1d', '#8765cc']; // one colour for a whole train, so colour never gives the order away

function newTrainRound() {
  mode = 'train';
  TR = { lv: save.train, i: 0, pals: guests(), ok: 0, all: 0 };
  newTrain();
}
function newTrain() {
  const L = TRAIN[TR.lv], step = L.step || 1, spots = Array.from({ length: L.len }, (_, i) => i);
  const starts = Array.from({ length: L.max - (L.len - 1) * step }, (_, i) => i + 1).filter(d => d !== TR.start);
  TR.start = mix(starts)[0];
  TR.want = spots.map(i => TR.start + i * step); if (L.back) TR.want.reverse();
  const open = L.holes ? mix(spots).slice(0, L.holes).sort() : spots.slice(L.given || 0), missing = open.map(i => TR.want[i]);
  const near = d => Math.min(...missing.map(m => Math.abs(m - d)));
  const spare = mix([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => !TR.want.includes(d))).sort((a, b) => near(a) - near(b)).slice(0, L.spare || 0);
  do TR.cars = mix([...missing, ...spare]); while (TR.cars.join().startsWith(missing.join())); // never in order already
  TR.at = spots.map(i => open.includes(i) ? null : -1); // what is on each place: null = nothing, -1 = was there from the start, or a place on the tray
  TR.riders = mix(Object.keys(PALS).filter(k => k !== TR.pals[TR.i])).slice(0, L.len);
  TR.open = TR.done = TR.tried = false;
  go('train'); trainPrompt();
}
function trainPrompt() {
  const w = t(), L = TRAIN[TR.lv];
  say(TR.open ? PALS[TR.pals[TR.i]][save.lang] : L.back ? w.trainBack : L.step ? w.trainSkip : L.holes ? w.trainGap : w.trainSort);
}

/* ---------- Drawing: everything stands on a rail at y = 0 ---------- */
const wheel = (x, r = 10) => `<circle cx="${x}" cy="${-r}" r="${r}" fill="#3b3350"/><circle cx="${x}" cy="${-r}" r="${r * .4}" fill="#ffd23f"/>`;
const seat = (k, x) => `<g transform="translate(${x} -109) scale(.36)">${pal(k)}</g>`;
const wagon = (d, hue) => `<rect y="-62" width="58" height="50" rx="10" fill="${hue}"/><rect x="6" y="-57" width="46" height="40" rx="7" fill="#fff6dc"/><text x="29" y="-22" text-anchor="middle" font-size="43" font-weight="600" fill="#2b2140">${d}</text>${wheel(14)}${wheel(44)}`;
const engine = k => `${k ? seat(k, 26) : ''}<path d="M0-4 12-22v18z" fill="#3b3350"/><path d="M12-82h20l-4 10v16H16v-16z" fill="#3b3350"/><rect x="4" y="-58" width="50" height="44" rx="14" fill="#2f9e63"/><rect x="40" y="-66" width="44" height="52" rx="8" fill="#23804f"/><circle cx="14" cy="-40" r="7" fill="#ffd23f"/><path d="M50-54h24" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>${wheel(22)}${wheel(46)}${wheel(70)}`;
const onTrack = i => TR.at[i] === -1 ? TR.want[i] : TR.at[i] === null ? null : TR.cars[TR.at[i]];
const hue = () => HUES[TR.i % HUES.length];
function carriages() {
  return TR.want.map((_, i) => {
    const d = onTrack(i), x = 90 + i * 62, tap = `data-place="${i}"`;
    return `<g transform="translate(${x} 0)">${d === null
      ? `<rect ${tap} x="2" y="-60" width="54" height="46" rx="10" fill="#fff6dc" fill-opacity=".45" stroke="#2b2140" stroke-width="3" stroke-dasharray="7 6"/><g opacity=".3">${wheel(14)}${wheel(44)}</g>`
      : `<path d="M-6-20h8" stroke="#3b3350" stroke-width="5"/><g class="rider ${TR.open ? 'in' : ''}">${seat(TR.riders[i], -7)}</g><g ${tap} ${TR.at[i] === -1 ? '' : 'class="loose"'}>${wagon(d, hue())}</g>`}</g>`;
  }).join('');
}
function trainScene() {
  const width = 90 + TR.want.length * 62, size = Math.min(1.25, 388 / width), x = 200 - width * size / 2;
  const bush = (x, y, r, c) => `<g transform="translate(${x} ${y})"><path d="M-5-30h10v32H-5z" fill="#8a4f2e"/><circle cy="${-30 - r * .7}" r="${r}" fill="${c}"/><circle cx="${-r * .35}" cy="${-30 - r}" r="${r * .4}" fill="#8ad873"/></g>`;
  const wood = Array.from({ length: 6 }, (_, i) => `<g transform="translate(${i * 400 - 1200} 0)">${bush(40, 300, 34, '#3f9d4f')}${bush(150, 290, 26, '#5cbd5f')}${bush(262, 302, 40, '#4bab55')}${bush(350, 288, 24, '#3f9d4f')}</g>`).join('');
  return `<circle cx="330" cy="62" r="34" fill="#ffd23f"/><g class="roll">${wood}</g>
  <path d="M-1000 296h2400v400h-2400z" fill="#57b36f"/><path d="M-1000 362h2400v22h-2400z" fill="#d9b878"/>
  <path class="ties" d="M-1000 373h2400" stroke="#7a4526" stroke-width="14" stroke-dasharray="10 15"/><path d="M-1000 365h2400" stroke="#6a6680" stroke-width="5"/>
  <g transform="translate(${x} 363) scale(${size})"><g id="guest"><g class="bump">
    <g fill="#fff"><circle class="puff" cx="22" cy="-92" r="9"/><circle class="puff" cx="22" cy="-92" r="9"/></g>
    ${engine(TR.pals[TR.i])}<g id="cars">${carriages()}</g></g></g></g>`;
}
function trainPad() {
  const w = t();
  if (TR.open) return `<h1>${PALS[TR.pals[TR.i]][save.lang]}</h1><button class="go" data-next aria-label="${w.next}">${I.next}</button>`;
  return `<div id="picnic"><div id="tray">${TR.cars.map((d, i) => `<button class="food ${TR.at.includes(i) ? 'gone' : ''}" data-car="${i}" aria-label="${d}"><svg viewBox="-3 -66 64 70" aria-hidden="true">${wagon(d, hue())}</svg></button>`).join('')}</div><button class="done" data-depart aria-label="${w.depart}"><svg viewBox="-4 -90 94 94" aria-hidden="true">${engine()}</svg></button></div>`;
}

/* ---------- Playing: tray -> track -> off it goes ---------- */
const canLoad = () => scr === 'train' && !TR.open && !busy;
function load(b, drop) { // a tap fills the first empty place; a drop fills the place under the finger
  const gaps = TR.at.flatMap((c, i) => c === null ? [i] : []), box = i => $(`[data-place="${i}"]`).getBoundingClientRect();
  if (!canLoad() || b.matches('.gone,.fly') || !gaps.length) return putBack(b);
  const off = i => { const r = box(i); return Math.abs(r.x + r.width / 2 - drop.clientX); };
  const to = drop ? gaps.reduce((a, i) => off(i) < off(a) ? i : a) : gaps[0], r = box(to);
  TR.at[to] = +b.dataset.car; // taken at once, so a quick second tap goes to the next place
  flyTo(b, r.x + r.width / 2, r.y + r.height / 2, () => { $('#cars').innerHTML = carriages(); notes([392, 523], .07); });
}
function unload(i) { // tapping a carriage on the track puts it back on the tray
  if (!canLoad() || TR.at[i] === null || TR.at[i] === -1 || $('.food.fly')) return;
  const b = $(`[data-car="${TR.at[i]}"]`); b.classList.remove('gone'); b.classList.add('back');
  TR.at[i] = null; $('#cars').innerHTML = carriages(); notes([440], .08);
}
function depart() {
  if (!canLoad() || $('.food.fly')) return;
  const no = () => { notes(WRONG, .17, .3); react('nope', 500); };
  if (TR.at.includes(null)) return no(); // not finished yet: doesn't count as a try
  const right = TR.want.every((d, i) => onTrack(i) === d);
  if (!TR.tried) { TR.tried = true; TR.all++; if (right) TR.ok++; }
  if (!right) return no();
  busy = TR.done = true; notes([523, 784], .08);
  const riders = document.querySelectorAll('.rider'), end = 500 + riders.length * 950;
  riders.forEach((g, i) => later(() => { g.classList.add('in'); notes([523 + i * 50], .08); say(t().num[TR.want[i]]); }, 500 + i * 950)); // everyone gets on while the voice counts
  later(() => { $('#scene').classList.add('drive'); notes([740, 932, 740, 932], .16, .12); say(t().trainGo); }, end);
  later(() => { busy = false; TR.open = true; top_(); pad(); say(t().hello(PALS[TR.pals[TR.i]][save.lang])); }, end + 1900);
}
function nextTrain() {
  if (++TR.i < TR.pals.length) return newTrain();
  grade('train', TR, TRAIN.length);
  goodNight(t().trainSay);
}
