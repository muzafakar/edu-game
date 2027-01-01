// Prints every phrase the game can say, as {"id": [...], "en": [...]}. Used by make-voices.py.
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const { T, PALS, FOODS } = new Function(read('words.js') + read('friends.js') + ';return { T, PALS, FOODS }')();
const N = [1, 2, 3, 4, 5, 6, 7, 8, 9], FEW = N.slice(0, 5), out = {};
for (const lang of ['id', 'en']) {
  const w = T[lang], n = d => w.num[d], food = (k, d) => { const f = FOODS[k][lang]; return Array.isArray(f) ? f[d === 1 ? 0 : 1] : f; };
  out[lang] = [...new Set([
    ...N.map(n), ...N.map(d => w.find(n(d))), N.map(n).join(', '),
    ...FEW.map(d => w.copy(n(d))), ...FEW.flatMap(a => FEW.filter(b => b !== a).map(b => w.copy(`${n(a)}, ${n(b)}`))),
    w.title, w.look, w.gap, w.recall, w.who, w.nightSay, w.fedSay,
    w.trainSort, w.trainGap, w.trainBack, w.trainSkip, w.trainGo, w.trainSay,
    ...Object.values(PALS).flatMap(p => [p[lang], w.hello(p[lang]), ...N.map(d => w.hungry(p[lang], n(d), food(p.food, d)))]),
    ...Object.keys(FOODS).flatMap(k => [w.howMany(food(k, 2)), w.howManyAll(food(k, 2)), ...N.map(d => w.full(n(d), food(k, d)))])
  ])];
}
console.log(JSON.stringify(out));
