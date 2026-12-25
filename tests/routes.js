// Writes the ten test routes of check-story.js to tests/out/routes.json, for godot/check_game.gd.
const fs = require('fs'), path = require('path'), file = path.join(__dirname, 'check-story.js'), out = path.join(__dirname, 'out');
const code = fs.readFileSync(file, 'utf8').replace('const play = steps => {', 'const ROUTES = [], play = steps => { ROUTES.push(steps.flat(9));').replace(/console\.log\('(\w+) *', play/g, "ROUTES.push('$1'), console.log('$1', play");
fs.mkdirSync(out, { recursive: true });
new Function('require', '__dirname', code + `;require('fs').writeFileSync(${JSON.stringify(path.join(out, 'routes.json'))}, JSON.stringify(ROUTES));`)(require, __dirname);
