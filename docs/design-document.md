# The Witch’s Apprentice: game design document

Dec 24, 2026 · @Michael

A point-and-click adventure about a witch’s apprentice left alone in the witch’s house while the witch is away on a “mission”. She works through a list of tasks, and how she solves them decides which ending she gets. The title is a placeholder.

## Direction

- **Look:** pixel art for now. It may be replaced later.
- **Tone:** cosy and maybe slightly spooky, for teens and older.
- **View:** the apprentice walks around on screen.
- **Platform:** browser first. Art, story and game code stay separate so that computer and phone versions remain possible.
- **Length:** not too long; no fixed target.
- **Failure:** none. The game is always safe to explore.

## Opening

1. The apprentice wakes up in her room and is surprised at how quiet the house is.
2. She explores and finds a letter from the witch in the kitchen.
3. The letter lists the apprentice’s tasks and says the witch is away on a “mission”. It doesn’t say what the mission is, and the player never finds out. It is signed “The Great Witch Orsolwyn”.
4. The player is free to take on the tasks.

## World map

*Diagram: The house sits in the town, and the forest lies beyond (World map: house, town and forest)*

Town\
Witch’s house\
Apprentice’s room · The game starts here\
Kitchen · The witch’s letter\
Library · Recipe and spell books\
Attic · The ghost\
Witch’s room · To be decided\
Bathroom · To be decided\
Garden · Needs watering\
Shop room · Closed to customers\
Neighbour’s house · An NPC with a sidequest\
Market · Some or all ingredients\
Religious building · Local religion, a sidequest\
Forest · The rest of the ingredients

The map shows which places belong together, not the final layout.

## Locations

| Area | Location | Role in the game |
| --- | --- | --- |
| Witch’s house | Apprentice’s room | Starting point |
| Witch’s house | Kitchen | The witch’s letter is here |
| Witch’s house | Library | Holds the potion recipe book and the spell books |
| Witch’s house | Attic | Home of the ghost |
| Witch’s house | Shop room | The apprentice can go in, but it is closed to customers for most of the game; opening it may become a sidequest |
| Witch’s house | Garden | Must be watered |
| Witch’s house | Witch’s room | To be decided |
| Witch’s house | Bathroom | To be decided |
| Town | Neighbour’s house | An NPC here can start a sidequest |
| Town | Market | Sells some or all of the potion ingredients |
| Town | Religious building | Belongs to the local religion and adds a sidequest |
| Forest | Forest | Holds the ingredients the market doesn’t have |

## Main tasks

The witch’s letter includes three tasks so far; more can be added.

### Get rid of the ghost in the attic

There are at least two ways to solve this:

- **Banish it:** find a book in the library, learn the spell and use it on the ghost.
- **Befriend it:** win the ghost over instead of removing it.

### Get the potion ingredients

1. Find the recipe for the Moonwake Draught in the library. The apprentice hints at this by wondering what it’s made of. The recipe lists the ingredients but not where to find them.
2. Work out where to look, with help from the apprentice’s thought bubble.
3. Collect the ingredients from the market and the forest.

### Water the garden

How this works as a puzzle is still to be decided.

## Sidequests

Two places in town start optional quests. Their stories are still to be written.

- **Neighbour’s house:** a quest from the NPC who lives there.
- **Religious building:** a quest tied to the local religion.

A possible third sidequest is opening the shop, which is otherwise closed to customers.

A sidequest can involve a spell scroll, which works only once.

## Game systems

### Inventory

Holds the items the player collects and uses to solve quests.

### Spells

Spells have their own inventory, separate from items. How a spell was learned decides how often it can be used:

| Learned from | Uses |
| --- | --- |
| A book in the library | Multiple |
| A scroll, for example for a sidequest | One |

### Thought bubble hints

The apprentice’s thoughts hint at what to do when the game doesn’t say outright. The main example is where to find the potion ingredients.

### Creatures

Three kinds of creature live in the witch’s house:

- **Crawlers:** spider-like creatures that crawl around.
- **Helpers:** creatures that help the apprentice.
- **Hiders:** creatures busy with something of their own, which hide when the player comes near. The cat-like ones live only in the house; the garden, town and forest have their own animals and forest creatures.

## Paths and endings

The game has multiple paths and endings, probably decided by a combination of factors. The ghost is the first confirmed choice: banish it or befriend it.

The witch comes back once a specific task is done. This is probably the ingredients task, but it isn’t final.

## Draft content in the playable version

These details fill the open gaps so the game can be played from start to finish. All of them can change.

### Tasks and solutions

| Task | Ways to solve it |
| --- | --- |
| Reach the tea on the kitchen dresser | Step stool from the shop, or the Fetch scroll |
| Ghost | Bring it hot tea, or cast Farewell |
| Silver thyme | Buy it from Wenna at the market for one coin |
| River salt | Pay Dob one coin, or give him hot tea |
| Moonpetal | Grows in the forest and opens only in the dark: cast Dusk, or use the moon lamp |
| Garden | Fill the watering can at the bathtub, or read the Rain scroll |
| Finish | Leave the ingredients on the kitchen table, or brew the potion first in the shop cauldron |

### Sidequests

- **Mr Hobbin, the neighbour:** his cat Pickle is stuck up a tree in the forest. The reward is a coin.
- **Shrine of the Patient Moon:** set three moon stones in the right order for Sister Ilva. The clue is carved on the old stones in the forest glade, and the apprentice never says the answer. The reward is either a Rain scroll or a moon lamp.
- **The shop:** open it against the letter’s wishes and help three customers. For each one, the player picks a bottle in a close-up of the shelves or brews a potion in a close-up of the cauldron. Each customer pays a coin.

The market has seven stalls. Only Wenna’s herbs and Dob’s salt are needed for the main story.

| Stall | What happens there |
| --- | --- |
| Bram, pies and buns | Sells one honey bun, which a mouse will trade for |
| Madame Oriel, curiosities | Sidequest: get a feather from the owl. Reward: a snow globe for the apprentice’s room |
| Thessa, cloth | Sidequest: take a parcel to Sister Ilva. Reward: a red scarf the apprentice wears |
| Fen, clockwork | Sidequest: find a missing gear. Reward: a coin and a clockwork beetle |
| Old Nettie, fortunes | Tells short fortunes; no quest |

### Endings

Putting the ingredients or the potion on the kitchen table brings Orsolwyn home. The first ending that fits is used.

| Ending | What it needs |
| --- | --- |
| The Great Apprentice | Potion brewed well, ghost befriended, garden watered, cat home, shrine lit |
| Purple smoke | Potion brewed badly |
| The heart of the house | Ghost befriended, cat home, shrine lit |
| Her second-best hat | Potion brewed well, garden watered |
| Open for business | All three shop customers helped |
| Everything on the list | Ghost banished, garden watered |
| Good enough | Anything else |

## Still undecided

### Decide first

1. **Endings:** how many are there, and which choices count besides the ghost?
2. **The witch’s return:** does finishing the ingredients task bring her back?
3. **Characters:** what is the apprentice called, and what are she and the witch like?

### Can wait

- What the local religion believes, and its sidequest
- The neighbour and their sidequest
- What goes into the Moonwake Draught, what it does, and whether the apprentice brews it herself
- How the player pays at the market
- What happens in the witch’s room and the bathroom
- How watering the garden becomes a puzzle

* Whether opening the shop becomes a sidequest
* Final art style
* Computer and phone versions
