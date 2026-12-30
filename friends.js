const $ = s => document.querySelector(s);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Friends ---------- */
const two = f => f(1) + `<g transform="matrix(-1 0 0 1 200 0)">${f(1)}</g>`;
const PALS = {
  cat: { food: 'fish', id: 'Kucing', en: 'Cat', c: '#f7a23b', d: '#d97f1f', b: '#fff0d6', back: two(() => '<path d="M42 72 38 14q2-8 10-3l40 26z" fill="#f7a23b"/><path d="M50 50 48 26l20 15z" fill="#ffc2b4"/>'), top: '<path d="M100 30v18M84 33l4 14M116 33l-4 14" stroke="#d97f1f" stroke-width="7" stroke-linecap="round"/>' + two(() => '<path d="M54 98 24 92M54 106l-28 6" stroke="#7a4a1a" stroke-width="3" stroke-linecap="round"/>') },
  rabbit: { food: 'carrot', id: 'Kelinci', en: 'Rabbit', c: '#f4e9ee', d: '#d9c3cf', b: '#fff', back: two(() => '<ellipse cx="68" cy="22" rx="17" ry="40" fill="#f4e9ee"/><ellipse cx="68" cy="24" rx="8" ry="28" fill="#ff9fb2"/>'), top: '<path d="M93 112h14v12q-7 5-14 0z" fill="#fff" stroke="#b79aa8" stroke-width="2"/>' },
  bear: { food: 'honey', id: 'Beruang', en: 'Bear', c: '#a5673f', d: '#7f4a2a', b: '#f0c999', back: two(() => '<circle cx="50" cy="40" r="22" fill="#a5673f"/><circle cx="50" cy="42" r="11" fill="#f0c999"/>') },
  elephant: { food: 'melon', id: 'Gajah', en: 'Elephant', c: '#8fa9c4', d: '#6d88a5', b: '#c9d8e6', plain: 1, back: two(() => '<ellipse cx="30" cy="82" rx="36" ry="44" fill="#7d98b4"/><ellipse cx="34" cy="84" rx="22" ry="30" fill="#f3b5bf"/>'), top: '<path d="M100 98v34q0 20 20 16" fill="none" stroke="#6d88a5" stroke-width="28" stroke-linecap="round"/><path d="M100 96v36q0 20 20 16" fill="none" stroke="#9db6cf" stroke-width="21" stroke-linecap="round"/>' },
  frog: { food: 'fly', id: 'Katak', en: 'Frog', c: '#6cc24a', d: '#45952b', b: '#dff5b5', plain: 1, eye: 54, back: two(() => '<circle cx="74" cy="46" r="25" fill="#6cc24a"/>'), top: two(() => '') + '<path d="M62 96q38 34 76 0" fill="none" stroke="#2f6b1c" stroke-width="5" stroke-linecap="round"/>' },
  panda: { food: 'bamboo', id: 'Panda', en: 'Panda', c: '#fff', d: '#d8d8e0', b: '#fff', limb: '#33303f', back: two(() => '<circle cx="48" cy="38" r="22" fill="#33303f"/>'), mid: two(() => '<ellipse cx="74" cy="84" rx="18" ry="22" fill="#33303f" transform="rotate(24 74 84)"/>') },
  lion: { food: 'meat', id: 'Singa', en: 'Lion', c: '#ffc957', d: '#e0a02e', b: '#fff0cc', back: Array.from({ length: 12 }, (_, i) => `<circle cx="${(100 + 58 * Math.cos(i * Math.PI / 6)).toFixed(1)}" cy="${(84 + 54 * Math.sin(i * Math.PI / 6)).toFixed(1)}" r="24" fill="#c9622a"/>`).join('') + two(() => '<circle cx="54" cy="42" r="15" fill="#ffc957"/>') },
  chick: { food: 'corn', id: 'Anak ayam', en: 'Chick', c: '#ffdf4d', d: '#eab820', b: '#fff3a8', bird: 1, back: '<path d="M100 36Q82 14 90 4q10 6 12 20 6-16 18-16 0 16-14 30z" fill="#f59a23"/>' },
  monkey: { food: 'banana', id: 'Monyet', en: 'Monkey', c: '#8a5638', d: '#693d24', b: '#f6d2a8', back: two(() => '<circle cx="34" cy="84" r="22" fill="#8a5638"/><circle cx="34" cy="84" r="12" fill="#f6d2a8"/>'), mid: '<path d="M100 60q-14-18-34-6-16 14-4 40 4 34 38 34t38-34q12-26-4-40-20-12-34 6z" fill="#f6d2a8"/>' },
  penguin: { food: 'fish', id: 'Pinguin', en: 'Penguin', c: '#34436b', d: '#232f50', b: '#fff', bird: 1, back: '', mid: '<path d="M100 62q-14-20-34-6-16 14-4 42 6 32 38 32t38-32q12-28-4-42-20-14-34 6z" fill="#fff"/>' }
};
function pal(k) {
  const p = PALS[k], y = p.eye || 82, limb = p.limb || p.c;
  return `${two(() => `<ellipse cx="70" cy="222" rx="25" ry="13" fill="${p.bird ? '#f59a23' : p.limb || p.d}"/><ellipse cx="50" cy="172" rx="15" ry="30" fill="${p.limb || p.d}" transform="rotate(24 50 172)"/>`)}
  <ellipse cx="100" cy="176" rx="52" ry="48" fill="${p.c}"/><ellipse cx="100" cy="184" rx="34" ry="36" fill="${p.b}"/>
  ${p.back}<path d="M36 90a64 56 0 0 0 128 0z" fill="${p.d}"/><ellipse cx="100" cy="82" rx="64" ry="55" fill="${p.c}"/>${p.mid || ''}
  ${p.plain || p.bird ? '' : `<ellipse cx="100" cy="108" rx="28" ry="20" fill="${p.b}"/><ellipse cx="100" cy="99" rx="9" ry="6.5" fill="#3a2630"/><path d="M100 104v6q-8 9-15 2M100 110q8 9 15 2" fill="none" stroke="#3a2630" stroke-width="3.5" stroke-linecap="round"/>`}
  ${p.bird ? '<path d="M84 98q16-12 32 0-6 18-16 18t-16-18z" fill="#f59a23"/><path d="M84 98q16 8 32 0" fill="none" stroke="#c46d0c" stroke-width="3"/>' : ''}
  ${two(() => '<ellipse cx="56" cy="104" rx="10" ry="7" fill="#ff7d8c" opacity=".55"/>')}
  <g class="awake">${[74, 126].map(x => `<ellipse cx="${x}" cy="${y}" rx="${p.eye ? 15 : 12}" ry="${p.eye ? 16 : 13}" fill="${p.limb || p.eye ? '#fff' : '#2b2140'}"/><circle cx="${x}" cy="${y}" r="8" fill="#2b2140"/><circle cx="${x + 4}" cy="${y - 5}" r="4" fill="#fff"/>`).join('')}</g>
  <g class="shut">${[74, 126].map(x => `<path d="M${x - 11} ${y}q11 11 22 0" fill="none" stroke="${p.limb ? '#fff' : '#2b2140'}" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>${p.top || ''}`;
}
const palSvg = k => `<svg viewBox="-10 -24 220 262" aria-hidden="true">${pal(k)}</svg>`;

/* Snacks, each drawn in a 48 x 48 box. English has a singular and a plural. */
const FOODS = {
  fish: { id: 'ikan', en: ['fish', 'fish'], svg: '<path d="M34 24 46 12v24z" fill="#2f7fc1"/><ellipse cx="21" cy="24" rx="18" ry="12" fill="#4fa8e8"/><path d="M18 13q8-8 13 2z" fill="#2f7fc1"/><circle cx="12" cy="21" r="3" fill="#2b2140"/><path d="M22 17q6 7 0 14" stroke="#2f7fc1" stroke-width="2.5" fill="none"/>' },
  carrot: { id: 'wortel', en: ['carrot', 'carrots'], svg: '<path d="M31 17Q28 6 34 2q3 6 1 12 5-6 11-5-1 8-12 11z" fill="#4fae4a"/><path d="M5 44Q3 40 12 27 20 13 29 13q8 3 7 9-3 8-16 15Q8 46 5 44z" fill="#ff8a2b"/><path d="M20 21l5 4M14 30l5 4M27 17l4 3" stroke="#d9651a" stroke-width="2.5" stroke-linecap="round"/>' },
  honey: { id: 'madu', en: ['honey pot', 'honey pots'], svg: '<path d="M9 16h30q7 14 0 26-15 6-30 0-7-12 0-26z" fill="#c9762f"/><path d="M8 12h32v9q-3 9-7 0-3 14-8 1-4 7-7 0-6 6-10-1z" fill="#ffc52e"/><rect x="7" y="7" width="34" height="8" rx="4" fill="#ffdf7a"/>' },
  melon: { id: 'semangka', en: ['watermelon slice', 'watermelon slices'], svg: '<path d="M2 14h44Q43 42 24 42T2 14z" fill="#3b9a45"/><path d="M6 14h36Q39 37 24 37T6 14z" fill="#e9f7c4"/><path d="M9 14h30Q36 33 24 33T9 14z" fill="#f2485d"/><path d="M17 19v3M24 23v3M31 19v3" stroke="#2b2140" stroke-width="3" stroke-linecap="round"/>' },
  fly: { id: 'lalat', en: ['fly', 'flies'], svg: '<ellipse cx="13" cy="18" rx="12" ry="8" fill="#d6effa" stroke="#7fb4cc" stroke-width="2" transform="rotate(25 13 18)"/><ellipse cx="35" cy="18" rx="12" ry="8" fill="#d6effa" stroke="#7fb4cc" stroke-width="2" transform="rotate(-25 35 18)"/><ellipse cx="24" cy="29" rx="10" ry="14" fill="#4b4666"/><circle cx="19" cy="17" r="5" fill="#e2405f"/><circle cx="29" cy="17" r="5" fill="#e2405f"/>' },
  bamboo: { id: 'bambu', en: ['bamboo stick', 'bamboo sticks'], svg: '<path d="M26 20Q30 6 45 7 42 20 26 22zM20 30Q8 28 4 17q13-1 18 10z" fill="#3b9a45"/><path d="M23 4v40" stroke="#8ccf4d" stroke-width="10" stroke-linecap="round"/><path d="M18 17h10M18 31h10" stroke="#4f9a2a" stroke-width="3"/>' },
  meat: { id: 'daging', en: ['drumstick', 'drumsticks'], svg: '<path d="M27 29 38 40" stroke="#e3c48c" stroke-width="7" stroke-linecap="round"/><circle cx="42" cy="38" r="4.5" fill="#e3c48c"/><circle cx="37" cy="43" r="4.5" fill="#e3c48c"/><path d="M6 8Q18-1 29 10q9 12 3 21-9 6-21-3Q0 17 6 8z" fill="#b9552b"/><path d="M11 12q6-5 12 0" stroke="#e58a56" stroke-width="4" fill="none" stroke-linecap="round"/>' },
  corn: { id: 'jagung', en: ['corn cob', 'corn cobs'], svg: '<ellipse cx="24" cy="20" rx="11" ry="18" fill="#ffd23f"/><path d="M20 5v28M28 5v28M14 14h20M14 22h20" stroke="#e0a41c" stroke-width="2"/><path d="M24 46Q6 40 9 18q12 6 15 28zM24 46q18-6 15-28-12 6-15 28z" fill="#4fae4a"/>' },
  banana: { id: 'pisang', en: ['banana', 'bananas'], svg: '<path d="M34 5l5-2 2 5q8 22-11 33-14 7-25-1-2-4 3-5 28-2 26-30z" fill="#ffd93b"/><path d="M36 12q4 18-12 25" stroke="#e0ac1c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 5l5-2 2 5-6 2z" fill="#7a5a1a"/>' }
};
