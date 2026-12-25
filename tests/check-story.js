// Checks every reference in the story, then plays all endings through the rules alone.
const fs = require('fs'), vm = require('vm'), dir = require('path').join(__dirname, '..', 'game') + '/';
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(['story.js', 'town.js', 'engine.js'].map(f => fs.readFileSync(dir + f, 'utf8')).join('\n') + '\n;window.Game=Game;', ctx);
const { STORY, Game } = ctx, art = fs.readFileSync(dir + 'art.js', 'utf8') + fs.readFileSync(dir + 'art-town.js', 'utf8') + fs.readFileSync(dir + 'zoom.js', 'utf8'), bad = [];
const sprite = n => n in STORY.potions || new RegExp(`\\b${n}: (\\{ w|person|flyer|stall)`).test(art) || bad.push('no sprite ' + n);
const set = new Set(['awake', 'draught', 'oddbrew']), used = new Set();
const cond = c => { if (!c) return; [c].flat().forEach(k => { k = k.replace('!', ''); if (k.includes(':')) { const [t, i] = k.split(':'); if (!({ has: STORY.items, knows: STORY.spells, in: STORY.rooms })[t][i]) bad.push('cond ' + k); } else if (k.includes('=')) { if (!(k.split('=')[0] in STORY.dials)) bad.push(k); } else used.add(k); }); };
const acts = l => l.forEach(a => { const [t, p, q, r] = a;
  if (t === 'set') set.add(p); if ((t === 'give' || t === 'take') && !STORY.items[p]) bad.push('item ' + p); if ((t === 'learn' || t === 'spend') && !STORY.spells[p]) bad.push('spell ' + p);
  if (t === 'say' && !STORY.speakers[p]) bad.push('speaker ' + p); if (t === 'go' && !STORY.rooms[p]) bad.push('room ' + p); if (t === 'go' && (q < STORY.rooms[p].min || q > STORY.rooms[p].max)) bad.push('arrive ' + p + q);
  if (t === 'read' && !STORY.pages[p]) bad.push('page ' + p); if (t === 'card' && !STORY.cards[p]) bad.push('card ' + p); if (t === 'if') { cond(p); acts(q); acts(r || []); } if (t === 'choose') q.forEach(o => acts(o[1])); });
const rules = l => (l || []).forEach(r => { cond(r.if); acts(r.do); });
for (const [n, r] of Object.entries(STORY.rooms)) { const w = r.width || 320;
  if (!new RegExp(`\\n    ${n}\\(g\\)`).test(art)) bad.push('no room art ' + n);
  [...r.props, ...(r.npcs || []), ...r.hiders].forEach(p => { sprite(p.art); cond(p.if); }); r.lights.forEach(l => cond(l.if));
  r.spots.forEach(s => { cond(s.if); rules(s.click); Object.entries(s.items || {}).forEach(([i, l]) => { if (!STORY.items[i] && i !== 'potion') bad.push('uses item ' + i); rules(l); }); Object.entries(s.spells || {}).forEach(([i, l]) => { if (!STORY.spells[i]) bad.push('uses spell ' + i); rules(l); }); if (s.x + s.w > w + 2) bad.push('off screen ' + n + s.id); }); }
Object.keys(STORY.items).forEach(sprite); Object.keys(STORY.spells).forEach(sprite);
STORY.hints.flat().forEach(h => cond(h.if)); STORY.finale.forEach(f => cond(f.if)); Object.values(STORY.items).forEach(i => i.self && rules(i.self.rules)); Object.values(STORY.pages).forEach(p => p.lines.forEach(l => { cond(l.if); cond(l.done); }));
used.forEach(f => set.has(f) || bad.push('flag never set: ' + f)); console.log('problems:', bad);

const play = steps => { const g = new Game(STORY); let end = null;
  const run = (q, picks) => { q = [...q]; while (q.length) { const a = q.shift(); if (a[0] === 'if') q.unshift(...((g.is(a[1]) ? a[2] : a[3]) || [])); else if (a[0] === 'choose') { const want = picks.shift(), o = a[2].find(o => o[0].startsWith(want)); if (!o) throw Error('no choice ' + want + ' in ' + a[1]); q.unshift(...o[1]); } else if (a[0] === 'finale') end = g.finale(); else g.apply(a); } };
  run(STORY.intro, []);
  for (const st of steps.flat(9)) { if (st[0] === '#') { const [k, v] = st.slice(1).split(':'); if (k === 'take') g.takeBottle(v); else { const [hot, ...q] = v.split(','); g.pot.hot = hot === 'high'; q.forEach(i => i === 'stir' ? g.pot.in.push(i) : i === 'hum' ? g.pot.hum = true : (g.special(i) && !g.is('has:' + i) ? (() => { throw Error('no ' + i) })() : g.potAdd(i))); const m = g.potBottle(); if (m !== k) throw Error('brewed ' + m + ' not ' + k); } continue; }
    const [head, ...picks] = st.split('|'), [id, using] = head.split('<');
    if (id.includes('+')) { run(g.combine(...id.split('+')), []); continue; }
    if (!g.spots().some(s => s.id === id)) throw Error('no spot ' + id + ' in ' + g.s.room);
    const u = using ? (STORY.items[using] ? { item: using } : { spell: using }) : null; if (u && !g.is((u.item ? 'has:' : 'knows:') + using)) throw Error('does not have ' + using + ' at ' + id); run(g.use(id, u), picks); g.hint(); }
  return end + '  coins ' + g.s.coins; };
const start = ['door', 'stairs', 'letter', 'cup', 'shop', 'stool', 'kitchen', 'tin<stool', 'library', 'emberbook', 'lectern', 'kitchen', 'stove<ember'];
const tea = ['cup+tin', 'stove<leaves'], attic = ['up', 'bedroom', 'ladder', 'lantern<ember', 'ghost'], down = ['hatch', 'door', 'stairs'];
const friend = [tea, attic, 'ghost<tea', down, 'dresser'];
const jar = ['up', 'witchdoor', 'duskbook', 'jar', 'landing', 'stairs'];
const water = ['garden', 'can', 'house', 'up', 'bath', 'tub<can', 'landing', 'stairs', 'garden', 'beds<canfull'];
const ingredients = [jar, tea, 'garden', 'gate', 'market', 'dob<tea', 'wenna|Buy', 'town', 'forest', 'glade', 'petal<dusk', 'petal', 'forest'];
const home = ['town', 'garden', 'house'], cat = ['cat<stool', 'town', 'hobbin', 'hobbin<cat', 'town'], moon = g => ['shrine', 'ilva', 'm1', 'm1', 'm2', 'm2', 'm3', 'm3|' + g, 'town'];
const brew = ['shop', 'cauldron<ember', '#draught:low,salt,thyme,petal,stir', 'kitchen'], fin = ['table|Yes'];
console.log('grand ', play([start, friend, water, 'house', ingredients, cat, moon('A scroll'), 'garden', 'house', brew, fin]));
console.log('purple', play([start, ingredients, home, 'shop', 'cauldron<ember', '#oddbrew:low,salt,thyme,petal,stir,hum', 'kitchen', fin]));
console.log('heart ', play([start, friend, ingredients, cat, moon('A small'), 'garden', 'house', fin]));
console.log('hat   ', play([start, water, 'house', ingredients, home, brew, fin]));
console.log('shop  ', play([start, 'shop', 'front|Turn', 'baker', 'baker', '#take:goodnight', 'baker<goodnight', '#take:lion', 'baker<lion', 'singer', 'cauldron<ember', '#frog:low,honey,mint,stir,honey', 'singer<frog', 'pim', '#take:toad', 'pim<toad', 'kitchen', ingredients, home, fin]));
console.log('list  ', play([start, 'jars', 'library', 'cabinet<key', 'kitchen', attic, 'ghost<farewell|Cast', down, water, 'house', ingredients, home, fin]));
console.log('enough', play([start, ingredients, home, fin]));
// other solutions: Fetch for the cat, coins for salt, moon lamp for the flower, Rain for the garden
console.log('other ', play(['door', 'stairs', 'letter', 'library', 'lectern', 'moss', 'kitchen', 'up', 'bedroom', 'under', 'door', 'stairs', 'library', 'moss<button', 'kitchen', 'garden', 'gate', 'forest', 'cat<fetch', 'town', 'hobbin', 'hobbin<cat', 'town', 'market', 'wenna<coin', 'town', moon('A small'), 'forest', 'glade', 'petal<moonlamp', 'petal', 'forest', 'town', 'garden', 'house', 'up', 'witchdoor', 'jar', 'landing', 'stairs', 'garden', 'gate', 'market', 'dob<coin', 'town', 'garden', 'house', fin]));
console.log('rain  ', play(['door', 'stairs', 'letter', 'garden', 'gate', moon('A scroll'), 'garden', 'beds<rain']));

console.log('stalls', play([start, 'shop', 'front|Turn', 'cauldron<ember', '#murky:low,honey', 'baker<murky', '#lion:high,dandelion,pepper,stir,stir', 'baker<lion', 'kitchen', 'garden', 'gate', 'market', 'fen', 'crates', 'bram|Buy', 'crates<bun', 'fen<gear', 'oriel', 'thessa|Of', 'nettie', 'nettie', 'nettie', 'nettie', 'nettie', 'town', 'shrine', 'ilva<parcel', 'town', 'forest', 'hollow', 'town', 'garden', 'house', 'library', 'shelves', 'kitchen', 'garden', 'gate', 'forest', 'hollow<toadbook', 'town', 'market', 'oriel<quill', 'thessa']));
