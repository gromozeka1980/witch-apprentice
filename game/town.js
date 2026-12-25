/* STORY, part 2: the rest of the house, the garden, the town and the forest. Same rules as story.js. */
Object.assign(STORY.rooms, {
  landing: {
    name: 'Landing', min: 14, max: 304, dark: 0.6,
    lights: [{ x: 62, y: 70, r: 84, flicker: true }, { x: 214, y: 70, r: 92, flicker: true }],
    flames: [[62, 70], [214, 70]], props: [],
    hiders: [{ art: 'hiderSock', x: 218, y: 112, base: 116, range: 40 }],
    crawlers: [[[30, 24], [120, 16], [150, 28]], [[250, 20], [312, 40]]],
    spots: [
      { id: 'bedroom', name: 'Your room', x: 8, y: 58, w: 32, h: 70, walk: 24, click: [{ do: [['go', 'bedroom', 290]] }] },
      { id: 'bath', name: 'Bathroom', x: 82, y: 58, w: 32, h: 70, walk: 98, click: [{ do: [['go', 'bathroom', 28]] }] },
      { id: 'witchdoor', name: 'The witch’s room', x: 156, y: 58, w: 40, h: 70, walk: 176, click: [
        { if: '!letter', do: [['think', 'I knocked. No answer. I’ll try the kitchen before I do anything brave.']] },
        { if: '!witchroomseen', do: [['set', 'witchroomseen'], ['go', 'witchroom', 286], ['think', 'I’m not supposed to be in here. Then again, she didn’t lock it.']] },
        { do: [['go', 'witchroom', 286]] }] },
      { id: 'portrait', name: 'Portrait', x: 122, y: 34, w: 26, h: 34, walk: 134, click: [{ do: [['think', 'Orsolwyn’s old teacher. Her eyes follow you around, but only if you’re slouching.']] }] },
      { id: 'pot', name: 'Big flower pot', x: 212, y: 90, w: 30, h: 46, walk: 226, click: [{ do: [['think', 'The plant is fine. The plant has ears.']] }] },
      { id: 'stairs', name: 'Down to the kitchen', x: 256, y: 70, w: 60, h: 66, walk: 284, click: [{ do: [['go', 'kitchen', 26]] }] }
    ]
  },

  witchroom: {
    name: 'The witch’s room', min: 100, max: 304, dark: 0.66,
    lights: [{ x: 134, y: 58, r: 84 }, { x: 196, y: 90, r: 74, flicker: true }],
    flames: [[204, 90]],
    props: [{ art: 'duskbook', x: 162, y: 91, if: '!knows:dusk' }],
    hiders: [{ art: 'hiderBook', x: 30, y: 98, base: 101, range: 84 }],
    crawlers: [[[110, 20], [180, 16], [230, 30]]],
    spots: [
      { id: 'duskbook', name: 'Midnight-blue book', x: 160, y: 88, w: 20, h: 12, walk: 160, if: '!knows:dusk', click: [
        { do: [['sound', 'spell'], ['learn', 'dusk', null], ['think', '“Dusk: makes a small patch of night.” It’s from a book, so I can use it whenever I like.']] }] },
      { id: 'jar', name: 'Jar marked “Emergencies”', x: 181, y: 84, w: 13, h: 16, walk: 186, click: [
        { if: 'jarcoin', do: [['think', 'Empty. I hope there isn’t a second emergency.']] },
        { do: [['set', 'jarcoin'], ['give', 'coin'], ['think', 'One coin. I’d say this is an emergency. A small one.']] }] },
      { id: 'desk', name: 'Writing desk', x: 152, y: 98, w: 62, h: 38, walk: 182, click: [{ do: [['think', 'Her diary. Today’s page just says “Mission”. So does yesterday’s, crossed out.']] }] },
      { id: 'mirror', name: 'Tall mirror', x: 226, y: 62, w: 30, h: 74, walk: 240, click: [{ do: [['think', 'My reflection waved first.']] }] },
      { id: 'window', name: 'Window', x: 116, y: 38, w: 38, h: 44, walk: 134, click: [{ do: [['think', 'You can see the whole town from here. And the forest, looking back.']] }] },
      { id: 'bed', name: 'The witch’s bed', x: 6, y: 40, w: 92, h: 96, walk: 104, click: [{ do: [['think', 'Not slept in. She must have left in the middle of the night.']] }] },
      { id: 'landing', name: 'Landing', x: 274, y: 58, w: 32, h: 70, walk: 290, click: [{ do: [['go', 'landing', 176]] }] }
    ]
  },

  bathroom: {
    name: 'Bathroom', min: 14, max: 300, dark: 0.5,
    lights: [{ x: 140, y: 56, r: 110 }, { x: 262, y: 74, r: 60, flicker: true }],
    flames: [[262, 74]], props: [],
    hiders: [{ art: 'hiderSpoon', x: 116, y: 96, base: 105, range: 52 }],
    crawlers: [[[60, 20], [110, 30], [96, 90]]],
    spots: [
      { id: 'tub', name: 'Bathtub', x: 86, y: 84, w: 108, h: 54, walk: 172, click: [
        { do: [['think', 'Someone’s been having a bubble bath. Someone small, with a spoon. The tap works, at least.']] }],
        items: { can: [{ do: [['sound', 'pour'], ['take', 'can'], ['give', 'canfull'], ['think', 'Glug, glug, glug. One full watering can, with bubbles.']] }],
          canfull: [{ do: [['think', 'It’s full already.']] }], cat: [{ do: [['say', 'pickle', 'NO.']] }] } },
      { id: 'sink', name: 'Sink and mirror', x: 214, y: 54, w: 34, h: 82, walk: 230, click: [{ do: [['think', 'Hat: crooked. Hair: everywhere. Perfect.']] }] },
      { id: 'window', name: 'Window', x: 122, y: 32, w: 38, h: 42, walk: 140, click: [{ do: [['think', 'Steamed up. Someone has drawn a smiling toad on it.']] }] },
      { id: 'towels', name: 'Towels', x: 52, y: 62, w: 28, h: 50, walk: 66, click: [{ do: [['think', 'Embroidered with “Hers” and “Not Hers”.']] }] },
      { id: 'landing', name: 'Landing', x: 8, y: 58, w: 32, h: 70, walk: 24, click: [{ do: [['go', 'landing', 98]] }] }
    ]
  },

  garden: {
    name: 'Garden', min: 14, max: 306, dark: 0.26,
    lights: [{ x: 220, y: 40, r: 240 }], flames: [],
    props: [{ art: 'can', x: 112, y: 124, if: '!can' }, { art: 'wilted', x: 134, y: 104, if: '!watered' }, { art: 'fresh', x: 134, y: 104, if: 'watered' }],
    hiders: [{ art: 'mole', x: 206, y: 100, base: 136, range: 44 }], crawler: 'butterfly',
    crawlers: [[[140, 90], [180, 74], [226, 92]], [[250, 92], [262, 70], [256, 60]]],
    spots: [
      { id: 'can', name: 'Watering can', x: 108, y: 120, w: 24, h: 18, walk: 118, if: '!can', click: [{ do: [['set', 'can'], ['give', 'can'], ['think', 'Empty, of course. It needs filling up.']] }] },
      { id: 'beds', name: 'Vegetable beds', x: 134, y: 100, w: 104, h: 38, walk: 186, click: [
        { if: 'watered', do: [['think', 'Everything’s standing up. I think that turnip just winked at me.']] },
        { do: [['think', 'Poor things. Even the weeds are lying down.']] }],
        items: { canfull: [{ if: ['!letter', '!watered'], do: [['sound', 'pour'], ['take', 'canfull'], ['give', 'can'], ['set', 'watered'], ['think', 'There you go. Drink up. She’ll be pleased when I find her.']] }, { if: '!watered', do: [['sound', 'pour'], ['take', 'canfull'], ['give', 'can'], ['set', 'watered'], ['think', 'There you go. Drink up. That’s one thing off the list.']] }, { do: [['think', 'Any more and they’ll need boats.']] }],
          can: [{ do: [['think', 'The can’s empty. I need to fill it somewhere.']] }] },
        spells: { rain: [{ if: '!watered', do: [['sound', 'spell'], ['spend', 'rain'], ['set', 'watered'], ['think', 'A tiny cloud, just for the turnips! That’s one thing off the list.']] }, { do: [['think', 'They’ve had plenty. I’ll save it.']] }] } },
      { id: 'well', name: 'Well', x: 66, y: 66, w: 42, h: 70, walk: 88, click: [{ do: [['think', 'No bucket. There’s a note on the rope: “Gone up in the world. Yours, the bucket.”']] }],
        items: { can: [{ do: [['think', 'I can’t reach the water. There must be a tap somewhere in the house.']] }] } },
      { id: 'scarecrow', name: 'Scarecrow', x: 242, y: 62, w: 28, h: 74, walk: 254, click: [{ do: [['think', 'It’s wearing her third-best hat. The crows are taking turns to sit on it.']] }] },
      { id: 'house', name: 'Back to the kitchen', x: 10, y: 58, w: 36, h: 72, walk: 28, click: [{ do: [['go', 'kitchen', 227]] }] },
      { id: 'gate', name: 'Gate to the town', x: 278, y: 84, w: 40, h: 54, walk: 296, click: [
        { if: '!letter', do: [['think', 'I shouldn’t go out before I know where she is. I’ll look in the kitchen.']] },
        { if: '!townseen', do: [['set', 'townseen'], ['go', 'town', 30], ['think', 'I hardly ever get to go into town by myself. It’s bigger without her.']] },
        { do: [['go', 'town', 30]] }] }
    ]
  },

  town: {
    name: 'Town square', width: 560, min: 14, max: 546, dark: 0.26,
    lights: [{ x: 250, y: 40, r: 260 }, { x: 140, y: 96, r: 50, flicker: true }, { x: 415, y: 60, r: 120 }], flames: [],
    props: [],
    npcs: [{ art: 'baker', x: 300, y: 104, if: 'cust1' }, { art: 'singer', x: 372, y: 104, if: 'shopdone' }],
    hiders: [{ art: 'hedgehog', x: 470, y: 108, base: 134, range: 44 }], crawler: 'sparrow',
    crawlers: [[[290, 49], [362, 49]], [[186, 74], [216, 74]]],
    spots: [
      { id: 'garden', name: 'Garden gate', x: 2, y: 86, w: 34, h: 50, walk: 18, click: [{ do: [['go', 'garden', 290]] }] },
      { id: 'shopfront', name: 'The witch’s shop', x: 40, y: 48, w: 44, h: 84, walk: 62, click: [{ do: [['think', 'Our shop, from the outside. The sign says closed. The window says “come in anyway”.']] }] },
      { id: 'hobbin', name: 'Mr Hobbin’s house', x: 126, y: 76, w: 30, h: 54, walk: 141, click: [{ do: [['sound', 'click'], ['go', 'neighbour', 28]] }] },
      { id: 'notices', name: 'Notice board', x: 184, y: 82, w: 34, h: 52, walk: 200, click: [
        { do: [['think', '“LOST: Pickle. Grey, grumpy, answers to nothing. See Mr Hobbin, next door to the witch.”'], ['think', '“The moon in the shrine has gone out. Can anyone help? Sister Ilva.”']] }] },
      { id: 'fountain', name: 'Fountain', x: 228, y: 84, w: 52, h: 54, walk: 254, click: [{ do: [['think', 'Coins at the bottom. Taking wishes is very bad luck, even for a witch.']] }],
        items: { coin: [{ do: [['think', 'I can’t afford a wish today.']] }], can: [{ do: [['think', 'Fountain water’s full of wishes. I don’t want ambitious turnips.']] }], cat: [{ do: [['say', 'pickle', 'Don’t you dare.']] }] } },
      { id: 'market', name: 'Market', x: 294, y: 58, w: 64, h: 74, walk: 326, click: [{ do: [['go', 'market', 30]] }] },
      { id: 'shrine', name: 'Moon shrine', x: 400, y: 74, w: 34, h: 56, walk: 416, click: [{ do: [['go', 'shrine', 28]] }] },
      { id: 'forest', name: 'Path into the forest', x: 500, y: 60, w: 58, h: 78, walk: 534, click: [
        { if: '!recipe', do: [['think', 'The forest. I’d want a good reason to go in there. Maybe the potion recipe will give me one.']] },
        { do: [['go', 'forest', 28]] }] }
    ]
  },

  neighbour: {
    name: 'Mr Hobbin’s house', min: 14, max: 300, dark: 0.6,
    lights: [{ x: 146, y: 112, r: 120, flicker: true }, { x: 262, y: 60, r: 72 }], flames: [],
    fire: { x: 146, y: 121 },
    props: [{ art: 'cat', x: 186, y: 119, if: 'catdone' }],
    npcs: [{ art: 'hobbin', x: 216, y: 106, flip: true }],
    hiders: [{ art: 'mouse', x: 274, y: 104, base: 106, range: 50 }],
    crawlers: [[[40, 20], [110, 24]]],
    spots: [
      { id: 'hobbin', name: 'Mr Hobbin', x: 214, y: 104, w: 32, h: 56, walk: 194, click: [
        { if: 'catdone', do: [['say', 'hobbin', 'He’s asleep. He only sleeps like that at home.']] },
        { if: 'catasked', do: [['say', 'hobbin', 'Any sign of Pickle? He was heading for the forest. He hates the forest.']] },
        { do: [['set', 'catasked'], ['say', 'hobbin', 'Oh! Orsolwyn’s girl. Come in, come in. Mind the empty basket.'],
          ['say', 'hobbin', 'My Pickle chased a moth into the forest yesterday. He’s too proud to call for help.'],
          ['say', 'hobbin', 'If you find him, I’ll make it worth your while.'], ['think', 'Poor Mr Hobbin. I’ll keep my eyes open.']] }],
        items: {
          cat: [{ do: [['take', 'cat'], ['set', 'catasked'], ['set', 'catdone'], ['sound', 'friend'], ['say', 'hobbin', 'PICKLE! You terrible, wonderful animal!'],
            ['give', 'coin'], ['say', 'hobbin', 'Here, a coin. And you’re always welcome for soup. Tell Orsolwyn too.']] }],
          tea: [{ do: [['take', 'tea'], ['give', 'cup'], ['say', 'hobbin', 'For me? How kind. Here’s your cup back. She trained you well.']] }] } },
      { id: 'basket', name: 'Cat basket', x: 180, y: 114, w: 32, h: 24, walk: 176, click: [
        { if: 'catdone', do: [['say', 'pickle2', 'Mrr.']] }, { do: [['think', 'Empty, but still warm-looking. There’s a lot of grey fur.']] }] },
      { id: 'fire', name: 'Fireplace', x: 116, y: 64, w: 60, h: 72, walk: 146, click: [{ do: [['think', 'A proper, ordinary fire. It doesn’t talk or anything.']] }] },
      { id: 'clock', name: 'Tall clock', x: 62, y: 46, w: 26, h: 90, walk: 76, click: [{ do: [['think', 'Half past soup. I don’t think it’s a very good clock.']] }] },
      { id: 'window', name: 'Window', x: 238, y: 36, w: 48, h: 50, walk: 262, click: [{ do: [['think', 'He can see right into our garden. So he does know about the turnips.']] }] },
      { id: 'town', name: 'Town square', x: 8, y: 58, w: 32, h: 70, walk: 24, click: [{ do: [['go', 'town', 141]] }] }
    ]
  },

  market: {
    name: 'Market', width: 880, min: 14, max: 862, dark: 0.24,
    lights: [{ x: 160, y: 50, r: 240 }, { x: 460, y: 50, r: 240 }, { x: 740, y: 50, r: 240 }], flames: [],
    npcs: [{ art: 'wenna', x: 82, y: 76 }, { art: 'dob', x: 198, y: 76, flip: true },
      { art: 'bram', x: 348, y: 76 }, { art: 'oriel', x: 464, y: 76, flip: true }, { art: 'thessa', x: 580, y: 76 }, { art: 'fen', x: 696, y: 76, flip: true }, { art: 'nettie', x: 812, y: 86, flip: true }],
    props: [{ art: 'herbstall', x: 58, y: 102 }, { art: 'saltstall', x: 174, y: 102 }, { art: 'piestall', x: 324, y: 102 }, { art: 'curiostall', x: 440, y: 102 }, { art: 'clothstall', x: 556, y: 102 }, { art: 'clockstall', x: 672, y: 102 }, { art: 'fortunetable', x: 800, y: 118 }],
    hiders: [{ art: 'mouse', x: 272, y: 104, base: 112, range: 42 }], crawler: 'sparrow',
    crawlers: [[[60, 45], [128, 45]], [[442, 45], [512, 45]], [[676, 45], [744, 45]]],
    spots: [
      { id: 'wenna', name: 'Wenna’s herb stall', x: 56, y: 50, w: 82, h: 88, walk: 98, click: [
        { if: ['!recipe', '!thyme'], do: [['say', 'wenna', 'Fresh herbs! Oh, it’s the witch’s girl. What are you after today?'], ['think', 'Good question. I don’t know what goes into the potion yet. I should look in the library first.']] },
        { if: 'thyme', do: [['say', 'wenna', 'Enjoy the thyme! Ha. I say that to everyone.']] },
        { do: [['say', 'wenna', 'Fresh herbs! Oh, it’s the witch’s girl. Silver thyme, is it? One coin a bunch.'],
          ['if', 'has:coin', [['choose', 'Buy silver thyme for one coin?', [['Buy it', [['take', 'coin'], ['set', 'thyme'], ['give', 'thyme'], ['say', 'wenna', 'There. Picked this morning, still a bit surprised about it.'], GOT]], ['Not now', []]]]],
            [['think', 'I don’t have any coins. She keeps some for emergencies, in her room. Or I could earn one.']]]] }],
        items: { coin: [{ if: ['!recipe', '!thyme'], do: [['think', 'I shouldn’t buy anything before I know what the potion needs.']] }, { if: '!thyme', do: [['take', 'coin'], ['set', 'thyme'], ['give', 'thyme'], ['say', 'wenna', 'One bunch of silver thyme. Picked this morning, still a bit surprised about it.'], GOT] }, { do: [['think', 'I’ve got my thyme already.']] }],
          tea: [{ do: [['say', 'wenna', 'Oh, not for me. Dob’s the one who’s freezing.']] }], cat: [{ do: [['say', 'wenna', 'Isn’t that Hobbin’s cat? Keep him away from the catnip.']] }] } },
      { id: 'dob', name: 'Dob’s salt stall', x: 172, y: 50, w: 82, h: 88, walk: 214, click: [
        { if: 'salt', do: [['say', 'dob', 'Can feel m’fingers again. Marvellous things, fingers.']] },
        { if: '!recipe', do: [['say', 'dob', 'Salt? Plain, pink, river? Brrr. Sorry. I’ve not felt my fingers since Tuesday.'], ['think', 'I don’t know what the potion needs yet. He could use something hot, though.']] },
        { if: 'dobowes', do: [['set', 'salt'], ['give', 'salt'], ['say', 'dob', 'River salt, is it? No coin needed. I still owe you for that tea.'], GOT] },
        { do: [['say', 'dob', 'River salt. One coin. Or something hot. I’ve not felt my fingers since Tuesday.'],
          ['if', 'has:coin', [['choose', 'Buy river salt for one coin?', [['Buy it', [['take', 'coin'], ['set', 'salt'], ['give', 'salt'], ['say', 'dob', 'Much obliged. I’ll buy myself a hot pie.'], GOT]], ['Not now', []]]]],
            [['think', 'Something hot. I could manage that. We have a kettle.']]]] }],
        items: { coin: [{ if: ['!recipe', '!salt'], do: [['think', 'I shouldn’t buy anything before I know what the potion needs.']] }, { if: '!salt', do: [['take', 'coin'], ['set', 'salt'], ['give', 'salt'], ['say', 'dob', 'Much obliged. I’ll buy myself a hot pie.'], GOT] }, { do: [['think', 'I’ve got my salt already.']] }],
          tea: [{ if: ['!recipe', '!salt'], do: [['take', 'tea'], ['give', 'cup'], ['set', 'dobowes'], ['say', 'dob', 'Oh, that’s the stuff. Here’s your cup. If you ever need salt, it’s on me.']] }, { if: '!salt', do: [['take', 'tea'], ['set', 'salt'], ['give', 'salt'], ['say', 'dob', 'Oh, that’s the stuff. Take the salt, girl. Can I keep the cup?'], GOT] }, { do: [['take', 'tea'], ['give', 'cup'], ['say', 'dob', 'Another one? You’re an angel. Here’s your cup.']] }],
          warm: [{ if: ['recipe', '!salt'], do: [['take', 'warm'], ['set', 'salt'], ['give', 'salt'], ['say', 'dob', 'Pocket Summer! Ohhh. My toes are on holiday. Take the salt!'], GOT] }, { do: [['think', 'Dob would love this. Later, maybe.']] }],
          leaves: [{ do: [['say', 'dob', 'That’s... dry leaves. Hot was the important bit.']] }] },
        spells: { ember: [{ do: [['say', 'dob', 'Whoa! Kind of you, but I’m rather attached to this beard.']] }] } },
      { id: 'crates', name: 'Crates', x: 266, y: 92, w: 46, h: 46, walk: 286, click: [
        { if: 'gear', do: [['think', 'Crumbs, and a very small contented burp.']] },
        { if: 'fenasked', do: [['think', 'Two bright eyes, and a glint of brass. It won’t let go. It keeps sniffing towards the pies, though.']] },
        { do: [['think', '“Turnips. This way up.” One of them is the other way up.']] }],
        items: { bun: [{ do: [['take', 'bun'], ['set', 'gear'], ['give', 'gear'], ['sound', 'pick'], ['think', 'Squeak! One bun gone, one brass gear left behind. A fair trade.']] }] } },
      { id: 'bram', name: 'Bram’s pies and buns', x: 322, y: 50, w: 82, h: 88, walk: 364, click: [
        { if: 'bunbought', do: [['say', 'bram', 'Buns are all gone, love. You had the last one.']] },
        { if: 'has:coin', do: [['say', 'bram', 'One honey bun left! Still warm.'], ['choose', 'Buy a honey bun for one coin?', [['Buy it', [['take', 'coin'], ['set', 'bunbought'], ['give', 'bun'], ['say', 'bram', 'Mind the sticky side. It’s all sticky side.']]], ['Not now', []]]]] },
        { do: [['say', 'bram', 'Pies! Buns! Smelling’s free, love. Eating’s a coin.']] }],
        items: { coin: [{ if: '!bunbought', do: [['take', 'coin'], ['set', 'bunbought'], ['give', 'bun'], ['say', 'bram', 'One honey bun. Mind the sticky side. It’s all sticky side.']] }, { do: [['say', 'bram', 'All gone, love. Keep your coin.']] }] } },
      { id: 'oriel', name: 'Madame Oriel’s curiosities', x: 438, y: 50, w: 82, h: 88, walk: 480, click: [
        { if: 'globe', do: [['say', 'oriel', 'That eyeball? Not for sale, darling. It’s still deciding.']] },
        { if: 'orielasked', do: [['say', 'oriel', 'An owl’s feather, darling. Freely given. Stolen ones only write lies.']] },
        { do: [['set', 'orielasked'], ['say', 'oriel', 'Curiosities, darling! Everything here is either priceless or worthless. I’ve lost the list.'], ['say', 'oriel', 'I need a new quill to write another. Find me an owl’s feather, and you may have something from the good shelf.']] }],
        items: { quill: [{ do: [['take', 'quill'], ['set', 'orielasked'], ['set', 'globe'], ['sound', 'friend'], ['say', 'oriel', 'Marvellous! And freely given, I can tell. Here, darling. A snow globe. Don’t shake it at night.'], ['think', 'That’s our house in there! I’ll put it on my windowsill.']] }] } },
      { id: 'thessa', name: 'Thessa’s cloth', x: 554, y: 50, w: 82, h: 88, walk: 596, click: [
        { if: 'scarf', do: [['say', 'thessa', 'Red suits you. Come and show me when it needs mending.']] },
        { if: 'parceldone', do: [['say', 'thessa', 'She liked it? Oh, good! Here, I had some wool left over.'], ['set', 'scarf'], ['sound', 'friend'], ['think', 'A scarf! A red one! I’m never taking it off.']] },
        { if: 'thessaasked', do: [['say', 'thessa', 'The parcel’s for Sister Ilva, in the shrine. Don’t squash it!']] },
        { do: [['say', 'thessa', 'Wool, linen, ribbon! Say, are you going past the shrine? I can’t leave the stall.'], ['choose', 'Take Thessa’s parcel to Sister Ilva?', [['Of course', [['set', 'thessaasked'], ['give', 'parcel'], ['say', 'thessa', 'You’re a star. It’s a surprise, so no peeking.']]], ['Not right now', [['say', 'thessa', 'No trouble. It’ll keep.']]]]]] }] },
      { id: 'fen', name: 'Fen’s clockwork', x: 670, y: 50, w: 82, h: 88, walk: 712, click: [
        { if: 'beetle', do: [['say', 'fen', 'Everything’s ticking! Well. Everything that should be.']] },
        { if: 'fenasked', do: [['say', 'fen', 'Small, brass, lots of teeth. The gear, I mean. Not the mouse.']] },
        { do: [['set', 'fenasked'], ['say', 'fen', 'Careful, don’t lean on that! Sorry. I’m one gear short and the whole table’s stopped.'], ['say', 'fen', 'It was here this morning. I blame the mice.']] }],
        items: { gear: [{ do: [['take', 'gear'], ['set', 'fenasked'], ['set', 'beetle'], ['give', 'coin'], ['sound', 'friend'], ['say', 'fen', 'That’s the one! Slightly chewed. Listen, it’s all ticking again! Take a coin. And take this beetle, he likes you.'], ['think', 'A clockwork beetle! He can live on my desk.']] }] } },
      { id: 'nettie', name: 'Old Nettie, fortunes', x: 784, y: 60, w: 82, h: 78, walk: 800, click: [
        { do: [['cycle', 'fortune', 5],
          ['if', 'fortune=1', [['say', 'nettie', 'I see... a visitor in a high place. Cold hands. Good manners.']]], ['if', 'fortune=2', [['say', 'nettie', 'I see... seven ways for this day to end. Seven! Greedy little day.']]],
          ['if', 'fortune=3', [['say', 'nettie', 'I see... somebody humming when they really shouldn’t.']]], ['if', 'fortune=4', [['say', 'nettie', 'I see... turnips. I always see turnips. I think the ball’s broken.']]],
          ['if', 'fortune=0', [['say', 'nettie', 'I see... you, much older, in a much bigger hat.']]]] }],
        items: { coin: [{ do: [['say', 'nettie', 'Keep it, pet. I already saw myself not taking it.']] }] } },
      { id: 'town', name: 'Town square', x: 2, y: 56, w: 40, h: 78, walk: 22, click: [{ do: [['go', 'town', 326]] }] }
    ]
  },

  shrine: {
    name: 'Shrine of the Patient Moon', min: 14, max: 304, dark: 0.66,
    lights: [{ x: 62, y: 70, r: 64, flicker: true }, { x: 292, y: 70, r: 64, flicker: true }, { x: 160, y: 44, r: 170, if: 'moonlit' }],
    flames: [[92, 74], [292, 74]],
    npcs: [{ art: 'ilva', x: 248, y: 106, flip: true }],
    props: [{ art: 'moondisc', x: 134, y: 18, if: 'moonlit', glow: true },
      { art: 'moonstone', x: 111, y: 84, dial: 'm1', glow: true }, { art: 'moonstone', x: 151, y: 84, dial: 'm2', glow: true }, { art: 'moonstone', x: 191, y: 84, dial: 'm3', glow: true }],
    hiders: [], crawlers: [[[110, 14], [160, 8], [214, 14]]],
    spots: [
      ...[['m1', 'First moon stone', 108], ['m2', 'Second moon stone', 148], ['m3', 'Third moon stone', 188]].map(([id, name, sx]) => ({
        id, name, x: sx, y: 82, w: 24, h: 54, walk: sx + 12, click: [
          { if: 'moonlit', do: [['think', 'They’ve settled. I’ll leave them be.']] },
          { do: [['sound', 'click'], ['cycle', id, 4], ['if', ['m1=1', 'm2=2', 'm3=3'], [
            ['set', 'moonlit'], ['set', 'shrineasked'], ['sound', 'friend'], ['think', 'It’s glowing! The whole room is glowing!'],
            ['say', 'ilva', 'She’s awake! Oh, you clever girl. The moon looks after those who look after her.'],
            ['choose', 'Sister Ilva offers you a gift. You may take one.', [
              ['A scroll of Rain (1 use)', [['sound', 'spell'], ['learn', 'rain', 1], ['say', 'ilva', 'For anything that’s thirsty. Read it outdoors, please. We learned that the hard way.']]],
              ['A small moon lamp', [['sound', 'pick'], ['give', 'moonlamp'], ['say', 'ilva', 'Real moonlight, for flowers that sleep all day.']]]]]]]] }] })),
      { id: 'ilva', name: 'Sister Ilva', x: 246, y: 104, w: 32, h: 56, walk: 228, click: [
        { if: 'moonlit', do: [['say', 'ilva', 'Ansel is singing tonight. She’ll enjoy that. She’s very patient with him.']] },
        { if: 'shrineasked', do: [['say', 'ilva', 'My grandmother used to say our moon has three sisters, out among the trees. She said a lot of things.']] },
        { do: [['set', 'shrineasked'], ['say', 'ilva', 'Welcome, child. Forgive the dark. We keep the Patient Moon here, and she has gone out.'],
          ['say', 'ilva', 'The three stones are part of it, I think. Nobody living remembers how.']] }],
        items: { parcel: [{ do: [['take', 'parcel'], ['set', 'parceldone'], ['say', 'ilva', 'From Thessa? Oh, a warm shawl! She noticed how cold it gets in here. Please thank her.']] }],
          tea: [{ do: [['take', 'tea'], ['give', 'cup'], ['say', 'ilva', 'How thoughtful. We only ever get water here. Holy, but still water.']] }] },
        spells: { ember: [{ do: [['say', 'ilva', 'A kind thought, but the moon doesn’t burn. She only shines.']] }] } },
      { id: 'mural', name: 'Old writing', x: 46, y: 46, w: 40, h: 58, walk: 68, click: [{ do: [['think', 'Most of it has worn away. “...wakes... ...grows... ...over us all.” It might be a hymn. Or a gardening tip.']] }] },
      { id: 'disc', name: 'The Patient Moon', x: 134, y: 18, w: 52, h: 52, walk: 160, click: [{ if: 'moonlit', do: [['think', 'It feels like being looked at by someone kind.']] }, { do: [['think', 'A great stone moon, gone dark.']] }] },
      { id: 'town', name: 'Town square', x: 8, y: 58, w: 32, h: 70, walk: 24, click: [{ do: [['go', 'town', 416]] }] }
    ]
  },

  forest: {
    name: 'Forest', width: 480, min: 14, max: 466, dark: 0.55, fireflies: true,
    lights: [{ x: 40, y: 60, r: 130 }, { x: 220, y: 60, r: 130 }, { x: 390, y: 80, r: 110 }], flames: [],
    props: [{ art: 'cat', x: 142, y: 30, if: '!cat' }, { art: 'owl', x: 384, y: 61 }],
    hiders: [{ art: 'shroom', x: 306, y: 112, base: 138, range: 44 }, { art: 'shroom', x: 324, y: 112, base: 132, range: 56 }], crawler: 'beetlebug',
    crawlers: [[[196, 20], [196, 74], [204, 100]], [[270, 30], [330, 20]]],
    spots: [
      { id: 'cat', name: 'Cat in the tree', x: 138, y: 26, w: 28, h: 22, walk: 132, if: '!cat', click: [
        { if: 'catasked', do: [['say', 'pickle', 'Mrow.'], ['think', 'It’s Pickle! He’s pretending he’s up there on purpose. I can’t reach him from here.']] },
        { do: [['say', 'pickle', 'Mrow.'], ['think', 'A grey cat, high up in a tree. Somebody must be missing him.']] }],
        items: { stool: [{ do: [['climb'], ['set', 'cat'], ['give', 'cat'], ['think', 'Got you! Ow. Claws. Claws!'], ['down']] }], tea: [{ do: [['say', 'pickle', 'Mrow?'], ['think', 'He’s a cat, not a ghost.']] }] },
        spells: { fetch: [{ do: [['sound', 'spell'], ['spend', 'fetch'], ['set', 'cat'], ['give', 'cat'], ['think', 'One floating, furious cat, delivered into my arms. And there goes the scroll.']] }] } },
      { id: 'tree', name: 'Tall tree', x: 108, y: 10, w: 30, h: 126, walk: 122, click: [{ do: [['think', 'Too smooth to climb. Only a cat would try. And then regret it.']] }] },
      { id: 'sign', name: 'Signpost', x: 44, y: 82, w: 36, h: 54, walk: 62, click: [{ do: [['think', '“Town”, says one arm. “Not Town”, says the other.']] }] },
      { id: 'stream', name: 'Stream', x: 214, y: 126, w: 60, h: 50, walk: 244, click: [{ do: [['think', 'Cold, quick and full of opinions. The stepping stones are dry, though.']] }] },
      { id: 'mushrooms', name: 'Mushroom ring', x: 292, y: 112, w: 58, h: 30, walk: 322, click: [{ do: [['think', 'Rule one: never step inside a mushroom ring. Rule two: never lick one either.']] }] },
      { id: 'hollow', name: 'Hollow tree', x: 370, y: 30, w: 50, h: 106, walk: 394, click: [
        { if: 'quill', do: [['say', 'owl', 'Volume two is even better, I hear. Shh.']] },
        { if: 'owlasked', do: [['say', 'owl', 'A book I haven’t read. Then we’ll talk about feathers.']] },
        { if: 'orielasked', do: [['set', 'owlasked'], ['say', 'owl', 'A feather? I’m using them.'], ['say', 'owl', 'But I’ve read every book in this forest. Both of them. Bring me a new one and I might moult.']] },
        { do: [['say', 'owl', 'Shh. I’ve just got to the good part.']] }],
        items: { toadbook: [{ do: [['take', 'toadbook'], ['set', 'quill'], ['give', 'quill'], ['sound', 'pick'], ['say', 'owl', 'Toads! Finally, some real literature. Here. It was loose anyway.']] }] } },
      { id: 'town', name: 'Back to town', x: 0, y: 50, w: 34, h: 88, walk: 18, click: [{ do: [['go', 'town', 526]] }] },
      { id: 'glade', name: 'Deeper into the forest', x: 436, y: 50, w: 44, h: 88, walk: 458, click: [
        { if: '!gladeseen', do: [['set', 'gladeseen'], ['go', 'glade', 30], ['think', 'Oh. It’s beautiful in here. Even the birds are whispering.']] },
        { do: [['go', 'glade', 30]] }] }
    ]
  },

  glade: {
    name: 'Moon glade', min: 14, max: 300, dark: 0.45, night: { if: 'night', dark: 0.92 }, fireflies: true,
    lights: [{ x: 160, y: 80, r: 150, if: '!night' }, { x: 160, y: 112, r: 80, if: 'petalopen' }, { x: 250, y: 150, r: 70 }], flames: [],
    props: [{ art: 'petalshut', x: 146, y: 98, if: ['!petalopen', '!petal'] }, { art: 'petalopen', x: 146, y: 98, if: ['petalopen', '!petal'], glow: true }],
    hiders: [{ art: 'sprig', x: 64, y: 100, base: 110, range: 54 }], crawler: 'moth',
    crawlers: [[[216, 60], [236, 40], [258, 62]]],
    spots: [
      { id: 'petal', name: 'Pale flower', x: 144, y: 94, w: 32, h: 40, walk: 136, if: '!petal', click: [
        { if: 'petalopen', do: [['sound', 'friend'], ['set', 'petal'], ['give', 'petal'], ['think', 'A moonpetal. It’s warm, like it’s been waiting.'], GOT] },
        { do: [['think', 'A moonpetal! But it’s shut tight. “Picked at night”, the recipe says. It only opens in the dark.']] }],
        spells: { dusk: [{ if: 'petalopen', do: [['think', 'It’s open already.']] }, { do: [['sound', 'spell'], ['set', 'night'], ['set', 'petalopen'], ['think', 'Night, just for us. Look, it’s opening!']] }],
          fetch: [{ do: [['think', 'Pulling it off shut would ruin it. It has to open first.']] }], rain: [{ do: [['think', 'It isn’t thirsty. It’s asleep.']] }], ember: [{ do: [['think', 'It’s a night flower. Fire is the wrong kind of light.']] }] },
        items: { moonlamp: [{ if: 'petalopen', do: [['think', 'It’s open already.']] }, { do: [['sound', 'spell'], ['set', 'petalopen'], ['think', 'It thinks it’s midnight. Look, it’s opening!']] }] } },
      { id: 'stones', name: 'Standing stones', x: 196, y: 54, w: 72, h: 78, walk: 226, click: [{ do: [['zoom', 'stones']] }] },
      { id: 'pool', name: 'Still pool', x: 196, y: 138, w: 106, h: 28, walk: 250, click: [{ do: [['think', 'The moon’s in the water, even though it isn’t in the sky.']] }] },
      { id: 'log', name: 'Mossy log', x: 46, y: 98, w: 62, h: 36, walk: 78, click: [{ do: [['think', 'It’s snoring. I’ll let the log sleep.']] }] },
      { id: 'forest', name: 'Back through the forest', x: 0, y: 50, w: 36, h: 88, walk: 18, click: [{ do: [['go', 'forest', 450]] }] }
    ]
  }
});
STORY.speakers.pickle2 = { name: 'Pickle', x: 195, y: 112 };
