/* ENGINE: the rules of the game. No drawing, no browser features.
   It works out what happens; the screen (play.js) shows it. */
class Game {
  constructor(story, saved) {
    this.story = story;
    this.s = saved || { coins: 0, dials: { ...story.dials }, room: story.start.room, x: story.start.x, flags: {}, items: [], spells: {} };
    this.s.coins ||= 0; this.s.dials = { ...story.dials, ...this.s.dials }; this.turn = 0; this.told = new Map(); this.pot = { in: [], hot: false, hum: false };
    const f = this.s.flags; if (f.shopopen) f.next1 = true; if (f.cust1) f.next2 = true; if (f.cust2) f.next3 = true; /* the next customer is never lost if the page closes in between */
    if (this.s.flags.tin && !this.s.items.includes('tin')) this.s.items.push('tin'); /* saves from the first demo */
  }
  is(cond) {
    if (!cond) return true;
    if (Array.isArray(cond)) return cond.every(c => this.is(c));
    if (cond[0] === '!') return !this.is(cond.slice(1));
    const [kind, id] = cond.split(':');
    if (cond.includes('=')) { const [d, n] = cond.split('='); return this.s.dials[d] === +n; }
    if (cond === 'has:coin') return this.s.coins > 0;
    if (kind === 'has') return this.s.items.includes(id);
    if (kind === 'in') return this.s.room === id;
    if (kind === 'knows') return id in this.s.spells;
    return !!this.s.flags[cond];
  }
  get room() { return this.story.rooms[this.s.room]; }
  spots() { return this.room.spots.filter(p => this.is(p.if)); }
  pick(rules) { const r = (rules || []).find(r => this.is(r.if)); return r ? r.do : null; }

  /* What happens when a spot is used. "using" is null, {item:id} or {spell:id}. */
  use(spotId, using) {
    const spot = this.spots().find(p => p.id === spotId);
    if (!spot) return [];
    const plain = this.pick(spot.click) || [];
    if (using && plain.some(a => a[0] === 'go')) return plain; /* doors still work with something in hand */
    if (using?.item) return this.pick(spot.items?.[using.item] || (this.story.potions[using.item] && spot.items?.potion)) || [['think', 'That doesn’t do anything here.']];
    if (using?.spell) return this.pick(spot.spells?.[using.spell]) || [['think', this.story.spells[using.spell].miss]];
    return plain;
  }
  useOnSelf(item) { return this.pick(this.story.items[item].self?.rules); }
  combine(a, b) {
    return this.story.combine[[a, b].sort().join('+')] || [['think', 'Those two don’t go together.']];
  }
  /* Hints come in groups, one per task. Each call moves on to the next task that still needs doing. */
  hint() {
    const fits = this.story.hints.map(g => g.find(h => this.is(h.if))).filter(h => h && h.text);
    if (!fits.length) return this.story.noHint;
    const h = fits[0].first ? fits[0] : fits[this.turn++ % fits.length];
    if (!Array.isArray(h.text)) return h.text;
    const n = this.told.get(h) || 0; this.told.set(h, n + 1); return h.text[Math.min(n, h.text.length - 1)]; /* a list gets clearer each time */
  }

  /* ---- shop shelves ---- */
  takeBottle(id) { this.s.items.push(id); }
  returnBottle(id) { this.s.items = this.s.items.filter(i => i !== id); }

  /* ---- brewing: the pot remembers each step, and bottling compares them with the recipes ---- */
  special(id) { return ['salt', 'thyme', 'petal'].includes(id); }
  potAdd(id) { if (this.special(id)) this.apply(['take', id]); this.pot.in.push(id); }
  potTip() { this.pot.in.filter(i => this.special(i)).forEach(i => this.apply(['give', i])); this.pot = { in: [], hot: this.pot.hot, hum: false }; }
  potBottle() {
    const p = this.pot, moon = p.in.filter(i => this.special(i)).length;
    if (!p.in.some(i => i !== 'stir')) return 'empty';
    if (moon && moon < 3) return 'unfinished';
    const match = Object.keys(this.story.recipes).find(id => { const r = this.story.recipes[id]; return r.steps.join() === p.in.join() && r.hot === p.hot && !p.hum; });
    const made = match || (moon ? 'oddbrew' : 'murky');
    this.apply(['give', made]); if (made === 'draught' || made === 'oddbrew') this.apply(['set', made]);
    this.pot = { in: [], hot: p.hot, hum: false }; return made;
  }
  finale() { return this.story.finale.find(e => this.is(e.if)).id; }

  /* Carries out one action's effect on the game state. */
  apply([type, a, b]) {
    const s = this.s;
    if (type === 'set') s.flags[a] = true;
    if (a === 'coin' && type === 'give') s.coins++;
    else if (type === 'give' && !s.items.includes(a)) s.items.push(a);
    if (a === 'coin' && type === 'take') s.coins--;
    else if (type === 'take') s.items = s.items.filter(i => i !== a);
    if (type === 'cycle') s.dials[a] = (s.dials[a] + 1) % b;
    if (type === 'learn') s.spells[a] = b;
    if (type === 'spend' && s.spells[a] !== null && --s.spells[a] <= 0) delete s.spells[a];
    if (type === 'go') { s.room = a; s.x = b; }
  }
}
if (typeof module !== 'undefined') module.exports = Game;
