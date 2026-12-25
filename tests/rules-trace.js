// Lets the browser rules play random games and writes down every answer. godot/check_rules.gd must give the same ones.
const fs = require('fs'), vm = require('vm'), path = require('path'), dir = path.join(__dirname, '..', 'game') + '/';
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(['story.js', 'town.js', 'engine.js'].map(f => fs.readFileSync(dir + f, 'utf8')).join('\n') + '\n;window.Game=Game;', ctx);
const { STORY, Game } = ctx; let seed = 7; const rnd = n => (seed = (seed * 48271) % 2147483647) % n, one = l => l[rnd(l.length)], games = [], ends = new Set(), rooms = new Set();
for (let n = 0; n < 60; n++) {
  const g = new Game(STORY), log = [];
  const note = (step, out) => log.push([...step, JSON.stringify(out ?? null), JSON.stringify([g.s.coins, g.s.dials, g.s.room, Object.keys(g.s.flags).sort(), g.s.items, g.s.spells])]);
  const run = q => { q = [...(q || [])]; const picks = []; while (q.length) { const a = q.shift(); if (a[0] === 'if') q.unshift(...((g.is(a[1]) ? a[2] : a[3]) || [])); else if (a[0] === 'choose') { const k = rnd(a[2].length); picks.push(k); q.unshift(...a[2][k][1]); } else if (a[0] === 'finale') { ends.add(g.finale()); picks.push(g.finale()); } else g.apply(a); } return picks; };
  run(STORY.intro);
  for (let i = 0; i < 700; i++) {
    const have = [...g.s.items, ...(g.s.coins > 0 ? ['coin'] : []), ...Object.keys(g.s.spells)], k = rnd(20); rooms.add(g.s.room);
    if (k < 15) { const sp = one(g.spots()).id, u = have.length && rnd(2) ? one(have) : ''; const out = g.use(sp, u ? (STORY.items[u] ? { item: u } : { spell: u }) : null); note(['use', sp, u], [out, run(out)]); }
    else if (k === 15 && g.s.items.length > 1) { const a = one(g.s.items), b = one(g.s.items); if (a !== b) { const out = g.combine(a, b); run(out); note(['combine', a, b], out); } }
    else if (k === 16 && g.s.items.length) { const a = one(g.s.items); const out = g.useOnSelf(a); note(['self', a, ''], [out ?? null, run(out)]); }
    else if (k === 17) note(['hint', '', ''], g.hint());
    else if (k === 18) { const p = one(Object.keys(STORY.potions)); g.takeBottle(p); note(['bottle', p, ''], null); if (rnd(2)) { g.returnBottle(p); note(['return', p, ''], null); } }
    else if (k === 19) { const r = rnd(2) ? one(Object.values(STORY.recipes)) : { hot: !!rnd(2), steps: [one(Object.keys(STORY.ingredients)), 'stir'] }; if (r.steps.every(x => !g.special(x) || g.is('has:' + x))) { g.pot.hot = r.hot; g.pot.hum = !rnd(6); const hum = g.pot.hum; r.steps.forEach(x => x === 'stir' ? g.pot.in.push(x) : g.potAdd(x)); note(['brew', r.steps.join(), (r.hot ? 'hot' : '') + (hum ? 'hum' : '')], rnd(5) ? g.potBottle() : (g.potTip(), 'tipped')); } }
  }
  games.push(log);
}
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'out', 'rules-trace.json'), JSON.stringify(games));
console.log('games', games.length, 'steps', games.reduce((a, g) => a + g.length, 0), 'rooms', rooms.size, 'endings', [...ends].join());
