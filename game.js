/* max: highest number, len: code length, mix: shuffled keys, keys: how many keys (all of them if not given)
   hear: the code is only spoken, gap: a number is missing from a row, hide: the code disappears at the first tap */
const LEVELS = [{ max: 3, len: 1, keys: 3 }, { max: 5, len: 1, keys: 3 }, { max: 5, len: 2 }, { max: 5, len: 2, mix: 1 }, { max: 5, len: 3, mix: 1 },
  { max: 9, len: 2, mix: 1 }, { max: 9, len: 4, mix: 1 }, { max: 9, len: 2, mix: 1, hear: 1 }, { max: 9, len: 1, keys: 6, gap: 1 }, { max: 9, len: 3, mix: 1, hide: 1 }];
const PLAYS = [5, 10, 15, 20]; // choices for how many friends come in one round, in every game
const WRONG = [247, 185]; // the soft two-note sound for a wrong try

/* ---------- Saved progress ---------- */
const KEY = 'secret-door-v1';
const fresh = () => ({ lang: 'id', level: 0, feed: 0, train: 0, plays: 10, auto: true, house: true, friends: [], digits: {}, count: {} });
let save = fresh();
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
if (!PLAYS.includes(save.plays)) save.plays = 10;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const t = () => T[save.lang];

/* ---------- Sound ---------- */
const synth = window.speechSynthesis;
const voice = () => synth?.getVoices().find(v => (save.lang === 'id' ? /^(id|in)([-_]|$)/i : /^en([-_]|$)/i).test(v.lang));
synth?.getVoices();
// Recorded phrases (voice-id.js, voice-en.js) come first; the device's own voice is the backup.
const VOICES = {}, urls = {}, player = new Audio();
const loadVoice = lang => loadVoice[lang] ??= new Promise(done => {
  const s = document.createElement('script'); s.src = `voice-${lang}.js`; s.onload = s.onerror = done; document.head.append(s);
});
function say(text) { // one phrase, or a list of phrases to say one after another
  hush();
  const turn = say.turn = {}, parts = [text].flat(), clips = VOICES[save.lang] || {};
  const from = i => {
    if (say.turn !== turn || i >= parts.length) return; // a newer phrase also stops this one: that is fine
    const clip = clips[parts[i]], id = save.lang + parts[i], rest = () => speak(parts.slice(i).join(' '));
    if (!clip) return rest();
    urls[id] ??= URL.createObjectURL(new Blob([Uint8Array.from(atob(clip), c => c.charCodeAt(0))], { type: 'audio/mpeg' }));
    player.src = urls[id]; player.onended = () => from(i + 1);
    player.play().catch(() => { if (say.turn === turn) rest(); });
  };
  from(0);
}
function hush() { say.turn = null; player.pause(); if (synth?.speaking || synth?.pending) synth.cancel(); }
function speak(text) {
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(text), v = voice();
  u.lang = save.lang === 'id' ? 'id-ID' : 'en-US'; if (v) u.voice = v;
  u.rate = .85;
  speak.last = u; // keep a reference, some browsers drop the utterance otherwise
  if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(() => speak.last === u && synth.speak(u), 60); } else synth.speak(u);
}
let ac;
function notes(list, gap = .12, vol = .16) {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    list.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + i * gap;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .015); g.gain.exponentialRampToValueAtTime(.001, at + .4);
      o.connect(g).connect(ac.destination); o.start(at); o.stop(at + .45);
    });
  } catch {}
}

/* ---------- Icons ---------- */
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="#2b2140" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { play: ico('<path d="M8 5v14l11-7z" fill="#2b2140"/>'), next: ico('<path d="M4 12h15M13 5l7 7-7 7"/>'), back: ico('<path d="M15 5l-7 7 7 7"/>'), hear: ico('<path d="M4 9v6h4l5 4V5L8 9z" fill="#2b2140"/><path d="M17 9q2 3 0 6M20 6q4 6 0 12"/>'), moon: ico('<path d="M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z" fill="#2b2140"/>') };

/* ---------- Scene ---------- */
function hills(night) {
  $('#stage').style.background = night ? 'linear-gradient(#1c2354,#4a4f94)' : '';
  $('#hills').innerHTML = night
    ? Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 170}" r="${1 + i % 3 * .6}" fill="#fff6c9"/>`).join('') + '<path d="M0 220q110-60 220-10t180-20v110H0z" fill="#2c4a6e"/><path d="M0 262q140-40 400 4v40H0z" fill="#2f8f57"/>'
    : '<g fill="#fff" opacity=".85"><ellipse cx="60" cy="70" rx="42" ry="11"/><ellipse cx="76" cy="60" rx="24" ry="11"/><ellipse cx="345" cy="112" rx="44" ry="10"/><ellipse cx="330" cy="103" rx="22" ry="10"/></g><path d="M0 205q90-62 190-14t210-30v140H0z" fill="#a5dba0"/><path d="M0 240q130-52 240-8t160-16v90H0z" fill="#6cc47a"/><path d="M0 280q190-34 400-4v30H0z" fill="#57b36f"/>';
}
// sign: the numbers to show ('?' for a hidden one); on: which are done; cur: the one to find now
function tree(k, code, cur, on = () => false) {
  const n = code.length, w = 74, x0 = 200 - (n * w + (n - 1) * 8) / 2;
  const slots = code.map((d, i) => `<g class="slot ${i === cur ? 'cur' : ''}"><rect x="${x0 + i * (w + 8)}" y="80" width="${w}" height="86" rx="16" fill="${on(i) ? '#ffd23f' : '#fff6dc'}" stroke="#7a4526" stroke-width="3"/><text x="${x0 + i * (w + 8) + w / 2}" y="149" text-anchor="middle" font-size="76" font-weight="600" fill="#2b2140">${d}</text></g>`).join('');
  return `<defs><clipPath id="in"><path d="M100 440V300a100 100 0 0 1 200 0v140z"/></clipPath><linearGradient id="bark"><stop stop-color="#b9774a"/><stop offset="1" stop-color="#8a4f2e"/></linearGradient></defs>
  <g fill="#3f9d4f"><circle cx="70" cy="120" r="66"/><circle cx="332" cy="118" r="66"/><circle cx="200" cy="80" r="80"/></g>
  <path d="M72 130h256q-8 180 22 240 14 46 46 72H4q32-26 46-72 30-60 22-240z" fill="url(#bark)"/>
  <path d="M84 200q-2 110-22 170M322 210q4 90 18 150" stroke="#7a4526" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g fill="#5cbd5f"><circle cx="60" cy="98" r="52"/><circle cx="126" cy="54" r="54"/><circle cx="214" cy="46" r="46"/><circle cx="290" cy="60" r="52"/><circle cx="346" cy="102" r="48"/></g>
  <g fill="#8ad873"><circle cx="112" cy="36" r="24"/><circle cx="48" cy="78" r="20"/><circle cx="276" cy="38" r="22"/></g>
  <g fill="#e2405f"><circle cx="34" cy="120" r="9"/><circle cx="366" cy="126" r="9"/><circle cx="188" cy="24" r="8"/><circle cx="330" cy="70" r="8"/></g>
  <path d="M86 442V300a114 114 0 0 1 228 0v142z" fill="#6b3a20"/>
  <path d="M100 440V300a100 100 0 0 1 200 0v140z" fill="#ffc861"/>
  <g clip-path="url(#in)"><circle cx="200" cy="300" r="84" fill="#ffe6a1"/><path d="M100 412h200v30H100z" fill="#d98d3e"/><g transform="translate(110 222) scale(.9)"><g id="guest">${pal(k)}</g></g></g>
  <g id="door"><path fill-rule="evenodd" d="M100 440V300a100 100 0 0 1 200 0v140zM158 292a42 42 0 1 0 84 0a42 42 0 1 0-84 0z" fill="#e2405f"/><path d="M130 356v84M165 356v84M200 356v84M235 356v84M270 356v84" stroke="#b92a48" stroke-width="4"/><circle cx="200" cy="292" r="44" fill="none" stroke="#ffd23f" stroke-width="8"/><circle cx="276" cy="358" r="11" fill="#ffd23f" stroke="#b98a10" stroke-width="3"/></g>
  <path d="M${x0 - 6} 60v20M${406 - x0} 60v20" stroke="#6b3a20" stroke-width="6"/>
  <rect x="${x0 - 14}" y="68" width="${428 - 2 * x0}" height="110" rx="24" fill="#c98549" stroke="#7a4526" stroke-width="5"/>${slots}
  ${[[70, 240], [330, 230], [54, 330], [346, 330], [130, 205], [270, 205]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="star" d="M0-18 5-6l13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="${i % 2 ? '#ffd23f' : '#fff'}"/></g>`).join('')}`;
}
const bed = ks => `<circle cx="318" cy="70" r="36" fill="#fff0b8"/><circle cx="334" cy="60" r="32" fill="#2c3468"/>
  <g class="sleep">${(ks.length > 5
    ? ks.map((k, i) => { const row = Math.ceil(ks.length / 5) - 1 - Math.floor(i / 5); return [k, row % 2 ? 26 + i % 5 * 72 : i % 5 * 78, 268 - row * 72, .5]; }) // rows of five, the last one in front
    : ks.map((k, i) => [k, [136, 4, 92, 180, 268][i], i ? 248 : 150, .62])
  ).map(([k, x, y, size]) => `<g transform="translate(${x} ${y}) scale(${size})">${pal(k)}</g>`).join('')}</g>
  <path d="M0 372q50-20 100 0t100 0 100 0 100 0v70H0z" fill="#e2405f"/><path d="M0 390q50-20 100 0t100 0 100 0 100 0" stroke="#ffd23f" stroke-width="7" fill="none"/>`;

/* ---------- Game ---------- */
let scr = 'home', mode = 'door', R = null, busy = false, timers = [];
const later = (f, ms) => timers.push(setTimeout(f, ms));
const stop = () => { timers.forEach(clearTimeout); timers = []; busy = false; };
const score = d => { const s = save.digits[d]; return s ? (s[0] + 1) / (s[1] + 2) : .5; };

// The friends for one round; in a long round they come back in the same order
const line = ks => Array.from({ length: save.plays }, (_, i) => ks[i % ks.length]);
function newRound() {
  mode = 'door';
  const unmet = Object.keys(PALS).filter(k => !save.friends.includes(k)), met = mix(save.friends);
  R = { lv: save.level, i: 0, pals: line([...unmet, ...met]), ok: 0, all: 0, last: 0 };
  newDoor();
}
function newDoor() {
  const L = LEVELS[R.lv], all = Array.from({ length: L.max }, (_, i) => i + 1);
  // numbers she misses more often come up a little sooner; never the same one twice in a row
  const order = mix(all).filter(d => L.len > 1 || d !== R.last).sort((a, b) => score(a) - score(b) + (Math.random() - .5) * .6);
  R.code = L.len > 1 ? mix(order.slice(0, L.len)) : [order[0]];
  R.last = R.code[0]; R.pos = 0; R.miss = 0; R.open = false;
  R.keys = L.keys ? mix([R.code[0], ...mix(all.filter(d => d !== R.code[0])).slice(0, L.keys - 1)]) : L.mix ? mix(all) : all;
  R.show = true; // for a code to remember: visible until the first tap
  if (L.gap) { // a row of four neighbours, with the answer at a random place in it
    const at = mix([0, 1, 2, 3].filter(i => R.code[0] - i >= 1 && R.code[0] - i + 3 <= L.max))[0];
    R.gap = at; R.row = [0, 1, 2, 3].map(i => R.code[0] - at + i);
  }
  go('play'); prompt(true);
}
function prompt(first) {
  const w = t(), L = LEVELS[R.lv];
  if (L.gap) return say(w.gap); // never say the answer
  if (L.hide) { R.show = true; scene(); return say(w.recall); }
  say(first && !L.hear ? (L.mix ? w.look : w.copy(R.code.map(d => w.num[d]).join(', '))) : w.find(w.num[R.code[R.pos]]));
}
// What the sign shows: hidden numbers are a '?' until she finds them
function sign() {
  const L = LEVELS[R.lv], n = R.pos;
  if (L.gap) return [R.pals[R.i], R.row.map((d, i) => i === R.gap && !n ? '?' : d), n ? -1 : R.gap, i => n && i === R.gap];
  return [R.pals[R.i], R.code.map((d, i) => i < n || !(L.hear || L.hide && !R.show) ? d : '?'), n, i => i < n];
}
function tap(d, el) {
  if (busy || R.open) return;
  const w = t(), L = LEVELS[R.lv], want = R.code[R.pos], right = d === want;
  if (!R.miss) {
    R.all++; if (right) R.ok++;
    if (!L.gap && !L.hide) { const s = save.digits[want] ??= [0, 0]; s[1]++; if (right) s[0]++; store(); } // those two test order and memory, not the shape
  }
  if (L.hide && R.show) { R.show = false; scene(); }
  if (!right) {
    R.miss++; notes(WRONG, .17, .3);
    el.classList.remove('no'); void el.offsetWidth; el.classList.add('no');
    return;
  }
  notes([523, 784], .08);
  R.pos++; R.miss = 0;
  if (L.hear && R.pos < R.code.length) prompt(false); else say(w.num[d]);
  el.classList.add('yes'); later(() => el.classList.remove('yes'), 450);
  scene();
  if (R.pos === R.code.length) {
    busy = true;
    later(() => {
      busy = false; R.open = true;
      const k = R.pals[R.i]; if (!save.friends.includes(k)) { save.friends.push(k); store(); }
      $('#scene').classList.add('open'); top_(); pad(); notes([392, 523, 659, 784, 1047]);
      later(() => say(w.hello(PALS[k][save.lang])), 900);
    }, 850);
  }
}
// After a round: up a level if it went well, down if it was hard
function grade(key, r, levels) {
  if (!save.auto || r.lv !== save[key]) return;
  const good = r.all ? r.ok / r.all : 1;
  if (good >= .8) save[key] = Math.min(save[key] + 1, levels - 1); else if (good < .5) save[key] = Math.max(save[key] - 1, 0);
  store();
}
function next() {
  if (++R.i < R.pals.length) return newDoor();
  grade('level', R, LEVELS.length);
  goodNight(t().nightSay);
}
function goodNight(text) { go('night'); notes([784, 659, 523, 392], .35, .1); say(text); }
const round = () => ({ feed: F, train: TR })[mode] || R;

/* Home buttons are pictures, so no reading is needed */
const DOOR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 92V46a32 32 0 0 1 64 0v46z" fill="#6b3a20"/><path d="M25 92V46a25 25 0 0 1 50 0v46z" fill="#e2405f"/><circle cx="50" cy="44" r="13" fill="#fff6dc" stroke="#6b3a20" stroke-width="3"/><text x="50" y="51" text-anchor="middle" font-size="20" font-weight="600" fill="#2b2140">1</text><circle cx="67" cy="68" r="4" fill="#ffd23f"/></svg>';
const SNACK = `<svg viewBox="0 0 100 100" aria-hidden="true"><svg x="-4" y="6" width="78" height="92" viewBox="-10 -24 220 262">${pal('rabbit')}</svg><svg x="50" y="34" width="50" height="50" viewBox="0 0 48 48">${FOODS.carrot.svg}</svg></svg>`;
const CHOO = `<svg viewBox="-7 -116 100 120" aria-hidden="true">${engine('bear')}</svg>`;

/* ---------- Drawing the screens ---------- */
function scene() {
  const s = $('#scene'), w = t();
  hills(scr === 'night');
  s.setAttribute('class', scr === 'play' && R.open ? 'open' : scr === 'train' && TR.open ? 'drive' : '');
  s.style.cursor = scr === 'home' ? 'pointer' : '';
  if (scr === 'night') { s.innerHTML = bed([...new Set(round().pals)]); s.setAttribute('aria-label', w.night); }
  else if (scr === 'home') { s.innerHTML = tree(Object.keys(PALS).find(k => !save.friends.includes(k)) || 'cat', [1, 2, 3], -1); s.setAttribute('aria-label', w.title); }
  else if (scr === 'feed') { s.innerHTML = feedScene(); s.setAttribute('aria-label', FEED[F.lv].ask && !F.open ? '?' : F.n); }
  else if (scr === 'train') { s.innerHTML = trainScene(); s.setAttribute('aria-label', TR.want.map((_, i) => onTrack(i) ?? '?').join(' ')); }
  else { const a = sign(); s.innerHTML = tree(...a); s.setAttribute('aria-label', a[1].join(' ')); }
}
function top_() {
  const w = t();
  $('#top').innerHTML = scr === 'home'
    ? `<div id="lang" class="chip">${['id', 'en'].map(l => `<button data-lang="${l}" aria-pressed="${save.lang === l}" aria-label="${l === 'id' ? 'Bahasa Indonesia' : 'English'}">${l.toUpperCase()}</button>`).join('')}</div><button id="adult" class="chip"><span>${w.adult}</span></button>`
    : ['play', 'feed', 'train'].includes(scr) ? `<button class="chip round" data-go="home" aria-label="${w.home}">${I.back}</button><div id="steps" class="${round().pals.length > 10 ? 'two' : ''}" aria-hidden="true">${round().pals.map((_, i) => `<i class="${i < round().i + (round().open ? 1 : 0) ? 'on' : ''}"></i>`).join('')}</div><button class="chip round" data-hear aria-label="${w.hear}">${I.hear}</button>` : '';
}
// The names under the pictures are for grown-ups
const named = (name, button) => `<div>${button}<span aria-hidden="true">${name}</span></div>`;
function pad() {
  const w = t(), house = !save.house ? '' : named(w.friends, `<button class="side" data-go="friends" aria-label="${w.friends}">${palSvg(save.friends.at(-1) || 'cat')}</button>`);
  $('#pad').innerHTML = scr === 'home' ? `<h1>${w.title}</h1><div class="row modes">${named(w.door, `<button class="go pic" data-start="door" aria-label="${w.door}">${DOOR}</button>`)}${named(w.feed, `<button class="go pic" data-start="feed" aria-label="${w.feed}">${SNACK}</button>`)}${named(w.train, `<button class="go pic" data-start="train" aria-label="${w.train}">${CHOO}</button>`)}${house}</div>`
    : scr === 'night' ? `<h1>${w.night}</h1><div class="row"><button class="go" data-go="home" aria-label="${w.home}">${I.moon}</button></div>`
    : scr === 'feed' ? feedPad()
    : scr === 'train' ? trainPad()
    : R.open ? `<h1>${PALS[R.pals[R.i]][save.lang]}</h1><button class="go" data-next aria-label="${w.next}">${I.next}</button>`
    : `<div class="keys ${R.keys.length === 3 ? 'big' : R.keys.length > 6 ? 'nine' : ''}">${R.keys.map(d => `<button class="key" data-d="${d}">${d}</button>`).join('')}</div>`;
}
function friends() {
  const w = t();
  $('#friends').innerHTML = `<header><button class="chip round" style="height:48px" data-go="home" aria-label="${w.home}">${I.back}</button><h2>${w.friends}</h2></header><div id="rooms">${Object.keys(PALS).map(k => save.friends.includes(k) ? `<button data-pal="${k}">${palSvg(k)}${PALS[k][save.lang]}</button>` : `<button class="away" data-pal="" aria-label="${w.who}">${palSvg(k)}?</button>`).join('')}</div>`;
}
function go(s) {
  stop(); scr = s;
  document.documentElement.lang = save.lang; document.title = t().title;
  $('#friends').hidden = s !== 'friends'; $('#game').inert = s === 'friends';
  if (s === 'friends') friends(); else { scene(); top_(); pad(); }
}
function panel() {
  const w = t(), v = !!voice();
  const bars = from => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => { const s = from[d]; return `<div class="bar"><b>${d}</b><div><i style="width:${s ? Math.round(100 * s[0] / s[1]) : 0}%"></i></div><span>${s ? `${s[0]} / ${s[1]}` : w.none}</span></div>`; }).join('');
  $('#panel').innerHTML = `<header><h2>${w.settings}</h2><button class="btn" data-close>${w.close}</button></header>
  <h3>${w.level}</h3>${w.levels.map((n, i) => `<label><input type="radio" name="lv" id="lv${i}" value="${i}" ${i === save.level ? 'checked' : ''}>${n}</label>`).join('')}
  <h3>${w.feedLevel}</h3>${w.feedLevels.map((n, i) => `<label><input type="radio" name="fl" id="fl${i}" value="${i}" ${i === save.feed ? 'checked' : ''}>${n}</label>`).join('')}
  <h3>${w.trainLevel}</h3>${w.trainLevels.map((n, i) => `<label><input type="radio" name="tl" id="tl${i}" value="${i}" ${i === save.train ? 'checked' : ''}>${n}</label>`).join('')}
  <h3>${w.plays}</h3><div class="pick">${PLAYS.map(n => `<label><input type="radio" name="pl" value="${n}" ${n === save.plays ? 'checked' : ''}>${n}</label>`).join('')}</div>
  <label style="margin-top:14px"><input type="checkbox" id="auto" ${save.auto ? 'checked' : ''}>${w.auto}</label>
  <label><input type="checkbox" id="house" ${save.house ? 'checked' : ''}>${w.house}</label>
  <h3>${w.know}</h3>${bars(save.digits)}
  <h3>${w.knowCount}</h3>${bars(save.count)}
  <h3>${w.voice}</h3><p>${VOICES[save.lang] ? w.built : v ? w.has : w.hasnt}</p><div class="row" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn" data-test>${w.test}</button><button class="btn" data-reset>${w.reset}</button></div>`;
  if (!$('#panel').open) $('#panel').showModal();
}

/* ---------- Input ---------- */
$('#game').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) {
    if (scr === 'home' && e.target.closest('#scene')) newRound();
    else if (scr === 'feed' && e.target.closest('[data-out]')) takeOut(+e.target.closest('[data-out]').dataset.out);
    else if (scr === 'train' && e.target.closest('[data-place]')) unload(+e.target.closest('[data-place]').dataset.place);
    else if (scr === 'play' && R.open && e.target.closest('#guest')) { notes([659, 880]); say(PALS[R.pals[R.i]][save.lang]); }
    return;
  }
  const s = b.dataset;
  if (s.d) scr === 'feed' ? answer(+s.d, b) : tap(+s.d, b);
  else if (s.start) ({ feed: newFeedRound, train: newTrainRound }[s.start] || newRound)();
  else if ('next' in s) ({ feed: nextGuest, train: nextTrain }[scr] || next)();
  else if ('send' in s) send();
  else if ('depart' in s) depart();
  else if (s.food) { if (!e.detail) give(b); }
  else if (s.car) { if (!e.detail) load(b); } // keyboard; fingers are handled as drags in feed.js
  else if ('hear' in s) { if (scr === 'feed') { if (!busy) feedPrompt(); } else if (scr === 'train') { if (!busy) trainPrompt(); } else if (R.open) say(PALS[R.pals[R.i]][save.lang]); else if (!busy) prompt(false); }
  else if (s.go) go(s.go);
  else if (s.lang) { save.lang = s.lang; store(); go('home'); loadVoice(save.lang).then(() => { if (scr === 'home') say(t().title); }); }
});
$('#friends').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.go) return go('home');
  const k = b.dataset.pal, g = b.querySelector('svg');
  g.classList.remove('jump'); void g.getBoundingClientRect(); g.classList.add('jump');
  notes(k ? [659, 880] : [330, 294]); say(k ? PALS[k][save.lang] : t().who);
});
// Grown-ups: press and hold, so small fingers don't open it by accident
let hold;
const letGo = () => { clearTimeout(hold); $('#adult')?.classList.remove('hold'); };
$('#top').addEventListener('pointerdown', e => { const b = e.target.closest('#adult'); if (!b) return; b.classList.add('hold'); hold = setTimeout(() => { letGo(); panel(); }, 1500); });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, letGo);
$('#top').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'adult') { e.preventDefault(); panel(); } });
addEventListener('contextmenu', e => e.preventDefault());
$('#panel').addEventListener('change', e => { if (e.target.id === 'auto') save.auto = e.target.checked; else if (e.target.id === 'house') { save.house = e.target.checked; pad(); } else save[{ lv: 'level', fl: 'feed', tl: 'train', pl: 'plays' }[e.target.name]] = +e.target.value; store(); });
$('#panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('close' in b.dataset) $('#panel').close();
  else if ('test' in b.dataset) say(t().num.slice(1).join(', '));
  else if ('reset' in b.dataset) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = t().sure; } else { save = { ...fresh(), lang: save.lang, plays: save.plays, house: save.house }; store(); panel(); go('home'); } }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

/* ---------- Start (and carry a round across a page update) ---------- */
loadVoice(save.lang);
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ scr, R, F, TR, mode }));
const boot = d => {
  R = d?.R || null; F = d?.F || null; TR = d?.TR || null; mode = d?.mode || 'door';
  if (F && !F.put) F = null; // a round from before the basket existed
  if (F?.in) F.open = true;
  if (F?.open) F.in = F.n;
  if (R && R.pos >= R.code.length) R.open = true;
  if (TR?.done) TR.open = true;
  const ok = { friends: true, play: R, feed: F, train: TR, night: round() }[d?.scr];
  go(ok ? d.scr : 'home');
};
hot?.ready ? hot.ready(boot) : boot(hot?.data);

/* ---------- Play without internet (sw.js) ---------- */
// Only on a website: a file opened from disk is already offline.
if (location.protocol.startsWith('http')) addEventListener('load', () => {
  const sw = navigator.serviceWorker, had = sw?.controller;
  sw?.register('sw.js').then(() => had?.postMessage('refresh')).catch(() => {});
});
