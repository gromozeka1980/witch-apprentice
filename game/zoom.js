/* CLOSE-UPS: the screens that open when she looks closely at something (shop shelves, brewing, old stones),
   plus the pictures for them and for the newer creatures and market stalls. */
{
  const { tools, INK, rnd } = ART.kit;
  /* bottle colour and shape, used on the shelf and in the satchel */
  const LOOK = { lion: ['#e08a2c', 0], goodnight: ['#4b5a96', 1], tidy: ['#8fb0b8', 2], luck: ['#5f9a4c', 0], frog: ['#7fbf5a', 1], toad: ['#7a8a3a', 2], feather: ['#d8d0e8', 1], warm: ['#e8b83c', 2], spots: ['#c8493a', 0], echo: ['#8e5ab0', 1], murky: ['#6a6048', 0] };
  const JARS = { honey: '#e0a030', mint: '#6fc090', pepper: '#d8402c', dandelion: '#f0d040', yawn: '#a8a0c0', milk: '#f0ece0', newt: '#5f7f5a', shroom: '#c86a5a', salt: '#f4f0ff', thyme: '#a8c8c0', petal: '#dfe4ff' };

  Object.keys(LOOK).forEach(id => { const [c, s] = LOOK[id]; ART.sprites[id] = { w: 14, h: 17, frames: 1, draw(g) {
    if (s === 0) { g.e(7, 11, 5, 5, c); g.r(5, 3, 4, 5, c); } if (s === 1) { g.r(3, 6, 8, 10, c); g.r(5, 3, 4, 3, c); } if (s === 2) g.p([[5, 4], [9, 4], [12, 16], [2, 16]], c);
    g.r(5, 1, 4, 3, '#c08a56'); g.r(5, 10, 5, 3, '#f6eedb'); g.r(4, 8, 1, 3, '#ffffffa0'); } }; });

  /* ---------- creatures that live outdoors ---------- */
  const eyes = (g, x, y, gap, c = '#fff') => [x, x + gap].forEach(a => { g.r(a, y, 3, 3, c); g.r(a + 1, y + 1, 2, 2, INK); });
  const flyer = (a, b) => ({ w: 13, h: 9, frames: 2, plain: true, draw(g, f) { if (f) { g.e(4, 3, 2, 3, a); g.e(8, 3, 2, 3, a); g.r(4, 2, 1, 2, b); g.r(8, 2, 1, 2, b); } else { g.e(3, 3, 3, 3, a); g.e(9, 3, 3, 3, a); g.e(3, 3, 1, 1, b); g.e(9, 3, 1, 1, b); g.e(4, 7, 2, 1, a); g.e(8, 7, 2, 1, a); } g.r(6, 2, 1, 6, INK); } });
  const person = ART.kit.person;
  Object.assign(ART.sprites, {
    mole: { w: 26, h: 25, frames: 1, draw(g) { g.e(12, 16, 9, 8, '#5a4a48'); g.e(12, 10, 7, 6, '#6a5856'); g.e(12, 13, 3, 2, '#e8a0a0'); g.r(8, 8, 2, 1, INK); g.r(14, 8, 2, 1, INK); g.r(5, 18, 4, 3, '#e8b0a0'); g.r(15, 18, 4, 3, '#e8b0a0'); g.l(20, 23, 20, 8, '#c08a56', 2); g.p([[18, 1], [24, 1], [24, 7], [21, 10], [18, 7]], '#a8b0b8'); g.e(12, 5, 7, 2, '#d9b66b'); g.r(8, 2, 8, 3, '#d9b66b'); } },
    hedgehog: { w: 26, h: 25, frames: 1, draw(g) { for (let i = 0; i < 9; i++) g.l(14, 18, 14 + Math.cos(3.3 + i * .38) * 12, 18 + Math.sin(3.3 + i * .38) * 12, '#6a4e3c', 2); g.e(14, 18, 10, 8, '#7a5a44'); g.e(7, 19, 6, 5, '#e2bf98'); g.r(1, 19, 2, 2, INK); g.r(6, 16, 2, 2, INK); g.e(16, 8, 3, 3, '#b5382e'); g.r(16, 5, 1, 2, '#5f8f55'); } },
    mouse: { w: 26, h: 25, frames: 1, draw(g) { g.e(12, 18, 7, 6, '#a89a90'); g.e(12, 12, 6, 5, '#b8aaa0'); g.e(6, 7, 4, 4, '#b8aaa0'); g.e(6, 7, 2, 2, '#e8b0b0'); g.e(18, 7, 4, 4, '#b8aaa0'); g.e(18, 7, 2, 2, '#e8b0b0'); g.r(9, 11, 2, 2, INK); g.r(14, 11, 2, 2, INK); g.r(12, 14, 1, 1, '#d87a7a'); g.e(12, 20, 3, 3, '#e0b04f'); g.r(12, 20, 1, 1, INK); g.l(19, 22, 24, 17, '#e8b0b0'); } },
    shroom: { w: 26, h: 25, frames: 1, draw(g) { g.r(8, 12, 9, 12, '#f0e2cc'); g.r(8, 12, 2, 12, '#fffaf0'); g.e(12, 9, 11, 7, '#c8493a'); g.r(1, 9, 23, 3, '#a83428'); g.e(7, 6, 2, 2, '#fff'); g.e(15, 4, 2, 1, '#fff'); g.e(19, 8, 2, 1, '#fff'); g.r(9, 15, 2, 3, INK); g.r(14, 15, 2, 3, INK); g.r(11, 20, 3, 1, '#a8584a'); } },
    sprig: { w: 26, h: 25, frames: 1, draw(g) { g.e(12, 17, 7, 7, '#7a9a5a'); g.e(10, 15, 4, 3, '#9aba70'); g.l(9, 10, 5, 1, '#8a6848', 2); g.l(5, 5, 1, 3, '#8a6848'); g.l(15, 10, 19, 1, '#8a6848', 2); g.l(19, 5, 23, 3, '#8a6848'); g.e(4, 2, 2, 1, '#8fd070'); g.e(20, 2, 2, 1, '#8fd070'); eyes(g, 7, 14, 7, '#c8f0ff'); g.r(11, 19, 3, 1, INK); } },
    owl: { w: 26, h: 26, frames: 1, draw(g) { g.e(12, 14, 9, 10, '#8a6848'); g.e(12, 17, 5, 6, '#d8bf98'); g.p([[4, 7], [5, 1], [10, 5]], '#8a6848'); g.p([[14, 5], [19, 1], [20, 7]], '#8a6848'); g.e(8, 9, 4, 4, '#f0e2c4'); g.e(16, 9, 4, 4, '#f0e2c4'); g.r(7, 9, 3, 3, INK); g.r(15, 9, 3, 3, INK); g.r(7, 9, 1, 1, '#fff'); g.r(15, 9, 1, 1, '#fff'); g.p([[11, 11], [14, 11], [12.5, 15]], '#e0b04f'); g.p([[3, 18], [12, 20], [12, 25], [3, 23]], '#b5563c'); g.p([[12, 20], [21, 18], [21, 23], [12, 25]], '#8c3b3a'); } },
    butterfly: flyer('#e8a04c', '#fff3c4'), moth: flyer('#cfdcf0', '#8fa8d8'),
    sparrow: { w: 13, h: 9, frames: 2, plain: true, draw(g, f) { const y = f ? -1 : 0; g.e(6, 5 + y, 4, 3, '#8a6448'); g.e(9, 3 + y, 2, 2, '#6a4a38'); g.r(11, 3 + y, 2, 1, '#e0b04f'); g.r(9, 2 + y, 1, 1, INK); g.e(6, 6 + y, 2, 1, '#e8d4b8'); g.r(0, 4 + y, 3, 2, '#6a4a38'); g.r(5, 8, 1, 1, INK); g.r(7, 8, 1, 1, INK); } },
    beetlebug: { w: 13, h: 9, frames: 2, plain: true, draw(g, f) { const k = f ? 1 : 0; [[2, 0 + k], [6, 0], [10, 0 + k], [2, 8 - k], [6, 8], [10, 8 - k]].forEach(([x, y]) => g.l(6, 4, x, y, INK)); g.e(6, 4, 4, 3, '#3f8a7a'); g.r(6, 1, 1, 6, '#1f4a44'); g.r(4, 2, 1, 2, '#9fe0c8'); g.e(10, 4, 1.5, 1.5, INK); } },
    /* ---------- people ---------- */
    bram: person({ skin: '#eab890', hair: '#5a3a28', hairLo: '#3f281c', robe: '#efe4cc', lo: '#cdbd9c', trim: '#c2803a', beard: true, hat: (g, y) => { g.e(14, y + 3, 9, 5, '#fffaf0'); g.r(6, y + 6, 16, 4, '#efe4cc'); } }),
    oriel: person({ skin: '#d8a888', hair: '#5a2f55', hairLo: '#3f1f3c', long: true, robe: '#7a4a8a', lo: '#5b3468', trim: '#e0b04f', glasses: true, hat: (g, y) => { g.e(13, y + 5, 10, 5, '#2f6f78'); g.r(3, y + 6, 20, 3, '#3f8f98'); g.e(17, y + 4, 2, 2, '#e0b04f'); g.l(18, y + 2, 23, y - 1, '#e8705a', 2); } }),
    thessa: person({ skin: '#7a4a34', hair: '#1f1620', hairLo: '#120c14', robe: '#b5563c', lo: '#8c3b2c', trim: '#f0c868', hat: (g, y) => { g.e(9, y + 5, 7, 6, '#1f1620'); g.e(4, y + 6, 4, 4, '#1f1620'); g.r(8, y + 7, 13, 2, '#f0c868'); } }),
    fen: person({ skin: '#f0cdb0', hair: '#c8923c', hairLo: '#966a24', robe: '#4f7f7a', lo: '#386058', trim: '#c79a4b', apron: '#8a5c43', hat: (g, y) => { g.r(6, y + 7, 16, 2, '#5a3a30'); g.e(12, y + 7, 3, 3, '#c79a4b'); g.e(12, y + 7, 2, 2, '#a8d4d8'); g.e(19, y + 7, 3, 3, '#c79a4b'); g.e(19, y + 7, 2, 2, '#a8d4d8'); } }),
    nettie: person({ skin: '#d8b498', hair: '#c8c4d0', hairLo: '#9a94a8', long: true, robe: '#3f4a7a', lo: '#2c3560', trim: '#e0b04f', hat: (g, y) => { g.p([[4, y + 20], [5, y + 8], [10, y + 4], [18, y + 4], [22, y + 9], [11, y + 11], [9, y + 22]], '#8c3b5a'); g.r(12, y + 6, 2, 2, '#e0b04f'); g.r(7, y + 12, 1, 1, '#e0b04f'); } }),
    pim: { w: 28, h: 56, frames: 2, draw(g, f) { const y = 18 + (f ? 1 : 0); g.r(9, 50, 4, 4, '#4a2f28'); g.r(15, 50, 5, 4, '#5a3a30'); g.r(10, 45, 3, 6, '#f0c8a4'); g.r(15, 45, 3, 6, '#f0c8a4'); g.p([[10, y + 14], [18, y + 14], [21, 46], [7, 46]], '#e0b83c'); g.p([[10, y + 14], [12, y + 14], [10, 46], [7, 46]], '#b88f28'); g.l(13, y + 16, 15, y + 22, '#b88f28', 3); g.r(16, y + 23, 3, 2, '#f0c8a4'); g.e(14, y + 8, 6, 6, '#f0c8a4'); g.p([[7, y + 9], [8, y + 2], [18, y + 1], [20, y + 5], [12, y + 6]], '#7a4428'); g.e(5, y + 7, 3, 3, '#7a4428'); g.e(3, y + 11, 2, 3, '#7a4428'); g.r(6, y + 6, 2, 2, '#c8493a'); g.r(17, y + 7, 2, 2, INK); g.r(14, y + 10, 2, 1, '#e8907a'); g.r(17, y + 11, 2, 1, '#a8584a'); } },
    scarf: { w: 28, h: 56, frames: 1, plain: true, draw(g) { g.r(9, 25, 11, 4, '#c8352c'); g.r(9, 25, 11, 1, '#e8604c'); g.r(8, 28, 4, 10, '#c8352c'); g.r(8, 28, 1, 10, '#8c2420'); g.r(8, 36, 4, 1, '#f0c868'); g.r(8, 38, 1, 2, '#c8352c'); g.r(11, 38, 1, 2, '#c8352c'); } },
    /* ---------- things ---------- */
    bun: { w: 16, h: 13, frames: 1, draw(g) { g.e(8, 7, 6, 5, '#c98a3c'); g.e(8, 5, 5, 3, '#f0bc58'); g.l(5, 6, 10, 4, '#fff0b8'); g.r(4, 10, 8, 1, '#8a5a28'); } },
    gear: { w: 16, h: 16, frames: 1, draw(g) { for (let i = 0; i < 8; i++) g.e(8 + Math.cos(i * .785) * 5, 8 + Math.sin(i * .785) * 5, 1.5, 1.5, '#c79a4b'); g.e(8, 8, 5, 5, '#e0b04f'); g.e(8, 8, 2, 2, INK); g.r(5, 5, 2, 1, '#fff0b0'); } },
    toadbook: { w: 14, h: 16, frames: 1, draw(g) { g.r(1, 1, 11, 14, '#4f7f4a'); g.r(1, 1, 2, 14, '#345a34'); g.e(8, 8, 3, 2, '#a8c860'); g.r(6, 5, 1, 2, '#a8c860'); g.r(9, 5, 1, 2, '#a8c860'); g.r(11, 2, 1, 12, '#f6eedb'); } },
    quill: { w: 14, h: 16, frames: 1, draw(g) { g.p([[2, 12], [4, 5], [12, 1], [11, 7], [5, 13]], '#a8845c'); g.l(2, 14, 11, 2, '#f0e2c4'); g.l(6, 6, 9, 8, '#6a4e3c'); g.l(4, 9, 7, 10, '#6a4e3c'); } },
    parcel: { w: 16, h: 14, frames: 1, draw(g) { g.r(1, 3, 13, 9, '#c8a478'); g.r(1, 3, 13, 1, '#e0c098'); g.r(7, 3, 2, 9, '#b5382e'); g.r(1, 7, 13, 1, '#b5382e'); g.e(5, 2, 2, 1, '#b5382e'); g.e(10, 2, 2, 1, '#b5382e'); } },
    globe: { w: 13, h: 14, frames: 1, draw(g) { g.e(6, 6, 5, 5, '#a8c8e0'); g.p([[4, 7], [9, 7], [6, 3]], '#4a3a5e'); g.r(4, 7, 5, 3, '#94748a'); g.r(3, 4, 1, 1, '#fff'); g.r(9, 5, 1, 1, '#fff'); g.r(2, 10, 9, 3, '#8a5838'); } },
    beetle: { w: 14, h: 9, frames: 1, draw(g) { g.e(6, 5, 5, 3, '#c79a4b'); g.r(6, 2, 1, 5, '#7a5420'); g.r(3, 3, 2, 1, '#fff0b0'); g.e(11, 5, 1.5, 1.5, '#5a3a30'); g.r(5, 0, 3, 2, '#e0b04f'); } }
  });
  const stall = (front, hi, sign, wares) => ({ w: 78, h: 38, frames: 1, draw(g) { g.r(1, 12, 76, 24, front); g.r(1, 10, 76, 4, hi); for (let x = 12; x < 76; x += 13) g.r(x, 15, 1, 21, '#00000040'); wares(g); g.r(28, 20, 22, 10, '#f0e2bd'); g.r(31, 23, 15, 1, sign); g.r(31, 26, 10, 1, sign); } });
  Object.assign(ART.sprites, {
    piestall: stall('#8a5c3c', '#c08a56', '#c2803a', g => { [8, 24, 40].forEach(x => { g.e(x, 8, 7, 3, '#b8742c'); g.e(x, 6, 6, 3, '#e0a850'); g.r(x - 2, 4, 1, 2, '#8a5420'); g.r(x + 1, 4, 1, 2, '#8a5420'); }); [56, 63, 70].forEach(x => { g.e(x, 8, 3, 3, '#c98a3c'); g.r(x - 1, 6, 2, 1, '#fff0b8'); }); }),
    curiostall: stall('#5a3f5c', '#8e6a90', '#7a4a8a', g => { g.e(8, 7, 4, 4, '#a8d4d8'); g.r(5, 10, 7, 1, '#c79a4b'); g.e(22, 6, 4, 4, '#efe4cc'); g.r(20, 6, 1, 2, INK); g.r(23, 6, 1, 2, INK); g.r(20, 9, 5, 2, '#efe4cc'); g.r(34, 3, 5, 8, '#6f9f5a'); g.e(36, 5, 1, 1, '#fff'); g.p([[48, 10], [58, 10], [53, 2]], '#e0b04f'); g.r(66, 4, 7, 7, '#8c3b3a'); g.r(67, 5, 5, 4, '#e8c878'); }),
    clothstall: stall('#7a4a3c', '#b8806a', '#b5563c', g => { [['#4b5a86', 4], ['#d9a657', 18], ['#8c3b3a', 32], ['#5f8f55', 46], ['#d88aa0', 60]].forEach(([c, x]) => { g.r(x, 5, 12, 6, c); g.r(x, 5, 12, 1, '#ffffff60'); g.e(x + 12, 8, 2, 3, c); g.r(x + 12, 7, 1, 2, '#fff4d8'); }); }),
    clockstall: stall('#4a5a58', '#8a9a90', '#4f7f7a', g => { g.r(5, 1, 9, 10, '#8a5838'); g.e(9, 5, 3, 3, '#f6eedb'); g.r(9, 3, 1, 3, INK); g.e(24, 7, 4, 4, '#c79a4b'); g.e(24, 7, 1, 1, INK); g.e(34, 8, 3, 3, '#e0b04f'); g.e(34, 8, 1, 1, INK); g.e(48, 8, 4, 3, '#a8b0b8'); g.r(51, 5, 3, 2, '#a8b0b8'); g.r(54, 6, 2, 1, '#e0b04f'); g.r(64, 3, 9, 8, '#c79a4b'); g.r(66, 5, 5, 4, '#6fa8a0'); }),
    fortunetable: { w: 52, h: 22, frames: 1, draw(g) { g.p([[4, 7], [48, 7], [51, 21], [1, 21]], '#8c3b5a'); g.p([[4, 7], [48, 7], [49, 11], [3, 11]], '#b0587a'); for (let x = 5; x < 48; x += 7) g.r(x, 14, 2, 2, '#e0b04f'); g.r(21, 5, 10, 3, '#c79a4b'); g.e(26, 3, 4, 4, '#a8d4f0'); g.r(24, 1, 2, 1, '#fff'); g.r(9, 5, 7, 2, '#f6eedb'); g.r(38, 5, 6, 2, '#f6eedb'); } }
  });

  /* ---------- the close-up window ---------- */
  const $ = id => document.getElementById(id), ctx = $('zview').getContext('2d'), g = tools(ctx), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let api, view, sel, hover, note, drops, swirl, running = false;
  const text = (name, words) => { const b = document.createElement('b'); b.textContent = name ? name + ' ' : ''; $('ztext').replaceChildren(b, words); };
  const buttons = list => $('zbuttons').replaceChildren(...list.filter(Boolean).map(([label, fn, quiet]) => { const b = document.createElement('button'); b.textContent = label; if (quiet) b.className = 'quiet'; b.onclick = fn; return b; }));
  const mark = s => { if (!s) return; ctx.fillStyle = '#ffe9a8'; [[s.x, s.y, 1, 1], [s.x + s.w, s.y, -1, 1], [s.x, s.y + s.h, 1, -1], [s.x + s.w, s.y + s.h, -1, -1]].forEach(([a, b, p, q]) => { ctx.fillRect(p > 0 ? a : a - 5, q > 0 ? b : b - 1, 5, 1); ctx.fillRect(p > 0 ? a : a - 1, q > 0 ? b : b - 5, 1, 5); }); };
  const name = id => STORY.items[id]?.name || STORY.ingredients[id];

  const bottle = (x, base, id, empty) => {
    const [c, s] = LOOK[id], col = empty ? '#7f98a0' : c, y = base;
    g.r(x - 10, y, 21, 1, '#00000060');
    if (s === 0) { g.e(x, y - 11, 11, 11, INK); g.r(x - 4, y - 32, 9, 14, INK); g.e(x, y - 11, 10, 10, col); g.r(x - 3, y - 31, 7, 14, col); }
    if (s === 1) { g.r(x - 10, y - 24, 21, 24, INK); g.r(x - 5, y - 32, 11, 9, INK); g.r(x - 9, y - 23, 19, 22, col); g.r(x - 4, y - 31, 9, 9, col); }
    if (s === 2) { g.p([[x - 5, y - 32], [x + 6, y - 32], [x + 12, y], [x - 11, y]], INK); g.p([[x - 4, y - 31], [x + 5, y - 31], [x + 10, y - 1], [x - 9, y - 1]], col); }
    if (empty) { g.r(x - 7, y - 3, 14, 2, c); }
    g.r(x - 4, y - 37, 9, 7, INK); g.r(x - 3, y - 36, 7, 5, '#c08a56'); g.r(x - 3, y - 36, 7, 1, '#e8bd7a');
    g.r(x - 6, y - 17, 13, 9, '#f6eedb'); g.r(x - 6, y - 9, 13, 1, '#cbb893');
    const i = x, ic = c; if (id === 'lion') { g.e(i, y - 13, 3, 3, ic); g.r(i - 1, y - 14, 1, 1, INK); g.r(i + 1, y - 14, 1, 1, INK); } else if (id === 'goodnight') { g.e(i, y - 13, 3, 3, ic); g.e(i + 1, y - 14, 3, 3, '#f6eedb'); } else if (id === 'luck') { g.e(i - 1, y - 14, 1, 1, ic); g.e(i + 2, y - 14, 1, 1, ic); g.e(i, y - 12, 1, 1, ic); } else if (id === 'frog' || id === 'toad') { g.e(i, y - 12, 3, 2, ic); g.r(i - 3, y - 15, 2, 2, ic); g.r(i + 2, y - 15, 2, 2, ic); } else if (id === 'warm') { g.e(i, y - 13, 2, 2, ic); g.r(i - 4, y - 13, 9, 1, ic); g.r(i, y - 16, 1, 7, ic); } else if (id === 'feather') g.l(i - 3, y - 10, i + 3, y - 15, '#7a6a9a', 2); else if (id === 'echo') { g.r(i - 4, y - 15, 8, 4, ic); g.r(i - 2, y - 11, 2, 1, ic); } else if (id === 'spots') [[-3, -14], [1, -12], [3, -15]].forEach(([a, b]) => g.e(i + a, y + b, 1, 1, ic)); else { g.r(i - 4, y - 15, 8, 1, '#7a6a68'); g.r(i - 4, y - 13, 8, 1, '#7a6a68'); g.r(i - 4, y - 11, 5, 1, '#7a6a68'); }
    g.r(x - 7, y - 22, 2, 5, '#ffffff90');
  };

  const VIEWS = {
    /* ----- the shop shelves ----- */
    shelf: {
      spots: () => Object.keys(STORY.potions).filter(p => p !== 'murky').map((id, i) => ({ id, x: 4 + (i % 5) * 39, y: i < 5 ? 12 : 68, w: 36, h: 44 })),
      draw() {
        g.r(0, 0, 200, 120, '#2b1a20'); for (let x = 0; x < 200; x += 25) g.r(x, 0, 1, 120, '#3a242a'); g.r(0, 0, 200, 7, '#70472f'); g.r(0, 6, 200, 1, '#432a26'); [54, 110].forEach(y => { g.r(0, y, 200, 8, '#93613d'); g.r(0, y, 200, 1, '#c08a56'); g.r(0, y + 7, 200, 1, '#432a26'); });
        view.spots().forEach(s => { if (!api.game.is('has:' + s.id)) bottle(s.x + 18, s.y < 40 ? 54 : 110, s.id, s.id === STORY.emptyBottle); else g.e(s.x + 18, s.y < 40 ? 53 : 109, 10, 1.5, '#5a3a30'); });
      },
      update() {
        const G = api.game, id = sel?.id, open = G.is('shopopen') && !G.is('shopdone'), empty = id === STORY.emptyBottle, has = id && G.is('has:' + id);
        if (note) text('', note); else if (!id) text('', 'Rows of little bottles, each with its own label. They’ve stopped whispering.');
        else if (has) text(name(id) + '.', STORY.items[id].about + ' It’s in my satchel.'); else text(name(id) + '.', STORY.items[id].about + ' The label says ' + STORY.potions[id] + (empty ? ' There’s only a drop left. Someone will have to make more.' : ''));
        buttons([id && open && !empty && !has && ['Take it', () => { G.takeBottle(id); api.sound('pick'); note = ''; refresh(); }], id && has && !empty && ['Put it back', () => { G.returnBottle(id); api.sound('click'); refresh(); }], ['Step back', close, true]]);
        if (id && !open && !has && !note && !empty) $('ztext').append(' I shouldn’t take any without a customer.');
      },
      act(s) { note = ''; sel = s; refresh(); }
    },

    /* ----- brewing ----- */
    brew: {
      spots() {
        return [...Object.keys(STORY.ingredients).map((id, i) => ({ id, x: 3 + i * 24.5, y: 4, w: 23, h: 31 })),
          ...['salt', 'thyme', 'petal'].filter(i => api.game.is('has:' + i)).map((id, i) => ({ id, x: 164, y: 42 + i * 25, w: 32, h: 24 })), { id: 'pot', x: 54, y: 46, w: 92, h: 60 }];
      },
      draw(t) {
        const G = api.game, p = G.pot; g.r(0, 0, 200, 120, '#4a3a3c'); for (let y = 36; y < 104; y += 9) for (let x = (y % 2) * 10 - 10; x < 200; x += 21) g.r(x, y, 20, 8, (x + y) % 3 ? '#54444a' : '#4e3e42'); g.r(0, 34, 200, 4, '#93613d'); g.r(0, 34, 200, 1, '#c08a56'); g.r(0, 106, 200, 14, '#3a2a2c'); g.r(0, 106, 200, 1, '#6a5054');
        Object.keys(STORY.ingredients).forEach((id, i) => { const x = Math.round(3 + i * 24.5) + 11; g.r(x - 8, 10, 17, 24, INK); g.r(x - 7, 11, 15, 22, '#c8dcd8'); g.r(x - 6, 17, 13, 15, JARS[id]); const r = rnd(i + 3); for (let k = 0; k < 7; k++) g.r(x - 6 + r() * 11, 18 + r() * 12, 2, 1, '#00000030'); g.r(x - 8, 6, 17, 5, '#8c5a3c'); g.r(x - 8, 6, 17, 1, '#c08a56'); g.r(x - 6, 13, 1, 14, '#ffffff'); });
        view.spots().filter(s => G.special(s.id)).forEach(s => { g.r(s.x, s.y + 20, 32, 3, '#8a5838'); ctx.drawImage(ART.sprite(s.id), s.x + 9, s.y + 3); });
        /* fire, cauldron, brew */
        const hi = p.hot ? 15 : 7; for (let i = 0; i < 11; i++) { const h = hi + (calm ? 0 : Math.round(3 * Math.sin(t * 9 + i * 2.1))); g.r(68 + i * 6, 113 - h, 6, h, '#e2622e'); g.r(70 + i * 6, 113 - h * .55, 3, h * .55, '#ffc24d'); } g.r(62, 111, 76, 4, '#54342a'); g.r(70, 114, 64, 3, '#3a2424');
        g.e(100, 78, 45, 29, INK); g.e(100, 78, 44, 28, '#3a3744'); g.e(84, 72, 18, 16, '#4c4858'); g.e(100, 56, 42, 9, INK); g.e(100, 56, 41, 8, '#5a5666'); g.e(100, 56, 37, 6, '#17141d');
        const things = p.in.filter(i => i !== 'stir'), col = p.hum ? '#a04ac0' : things.length ? JARS[things.at(-1)] : '#5f8fa0'; g.e(100, 57, 35, 5, col); g.e(94, 56, 16, 2, '#ffffff40');
        for (let i = 0; i < (p.hot ? 9 : 4); i++) { const k = calm ? .5 : (t * (p.hot ? 1.3 : .6) + i * .37) % 1, bx = 72 + (i * 29) % 56; g.e(bx, 56 - k * 3, 1 + k * 2, 1 + k * 1.5, '#ffffff70'); if (k > .6) g.r(bx + 2, 50 - (k - .6) * 40, 2, 2, '#e8eef060'); }
        const a = swirl > 0 ? t * 14 : .6; g.l(100 + Math.cos(a) * 20, 56 + Math.sin(a) * 3, 118 + Math.cos(a) * 12, 34, '#c08a56', 3);
        drops = drops.filter(d => (d.t += .05) < 1); drops.forEach(d => { const x = d.x + (100 - d.x) * d.t, y = d.y + (54 - d.y) * d.t - Math.sin(d.t * 3.14) * 16; g.e(x, y, 3, 3, INK); g.e(x, y, 2, 2, JARS[d.id]); });
        if (p.hum) { const k = calm ? 0 : Math.floor(t * 3) % 3; g.r(60, 44 - k * 2, 2, 7, '#e8a0f0'); g.e(59, 51 - k * 2, 2, 1.5, '#e8a0f0'); g.r(142, 42 + k * 2, 2, 7, '#e8a0f0'); g.e(141, 49 + k * 2, 2, 1.5, '#e8a0f0'); }
        /* what has gone in so far, as dots on the rim shelf */
        p.in.forEach((id, i) => { const x = 6 + (i % 7) * 7, y = 112 - Math.floor(i / 7) * 7; if (id === 'stir') { g.e(x, y, 2.5, 2.5, '#c08a56'); g.e(x, y, 1, 1, INK); } else { g.e(x, y, 2.5, 2.5, INK); g.e(x, y, 2, 2, JARS[id]); } });
      },
      update() {
        const G = api.game, p = G.pot, id = sel?.id && sel.id !== 'pot' ? sel.id : null, inPot = p.in.map(i => i === 'stir' ? 'stir' : name(i).toLowerCase()).join(', ');
        text(note ? '' : id ? name(id) + '.' : '', note || (id ? 'Tap it again to add it. ' : '') + (inPot ? 'So far: ' + inPot + '.' : id ? '' : 'The water’s warm. Pick something from the jars.'));
        const special = ['salt', 'thyme', 'petal'].some(i => p.in.includes(i));
        buttons([id && ['Add ' + name(id).toLowerCase(), () => add(id)], ['Stir', stir], [p.hot ? 'Fire: high' : 'Fire: low', () => { p.hot = !p.hot; api.sound('click'); note = ''; refresh(); }], ['Bottle it', fill], ['Recipes', () => api.say(), true],
          special && !p.hum && ['Hum a little', () => { p.hum = true; api.sound('friend'); note = 'Hm hm hmmm... oh. It’s humming back.'; refresh(); }, true], p.in.length > 0 && ['Tip it out', () => { G.potTip(); p.in.length && 0; note = special ? 'I fished the potion ingredients back out. They seem fine.' : 'All gone. Fresh water.'; api.sound('pour'); sel = null; refresh(); }, true], ['Step back', close, true]]);
      },
      act(s) { note = ''; if (s?.id === 'pot') return stir(); if (s && sel?.id === s.id) return add(s.id); sel = s; refresh(); }
    },

    /* ----- the old stones in the glade ----- */
    stones: {
      spots: () => [{ id: 'a', x: 12, y: 26, w: 48, h: 82 }, { id: 'b', x: 74, y: 10, w: 54, h: 98 }, { id: 'c', x: 142, y: 30, w: 46, h: 78 }],
      draw(t) {
        g.r(0, 0, 200, 120, '#3f6460'); for (let i = 0; i < 12; i++) g.p([[i * 19 - 14, 100], [i * 19 + 14, 100], [i * 19, 14 + (i * 13 % 30)]], i % 2 ? '#365854' : '#4a726c'); g.r(0, 98, 200, 22, '#44705a'); const r = rnd(5); for (let i = 0; i < 90; i++) g.r(r() * 200, 98 + r() * 20, 1, 3, '#6a9c74');
        [[14, 30, 44, 1], [76, 14, 50, 2], [144, 34, 42, 3]].forEach(([x, y, w, m]) => { g.p([[x, y + 8], [x + 9, y], [x + w - 7, y + 3], [x + w, y + 14], [x + w + 3, 106], [x - 4, 106]], INK); g.p([[x + 1, y + 9], [x + 10, y + 1], [x + w - 8, y + 4], [x + w - 1, y + 15], [x + w + 1, 105], [x - 2, 105]], '#7c8a94'); g.p([[x + 1, y + 9], [x + 10, y + 1], [x + 12, 105], [x - 2, 105]], '#a0adb4');
          for (let i = 0; i < 14; i++) g.r(x + 4 + r() * (w - 10), y + 14 + r() * (84 - y + 6), 2 + r() * 4, 1, '#66747e'); const cx = x + w / 2, cy = y + 32; g.e(cx, cy, 13, 13, '#56646e'); g.e(cx, cy, 11, 11, '#dfe8ec'); if (m === 1) g.e(cx + 4, cy - 1, 10, 11, '#56646e'); if (m === 2) { ctx.save(); ctx.beginPath(); ctx.rect(cx, cy - 14, 15, 28); ctx.clip(); g.e(cx, cy, 11, 11, '#56646e'); ctx.restore(); }
          for (let i = 0; i < 4; i++) g.e(x + i * w / 3, 105, 7, 3, i % 2 ? '#6a9c5c' : '#54844e'); g.e(x + 4, y + 9, 7, 3, '#6a9c5c'); });
        for (let i = 0; i < 9; i++) { const s = calm ? i : t * .4 + i * 2; if (Math.sin(s * 4 + i) > 0) g.r((i * 41 + Math.sin(s) * 9) % 200, 30 + (i * 23) % 70, 1, 1, '#ffe98a'); }
      },
      update() { text('', note || 'Three stones, leaning together like old friends. Someone carved them a very long time ago.'); buttons([['Step back', close, true]]); },
      act(s) { note = s ? { a: 'The carving is worn, but still sharp at the tips.', b: 'This is the tallest one. Moss on one side, moon on the other.', c: 'Somebody has left a flower here. Not very long ago.' }[s.id] : ''; sel = s; refresh(); }
    }
  };

  const refresh = () => view.update();
  const add = id => { const s = view.spots().find(s => s.id === id); if (api.game.pot.in.length >= 21) { note = 'It’s full to the brim.'; return refresh(); } api.game.potAdd(id); api.sound('pour'); drops.push({ id, x: s.x + s.w / 2, y: s.y + s.h / 2, t: 0 }); if (api.game.special(id)) sel = null; note = ''; refresh(); };
  const stir = () => { if (api.game.pot.in.length >= 21) return; api.game.pot.in.push('stir'); swirl = .8; api.sound('step'); note = ''; refresh(); };
  const fill = () => {
    const made = api.game.potBottle(); sel = null;
    if (made === 'empty') note = 'That would just be warm water in a bottle.';
    else if (made === 'unfinished') note = 'It isn’t finished. I’m not wasting those ingredients.';
    else { api.sound(made === 'murky' ? 'gone' : 'spell'); note = made === 'draught' ? 'It’s glowing. I made that! The Moonwake Draught should go on the kitchen table, where she’ll see it.' : made === 'oddbrew' ? 'It’s purple. The recipe didn’t say purple. I’ll put it on the kitchen table and look innocent.' : made === 'murky' ? 'It’s brown, and it’s blinking. That isn’t in the book.' : `${name(made)}! It even smells right.`; }
    refresh();
  };
  const at = e => { const r = $('zview').getBoundingClientRect(), x = (e.clientX - r.left) * 200 / r.width, y = (e.clientY - r.top) * 120 / r.height; return view.spots().find(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) || null; };
  $('zview').addEventListener('pointermove', e => { if (view) { hover = at(e); $('zview').style.cursor = hover ? 'pointer' : 'default'; } });
  $('zview').addEventListener('pointerleave', () => { hover = null; });
  $('zview').addEventListener('click', e => view && view.act(at(e)));
  addEventListener('keydown', e => { if (view && e.key === 'Escape' && $('modal').hidden) close(); });
  let last = 0;
  const loop = now => { if (!view) { running = false; return; } const t = now / 1000; swirl -= Math.min(.05, t - last); last = t; view.draw(t); mark(hover); if (sel) mark(view.spots().find(s => s.id === sel.id)); requestAnimationFrame(loop); };
  const close = () => { if (view === VIEWS.brew) api.game.potTip(); view = null; $('zoom').hidden = true; api.done(); };
  window.Zoom = { open(n, a) { api = a; view = VIEWS[n]; sel = hover = null; note = ''; drops = []; swirl = 0; $('zoom').hidden = false; refresh(); if (!running) { running = true; requestAnimationFrame(loop); } $('zbuttons').lastChild.focus(); }, get open_() { return !!view; }, spots: () => view.spots() };
}
