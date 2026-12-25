extends SceneTree
## Plays the story on the real screen: walks, clicks, reads, chooses, brews. First: node tests/routes.js
## Then: godot --path godot --script check_game.gd -- grand purple      (no names = all ten routes)
## Add  ru  to play in Russian; every text still in English is then a problem.
## Add a folder name with a slash to get pictures of every step:  -- grand C:/somewhere/
var g
var errors := []
var shots := ""
var name_ := ""
var seen := {}
func _initialize() -> void: go.call_deferred()
func bad(what: String) -> void:
	errors.append(name_ + ": " + what)
	print("PROBLEM ", errors[-1])
func press(prefix: String) -> bool:
	for b in (g.ui.page if g.ui.page else g.closeup).find_children("*", "Button", true, false):
		if b.text.begins_with(prefix) and not b.is_queued_for_deletion():
			b.pressed.emit()
			return true
	return false
func still_english() -> void:
	if TranslationServer.get_locale() != "ru": return
	var latin := RegEx.create_from_string("[A-Za-z]")
	for part in [g.ui, g.closeup]:
		for n in part.find_children("*", "Label", true, false) + part.find_children("*", "Button", true, false):
			if n.is_visible_in_tree() and latin.search(n.atr(n.text)) and not seen.has("en" + n.text):
				seen["en" + n.text] = true
				bad("not Russian: " + n.text)
## Reads everything until she is free again. Returns "end" at an ending.
func settle(picks: Array) -> String:
	for i in 3000:
		await process_frame
		still_english()
		if g.waiting == "ending":
			if not press("Next"): return "end"
		elif g.waiting == "zoom": return "zoom"
		elif g.waiting == "page" and g.ui.page:
			if not press("Close"):
				if picks.is_empty():
					bad("unexpected question"); return "stuck"
				var want: String = picks.pop_front()
				if not press(want): bad("no button " + want)
		elif g.ui.bubble.visible:
			g.ui.finish_typing()
			g.ui.place(g.on_screen(g.stage.mouth(g.speaker)))
			await process_frame
			if not Rect2(0, 0, 1920, 1080).encloses(g.ui.bubble.get_rect()): bad("bubble outside: " + g.ui.words.text)
			if shots and not seen.has(g.ui.words.text) and g.ui.who.text != "":
				seen[g.ui.words.text] = true
			g.busy()
		elif g.waiting == "" and is_nan(g.girl.target) and g.queue.is_empty() and not g.then.is_valid(): return ""
	bad("stuck, waiting for " + g.waiting)
	return "stuck"
func play(steps: Array) -> String:
	g.begin(null); g.scene = ""; g.ui.close_page(); g.run(g.story.intro)
	await settle([])
	var end := ""
	var n := 0
	for st in steps:
		n += 1
		if st[0] == "#":
			var kv: PackedStringArray = st.substr(1).split(":")
			if kv[0] == "take":
				g.rules.s.items.append(kv[1])           # the shelf is tried below, with real buttons
			else:
				g.closeup.open("brew"); g.waiting = "zoom"
				var q := kv[1].split(",")
				if (q[0] == "high") != g.rules.pot.hot: press("Fire")
				for i in q.slice(1):
					if i == "stir": press("Stir")
					elif i == "hum": press("Hum")
					else: g.closeup.tap(i); g.closeup.tap(i)
				still_english()
				if shots: await create_timer(.7).timeout; snap("%02d_brew" % n)
				press("Bottle it")
				still_english()
				if not g.rules.holds("has:" + kv[0]): bad("did not brew " + kv[0])
				if shots: await create_timer(.9).timeout; snap("%02d_bottle" % n)
				press("Step back")
				await settle([])
			g.bags()
			continue
		var picks := Array(st.split("|"))
		var head: PackedStringArray = picks.pop_front().split("<")
		if "+" in head[0]:
			for i in head[0].split("+"): g.ui.bag.get_node("slot_" + i).pressed.emit()
			await settle([])
			continue
		var spot = null
		for s in g.rules.spots():
			if s.id == head[0]: spot = s
		if not spot:
			bad("no spot " + st + " in " + g.rules.s.room); return "stuck"
		if head.size() > 1:
			if not g.ui.bag.has_node("slot_" + head[1]):
				bad("not in the satchel: " + st); return "stuck"
			g.ui.bag.get_node("slot_" + head[1]).pressed.emit()
			if g.ui.page and not press("Use it on") and not press("Give"): bad("cannot hold " + head[1])
			await process_frame
		# click where only this spot is
		var at := Vector2.INF
		for k in 81:
			var p := Vector2(spot.x + spot.w * (.5 + (k % 9 - 4) * .11 * (-1 if k % 2 else 1)), spot.y + spot.h * (.5 + (k / 9 - 4) * .11)) * 6
			var f = g.find(p)
			if f and f.id == spot.id and (at == Vector2.INF or p.distance_to(Vector2(spot.x + spot.w / 2, spot.y + spot.h / 2) * 6) < at.distance_to(Vector2(spot.x + spot.w / 2, spot.y + spot.h / 2) * 6)): at = p
		if at == Vector2.INF: bad("cannot be clicked: " + st); return "stuck"
		if shots and head[0] in ["ghost", "petal", "m3", "wenna", "dob", "beds", "stove", "hobbin", "witch", "nettie", "baker", "pim", "cat", "tub", "table"]:
			g.hurry = 1.0; g.girl.speed = 1500; g.click(at)
			while g.waiting != "bubble" and g.waiting != "ending" and g.waiting != "page": await process_frame
			await create_timer(.75).timeout; snap("%02d_%s" % [n, head[0]])
			g.hurry = 40.0; g.girl.speed = 60000
		else:
			g.click(at)
		var r: String = await settle(picks)
		if r == "zoom":
			if shots: await create_timer(.5).timeout; snap("%02d_zoom" % n)
			if head[0] == "potions": g.closeup.tap("lion"); still_english(); press("Take it"); still_english(); press("Put it back")
			press("Step back")
			r = await settle(picks)
		if r == "stuck": return r
		if r == "end":
			end = g.scene
			if shots: await create_timer(1.2).timeout; snap("%02d_end" % n)
			press("Keep")
			await settle([])
			for k in 3: await process_frame
			if not g.ui.bag.visible: bad("satchel missing after the ending")
	return end
func snap(what: String) -> void:
	root.get_texture().get_image().save_png("%s%s_%s.png" % [shots, name_, what])
func go() -> void:
	g = load("res://game.tscn").instantiate()
	g.keep = false; root.add_child(g); current_scene = g
	g.hurry = 40.0; g.girl.speed = 60000.0; g.sound.on = false
	var routes: Array = JSON.parse_string(FileAccess.get_file_as_string("res://../tests/out/routes.json"))
	var want := Array(OS.get_cmdline_user_args())
	g.speak_language("ru" if "ru" in want else "en")
	want.erase("ru")
	for w in want.duplicate():
		if w.ends_with("/"): shots = w; want.erase(w)
	var wrong := 0
	for i in range(0, routes.size(), 2):
		if want and not routes[i] in want: continue
		name_ = routes[i]
		var end: String = await play(routes[i + 1])
		var expect: String = "enough" if name_ == "other" else "" if name_ in ["rain", "stalls"] else name_
		if end != expect: wrong += 1
		print("%-7s ending: %-7s coins %d  spells %s" % [name_, end, g.rules.s.coins, g.rules.s.spells.keys()])
	print("OK" if wrong == 0 and errors.is_empty() else "FAILED", "  problems: ", errors.size(), "  wrong endings: ", wrong)
	quit(1 if wrong or errors else 0)
