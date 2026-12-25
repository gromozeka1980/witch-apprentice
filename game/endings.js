/* ENDING SCENES, all set in the kitchen.
   lines: the text shown under the picture, one at a time.
   stage: what is in the picture, drawn in this order. "from" and "to" are line numbers (0 is the first);
          "if" is a condition as in story.js. Kinds of entry:
            { art, x, y, flip }   a character or thing      { girl: x }  the apprentice (hat: true = the new hat)
            { flame: [x, y] }     a candle flame            { fire: true }  the stove is lit
            { fx: 'notes' | 'smoke' | 'sparkle' | 'steam' | 'dust' | 'purple', x, y }
          float: hovers up and down.  glow: stays bright in the dark. */
{
  const candles = (...at) => at.flatMap(([x, y, from]) => [{ art: 'candlestick', x: x - 4, y, from }, { flame: [x, y], from }]);
  const TABLE = { art: 'table', x: 143, y: 107 }, NIGHT = { art: 'nightdoor', x: 214, y: 64 }, LAMP = { flame: [176, 40] };
  const warm = [{ x: 113, y: 104, r: 100, flicker: true }, { x: 176, y: 60, r: 130, flicker: true }, { x: 240, y: 110, r: 80 }];

  Object.assign(STORY.endings, {
    grand: { title: 'The Great Apprentice', dark: .56, lights: [...warm, { x: 60, y: 90, r: 80 }],
      lines: ['The table isn’t big enough. Mr Hobbin brings a chair, Sister Ilva brings candles, and the ghost brings its own cup. Pickle sits on the potion recipe.',
        'Orsolwyn tastes the Moonwake Draught, says nothing for a long time, and then pours two glasses.',
        'In the morning there is a new sign over the shop. It has two names on it.'],
      stage: [NIGHT, LAMP, { fire: true }, { art: 'hobbin', x: 143, y: 65 }, { art: 'ilva', x: 182, y: 65, flip: true }, TABLE, { art: 'soup', x: 149, y: 98, to: 0 }, { art: 'recipe', x: 170, y: 101 }, { art: 'cat', x: 168, y: 94 },
        ...candles([147, 98], [207, 98]), { art: 'draught', x: 187, y: 92, from: 1, glow: true }, { art: 'glasses', x: 151, y: 99, from: 1, glow: true },
        { art: 'singer', x: 270, y: 108, flip: true, if: 'shopdone' }, { art: 'moss', x: 66, y: 122 }, { art: 'ghost', x: 246, y: 62, flip: true, float: true, ghost: true }, { art: 'cup', x: 242, y: 98, float: true, glow: true },
        { art: 'signnames', x: 40, y: 36, from: 2, glow: true }, { fx: 'sparkle', x: 62, y: 46, from: 2 }, { girl: 118 }, { art: 'witch', x: 214, y: 108, flip: true }] },

    purple: { title: 'Purple smoke', dark: .6, lights: warm,
      lines: ['Orsolwyn uncorks your potion. It hums. The curtains turn purple. So does Moss.', '“Interesting,” she says, and writes it down in her own book, in ink, under your name.', 'It wears off by Thursday. Mostly.'],
      stage: [{ art: 'curtains', x: 210, y: 62, to: 1 }, { art: 'curtainsred', x: 210, y: 62, from: 2 }, LAMP, { fire: true }, TABLE, { art: 'oddbrew', x: 164, y: 92, glow: true, to: 1 }, { art: 'openbook', x: 182, y: 97, from: 1 }, { art: 'cup', x: 154, y: 100, from: 2 },
        { art: 'mosspurple', x: 66, y: 122 }, { girl: 122 }, { art: 'witch', x: 212, y: 108, flip: true }, { fx: 'purple', to: 1 }, { fx: 'smoke', x: 171, y: 92, to: 1 }, { fx: 'notes', x: 176, y: 70, to: 0 }] },

    heart: { title: 'The heart of the house', dark: .56, lights: [...warm, { x: 60, y: 60, r: 90 }],
      lines: ['By evening the kitchen is full. Mr Hobbin has brought soup, the shrine has sent candles, and someone in the attic is singing along.', 'Orsolwyn looks around her noisy kitchen.', '“I was gone for one day,” she says. She doesn’t sound cross.'],
      stage: [NIGHT, LAMP, { fire: true }, { art: 'ilva', x: 143, y: 65 }, { art: 'hobbin', x: 182, y: 65, flip: true }, TABLE, { art: 'soup', x: 167, y: 98 }, ...candles([147, 98], [160, 98], [194, 98], [207, 98]),
        { art: 'ghost', x: 62, y: -20, float: true, ghost: true }, { fx: 'notes', x: 96, y: 34 }, { art: 'singer', x: 24, y: 108, if: 'shopdone' }, { art: 'moss', x: 64, y: 122 }, { girl: 116 },
        { art: 'witch', x: 252, y: 108, flip: true, to: 0 }, { art: 'witch', x: 214, y: 108, flip: true, from: 1 }, { art: 'cat', x: 156, y: 150 }] },

    hat: { title: 'Her second-best hat', dark: .56, lights: [...warm, { x: 172, y: 96, r: 60 }],
      lines: ['The garden stands up straight and the Moonwake Draught glows softly on the table.', 'Orsolwyn goes upstairs. There is some bumping about. Something falls over.', 'She comes back with a hat box. “It’s only my second-best,” she says. “You’ll need it for the next mission.”'],
      stage: [NIGHT, LAMP, { fire: true }, TABLE, { art: 'draught', x: 154, y: 92, glow: true }, { fx: 'sparkle', x: 161, y: 98, to: 1 }, { art: 'veg', x: 178, y: 95 }, { fx: 'dust', x: 40, y: 12, from: 1, to: 1 },
        { art: 'hatbox', x: 200, y: 93, from: 2 }, { girl: 120, to: 1 }, { girl: 120, hat: true, from: 2 }, { fx: 'sparkle', x: 120, y: 100, from: 2 }, { art: 'witch', x: 212, y: 108, flip: true, to: 0 }, { art: 'witch', x: 218, y: 108, flip: true, from: 2 },
        { art: 'ghost', x: 256, y: -20, float: true, ghost: true, if: 'befriended' }] },

    shop: { title: 'Open for business', dark: .5, lights: [...warm, { x: 62, y: 90, r: 90 }],
      lines: ['Orsolwyn counts the bottles, then counts them again. “I said closed,” she says.', 'Then she reads what you wrote in the shop book about each customer.', 'She turns the sign around herself. “Mornings only. You’re in charge.”'],
      stage: [LAMP, { fire: true }, TABLE, ...['lion', 'goodnight', 'warm', 'echo'].map((art, i) => ({ art, x: 145 + i * 12, y: 92, to: 0 })), ...['lion', 'goodnight'].map((art, i) => ({ art, x: 145 + i * 12, y: 92, from: 1 })), { art: 'openbook', x: 172, y: 97, from: 1 }, { art: 'coin', x: 194, y: 96 },
        { art: 'signopen', x: 47, y: 72, from: 2, glow: true }, { fx: 'sparkle', x: 62, y: 84, from: 2 }, { art: 'baker', x: 6, y: 108, from: 2 }, { art: 'pim', x: 36, y: 108, from: 2 },
        { girl: 122, to: 1 }, { girl: 152, flip: true, from: 2 }, { art: 'witch', x: 212, y: 108, flip: true, to: 1 }, { art: 'witch', x: 78, y: 108, flip: true, from: 2 }] },

    list: { title: 'Everything on the list', dark: .74, lights: [{ x: 113, y: 104, r: 90, flicker: true }, { x: 176, y: 60, r: 100 }],
      lines: ['Ghost, potion, garden. All done, just as the letter asked.', 'Orsolwyn nods and puts the kettle on.', 'The two of you listen to the house. There is really nothing to hear.'],
      stage: [NIGHT, LAMP, { fire: true, from: 1 }, TABLE, { art: 'ticklist', x: 165, y: 82, to: 1, glow: true }, { art: 'cup', x: 152, y: 100, from: 2 }, { art: 'cup', x: 192, y: 100, from: 2 }, { fx: 'steam', x: 157, y: 98, from: 2 }, { fx: 'steam', x: 197, y: 98, from: 2 },
        { girl: 122, to: 0 }, { girl: 160, flip: true, from: 1, to: 1 }, { girl: 122, from: 2 }, { art: 'witch', x: 212, y: 108, flip: true, to: 0 }, { art: 'witch', x: 72, y: 108, from: 1, to: 1 }, { art: 'witch', x: 212, y: 108, flip: true, from: 2 }] },

    enough: { title: 'Good enough', dark: .62, lights: [{ x: 176, y: 60, r: 120, flicker: true }, { x: 113, y: 110, r: 84, flicker: true }],
      lines: ['Not everything on the list got done. Orsolwyn reads it through, twice.', 'Then she folds it up and lights the stove with it.', '“The house is still standing,” she says. “That’s better than my first time.”'],
      stage: [NIGHT, LAMP, { fire: true, from: 1 }, { fx: 'dust', x: 30, y: 12, if: '!ghostdone' }, { fx: 'dust', x: 250, y: 12, if: '!ghostdone' }, TABLE, { art: 'cup', x: 196, y: 100 }, { art: 'bucket', x: 24, y: 146 }, { fx: 'drip', x: 34, y: 12 }, { art: 'mess', x: 246, y: 152 },
        { art: 'ghost', x: 262, y: -20, float: true, ghost: true, if: 'befriended' },
        { art: 'witch', x: 214, y: 108, flip: true, to: 0 }, { art: 'letter', x: 206, y: 143, to: 0, glow: true }, { girl: 122, to: 0 }, { art: 'witch', x: 74, y: 108, from: 1 }, { girl: 164, flip: true, from: 1 }, { fx: 'sparkle', x: 113, y: 112, from: 1, to: 1 }] }
  });

  /* ---------- pictures used only here ---------- */
  const INK = ART.kit.INK;
  const curtains = (a, b) => ({ w: 34, h: 40, frames: 1, plain: true, draw(g) { g.r(0, 0, 34, 2, '#c79a4b'); g.p([[1, 2], [15, 2], [10, 18], [6, 38], [1, 38]], a); g.p([[33, 2], [19, 2], [24, 18], [28, 38], [33, 38]], a); g.l(4, 3, 3, 36, b); g.l(9, 3, 7, 24, b); g.l(30, 3, 31, 36, b); g.l(25, 3, 27, 24, b); } });
  const board = (g, w, h) => { g.r(0, 4, w, h, '#8a5838'); g.r(0, 4, w, 1, '#c08a56'); g.r(2, 6, w - 4, h - 4, '#f0e2bd'); g.r(6, 0, 1, 4, '#d9c28e'); g.r(w - 7, 0, 1, 4, '#d9c28e'); };
  Object.assign(ART.sprites, {
    table: { w: 68, h: 36, frames: 1, plain: true, draw(g) { g.r(7, 9, 4, 26, '#70472f'); g.r(57, 9, 4, 26, '#70472f'); g.r(2, 2, 64, 5, '#c08a56'); g.r(2, 2, 64, 1, '#e0b07a'); g.r(2, 7, 64, 2, '#54342a'); g.r(4, 7, 60, 13, '#e8dcc8'); g.r(4, 7, 60, 1, '#cbbd9f'); for (let x = 6; x < 62; x += 8) { g.r(x, 9, 1, 9, '#d4c6aa'); g.p([[x - 2, 20], [x + 6, 20], [x + 2, 24]], '#e8dcc8'); g.r(x + 2, 15, 2, 2, '#b5563c'); } } },
    soup: { w: 20, h: 13, frames: 1, draw(g) { g.e(10, 7, 8, 5, '#5a7a86'); g.r(2, 4, 16, 3, '#7a9aa6'); g.e(10, 4, 7, 2, '#e08a3c'); g.r(7, 4, 2, 1, '#8fd070'); g.r(12, 3, 2, 1, '#ffd86b'); g.l(14, 3, 18, 0, '#c08a56'); } },
    candlestick: { w: 9, h: 12, frames: 1, plain: true, draw(g) { g.r(3, 0, 3, 8, '#efe2c0'); g.r(5, 0, 1, 8, '#c9b48c'); g.r(1, 8, 7, 2, '#c79a4b'); g.r(3, 10, 3, 1, '#8a6430'); } },
    glasses: { w: 18, h: 12, frames: 1, draw(g) { [1, 10].forEach(x => { g.p([[x, 1], [x + 6, 1], [x + 5, 6], [x + 1, 6]], '#8fb4f0'); g.r(x, 1, 6, 1, '#dfe9ff'); g.r(x + 2, 6, 2, 3, '#c0d4f4'); g.r(x + 1, 9, 4, 1, '#c0d4f4'); }); } },
    nightdoor: { w: 26, h: 34, frames: 1, plain: true, draw(g) { g.r(2, 2, 22, 30, '#1f2a50'); g.r(2, 18, 22, 14, '#2a3a5e'); g.e(17, 9, 4, 4, '#f4f0d0'); [[5, 6], [9, 12], [6, 15], [21, 15]].forEach(([x, y]) => g.r(x, y, 1, 1, '#fff')); for (let x = 3; x < 24; x += 5) g.p([[x - 2, 32], [x + 4, 32], [x + 1, 22 + x % 4]], '#16203c'); g.r(12, 2, 2, 30, '#43603a'); g.r(2, 16, 22, 2, '#43603a'); } },
    curtains: curtains('#8e3fae', '#c078dc'), curtainsred: curtains('#b5563c', '#d3764f'),
    mosspurple: { w: 28, h: 40, frames: 2, draw(g, f) { ART.sprites.moss.draw(g, f); g.c.globalCompositeOperation = 'source-atop'; g.c.fillStyle = '#a03cd08c'; g.c.fillRect(0, 0, 28, 40); g.c.globalCompositeOperation = 'source-over'; } },
    openbook: { w: 22, h: 12, frames: 1, draw(g) { g.p([[1, 9], [3, 2], [10, 4], [10, 11]], '#f6eedb'); g.p([[11, 11], [11, 4], [18, 2], [20, 9]], '#e8dcc0'); [5, 7].forEach(y => { g.r(4, y, 5, 1, '#5a4a6a'); g.r(13, y, 5, 1, '#5a4a6a'); }); g.l(16, 5, 20, 0, '#d8e0f0'); } },
    signnames: { w: 44, h: 24, frames: 1, draw(g) { board(g, 43, 18); [6, 10, 13, 17, 21, 24, 28, 32].forEach((x, i) => g.r(x, 9, 2 + i % 2, 3, '#4a2f6c')); [9, 13, 16, 20, 24, 28].forEach((x, i) => g.r(x, 15, 2 + i % 2, 3, '#c8622d')); g.p([[36, 14], [38, 17], [41, 17], [39, 19], [39, 21], [36, 20]], '#e0b04f'); } },
    signopen: { w: 32, h: 20, frames: 1, draw(g) { board(g, 31, 14); [5, 11, 17, 23].forEach((x, i) => { g.r(x, 9, 4, 6, '#3f8a4c'); if (i === 0) g.r(x + 1, 10, 2, 4, '#f0e2bd'); if (i === 1) { g.r(x + 1, 10, 2, 1, '#f0e2bd'); g.r(x + 1, 12, 3, 3, '#f0e2bd'); } if (i === 2) { g.r(x + 1, 10, 3, 1, '#f0e2bd'); g.r(x + 1, 12, 3, 2, '#f0e2bd'); g.r(x + 1, 12, 2, 1, '#3f8a4c'); } if (i === 3) { g.r(x + 1, 9, 2, 1, '#f0e2bd'); g.r(x + 1, 11, 2, 4, '#f0e2bd'); } }); } },
    veg: { w: 24, h: 15, frames: 1, draw(g) { g.p([[2, 8], [21, 8], [19, 14], [4, 14]], '#a87a50'); g.r(2, 8, 19, 1, '#cc9d6c'); [[6, '#e8dcd8'], [12, '#e08a3c'], [17, '#c8493a']].forEach(([x, c]) => { g.e(x, 6, 3, 3, c); g.l(x, 3, x - 1, 0, '#5f9a4c'); g.l(x, 3, x + 2, 1, '#8fd070'); }); } },
    hatbox: { w: 24, h: 17, frames: 1, draw(g) { g.r(2, 7, 19, 9, '#8e5a8a'); for (let x = 4; x < 20; x += 5) g.r(x, 7, 2, 9, '#b080a8'); g.r(1, 4, 21, 4, '#6a3f6a'); g.r(1, 4, 21, 1, '#a878a0'); g.r(10, 2, 3, 13, '#e0b04f'); g.e(8, 2, 2, 1.5, '#e0b04f'); g.e(15, 2, 2, 1.5, '#e0b04f'); } },
    newhat: { w: 40, h: 34, frames: 1, draw(g) { g.p([[10, 27], [30, 27], [26, 14], [23, 6], [30, 2], [18, 1], [12, 12]], '#24305e'); g.p([[10, 27], [15, 27], [16, 13], [20, 2], [18, 1], [12, 12]], '#3a4a86'); g.e(20, 28, 18, 3, '#24305e'); g.r(5, 27, 30, 1, '#4a5c9c'); g.r(10, 23, 20, 3, '#c8cfe0'); g.r(18, 22, 5, 5, '#e0b04f'); g.r(20, 24, 1, 1, INK); [[17, 16], [23, 18], [20, 9], [26, 4]].forEach(([x, y]) => { g.r(x, y, 1, 1, '#fff3b0'); g.r(x - 1, y, 3, 1, '#fff3b0'); g.r(x, y - 1, 1, 3, '#fff3b0'); }); } },
    ticklist: { w: 24, h: 28, frames: 1, draw(g) { g.r(2, 1, 19, 25, '#fffaf0'); g.r(2, 25, 19, 1, '#cbbd9f'); g.r(5, 3, 12, 1, '#8c3b3a'); [7, 13, 19].forEach(y => { g.r(4, y, 4, 4, '#8a5838'); g.r(5, y + 1, 2, 2, '#fffaf0'); g.l(5, y + 1, 6, y + 3, '#3f8a4c'); g.l(6, y + 3, 9, y - 1, '#3f8a4c'); g.r(11, y + 1, 8, 1, '#7a6a68'); }); } },
    bucket: { w: 20, h: 18, frames: 1, draw(g) { g.p([[2, 5], [17, 5], [15, 16], [4, 16]], '#7a94a0'); g.p([[2, 5], [6, 5], [7, 16], [4, 16]], '#a8c0c8'); g.e(9.5, 5, 8, 2, '#8fd0e0'); g.l(2, 5, 6, 1, '#5a727e'); g.l(6, 1, 13, 1, '#5a727e'); g.l(13, 1, 17, 5, '#5a727e'); } },
    mess: { w: 44, h: 14, frames: 1, draw(g) { g.e(9, 9, 7, 3, '#e8dfc8'); g.e(9, 9, 4, 1.5, '#c8bba0'); g.p([[22, 11], [27, 4], [31, 11]], '#9fc0b8'); g.p([[33, 12], [36, 8], [40, 12]], '#9fc0b8'); g.r(17, 11, 3, 2, '#c8493a'); } }
  });
}
