extends SceneTree
## Replays the browser version's games and compares every answer. First: node tests/rules-trace.js
## Then: godot --headless --path godot --script check_rules.gd
const Rules := preload("res://rules.gd")
var g: Rules
var bad := 0
func same(a, b) -> bool:
	if a is Array and b is Array:
		return a.size() == b.size() and range(a.size()).all(func(i): return same(a[i], b[i]))
	if a is Dictionary and b is Dictionary:
		return a.size() == b.size() and a.keys().all(func(k): return b.has(k) and same(a[k], b[k]))
	if (a is float or a is int) and (b is float or b is int):
		return is_equal_approx(a, b)
	return typeof(a) == typeof(b) and a == b
func run(q, picks: Array) -> void:
	q = q.duplicate() if q else []
	picks = picks.duplicate()
	while q:
		var a: Array = q.pop_front()
		match a[0]:
			"if": q = (a[2] if g.holds(a[1]) else (a[3] if a.size() > 3 else [])) + q
			"choose": q = a[2][int(picks.pop_front())][1] + q
			"finale": if g.finale() != picks.pop_front(): bad += 1
			_: g.apply(a)
func _init() -> void:
	var story := Rules.read_story()
	var games: Array = JSON.parse_string(FileAccess.get_file_as_string("res://../tests/out/rules-trace.json"))
	var steps := 0
	for game in games:
		g = Rules.new(story)
		run(story.intro, [])
		for st in game:
			var want = JSON.parse_string(st[3])
			var got
			match st[0]:
				"use": got = [g.use(st[1], st[2]), want[1]]; run(got[0], want[1])
				"combine": got = g.combine(st[1], st[2]); run(got, [])
				"self": got = [g.use_on_self(st[1]), want[1]]; run(got[0], want[1])
				"hint": got = g.hint()
				"bottle": g.s.items.append(st[1])
				"return": g.s.items = g.s.items.filter(func(i): return i != st[1])
				"brew":
					g.pot.hot = "hot" in st[2]; g.pot.hum = "hum" in st[2]
					for x in st[1].split(","):
						if x == "stir": g.pot.in.append(x)
						else: g.pot_add(x)
					if want == "tipped": g.pot_tip(); got = want
					else: got = g.pot_bottle()
			var flags: Array = g.s.flags.keys(); flags.sort()
			steps += 1
			if not same(got, want) or not same([g.s.coins, g.s.dials, g.s.room, flags, g.s.items, g.s.spells], JSON.parse_string(st[4])):
				bad += 1
				if bad < 6: print("DIFFERENT ", st.slice(0, 3), "\n  got  ", got, " ", g.s, "\n  want ", st[3], " ", st[4])
				break
	print("OK " if bad == 0 else "FAILED ", steps, " steps compared, ", bad, " different")
	quit(1 if bad else 0)
