// Copies the story from game/*.js into godot/data/story.json. Run after changing any text:  node tools/export-story.js
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const ctx = {}; ctx.window = ctx; ctx.ART = { kit: { INK: '' }, sprites: {} }; vm.createContext(ctx);
vm.runInContext(['story.js', 'town.js', 'endings.js'].map(f => fs.readFileSync(path.join(root, 'game', f), 'utf8')).join('\n'), ctx);
const s = ctx.STORY; Object.values(s.endings).forEach(e => { delete e.stage; delete e.lights; delete e.dark; });
fs.writeFileSync(path.join(root, 'godot', 'data', 'story.json'), JSON.stringify(s, null, 1));
console.log('rooms', Object.keys(s.rooms).length, 'items', Object.keys(s.items).length, 'endings', Object.keys(s.endings).length);
// Her faces: every beginning in godot/data/moods.json should still belong to one of her lines.
const said = [], find = o => { if (Array.isArray(o) && o[0] === 'think') said.push(o[1]); if (o && typeof o === 'object') Object.values(o).forEach(find); }; find(JSON.parse(JSON.stringify(s)));
for (const [mood, list] of Object.entries(JSON.parse(fs.readFileSync(path.join(root, 'godot', 'data', 'moods.json'), 'utf8'))))
  for (const b of list) if (!said.some(t => t.startsWith(b))) console.log(`moods.json, ${mood}: she no longer says "${b}"`);
// Russian: every text of the story needs a line in godot/data/ru.json.
const ru = JSON.parse(fs.readFileSync(path.join(root, 'godot', 'data', 'ru.json'), 'utf8')), texts = new Set();
(function collect(o) { if (typeof o === 'string') { if (/^[^a-z0-9!]/.test(o) || o.includes(' ')) texts.add(o); } else if (o && typeof o === 'object') Object.values(o).forEach(collect); })(JSON.parse(JSON.stringify(s)));
for (const t of texts) if (!ru[t]) console.log(`ru.json: no Russian for "${t}"`);
