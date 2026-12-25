// Copies the story from game/*.js into godot/data/story.json. Run after changing any text:  node tools/export-story.js
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const ctx = {}; ctx.window = ctx; ctx.ART = { kit: { INK: '' }, sprites: {} }; vm.createContext(ctx);
vm.runInContext(['story.js', 'town.js', 'endings.js'].map(f => fs.readFileSync(path.join(root, 'game', f), 'utf8')).join('\n'), ctx);
const s = ctx.STORY; Object.values(s.endings).forEach(e => { delete e.stage; delete e.lights; delete e.dark; });
fs.writeFileSync(path.join(root, 'godot', 'data', 'story.json'), JSON.stringify(s, null, 1));
console.log('rooms', Object.keys(s.rooms).length, 'items', Object.keys(s.items).length, 'endings', Object.keys(s.endings).length);
