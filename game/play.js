/* PLAY: the browser side. Draws the screen, handles clicks, touch and keys, plays sounds, saves progress.
   A desktop or phone version can keep story.js, engine.js and art.js and only change this file. */
{
  const $ = id => document.getElementById(id), W = 320, H = 180, SAVE = 'witch-apprentice-demo-1', FOUND = 'witch-apprentice-endings';
  const view = $('view'), ctx = view.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  ctx.imageSmoothingEnabled = false;
  let game, x, target = null, facing = 1, walking = false, then = null, queue = [], waiting = null, using = null,
      hover = null, mouse = null, showSpots = 0, idle = 0, lastHint = '', sound = true, playing = false, fade = 0, sip = 0, lift = 0, cam = 0, scene = null, lights = {}, critters = [];

  /* ---------- saving ---------- */
  const load = () => { try { const s = JSON.parse(localStorage.getItem(SAVE)); if (!s || !STORY.rooms[s.room]) return null; if (s.flags.tin && !s.items.includes('tin')) s.items.push('tin'); /* older saves used the tin up */ return s; } catch { return null; } };
  const save = () => { game.s.x = Math.round(x); try { localStorage.setItem(SAVE, JSON.stringify(game.s)); } catch {} };

  /* ---------- sound ---------- */
  let audio;
  const TUNES = { step: [[110, .03]], pick: [[523, .07], [784, .1]], spell: [[523, .08], [659, .08], [784, .08], [1047, .22]], click: [[900, .03], [600, .05]], pour: [[300, .1], [360, .1], [430, .16]],
    bell: [[1568, .12], [1568, .5]],
    friend: [[392, .16], [494, .16], [587, .16], [784, .4]], gone: [[587, .2], [494, .2], [392, .2], [262, .5]], blip: [[440, .03]] };
  const play = name => {
    if (!sound || !TUNES[name]) return;
    try {
      audio ||= new AudioContext(); if (audio.state === 'suspended') audio.resume();
      let t = audio.currentTime;
      for (const [f, d] of TUNES[name]) { const o = audio.createOscillator(), v = audio.createGain(); o.type = 'triangle'; o.frequency.value = f; v.gain.setValueAtTime(name === 'step' ? .03 : .07, t); v.gain.exponentialRampToValueAtTime(.001, t + d + .1); o.connect(v).connect(audio.destination); o.start(t); o.stop(t + d + .12); t += d; }
    } catch {}
  };

  /* ---------- running story actions one after another ---------- */
  const run = actions => { queue.push(...actions); if (!waiting) next(); };
  const next = () => {
    waiting = null; $('bubble').hidden = true;
    while (queue.length) {
      const a = queue.shift(), [type, p, q] = a;
      if (type === 'if') { queue.unshift(...((game.is(p) ? q : a[3]) || [])); continue; }
      if (type === 'finale') { queue.unshift(['end', game.finale()]); continue; }
      if (type === 'zoom') { bags(); waiting = { zoom: true }; hover = null; return Zoom.open(p, { game, sound: play, say: showBook, done: () => { ALLSET(); next(); } }); }
      if (type === 'wait') { bags(); hover = null; waiting = { pause: true }; const g = game; return setTimeout(() => { if (g === game) next(); }, p * 1000); }
      if (type === 'climb') { lift = 1; continue; }
      if (type === 'down') { lift = 0; continue; }
      if (type === 'card') { bags(); save(); return page(STORY.cards[p]); }
      if (type === 'go') { fade = 1; enter(p, q); save(); continue; }
      game.apply(a);
      if (type === 'think') return bubble('think', null, p);
      if (type === 'say') return bubble('say', STORY.speakers[p], q);
      if (type === 'read') return page(STORY.pages[p]);
      if (type === 'choose') return choose(p, q);
      if (type === 'end') { save(); return ending(p); }
      if (type === 'sip') sip = 2.5;
      if (type === 'sound') play(p);
      if (type === 'give') play('pick');
      bags();
    }
    bags(); save();
  };
  const bubble = (kind, who, text) => {
    const b = $('bubble'); b.className = kind; $('who').textContent = who ? who.name : ''; $('words').textContent = text;
    b.hidden = false; waiting = { kind, who }; place(); play('blip');
  };
  const place = () => {
    if (!waiting?.kind) return;
    const b = $('bubble'), k = view.clientWidth / W, bed = !game.is('awake');
    const px = (waiting.who ? waiting.who.x - cam : bed ? 30 : x - cam) * k, py = (waiting.who ? waiting.who.y : bed ? 86 : lift ? 90 : 104) * k;
    const left = Math.max(6, Math.min(view.clientWidth - b.offsetWidth - 6, px - b.offsetWidth / 2)), top = Math.max(4, py - b.offsetHeight - 16);
    b.style.left = left + 'px'; b.style.top = top + 'px'; b.style.setProperty('--tail', Math.max(16, Math.min(b.offsetWidth - 28, px - left)) + 'px');
  };

  /* ---------- windows: letters, choices, endings ---------- */
  const modal = (title, build, buttons) => {
    waiting = { modal: true }; $('mtitle').textContent = title; const body = $('mbody'), foot = $('mfoot'); body.replaceChildren(); foot.replaceChildren(); build(body);
    buttons.forEach(([label, fn]) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { $('modal').hidden = true; fn(); }; foot.append(b); });
    $('modal').hidden = false; foot.firstChild.focus();
  };
  const para = (box, text, cls) => { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; box.append(p); };
  const ALLSET = () => { bags(); save(); };
  const lines = pg => box => pg.lines.filter(l => game.is(l.if)).forEach(l => para(box, l.text));
  const showBook = () => modal(STORY.pages.brewbook.title, lines(STORY.pages.brewbook), [['Back to the pot', () => { waiting = { zoom: true }; }]]);
  const page = (pg, extra = []) => modal(pg.title, box => pg.lines.filter(l => game.is(l.if)).forEach(l => l.task ? para(box, l.task, l.done && game.is(l.done) ? 'task done' : 'task') : para(box, l.text)), [['Close', next], ...extra]);
  const choose = (q, options) => modal(q, () => {}, options.map(([label, acts]) => [label, () => { queue.unshift(...acts); next(); }]));
  const ending = id => {
    let found = []; try { found = JSON.parse(localStorage.getItem(FOUND)) || []; } catch {}
    if (!found.includes(id)) found.push(id); try { localStorage.setItem(FOUND, JSON.stringify(found)); } catch {}
    scene = { id, step: 0, count: `You have found ${found.length} of ${Object.keys(STORY.endings).length} endings.` };
    waiting = { scene: true }; using = null; hover = null; fade = 1; $('bubble').hidden = true; play('friend'); endingText();
  };
  /* The panel under the picture shows the ending's text, one line at a time */
  const endingText = () => {
    const e = STORY.endings[scene.id], last = scene.step === e.lines.length - 1;
    $('bar').hidden = $('bags').hidden = true; $('ending').hidden = false; $('etitle').textContent = e.title; $('etext').textContent = e.lines[scene.step]; $('ecount').textContent = last ? 'The end. ' + scene.count : '';
    const mk = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.onclick = fn; return b; };
    $('ebuttons').replaceChildren(...(last ? [mk('Keep exploring', () => { endScene(); next(); }), mk('Watch again', () => { scene.step = 0; fade = 1; endingText(); }), mk('Start again', restart)] : [mk('Next', sceneNext)]));
    $('ebuttons').firstChild.focus({ preventScroll: true });
  };
  const sceneNext = () => { if (scene.step < STORY.endings[scene.id].lines.length - 1) { scene.step++; fade = .5; play('blip'); endingText(); } };
  const endScene = () => { scene = null; fade = 1; $('ending').hidden = true; $('bar').hidden = $('bags').hidden = false; };

  /* ---------- the two inventories ---------- */
  const slot = (id, name, note, on, click) => {
    const b = document.createElement('button'); b.className = 'slot' + (on ? ' on' : ''); b.setAttribute('aria-pressed', on);
    const c = ART.canvas(18, 18), s = ART.sprites[id]; c.getContext('2d').drawImage(ART.sprite(id), Math.floor((18 - s.w) / 2), Math.floor((18 - s.h) / 2)); b.append(c);
    const t = document.createElement('span'); t.textContent = name; b.append(t); if (note) { const n = document.createElement('small'); n.textContent = note; b.append(n); }
    b.onpointerenter = b.onfocus = () => { slotInfo = info(id); label(); }; b.onpointerleave = b.onblur = () => { slotInfo = ''; label(); };
    if (info(id)) b.title = info(id);
    b.onclick = click; return b;
  };
  const bags = () => {
    const s = game.s;
    if (using && !(using.item ? game.is('has:' + using.item) : using.spell in s.spells)) using = null;
    $('items').replaceChildren(...(s.coins > 0 ? [slot('coin', 'Coins', String(s.coins), using?.item === 'coin', () => pickItem('coin'))] : []), ...s.items.map(id => slot(id, STORY.items[id].name, '', using?.item === id, () => pickItem(id))));
    $('spells').replaceChildren(...Object.entries(s.spells).map(([id, n]) => slot(id, STORY.spells[id].name, n === null ? 'Any time' : n === 1 ? '1 use' : n + ' uses', using?.spell === id, () => pickSpell(id))));
    $('noitems').hidden = s.items.length + s.coins > 0; $('nospells').hidden = Object.keys(s.spells).length > 0; slotInfo = ''; label();
  };
  const busy = () => { if (!waiting) return false; if (waiting.kind) next(); else if (waiting.scene) sceneNext(); return true; };
  const pickItem = id => {
    idle = 0; if (busy() || !playing) return;
    if (using?.item && using.item !== id) { const a = using.item; using = null; run(game.combine(a, id)); return; }
    if (!using && STORY.items[id].read) { page(STORY.pages[STORY.items[id].read], [['Use it on something', () => { using = { item: id }; next(); }]]); return; }
    const self = STORY.items[id].self;
    if (!using && self) return modal(STORY.items[id].name, () => {}, [[self.label, () => { queue.unshift(...game.useOnSelf(id)); next(); }], [self.other, () => { using = { item: id }; next(); }], ['Not now', next]]);
    using = using ? null : { item: id }; bags();
  };
  const pickSpell = id => { idle = 0; if (busy() || !playing) return; using = using?.spell === id ? null : { spell: id }; bags(); };
  let slotInfo = '';
  const info = id => { const o = STORY.spells[id] || STORY.items[id]; return o?.about ? `${o.name}: ${o.about}` : ''; };
  const label = () => {
    const h = hover?.name; if (!h && slotInfo) { $('label').textContent = slotInfo; return; }
    if (!h && using && info(using.item || using.spell)) { $('label').textContent = info(using.item || using.spell); return; }
    $('label').textContent = using?.item ? `Use ${STORY.items[using.item].name} on ${h || '...'}` : using?.spell ? (h ? `Cast ${STORY.spells[using.spell].name} on ${h}` : `${STORY.spells[using.spell].name}: ${STORY.spells[using.spell].about}`) : h || (game ? game.room.name : '');
  };

  /* ---------- moving and clicking ---------- */
  const wide = () => game.room.width || W, camAt = () => Math.round(Math.max(0, Math.min(wide() - W, x - W / 2)));
  const enter = (room, at) => {
    game.s.room = room; x = at; target = null; walking = false; then = null; hover = null; facing = at > (STORY.rooms[room].width || W) / 2 ? -1 : 1; lift = 0; $('stage').setAttribute('aria-label', STORY.rooms[room].name);
    critters = game.room.crawlers.map((path, i) => ({ path, t: i * .4, dir: 1, rest: 1 + i, fast: 0 }));
    cam = camAt(); critters.hide = game.room.hiders.map(() => 0); label();
  };
  const find = (mx, my) => {
    const near = game.spots().map(s => ({ s, d: Math.hypot(Math.max(s.x - mx, 0, mx - s.x - s.w), Math.max(s.y - my, 0, my - s.y - s.h)) })).filter(o => o.d < 4);
    return near.sort((a, b) => a.d - b.d || a.s.w * a.s.h - b.s.w * b.s.h)[0]?.s || null;
  };
  const at = e => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width + cam, (e.clientY - r.top) * H / r.height]; };
  const go = (tx, fn) => { target = Math.max(game.room.min, Math.min(game.room.max, tx)); then = fn; };
  const activate = spot => { const u = using; go(spot.walk, () => { const c = spot.x + spot.w / 2; if (Math.abs(c - x) > 3) facing = c < x ? -1 : 1; using = null; run(game.use(spot.id, u)); }); };
  view.addEventListener('pointermove', e => { if (!playing) return; mouse = at(e); hover = waiting ? null : find(...mouse); view.style.cursor = hover ? 'pointer' : 'default'; label(); });
  view.addEventListener('pointerleave', () => { mouse = null; hover = null; if (game) label(); });
  $('stage').addEventListener('click', e => {
    if (!playing || e.target.closest('#title')) return; idle = 0; if (busy()) return;
    const [mx, my] = at(e), s = find(mx, my); hover = s; label();
    if (s) return activate(s);
    if (Math.abs(mx - x) < 12 && my > 106 && my < 164) { const own = using?.item && game.useOnSelf(using.item); using = null; bags(); return run(own || [['think', game.hint()]]); }
    if (using) { using = null; bags(); }
    go(mx, null);
  });
  const keys = {};
  addEventListener('keydown', e => {
    if (!playing || !$('modal').hidden || !$('zoom').hidden) return; idle = 0;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); }
    if (e.target.closest?.('button')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (busy()) return; const s = game.spots().map(s => [Math.abs(s.walk - x), s]).sort((a, b) => a[0] - b[0])[0]; if (s && s[0] < 26) activate(s[1]); }
    if (e.key === 'h') hintNow();
    if (e.key === 'Escape') { using = null; bags(); }
  });
  addEventListener('keyup', e => { keys[e.key] = false; });
  const hintNow = () => { idle = 0; if (!busy() && playing) run([['think', game.hint()]]); };
  $('hint').onclick = hintNow;
  $('look').onclick = () => { idle = 0; showSpots = 3.5; };
  $('sound').onclick = () => { sound = !sound; $('sound').textContent = sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', sound); };

  /* ---------- light: dithered darkness with warm pools ---------- */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const lightMap = flick => {
    const E = scene && STORY.endings[scene.id], list = E ? E.lights : game.room.lights.filter(l => game.is(l.if)), night = game.room.night && game.is(game.room.night.if), dim = E ? E.dark : night ? game.room.night.dark : game.room.dark, W = E ? 320 : wide(), key = (E ? 'ending-' + scene.id : game.s.room) + list.map(l => l.x) + dim + flick;
    return lights[key] ||= (() => {
      const cv = ART.canvas(W, H), c = cv.getContext('2d'), im = c.createImageData(W, H), d = im.data;
      for (let y = 0, i = 0; y < H; y++) for (let px = 0; px < W; px++, i += 4) {
        let l = 0; for (const o of list) { const r = o.r * (o.flicker && flick ? .96 : 1), q = 1 - Math.hypot(px - o.x, (y - o.y) * 1.1) / r; if (q > 0) l += q * 1.5; }
        const lev = Math.floor(dim * Math.max(0, 1 - l) * 8 + (BAYER[(y % 4) * 4 + px % 4] + .5) / 16);
        if (lev > 0) { d[i] = 17; d[i + 1] = 14; d[i + 2] = 40; d[i + 3] = lev * 31; } else { d[i] = 255; d[i + 1] = 176; d[i + 2] = 80; d[i + 3] = 20; }
      }
      c.putImageData(im, 0, 0); return cv;
    })();
  };
  const flame = (fx, fy, t) => { const k = calm ? 0 : Math.floor(t * 7 + fx) % 3; ctx.fillStyle = '#ff9a3c'; ctx.fillRect(fx - 1, fy - 5 + (k === 1), 3, 5 - (k === 1)); ctx.fillStyle = '#fff0b0'; ctx.fillRect(fx, fy - 3, 1, 3); ctx.fillStyle = '#ffc65c'; ctx.fillRect(fx + (k === 2 ? 1 : 0), fy - 7 + (k === 1), 1, 2); };

  /* ---------- drawing one frame ---------- */
  const put = (name, px, py, f = 0, flip = false) => { const im = ART.sprite(name, f); px = Math.round(px); py = Math.round(py); if (!flip) return ctx.drawImage(im, px, py); ctx.save(); ctx.translate(px + im.width, py); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); ctx.restore(); };
  /* one ending scene: see endings.js for what the entries mean */
  const effects = {
    notes(x, y, t) { for (let i = 0; i < 4; i++) { const k = calm ? i / 4 : (t * .35 + i / 4) % 1, a = Math.round(x + k * 34 + Math.sin(k * 9 + i) * 4), b = Math.round(y - k * 14 + Math.sin(k * 7) * 3); ctx.fillStyle = i % 2 ? '#ffe9a8' : '#cfe6ea'; ctx.fillRect(a, b, 1, 6); ctx.fillRect(a - 2, b + 5, 3, 2); ctx.fillRect(a, b, 3, 1); } },
    smoke(x, y, t) { for (let i = 0; i < 16; i++) { const k = calm ? i / 16 : (t * .28 + i / 16) % 1, r = Math.round(2 + k * 9); ctx.fillStyle = ['#a04ac0', '#c078dc', '#7a34a0'][i % 3] + (k > .7 ? '50' : 'a0'); const a = Math.round(x + Math.sin(k * 6 + i * 2) * (6 + k * 34)), b = Math.round(y - k * 74); ctx.fillRect(a - r, b - r + 2, r * 2, r * 2 - 4); ctx.fillRect(a - r + 2, b - r, r * 2 - 4, r * 2); } },
    sparkle(x, y, t) { for (let i = 0; i < 9; i++) { const k = calm ? .5 : (t * .7 + i * .37) % 1; if (k > .75) continue; const a = Math.round(x + Math.cos(i * 2.4) * (12 + i * 1.6)), b = Math.round(y + Math.sin(i * 2.4) * (8 + i) - k * 5); ctx.fillStyle = '#fff3b0'; ctx.fillRect(a, b, 1, 1); if (k > .2 && k < .55) { ctx.fillRect(a - 1, b, 3, 1); ctx.fillRect(a, b - 1, 1, 3); } } },
    steam(x, y, t) { ctx.fillStyle = '#e8eef090'; for (let i = 0; i < 3; i++) { const k = calm ? i / 3 : (t * .4 + i / 3) % 1; ctx.fillRect(Math.round(x + Math.sin(k * 7 + i) * 2), Math.round(y - k * 16), 1, 3); } },
    dust(x, y, t) { ctx.fillStyle = '#d8c8b0'; for (let i = 0; i < 10; i++) { const k = calm ? i / 10 : (t * .8 + i * .31) % 1; ctx.fillRect(x + (i * 13) % 34, Math.round(y + k * k * 60), 1, 1 + i % 2); } },
    drip(x, y, t) { const k = calm ? .5 : (t * .6) % 1; ctx.fillStyle = '#8fd0e0'; ctx.fillRect(x, Math.round(y + k * k * 136), 1, 3); },
    purple() { ctx.fillStyle = '#8a2cc038'; ctx.fillRect(0, 0, W, H); }
  };
  const drawScene = (t, dt) => {
    const E = STORY.endings[scene.id], on = E.stage.filter(o => scene.step >= (o.from ?? 0) && scene.step <= (o.to ?? 99) && game.is(o.if));
    const one = (o, i) => {
      if (o.girl) { const f = !!o.flip; if (o.hat) { put('apprentice', o.girl - 14, 108, 0, f); put('newhat', o.girl - 20, 93, 0, f); } else put('apprentice', o.girl - 14, 108, 0, f); if (game.is('scarf')) put('scarf', o.girl - 14, 108, 0, f); return; }
      const y = o.y + (o.float && !calm ? Math.sin(t * 1.6) * 3 : 0), n = ART.sprites[o.art].frames; if (o.ghost) ctx.globalAlpha *= .88;
      put(o.art, o.x, y, o.ghost ? (calm ? 0 : Math.floor(t * 4) % 4) : n > 1 && !calm && (t + i * .7) % 2.4 > 1.2 && !o.art.startsWith('moss') ? 1 : 0, o.flip); ctx.globalAlpha = 1;
    };
    ctx.drawImage(ART.room('kitchen'), 0, 0);
    on.forEach((o, i) => {
      if (o.fire) { for (let k = 0; k < 5; k++) { const h = 5 + (calm ? 3 : Math.floor(4 + 4 * Math.sin(t * 9 + k * 2))); ctx.fillStyle = '#e2622e'; ctx.fillRect(103 + k * 4, 123 - h, 4, h); ctx.fillStyle = '#ffc24d'; ctx.fillRect(104 + k * 4, 123 - h / 2, 2, h / 2); } effects.steam(130, 66, t); }
      else if (o.art || o.girl) { if (o.girl || ART.sprites[o.art].h > 50 && !o.float) { ctx.fillStyle = '#1c142070'; const x = o.girl || o.x + 14; if (o.girl || o.y > 90) ctx.fillRect(x - 10, 162, 20, 3); } one(o, i); }
      else if (o.flame) flame(o.flame[0], o.flame[1], t);
    });
    ctx.drawImage(lightMap(!calm && Math.sin(t * 5) + Math.sin(t * 8.3) > .9 ? 1 : 0), 0, 0);
    on.forEach((o, i) => { if (o.art === 'table') return; if (o.girl || o.glow || o.ghost || (o.art && ART.sprites[o.art].h > 38 && o.y > 90)) { ctx.globalAlpha = o.glow ? .7 : .4; one(o, i); ctx.globalAlpha = 1; } if (o.fx) effects[o.fx](o.x, o.y, t); });
    if (fade > 0) { ctx.fillStyle = `rgba(17,12,24,${Math.ceil(fade * 5) / 5})`; ctx.fillRect(0, 0, W, H); fade -= dt * 1.4; }
  };

  const draw = (t, dt) => {
    if (scene) return drawScene(t, dt);
    const r = game.room, bob = calm ? 0 : Math.sin(t * 1.6) * 3; cam = camAt(); ctx.save(); ctx.translate(-cam, 0); ctx.drawImage(ART.room(game.s.room, wide()), 0, 0);
    (r.npcs || []).forEach((n, i) => game.is(n.if) && put(n.art, n.x, n.y, !calm && (t + i) % 2.4 > 1.2 ? 1 : 0, n.flip));
    r.props.forEach(p => game.is(p.if) && put(p.art, p.x, p.y, p.dial ? game.s.dials[p.dial] : 0));
    if (game.s.room === 'library') { ctx.fillStyle = '#dff0f03a'; for (let i = 0; i < 18; i++) ctx.fillRect(200 - i, 62 + i * 2, 3, 2); }
    if (r.moss) put('moss', r.moss.x, r.moss.y, !calm && t % 4.2 > 4 ? 1 : 0);
    r.flames.forEach(f => Array.isArray(f) ? flame(f[0], f[1], t) : game.is(f.if) && flame(f.x, f.y + 4, t));
    if (r.fire && game.is(r.fire.if)) {
      const fx = r.fire.x, fy = r.fire.y + 5; for (let i = 0; i < 5; i++) { const h = (r.fire.small ? 1 : 5) + (calm ? 3 : Math.floor(4 + 4 * Math.sin(t * 9 + i * 2))); ctx.fillStyle = '#e2622e'; ctx.fillRect(fx - 10 + i * 4, fy - h, 4, h); ctx.fillStyle = '#ffc24d'; ctx.fillRect(fx - 9 + i * 4, fy - h / 2, 2, h / 2); }
      if (r.fire.steam) ctx.fillStyle = '#e8eef0a0'; if (r.fire.steam) for (let i = 0; i < 4; i++) { const k = calm ? i / 4 : (t * .5 + i / 4) % 1; ctx.fillRect(129 + Math.round(Math.sin(k * 7 + i) * 3), Math.round(66 - k * 26), 2, 2); }
    }
    /* hiders sink out of sight when she is near */
    r.hiders.forEach((h, i) => {
      const near = Math.abs(h.x + 12 - x) < h.range; critters.hide[i] = Math.max(0, Math.min(1, critters.hide[i] + (near ? dt * 5 : -dt * .7)));
      if (critters.hide[i] >= 1) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, wide(), h.base); ctx.clip();
      put(h.art, h.x, h.base - 24 + critters.hide[i] * 26 + (calm ? 0 : Math.round(Math.sin(t * 6 + i) * .6))); ctx.restore();
    });
    /* spiderlings crawl, rest, and run from the pointer or the apprentice */
    critters.forEach(c => {
      const n = c.path.length - 1, seg = Math.min(n - 1, Math.floor(c.t)), k = c.t - seg, a = c.path[seg], b = c.path[seg + 1], px = a[0] + (b[0] - a[0]) * k, py = a[1] + (b[1] - a[1]) * k;
      const scared = mouse && Math.hypot(mouse[0] - px, mouse[1] - py) < 22; if (scared && c.fast <= 0) { c.fast = 1.2; c.dir *= -1; c.rest = 0; }
      c.fast -= dt; c.rest -= dt; const moving = c.rest <= 0 && !calm;
      if (moving) { c.t += c.dir * dt * (c.fast > 0 ? 70 : 16) / Math.hypot(b[0] - a[0], b[1] - a[1]); if (c.t <= 0 || c.t >= n) { c.t = Math.max(0, Math.min(n - .001, c.t)); c.dir = c.t <= 0 ? 1 : -1; } if (c.fast <= 0 && Math.random() < dt * .4) c.rest = 1 + Math.random() * 3; }
      put(r.crawler || 'crawler', px - 6, py - 4, moving ? Math.floor(t * 9) % 2 : 0);
    });
    if (r.ghost && game.is(r.ghost.if)) { ctx.globalAlpha = .86; put('ghost', r.ghost.x, r.ghost.y + bob, calm ? 0 : Math.floor(t * 4) % 4); ctx.globalAlpha = 1; }
    const up = lift ? 92 : 108; if (lift) put('stool', x - 11, 147);
    if (game.is('awake')) { ctx.fillStyle = '#1c142070'; ctx.fillRect(Math.round(x) - 10, 162, 20, 3); put('apprentice', x - 14, up, walking ? 1 + Math.floor(t * 8) % 4 : 0, facing < 0); if (game.is('scarf')) put('scarf', x - 14, up, 0, facing < 0); }
    if (r.fireflies) for (let i = 0; i < 16; i++) { const s = calm ? i : t * .3 + i * 2.1; ctx.fillStyle = Math.sin(s * 5 + i) > 0 ? '#ffe98a' : '#a8c060'; ctx.fillRect(Math.round((i * 71 + Math.sin(s) * 14) % wide()), Math.round(50 + (i * 37) % 90 + Math.cos(s * 1.3) * 8), 1, 1); }
    ctx.drawImage(lightMap(!calm && Math.sin(t * 5) + Math.sin(t * 8.3) > .9 ? 1 : 0), 0, 0);
    /* a little extra light on the apprentice so she never gets lost in the dark */
    if (game.is('awake')) { ctx.globalAlpha = .5; put('apprentice', x - 14, up, walking ? 1 + Math.floor(t * 8) % 4 : 0, facing < 0); if (game.is('scarf')) put('scarf', x - 14, up, 0, facing < 0); ctx.globalAlpha = 1; }
    if (sip > 0) put('cup', x + (facing > 0 ? 5 : -15), 126, 0, facing > 0);
    if (r.ghost && game.is(r.ghost.if)) { ctx.globalAlpha = .3; put('ghost', r.ghost.x, r.ghost.y + bob, calm ? 0 : Math.floor(t * 4) % 4); ctx.globalAlpha = 1; }
    (r.npcs || []).forEach((n, i) => { if (game.is(n.if) && n.y > 90) { ctx.globalAlpha = .4; put(n.art, n.x, n.y, !calm && (t + i) % 2.4 > 1.2 ? 1 : 0, n.flip); ctx.globalAlpha = 1; } });
    r.props.forEach(p => { if (p.glow && game.is(p.if)) { ctx.globalAlpha = .7; put(p.art, p.x, p.y, p.dial ? game.s.dials[p.dial] : 0); ctx.globalAlpha = 1; } });
    if (r.props.some(p => p.art === 'ghosteyes' && game.is(p.if)) && (calm || t % 5 > .2)) put('ghosteyes', 232, 74);
    const spots = showSpots > 0 ? game.spots() : hover && !waiting ? [hover] : [];
    spots.forEach(s => { ctx.fillStyle = '#ffe9a8'; [[s.x, s.y, 1, 1], [s.x + s.w, s.y, -1, 1], [s.x, s.y + s.h, 1, -1], [s.x + s.w, s.y + s.h, -1, -1]].forEach(([a, b, p, q]) => { ctx.fillRect(p > 0 ? a : a - 4, q > 0 ? b : b - 1, 4, 1); ctx.fillRect(p > 0 ? a : a - 1, q > 0 ? b : b - 4, 1, 4); }); });
    ctx.restore();
    if (fade > 0) { ctx.fillStyle = `rgba(17,12,24,${Math.ceil(fade * 5) / 5})`; ctx.fillRect(0, 0, W, H); fade -= dt * 2.6; }
  };

  /* ---------- the clock ---------- */
  let last = 0, stepAt = 0;
  const step = dt => {
    showSpots -= dt; sip -= dt; if (!playing) return;
    if (!waiting) {
      const k = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); if (k) { target = null; then = null; }
      const dir = k || (target !== null && Math.abs(target - x) > 1 ? Math.sign(target - x) : 0);
      walking = !!dir;
      if (dir) { facing = dir; const m = dt * 88; x = k ? Math.max(game.room.min, Math.min(game.room.max, x + dir * m)) : Math.abs(target - x) <= m ? target : x + dir * m; if ((stepAt += dt) > .27) { stepAt = 0; play('step'); } }
      else if (target !== null) { target = null; const f = then; then = null; if (f) f(); }
      idle += dt; if (idle > 40) { idle = 0; const h = game.hint(); if (h !== lastHint) { lastHint = h; run([['think', h]]); } }
    } else { walking = false; if (waiting.kind) place(); }
  };
  const loop = now => { const t = now / 1000, dt = Math.min(.05, t - last); last = t; step(dt); draw(t, dt); requestAnimationFrame(loop); };

  /* ---------- starting ---------- */
  const begin = saved => {
    if (scene) endScene();
    game = new Game(STORY, saved); queue = []; waiting = null; using = null; $('bubble').hidden = true; enter(game.s.room, game.s.x); bags();
  };
  const start = () => { $('title').hidden = true; playing = true; idle = 0; if (!game.is('awake')) run(STORY.intro); else bags(); };
  const restart = () => { try { localStorage.removeItem(SAVE); } catch {} begin(null); start(); };
  ART.load().then(() => {
    const saved = load(); begin(saved); $('continue').hidden = !saved?.flags.awake; $('start').textContent = saved?.flags.awake ? 'Start again' : 'Start';
    $('start').onclick = restart; $('continue').onclick = start; $('again').onclick = () => playing && !busy() && modal('Start again from the beginning?', () => {}, [['Keep playing', next], ['Start again', restart]]);
    requestAnimationFrame(loop);
  });
  window.DEMO = { ending,  get game() { return game; }, get x() { return x; }, get cam() { return cam; }, get busy() { return !!waiting || target !== null || queue.length > 0; } };
}
