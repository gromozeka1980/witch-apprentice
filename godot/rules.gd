extends RefCounted
## The rules of the game: a line-by-line copy of game/engine.js. No drawing here.
## tests/rules-trace.js + check_rules.gd prove that both give the same answers.

const SPECIAL := ["salt", "thyme", "petal"]
var story: Dictionary
var s: Dictionary                ## everything that gets saved
var turn := 0
var told := {}
var pot := {"in": [], "hot": false, "hum": false}

static func read_story() -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string("res://data/story.json"))

func _init(from_story: Dictionary, saved = null) -> void:
	story = from_story
	s = saved if saved else {"coins": 0, "dials": {}, "room": story.start.room, "x": story.start.x, "flags": {}, "items": [], "spells": {}}
	for d in story.dials:
		s.dials[d] = int(s.dials.get(d, story.dials[d]))
	# the next customer is never lost if the game closes in between
	for pair in [["shopopen", "next1"], ["cust1", "next2"], ["cust2", "next3"]]:
		if s.flags.has(pair[0]):
			s.flags[pair[1]] = true

func holds(cond) -> bool:
	if cond == null:
		return true
	if cond is Array:
		return cond.all(holds)
	if cond.begins_with("!"):
		return not holds(cond.substr(1))
	if "=" in cond:
		var d: PackedStringArray = cond.split("=")
		return s.dials[d[0]] == int(d[1])
	if cond == "has:coin":
		return s.coins > 0
	if cond.begins_with("has:"):
		return cond.substr(4) in s.items
	if cond.begins_with("in:"):
		return s.room == cond.substr(3)
	if cond.begins_with("knows:"):
		return s.spells.has(cond.substr(6))
	return s.flags.has(cond)

func room() -> Dictionary:
	return story.rooms[s.room]

func spots() -> Array:
	return room().spots.filter(func(p): return holds(p.get("if")))

func pick(rules):
	for r in rules if rules else []:
		if holds(r.get("if")):
			return r.do
	return null

## What happens when a spot is used. "using" is an item, a spell or "".
func use(spot_id: String, using := "") -> Array:
	for spot in spots():
		if spot.id != spot_id:
			continue
		var plain = pick(spot.get("click"))
		if plain == null:
			plain = []
		if using == "" or plain.any(func(a): return a[0] == "go"):
			return plain         # doors still work with something in hand
		if story.items.has(using):
			var items: Dictionary = spot.get("items", {})
			var got = pick(items.get(using, items.get("potion") if story.potions.has(using) else null))
			return got if got != null else [["think", "That doesn’t do anything here."]]
		var cast = pick(spot.get("spells", {}).get(using))
		return cast if cast != null else [["think", story.spells[using].miss]]
	return []

func use_on_self(item: String):
	return pick(story.items[item].get("self", {}).get("rules"))

func combine(a: String, b: String) -> Array:
	var pair := [a, b]
	pair.sort()
	return story.combine.get("+".join(pair), [["think", "Those two don’t go together."]])

## Hints come in groups, one per task. Each call moves on to the next task that still needs doing.
func hint() -> String:
	var fits := []
	for group in story.hints:
		for h in group:
			if holds(h.get("if")):
				if h.get("text"):
					fits.append(h)
				break
	if fits.is_empty():
		return story.noHint
	var h: Dictionary = fits[0]
	if not h.get("first"):
		h = fits[turn % fits.size()]
		turn += 1
	if h.text is String:
		return h.text
	var key: String = h.text[0]
	var n: int = told.get(key, 0)
	told[key] = n + 1
	return h.text[mini(n, h.text.size() - 1)]

# ---- brewing: the pot remembers each step, and bottling compares them with the recipes ----
func pot_add(id: String) -> void:
	if id in SPECIAL:
		apply(["take", id])
	pot.in.append(id)

func pot_tip() -> void:
	for i in pot.in:
		if i in SPECIAL:
			apply(["give", i])
	pot = {"in": [], "hot": pot.hot, "hum": false}

func pot_bottle() -> String:
	var moon: int = pot.in.filter(func(i): return i in SPECIAL).size()
	if pot.in.all(func(i): return i == "stir"):
		return "empty"
	if moon and moon < 3:
		return "unfinished"
	var made := "oddbrew" if moon else "murky"
	for id in story.recipes:
		if story.recipes[id].steps == pot.in and story.recipes[id].hot == pot.hot and not pot.hum:
			made = id
			break
	apply(["give", made])
	if made in ["draught", "oddbrew"]:
		apply(["set", made])
	pot = {"in": [], "hot": pot.hot, "hum": false}
	return made

func finale() -> String:
	for e in story.finale:
		if holds(e.get("if")):
			return e.id
	return ""

## Carries out one action's effect on the game state.
func apply(action: Array) -> void:
	var a = action[1] if action.size() > 1 else null
	var b = action[2] if action.size() > 2 else null
	match action[0]:
		"set":
			s.flags[a] = true
		"give":
			if a == "coin":
				s.coins += 1
			elif not a in s.items:
				s.items.append(a)
		"take":
			if a == "coin":
				s.coins -= 1
			else:
				s.items = s.items.filter(func(i): return i != a)
		"cycle":
			s.dials[a] = (s.dials[a] + 1) % int(b)
		"learn":
			s.spells[a] = b
		"spend":
			if s.spells.get(a) != null:
				s.spells[a] -= 1
				if s.spells[a] <= 0:
					s.spells.erase(a)
		"go":
			s.room = a
			s.x = b
