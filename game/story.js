/* STORY: everything the player reads and every puzzle rule, as plain data.
   No drawing or browser code here, so it can be moved to another engine or translated.

   Conditions ("if"):  'flag'  '!flag'  'has:item'  '!has:item'  'knows:spell'  'in:room'  'dial=2'  or a list (all must be true)
   Rules: a list of { if, do }. The first rule whose condition is true runs.
   Actions ("do"):
     ['think', text]            apprentice's thought bubble
     ['say', who, text]         speech from a character listed in "speakers"
     ['set', flag] ['give', item] ['take', item]
     ['learn', spell, uses]     uses = null means unlimited (books), a number means limited (scrolls)
     ['spend', spell]           uses up one cast of a limited spell
     ['if', condition, actions, otherwise]   ['cycle', dial, steps]
     ['climb'] ['down']         stand on the stool, get off again
     ['wait', seconds]          a short pause
     ['zoom', view]             opens a close-up: shelf, brew or stones
     ['card', scene] ['finale']  a short scene; the witch's return picks an ending
     ['go', room, x] ['read', page] ['choose', question, [[label, actions], ...]]
     ['sound', name] ['sip'] ['end', ending]                                                    */
const GOT = ['if', ['thyme', 'salt', 'petal', '!gathered'], [['set', 'gathered'],
  ['think', 'That’s everything for the Moonwake Draught! I can put it on the kitchen table for her.'],
  ['think', 'Or... there’s a cauldron in the shop. I could brew it myself.']]];

/* The witch comes home. Kept short: one greeting, one answer, one remark. */
const HOME = [
  ['take', 'salt'], ['take', 'thyme'], ['take', 'petal'], ['take', 'draught'], ['take', 'oddbrew'],
  ['sound', 'bell'], ['set', 'home'],
  ['say', 'witch', 'I’m home.'],
  ['think', 'How was the mission?'],
  ['say', 'witch', 'It was a mission.'],
  ['if', 'draught', [['say', 'witch', 'You made the whole draught? Hm. Good.']], [['if', 'oddbrew', [['say', 'witch', 'This is purple. Did you hum?']], [['say', 'witch', 'And you found everything. Good.']]]]],
  ['finale']];
const ALLPOTIONS = ['lion', 'goodnight', 'tidy', 'luck', 'frog', 'toad', 'feather', 'warm', 'spots', 'echo', 'murky'].map(p => ['take', p]);

window.STORY = {
  title: "The Witch's Apprentice",
  start: { room: 'bedroom', x: 104 },
  dials: { m1: 3, m2: 0, m3: 1, fortune: 0 },   /* moon stones in the shrine: 0 new, 1 thin, 2 half, 3 full */
  intro: [
    ['think', 'Mmh. Morning already?'],
    ['set', 'awake'],
    ['think', 'It’s so quiet. No clattering pans. No singing. No small explosions.'],
    ['think', 'It’s never this quiet. I should check the kitchen.']
  ],

  speakers: {
    moss: { name: 'Moss', x: 243, y: 84 },
    ghost: { name: 'The ghost', x: 240, y: 62 },
    under: { name: 'Something under the bed', x: 50, y: 118 },
    witch: { name: 'Orsolwyn', x: 232, y: 98 },
    baker: { name: 'Tilda, the baker', x: 68, y: 104 },
    pim: { name: 'Pim', x: 68, y: 122 },
    bram: { name: 'Bram', x: 362, y: 74 }, oriel: { name: 'Madame Oriel', x: 478, y: 74 }, thessa: { name: 'Thessa', x: 594, y: 74 }, fen: { name: 'Fen', x: 710, y: 74 }, nettie: { name: 'Old Nettie', x: 826, y: 84 },
    owl: { name: 'The owl', x: 396, y: 58 },
    singer: { name: 'Ansel, the singer', x: 68, y: 104 },
    hobbin: { name: 'Mr Hobbin', x: 230, y: 104 },
    wenna: { name: 'Wenna', x: 96, y: 74 },
    dob: { name: 'Dob', x: 212, y: 74 },
    ilva: { name: 'Sister Ilva', x: 262, y: 104 },
    pickle: { name: 'The cat', x: 152, y: 28 }
  },

  items: {
    letter: { name: 'Witch’s letter', read: 'letter' },
    recipe: { name: 'Potion recipe', read: 'recipe' },
    button: { name: 'Brass button' },
    key: { name: 'Tiny key' },
    cup: { name: 'Teacup' },
    tin: { name: 'Tin of tea' },
    stool: { name: 'Step stool' },
    can: { name: 'Watering can' },
    canfull: { name: 'Full watering can' },
    cat: { name: 'Grey cat' },
    coin: { name: 'Coins' },
    thyme: { name: 'Silver thyme' },
    salt: { name: 'River salt' },
    petal: { name: 'Moonpetal' },
    moonlamp: { name: 'Moon lamp' },
    draught: { name: 'Moonwake Draught', about: 'Keeps you wide awake for a whole night.' },
    oddbrew: { name: 'Purple something', about: 'Was meant to be a Moonwake Draught.' },
    lion: { name: 'Lion’s Breath', about: 'Makes you brave for a day.' }, goodnight: { name: 'Goodnight, Goodnight', about: 'Gives you one deep night’s sleep.' }, tidy: { name: 'Tidy Hands', about: 'Makes your handwriting neat.' }, luck: { name: 'Fortune’s Wink', about: 'Brings one small bit of good luck.' }, frog: { name: 'Frog’s Goodbye', about: 'Brings back a lost voice.' },
    toad: { name: 'Toad for an Hour', about: 'Turns you into a toad for an hour.' }, feather: { name: 'Featherfoot', about: 'Makes your steps silent.' }, warm: { name: 'Pocket Summer', about: 'Keeps you warm all day.' }, spots: { name: 'Spot Remover', about: 'Takes out any stain.' }, echo: { name: 'The Last Word', about: 'Lets you win any argument.' }, murky: { name: 'Murky something', about: 'Nobody knows what it does.' },
    bun: { name: 'Honey bun' }, gear: { name: 'Brass gear' }, toadbook: { name: 'Know Your Toads' }, quill: { name: 'Owl feather' }, parcel: { name: 'Soft parcel' },
    leaves: { name: 'Cup with tea leaves' },
    /* self: what happens when she uses the item on herself */
    tea: { name: 'Hot tea', self: { label: 'Drink it', other: 'Give it to someone', rules: [
      { if: ['in:attic', 'befriended'], do: [['sip'], ['sound', 'pour'], ['take', 'tea'], ['give', 'cup'], ['say', 'ghost', 'Cheers! Oh, this is what I laid the table for.'], ['think', 'Tea with a ghost. The witch would never believe me.']] },
      { if: 'in:library', do: [['sip'], ['sound', 'pour'], ['take', 'tea'], ['give', 'cup'], ['say', 'moss', 'No slurping in the library.'], ['think', 'Worth it. I still have the cup, so I can make more.']] },
      { do: [['sip'], ['sound', 'pour'], ['take', 'tea'], ['give', 'cup'], ['think', 'Mmm. Warm all the way down to my boots. I still have the cup, so I can make more.']] }] } }
  },
  combine: {
    'cup+tin': [['take', 'cup'], ['give', 'leaves'], ['think', 'One spoonful. There’s plenty left in the tin. Now it needs hot water.']]
  },

  spells: {
    ember: { name: 'Ember', about: 'Lights a small fire in a stove, lamp or cauldron.', miss: 'Setting that on fire won’t help. Probably.' },
    farewell: { name: 'Farewell', about: 'Sends a ghost away for good.', miss: 'There’s no spirit there to send away.' },
    dusk: { name: 'Dusk', about: 'Makes a small patch of night around something.', miss: 'It doesn’t need to be darker here.' },
    rain: { name: 'Rain', about: 'Makes one good shower of rain, outdoors only.', miss: 'That doesn’t need watering. The scroll only works once, so I’ll save it.' },
    fetch: { name: 'Fetch', about: 'Brings you one thing that is out of reach.', miss: 'I can reach that myself. The scroll only works once, so I’ll save it.' }
  },

  /* Bottles on the shop shelves, in order. "empty" means there is none left: it has to be brewed. */
  potions: {
    lion: '“For shaking knees and dark corridors.”', goodnight: '“One spoon, eight hours.”', tidy: '“Straight lines, even loops.”', luck: '“Works best when you’re not looking.”', frog: '“For voices that have gone for a swim.”',
    toad: '“Wears off. Usually.”', feather: '“Quieter steps, lighter shoes.”', warm: '“Keep away from snowmen.”', spots: '“Also removes ladybirds.”', echo: '“You will get it.”', murky: '“?”'
  },
  emptyBottle: 'frog',
  ingredients: { honey: 'Honey', mint: 'Mint', pepper: 'Fire pepper', dandelion: 'Dandelion', yawn: 'Dried yawns', milk: 'Moth milk', newt: 'Newt buttons', shroom: 'Spotted mushroom' },
  /* Brewing recipes: exact steps in order, and whether the fire has to be high */
  recipes: {
    lion: { hot: true, steps: ['dandelion', 'pepper', 'stir', 'stir'] },
    frog: { hot: false, steps: ['honey', 'mint', 'stir', 'honey'] },
    goodnight: { hot: false, steps: ['yawn', 'milk', 'stir'] },
    toad: { hot: true, steps: ['newt', 'newt', 'stir', 'mint'] },
    draught: { hot: false, steps: ['salt', 'thyme', 'petal', 'stir'] }
  },

  pages: {
    brewbook: {
      title: 'Shop recipes',
      lines: [
        { text: 'Lion’s Breath. High fire. Dandelion, then fire pepper. Stir twice.' },
        { text: 'Frog’s Goodbye. Low fire. Honey, then mint. Stir once. Finish with more honey.' },
        { text: 'Goodnight, Goodnight. Low fire. Dried yawns, then moth milk. Stir once.' },
        { text: 'Toad for an Hour. High fire. Two newt buttons. Stir once. Add mint, step back.' },
        { if: 'recipe', text: 'Moonwake Draught, from the library. Low fire. River salt, silver thyme, moonpetal. Stir once. Do not hum.' }
      ]
    },
    letter: {
      title: 'To my apprentice',
      lines: [
        { text: 'I have been called away on a mission. Don’t wait up.' },
        { text: 'While I’m gone, please:' },
        { task: 'Get rid of the ghost in the attic. It rattles.', done: 'ghostdone' },
        { task: 'Get the ingredients for a Moonwake Draught.', done: 'gathered' },
        { task: 'Water the garden.', done: 'watered' },
        { text: 'The shop stays closed. Be kind to the house, and it will be kind to you.' },
        { text: 'The Great Witch Orsolwyn' },
        { if: 'catasked', task: 'My note: find Pickle the cat for Mr Hobbin.', done: 'catdone' },
        { if: 'shrineasked', task: 'My note: wake the moon in the shrine.', done: 'moonlit' },
        { if: 'shopopen', task: 'My note: look after the customers.', done: 'shopdone' },
        { if: 'orielasked', task: 'My note: an owl feather for Madame Oriel.', done: 'globe' },
        { if: 'thessaasked', task: 'My note: take Thessa’s parcel to Sister Ilva.', done: 'scarf' },
        { if: 'fenasked', task: 'My note: find Fen’s missing gear.', done: 'beetle' }
      ]
    },
    recipe: {
      title: 'Moonwake Draught',
      lines: [
        { text: 'Keeps you wide awake for a whole night. You will need:' },
        { task: 'River salt', done: 'salt' }, { task: 'Silver thyme', done: 'thyme' }, { task: 'A moonpetal, picked at night', done: 'petal' },
        { text: 'Add them in that order, over a low fire. Stir once. Do not hum.' }
      ]
    }
  },

  /* Hint button and idle hints. One group per task; in each group the first line that fits is used.
     A line without text means that task needs no more hints. */
  hints: [
    [{ if: '!letter', first: true, text: 'The witch leaves notes on the kitchen table. Out of my room, along the landing and down the stairs.' }],
    [ /* the potion */
      { if: 'home' },
      { if: ['gathered', '!draught', '!oddbrew'], text: 'I have everything. I can leave it on the kitchen table. Or I could be brave and brew it in the shop cauldron.' },
      { if: 'gathered', text: 'It’s brewed. If I put it on the kitchen table, she’ll come home. She always knows.' },
      { if: '!recipe', text: 'Moonwake Draught? I wonder what it’s made of. I should check in the library.' },
      { if: '!thyme', text: 'Silver thyme is an everyday herb. The market should have it, through the garden and across town. I’ll need a coin.' },
      { if: '!salt', text: 'Dob at the market sells river salt. He looked cold. I wonder if he’d take something hot instead of a coin.' },
      { if: '!gladeseen', text: 'You can’t buy a moonpetal at the market. It must grow somewhere wild. The path past the shrine goes into the forest.' },
      { if: 'petalopen', text: 'The moonpetal is open. Now’s my chance to pick it.' },
      { if: 'knows:dusk', text: 'The moonpetal only opens at night. Dusk makes a little patch of night. Those two should meet.' },
      { if: 'has:moonlamp', text: 'The moonpetal wants moonlight. I happen to have some in a lamp.' },
      { text: 'The moonpetal only opens at night, and it’s morning. The witch might have a book about that. In her room.' }],
    [ /* the ghost */
      { if: 'ghostdone' },
      { if: '!knows:ember', text: 'I’ll want a light before I go poking around the attic. The library must have a book for that.' },
      { if: '!lantern', text: 'There’s an old lantern in the attic, up the ladder in my room. One Ember would do it.' },
      { if: '!ghostmet', text: 'Now that I can see the ghost, I could try talking to it.' },
      { if: 'has:tea', text: 'The ghost is cold. Better take this tea up before it goes cold too.' },
      { if: ['has:leaves', '!stove'], text: 'The kettle’s cold. The stove needs lighting.' },
      { if: 'has:leaves', text: 'Tea leaves, cup, hot kettle. I know how this goes.' },
      { if: ['has:cup', 'has:tin'], text: 'The tea has to go in the cup before the water does.' },
      { if: 'has:tin', text: 'I have tea. Now I need something to drink it from.' },
      { if: 'has:stool', text: 'With this stool I could reach the tea on top of the kitchen dresser.' },
      { if: 'knows:fetch', text: 'Fetch brings down one thing I can’t reach. The tea on the dresser, maybe.' },
      { if: 'knows:farewell', text: 'I can say Farewell to the ghost. Or I could bring it something warm.' },
      { if: 'has:key', text: 'A tiny key. That glass cabinet in the library has a tiny lock.' },
      { text: 'The ghost sounded cold and lonely. There’s tea on top of the kitchen dresser, if I had something to stand on. The shop has a stool.' }],
    [ /* the garden */
      { if: 'watered' },
      { if: 'knows:rain', text: 'One scroll of Rain, one thirsty garden. Easy.' },
      { if: 'has:canfull', text: 'The can’s full. Time to water the garden before it leaks on my boots.' },
      { if: 'has:can', text: 'The garden well has no bucket. The bathtub has a perfectly good tap, though.' },
      { text: 'The garden needs watering. It’s through the green door in the kitchen, and the can should be out there.' }],
    [ /* Pickle the cat */
      { if: 'catdone' }, { if: '!catasked' },
      { if: 'has:cat', text: 'Pickle is heavy and not grateful. I should take him home to Mr Hobbin.' },
      { if: 'has:stool', text: 'Mr Hobbin’s cat went into the forest. If he’s up a tree, I have a stool.' },
      { text: 'Mr Hobbin’s cat went into the forest. Cats go up trees. I might need Fetch, or something to stand on.' }],
    [ /* the shrine */
      { if: 'moonlit' }, { if: '!shrineasked' },
      { text: ['Poor Sister Ilva, sitting there in the dark.', 'The stones in the shrine change when I turn them. I wonder if it matters how.', 'Sister Ilva said the moon has sisters among the trees. I haven’t looked very closely at the forest.'] }],
    [ /* the shop */
      { if: 'shopdone' }, { if: '!shopopen' },
      { if: '!cust1', text: ['The baker’s still waiting. I should ask her a bit more about her boy.', 'He’s tired, but he won’t close his eyes. What’s he need, if it isn’t sleep? I’ll look along the shelves.'] },
      { if: ['!cust2', 'has:frog'], text: 'Frog’s Goodbye, freshly made. Ansel’s waiting.' },
      { if: '!cust2', text: ['Ansel can barely whisper. I should read the labels on the shelves.', 'The bottle he needs is empty. There’s a recipe book on the counter, and a cauldron that wants lighting.'] },
      { text: ['Pim wants something for a horrible brother. There might be more than one good answer.', 'I’ll look at the shelves again and think like a little sister.'] }],
    [{ if: 'globe' }, { if: '!orielasked' }, { if: 'has:quill', text: 'One owl feather for Madame Oriel.' }, { if: 'has:toadbook', text: 'I hope the owl likes toads.' },
      { if: 'owlasked', text: 'A book the owl hasn’t read. Our library has shelves full of them.' }, { text: 'An owl feather. That hollow tree in the forest looked lived-in.' }],
    [{ if: 'scarf' }, { if: '!thessaasked' }, { if: 'parceldone', text: 'I should tell Thessa her parcel arrived.' }, { text: 'Thessa’s parcel goes to Sister Ilva, in the shrine.' }],
    [{ if: 'beetle' }, { if: '!fenasked' }, { if: 'has:gear', text: 'Fen will want his gear back.' }, { if: 'has:bun', text: 'I bet a mouse would trade almost anything for a honey bun.' }, { text: 'Fen blames the mice for his missing gear. There’s something living in those crates.' }]
  ],
  noHint: 'I think I’ve done everything I can. The house feels pleased.',

  /* Short scenes in the middle of the game */
  cards: {
    friend: { title: 'A guest in the attic', lines: [
      { text: 'The rattling stops. In its place there is humming, and now and then the clink of a cup.' },
      { text: 'The letter said to get rid of the ghost. You decide that a guest is not the same thing as a ghost.' }] },
    gone: { title: 'A quiet attic', lines: [
      { text: 'The spell works just as the book promised. The rattling stops, and nothing takes its place.' },
      { text: 'One task done. The house is even quieter than it was this morning.' }] }
  },

  /* ENDINGS. When the witch comes home, the first line that fits decides which one you get. */
  finale: [
    { if: ['draught', 'befriended', 'watered', 'catdone', 'moonlit'], id: 'grand' },
    { if: 'oddbrew', id: 'purple' },
    { if: ['befriended', 'catdone', 'moonlit'], id: 'heart' },
    { if: ['draught', 'watered'], id: 'hat' },
    { if: 'shopdone', id: 'shop' },
    { if: ['banished', 'watered'], id: 'list' },
    { id: 'enough' }
  ],
  endings: {},   /* the ending scenes and their text are in endings.js */

  /* ROOMS. Sizes are in game pixels on a 320 x 180 screen.
     props: pictures that appear or disappear. spots: what can be clicked.
     hiders: creatures that duck out of sight when the apprentice comes near. crawlers: paths for the spiderlings. */
  rooms: {
    bedroom: {
      name: 'Your room', min: 96, max: 306, dark: 0.6,
      lights: [{ x: 130, y: 66, r: 90 }, { x: 206, y: 88, r: 62, flicker: true }],
      flames: [[206, 88]],
      props: [{ art: 'sleeper', x: 16, y: 86, if: '!awake' }, { art: 'globe', x: 146, y: 78, if: 'globe' }, { art: 'beetle', x: 184, y: 90, if: 'beetle' }],
      hiders: [{ art: 'hiderSock', x: 172, y: 134, base: 138, range: 48 }],
      crawlers: [[[96, 24], [160, 16], [222, 24], [222, 50]], [[4, 60], [4, 24], [70, 20]]],
      spots: [
        { id: 'under', name: 'Under the bed', x: 18, y: 125, w: 66, h: 13, walk: 98, click: [
          { if: ['mossasked', '!button'], do: [
            ['say', 'under', 'Mine. Shiny. Found it.'],
            ['think', 'That’s Moss’s button. How about a swap? You can keep my left sock.'],
            ['say', 'under', '...Good sock.'],
            ['set', 'button'], ['give', 'button']] },
          { if: 'button', do: [['say', 'under', 'Sock.']] },
          { do: [['think', 'Two eyes. Lots of missing socks. We have an understanding.']] }] },
        { id: 'bed', name: 'Bed', x: 8, y: 88, w: 84, h: 36, walk: 98, click: [
          { do: [['think', 'Still warm. Tempting. But something’s wrong with all this quiet.']] }] },
        { id: 'globe', name: 'Snow globe', x: 145, y: 76, w: 14, h: 15, walk: 148, if: 'globe', click: [{ do: [['think', 'Our house, very small. If I shake it, somebody inside shakes back.']] }] },
        { id: 'beetle', name: 'Clockwork beetle', x: 182, y: 88, w: 16, h: 12, walk: 186, if: 'beetle', click: [{ do: [['sound', 'click'], ['think', 'Tick, tick, tick. It’s guarding my homework.']] }] },
        { id: 'window', name: 'Window', x: 106, y: 36, w: 48, h: 56, walk: 130, click: [
          { do: [['think', 'Fog all the way to the forest. The witch’s broom is gone from the gate.']] }] },
        { id: 'desk', name: 'Desk', x: 164, y: 80, w: 56, h: 54, walk: 192, click: [
          { do: [['think', 'My notes. “Lesson 12: never lick the spoon.” Underlined twice.']] }] },
        { id: 'ladder', name: 'Ladder to the attic', x: 230, y: 10, w: 28, h: 124, walk: 244, click: [
          { if: '!letter', do: [['think', 'Something’s rattling up there. I’d rather find the witch first.']] },
          { do: [['go', 'attic', 62]] }], spells: { ember: [{ do: [['think', 'It’s a wooden ladder. No.']] }] } },
        { id: 'door', name: 'Landing', x: 274, y: 58, w: 38, h: 72, walk: 292, click: [{ do: [['go', 'landing', 26]] }] }
      ]
    },

    kitchen: {
      name: 'Kitchen', min: 14, max: 306, dark: 0.62,
      lights: [{ x: 227, y: 82, r: 74 }, { x: 113, y: 104, r: 92, if: 'stove', flicker: true }, { x: 176, y: 46, r: 58, flicker: true }],
      flames: [[176, 40]],
      fire: { x: 113, y: 118, if: 'stove', steam: true },
      npcs: [{ art: 'witch', x: 218, y: 102, if: 'home', flip: true }],
      props: [
        { art: 'letter', x: 168, y: 105, if: '!letter' },
        { art: 'cup', x: 188, y: 100, if: '!cup' },
        { art: 'tin', x: 262, y: 38, if: '!tin' }
      ],
      hiders: [{ art: 'hiderSpoon', x: 128, y: 134, base: 140, range: 46 }],
      crawlers: [[[40, 30], [120, 18], [146, 30]], [[284, 30], [284, 110], [248, 122]]],
      spots: [
        { id: 'letter', name: 'Letter', x: 164, y: 100, w: 20, h: 12, walk: 160, if: '!letter', click: [
          { do: [['set', 'letter'], ['give', 'letter'], ['read', 'letter'],
                 ['think', 'A “mission”. That’s all she wrote.'],
                 ['think', 'And a Moonwake Draught? I wonder what it’s made of. I should check in the library.']] }] },
        { id: 'cup', name: 'Teacup', x: 186, y: 97, w: 14, h: 14, walk: 194, if: '!cup', click: [
          { do: [['set', 'cup'], ['give', 'cup'], ['think', 'The good cup. Only one chip in it.']] }] },
        { id: 'tin', name: 'Tin on the dresser', x: 256, y: 32, w: 28, h: 22, walk: 262, if: '!tin', click: [
          { do: [['think', 'Tea! Right at the top, where I can’t reach it. I need something to stand on. Or a spell.']] }],
          items: { stool: [{ do: [['climb'], ['set', 'tin'], ['give', 'tin'], ['think', 'Up we go... don’t look down... got it! Tea!'], ['down']] }] },
          spells: { fetch: [{ do: [['sound', 'spell'], ['spend', 'fetch'], ['set', 'tin'], ['give', 'tin'], ['think', 'Got it! And there goes the scroll, into dust.']] }] } },
        { id: 'jars', name: 'Jars', x: 148, y: 54, w: 56, h: 22, walk: 170, click: [
          { if: '!key', do: [['think', 'Newt buttons, dried yawns, flour... The flour jar jingles.'], ['set', 'key'], ['give', 'key'], ['think', 'A tiny key. Who keeps a key in the flour?']] },
          { do: [['think', 'No more keys. Just flour.']] }] },
        { id: 'stove', name: 'Stove and kettle', x: 88, y: 62, w: 50, h: 72, walk: 112, click: [
          { if: 'stove', do: [['think', 'The kettle’s singing. First cheerful sound all day.']] },
          { do: [['think', 'The kettle’s full, but the stove is stone cold.']] }],
          spells: { ember: [
            { if: 'stove', do: [['think', 'It’s already lit.']] },
            { do: [['sound', 'spell'], ['set', 'stove'], ['think', 'There. Suddenly it feels like a kitchen again.']] }] },
          items: {
            leaves: [
              { if: 'stove', do: [['sound', 'pour'], ['take', 'leaves'], ['give', 'tea'], ['think', 'Perfect. Hot tea, no explosions.']] },
              { do: [['think', 'Cold tea is a crime in this house. I need to light the stove.']] }],
            cup: [{ do: [['think', 'Just hot water? I need some tea to put in the cup first.']] }],
            tin: [{ do: [['think', 'Tea goes in a cup, not in the kettle.']] }] } },
        { id: 'table', name: 'Table', x: 146, y: 108, w: 62, h: 34, walk: 176, click: [
          { if: 'home', do: [['say', 'witch', 'Feet off the table. Tea?']] },
          { if: 'gathered', do: [['choose', 'Put everything on the table? The witch will come home, and the day will be over.', [['Yes, I’m ready', HOME], ['Not yet', [['think', 'There’s still a bit I want to do first.']]]]]] },
          { if: '!letter', do: [['think', 'Crumbs, and a letter. That’s her handwriting.']] },
          { do: [['think', 'Crumbs, still fresh. She can’t have left long ago.']] }] },
        { id: 'witch', name: 'Orsolwyn', x: 218, y: 98, w: 28, h: 58, walk: 200, if: 'home', click: [
          { do: [['say', 'witch', 'Before you ask: it was a mission.']] }],
          items: { tea: [{ do: [['take', 'tea'], ['give', 'cup'], ['say', 'witch', 'Exactly the right temperature. Who taught you that? Oh. I did.']] }] } },
        { id: 'shop', name: 'Shop door', x: 46, y: 58, w: 34, h: 70, walk: 62, click: [
          { if: '!shopseen', do: [['set', 'shopseen'], ['go', 'shop', 288], ['think', 'Closed to customers. Not to me. Were those shelves whispering just now?']] },
          { do: [['go', 'shop', 288]] }] },
        { id: 'garden', name: 'Garden door', x: 210, y: 58, w: 34, h: 70, walk: 227, click: [
          { do: [['go', 'garden', 30]] }] },
        { id: 'dresser', name: 'Dresser', x: 250, y: 54, w: 38, h: 80, walk: 264, click: [
          { if: ['cup', '!has:cup', '!has:leaves', '!has:tea'], do: [['give', 'cup'], ['think', 'I gave the good cup away. This one will do nicely.']] },
          { do: [['think', 'Plates, bowls, and one spider who thinks it’s a plate.']] }],
          items: { stool: [{ if: '!tin', do: [['climb'], ['set', 'tin'], ['give', 'tin'], ['think', 'Up we go... don’t look down... got it! Tea!'], ['down']] }, { do: [['think', 'Nothing else up there but dust.']] }] } },
        { id: 'up', name: 'Upstairs', x: 6, y: 58, w: 32, h: 70, walk: 22, click: [{ do: [['go', 'landing', 280]] }] },
        { id: 'library', name: 'Library', x: 290, y: 58, w: 28, h: 70, walk: 302, click: [{ do: [['go', 'library', 26]] }] }
      ]
    },

    shop: {
      name: 'Shop', min: 14, max: 304, dark: 0.68,
      lights: [{ x: 75, y: 66, r: 92 }, { x: 288, y: 90, r: 50 }, { x: 206, y: 92, r: 104, if: 'shoplamp', flicker: true }],
      flames: [{ x: 206, y: 92, if: 'shoplamp' }],
      npcs: [{ art: 'baker', x: 54, y: 108, if: ['next1', '!cust1'] }, { art: 'singer', x: 54, y: 108, if: ['next2', '!cust2'] }, { art: 'pim', x: 54, y: 108, if: ['next3', '!shopdone'] }],
      fire: { x: 248, y: 134, if: 'cauldronlit', small: true },
      props: [{ art: 'stool', x: 84, y: 121, if: '!stool' }],
      hiders: [{ art: 'hiderSpoon', x: 236, y: 108, base: 110, range: 40 }],
      crawlers: [[[110, 16], [180, 14], [232, 22]], [[4, 50], [40, 26], [104, 26]]],
      spots: [
        { id: 'stool', name: 'Step stool', x: 82, y: 119, w: 24, h: 19, walk: 108, if: '!stool', click: [
          { do: [['set', 'stool'], ['give', 'stool'], ['think', 'For reaching high shelves. And high dressers. I’ll borrow it.']] }] },
        { id: 'baker', name: 'Tilda, the baker', x: 54, y: 106, w: 28, h: 56, walk: 96, if: ['next1', '!cust1'], click: [
          { if: 'met1', do: [['say', 'baker', 'He’s tired enough, poor thing. He just lies there and stares at the wardrobe.']] },
          { do: [['set', 'met1'], ['say', 'baker', 'You’re open! Thank goodness. My boy hasn’t slept all week. Have you got something for him?'], ['think', 'I could look on the shelves. Or make something.']] }],
          items: { lion: [{ do: [['sound', 'pick'], ['take', 'lion'], ['give', 'coin'], ['say', 'baker', 'Lion’s Breath! Let the wardrobe be scared of him. Bless you, dear.'], ['sound', 'click'], ['set', 'cust1'], ['wait', .6], ['think', 'That went well!'], ['wait', 1.2], ['sound', 'bell'], ['set', 'next2'], ['wait', .4], ['think', 'Oh. There’s another one.']] }],
            goodnight: [{ do: [['say', 'baker', 'We tried that one. He slept, and dreamed about the wardrobe.']] }],
            murky: [{ do: [['say', 'baker', 'It’s... looking at me, dear.']] }], potion: [{ do: [['say', 'baker', 'That’s kind, but I don’t think that’s what’s keeping him awake.']] }],
            tea: [{ do: [['say', 'baker', 'Not for me, dear. I’d never sleep either.']] }] } },
        { id: 'singer', name: 'Ansel, the singer', x: 54, y: 106, w: 28, h: 56, walk: 96, if: ['next2', '!cust2'], click: [
          { if: 'met2', do: [['say', 'singer', '(whispering) It feels like something’s sitting in there. Something with legs.']] },
          { do: [['set', 'met2'], ['say', 'singer', '(whispering) Shrine. Tonight. Big song. This is all that comes out.']] }],
          items: { frog: [{ do: [['sound', 'friend'], ['take', 'frog'], ['give', 'coin'], ['say', 'singer', 'Ribbit. Ahem. LAAAA! It’s gone! You made this yourself?'], ['think', 'I did!'], ['sound', 'click'], ['set', 'cust2'], ['wait', 1.8], ['sound', 'bell'], ['set', 'next3'], ['wait', .4], ['think', 'There goes the bell again.']] }],
            tea: [{ do: [['say', 'singer', '(whispering) Lovely. But it only makes it hop.']] }], echo: [{ do: [['say', 'singer', '(whispering) I need all the words, not just the last.']] }],
            murky: [{ do: [['say', 'singer', '(whispering) I’ll stay quiet, thanks.']] }], potion: [{ do: [['say', 'singer', '(shakes his head and points at his throat)']] }] } },
        { id: 'pim', name: 'Pim', x: 54, y: 124, w: 28, h: 38, walk: 96, if: ['next3', '!shopdone'], click: [
          { if: 'met3', do: [['say', 'pim', 'He put worms in my shoes. Twice. I’ve got one coin and it’s only a bit sticky.']] },
          { do: [['set', 'met3'], ['say', 'pim', 'Are you a real witch? I need something for my brother. He’s horrible.']] }],
          items: Object.fromEntries([
            ['toad', 'A TOAD? For a whole HOUR? You’re the best witch in the world.'], ['lion', 'So I’d be brave enough to tell him to stop? ...Huh. I could do that.'],
            ['luck', 'So the worms might end up in HIS shoes? Hee hee.'], ['echo', 'I’d win every argument? Forever? Oh, he’s going to hate this.']
          ].map(([p, line]) => [p, [{ do: [['sound', 'friend'], ['take', p], ['give', 'coin'], ['say', 'pim', line], ['sound', 'click'], ['set', 'shopdone'], ['wait', 1], ...ALLPOTIONS, ['think', 'Three happy customers. I’ll put the rest back and close up before she finds out.']] }]]).concat([
            ['goodnight', [{ do: [['say', 'pim', 'He’s already nice when he’s asleep. That’s the problem.']] }]], ['murky', [{ do: [['say', 'pim', 'Ooh, gross. Can I just look at it?']] }]],
            ['potion', [{ do: [['say', 'pim', 'Boring!']] }]]])) },
        { id: 'bell', name: 'Counter bell', x: 146, y: 94, w: 14, h: 12, walk: 152, click: [
          { do: [['sound', 'bell'], ['think', 'Ding! ... No one came. Something in the cauldron giggled, though.']] }] },
        { id: 'lamp', name: 'Oil lamp', x: 199, y: 84, w: 15, h: 21, walk: 204, click: [
          { if: 'shoplamp', do: [['think', 'Cosy. It almost looks open.']] },
          { do: [['think', 'The counter lamp. It hasn’t been lit today.']] }],
          spells: { ember: [
            { if: 'shoplamp', do: [['think', 'It’s already lit.']] },
            { do: [['sound', 'spell'], ['set', 'shoplamp'], ['think', 'That’s better. The bottles look much friendlier now.']] }] } },
        { id: 'potions', name: 'Potion shelves', x: 118, y: 22, w: 106, h: 62, walk: 170, click: [
          { do: [['zoom', 'shelf']] }] },
        { id: 'counter', name: 'Counter', x: 124, y: 104, w: 100, h: 34, walk: 178, click: [
          { if: '!letter', do: [['think', 'The shop book is open. Today’s page is mostly one very large blot.']] },
          { do: [['think', 'The shop book. Today’s page says “Mission”, and then a very large blot. The recipes are at the back.'], ['read', 'brewbook']] }] },
        { id: 'cauldron', name: 'Cauldron', x: 230, y: 104, w: 36, h: 34, walk: 246, click: [
          { if: 'cauldronlit', do: [['zoom', 'brew']] },
          { if: 'letter', do: [['think', 'Half price, “only slightly haunted”. I could brew something in it, if there were a fire underneath.']] },
          { do: [['think', 'Half price, “only slightly haunted”. It has been here for as long as I have.']] }],
          spells: { ember: [{ if: 'cauldronlit', do: [['think', 'It’s warm already.']] }, { do: [['sound', 'spell'], ['set', 'cauldronlit'], ['think', 'A nice low fire. Something inside said “ooh”.']] }] } },
        { id: 'shopwindow', name: 'Shop window', x: 44, y: 38, w: 62, h: 62, walk: 76, click: [
          { do: [['think', 'The town’s barely awake. Nobody is waiting outside, luckily.']] }] },
        { id: 'front', name: 'Front door', x: 6, y: 58, w: 32, h: 70, walk: 24, click: [
          { if: 'shopdone', do: [['think', 'Closed again. Nobody needs to know.']] },
          { if: 'shopopen', do: [['think', 'There’s someone waiting. I should see to them first.']] },
          { if: '!letter', do: [['think', 'Bolted, with the sign turned to “closed”. Where is everybody?']] },
          { do: [['choose', 'The letter says the shop stays closed. Open it anyway?', [
            ['Turn the sign around', [['sound', 'bell'], ['set', 'shopopen'], ['think', 'Open! Just for a little while.'], ['wait', 1.2], ['sound', 'bell'], ['set', 'next1'], ['wait', .4], ['think', 'Oh! Somebody’s here already.']]],
            ['Leave it closed', [['think', 'The letter was very clear.']]]]]] }] },
        { id: 'kitchen', name: 'Kitchen', x: 274, y: 58, w: 32, h: 70, walk: 288, click: [{ do: [['go', 'kitchen', 62]] }] }
      ]
    },

    library: {
      name: 'Library', min: 14, max: 304, dark: 0.56,
      lights: [{ x: 151, y: 52, r: 72 }, { x: 88, y: 108, r: 58, flicker: true }, { x: 268, y: 74, r: 64, flicker: true }],
      flames: [[88, 114], [268, 74]],
      props: [
        { art: 'emberbook', x: 96, y: 114, if: '!knows:ember' },
        { art: 'cabinetbook', x: 184, y: 78, if: '!knows:farewell' }
      ],
      moss: { x: 230, y: 84 },
      hiders: [{ art: 'hiderBook', x: 292, y: 134, base: 138, range: 44 }],
      crawlers: [[[46, 20], [126, 20], [126, 60]], [[212, 24], [300, 18]]],
      spots: [
        { id: 'emberbook', name: 'Little red book', x: 94, y: 108, w: 22, h: 16, walk: 104, if: '!knows:ember', click: [
          { do: [['sound', 'spell'], ['learn', 'ember', null], ['think', '“Ember: a small, friendly fire.” Learned from a book, so I can cast it as often as I like.']] }] },
        { id: 'pile', name: 'Pile of books', x: 76, y: 110, w: 44, h: 28, walk: 98, click: [
          { do: [['think', 'Her “to read” pile. It was shorter yesterday.']] }] },
        { id: 'lectern', name: 'Recipe book', x: 136, y: 88, w: 30, h: 48, walk: 150, click: [
          { if: ['!letter', '!recipe'], do: [['think', 'Her recipe book. I’m not allowed to touch it without a reason. I should find her first.']] },
          { if: '!recipe', do: [['set', 'recipe'], ['give', 'recipe'], ['read', 'recipe'],
            ['think', 'It says what goes in, but not where to find any of it. Typical.'],
            ['think', 'Someone at the market might sell the everyday things. A moonpetal, though? That is not something you can find in the market.']] },
          { do: [['read', 'recipe']] }] },
        { id: 'cabinet', name: 'Glass cabinet', x: 174, y: 52, w: 38, h: 82, walk: 192, click: [
          { if: 'knows:farewell', do: [['think', 'Empty now, apart from some very old dust.']] },
          { if: 'cabinet', do: [['sound', 'spell'], ['learn', 'farewell', null], ['think', '“Farewell: sends a spirit away for good.” For good. That’s a long time.']] },
          { do: [['think', 'Locked, with a tiny lock. The grey book inside is about spirits.']] }],
          items: { key: [{ do: [['sound', 'click'], ['take', 'key'], ['set', 'cabinet'], ['sound', 'spell'], ['learn', 'farewell', null],
            ['think', 'It fits. “Farewell: sends a spirit away for good.” For good. That’s a long time.']] }] } },
        { id: 'moss', name: 'Moss', x: 222, y: 82, w: 44, h: 54, walk: 214, click: [
          { if: 'mossdone', do: [['say', 'moss', 'My waistcoat closes again. Dignity is restored. Shh, now. Chapter nine.']] },
          { if: 'mossasked', do: [['say', 'moss', 'Any sign of my button? Brass. Very round. Try somewhere that things go missing.']] },
          { do: [
            ['say', 'moss', 'Shh. Oh, it’s you. She left before sunrise. Didn’t tell me where either.'],
            ['say', 'moss', 'If you’re wandering about anyway, do me a favour. My waistcoat has lost a button. Brass. Shiny.'],
            ['say', 'moss', 'Bring it back and I’ll give you my bookmark. It’s a perfectly good scroll.'],
            ['set', 'mossasked']] }],
          items: {
            button: [{ do: [['take', 'button'], ['set', 'mossdone'], ['say', 'moss', 'My button! You are a scholar. Here, the scroll. One use only, so aim well.'], ['sound', 'spell'], ['learn', 'fetch', 1], ['think', 'Fetch. It brings down one thing that’s out of reach.']] }],
            tea: [{ do: [['say', 'moss', 'Very kind, but I’m mostly leaves myself. It would feel odd.']] }] } },
        { id: 'shelves', name: 'Bookshelves', x: 42, y: 20, w: 86, h: 90, walk: 78, click: [
          { if: ['owlasked', '!toadbook'], do: [['set', 'toadbook'], ['give', 'toadbook'], ['think', '“Know Your Toads”. No owl could have read this one. I’ll bring something back for Moss.']] },
          { do: [['think', '“Potions for the Impatient”. “Know Your Toads”. “Know Your Toads, Volume 2: Apologies”.']] }],
          spells: { ember: [{ do: [['think', 'Fire. In the library. Moss would never speak to me again.']] }] } },
        { id: 'shelf2', name: 'Tall shelf', x: 272, y: 20, w: 44, h: 108, walk: 286, click: [
          { do: [['think', 'Something small just turned a page back there.']] }] },
        { id: 'kitchen', name: 'Kitchen', x: 6, y: 58, w: 32, h: 70, walk: 22, click: [{ do: [['go', 'kitchen', 300]] }] }
      ]
    },

    attic: {
      name: 'Attic', min: 46, max: 296, dark: 0.86,
      lights: [{ x: 240, y: 58, r: 40 }, { x: 160, y: 52, r: 150, if: 'lantern', flicker: true }],
      flames: [{ x: 160, y: 55, if: 'lantern' }],
      ghost: { x: 224, y: 60, if: ['lantern', '!banished'] },
      props: [
        { art: 'ghosteyes', x: 232, y: 74, if: '!lantern' },
        { art: 'tea', x: 205, y: 103, if: 'befriended' }
      ],
      hiders: [{ art: 'hiderSock', x: 98, y: 102, base: 108, range: 40 }],
      crawlers: [[[60, 92], [118, 34], [150, 14]], [[190, 24], [262, 90]]],
      spots: [
        { id: 'lantern', name: 'Lantern', x: 148, y: 34, w: 24, h: 34, walk: 152, click: [
          { if: 'lantern', do: [['think', 'Much better. Slightly less doom.']] },
          { do: [['think', 'An old lantern. It needs a flame.']] }],
          spells: { ember: [
            { if: 'lantern', do: [['think', 'It’s already lit.']] },
            { do: [['sound', 'spell'], ['set', 'lantern'], ['think', 'There! And... oh. Hello.']] }] } },
        { id: 'ghost', name: 'The ghost', x: 220, y: 56, w: 40, h: 62, walk: 194, if: ['lantern', '!banished'], click: [
          { if: 'befriended', do: [['say', 'ghost', 'Lovely tea. Same time tomorrow?']] },
          { if: 'ghostmet', do: [['say', 'ghost', 'So cold up here. Nobody puts the kettle on any more...']] },
          { do: [
            ['set', 'ghostmet'],
            ['say', 'ghost', 'Ooooh. Leave this... oh. You’re not the witch.'],
            ['say', 'ghost', 'I only rattle so that somebody will come up. Nobody ever does.'],
            ['say', 'ghost', 'It’s so cold. I laid the table years ago, you know. For company.'],
            ['think', 'It doesn’t seem dangerous. Just cold and lonely. I could send it away... or not.']] }],
          items: {
            tea: [{ do: [
              ['set', 'ghostmet'], ['take', 'tea'], ['set', 'befriended'], ['set', 'ghostdone'], ['sound', 'friend'],
              ['say', 'ghost', 'For me? It’s warm. Oh, it’s warm.'],
              ['say', 'ghost', 'I shan’t rattle again. Not unless you’d like me to.'],
              ['card', 'friend']] }],
            cup: [{ do: [['say', 'ghost', 'An empty cup. Yes. That’s how it feels.']] }],
            leaves: [{ do: [['think', 'Not much of a drink without hot water.']] }],
            tin: [{ do: [['say', 'ghost', 'Oh, I remember that tin...']] }],
            letter: [{ do: [['say', 'ghost', '“It rattles.” Well. That’s a bit hurtful.']] }] },
          spells: {
            farewell: [
              { if: 'befriended', do: [['think', 'No. It lives here now.']] },
              { do: [['choose', 'Send the ghost away for good?', [
                ['Cast Farewell', [['sound', 'gone'], ['set', 'banished'], ['set', 'ghostdone'], ['think', 'Goodbye, whoever you were.'], ['card', 'gone']]],
                ['Not yet', [['think', 'Not yet. Maybe there’s another way.']]]]]] }],
            ember: [{ do: [['say', 'ghost', 'A kind thought, but it goes straight through me.']] }],
            fetch: [{ do: [['think', 'You can’t fetch a ghost. It’s only going to work once, so I’ll save it.']] }] } },
        { id: 'teatable', name: 'Little table', x: 194, y: 98, w: 32, h: 40, walk: 194, click: [
          { if: '!lantern', do: [['think', 'Too dark to see. I need a light.']] },
          { if: 'befriended', do: [['think', 'Two chairs, one cup, one very happy ghost.']] },
          { do: [['think', 'Laid for two. The dust is as thick as a tablecloth.']] }] },
        { id: 'trunk', name: 'Old trunk', x: 70, y: 104, w: 46, h: 32, walk: 94, click: [
          { do: [['think', 'Something inside is holding the lid shut. Politely.']] }] },
        { id: 'dummy', name: 'Dress form', x: 122, y: 72, w: 24, h: 64, walk: 134, click: [
          { do: [['think', 'It’s only a dress form. It was facing the other way a second ago.']] }] },
        { id: 'boxes', name: 'Boxes', x: 280, y: 94, w: 38, h: 44, walk: 284, click: [
          { do: [['think', '“Curses, misc.” I’m not opening that one.']] }] },
        { id: 'hatch', name: 'Down to your room', x: 12, y: 110, w: 46, h: 32, walk: 52, click: [{ do: [['go', 'bedroom', 236]] }] }
      ]
    }
  }
};
