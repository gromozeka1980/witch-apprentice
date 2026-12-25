extends CanvasLayer
## The screens that open when she looks closely: shop shelves, brewing, old stones.
## The old close-ups were 200 x 120, here one of those points is Z pixels.

signal done
const Z := 8.0
const Stage := preload("res://stage.gd")
const COLORS := {"honey": Color("e0a030"), "mint": Color("6fc090"), "pepper": Color("d8402c"), "dandelion": Color("f0d040"), "yawn": Color("a8a0c0"), "milk": Color("f0ece0"), "newt": Color("5f7f5a"), "shroom": Color("c86a5a"), "salt": Color("f4f0ff"), "thyme": Color("a8c8c0"), "petal": Color("dfe4ff")}
var rules
var ui
var sound
var view := ""
var board: Control               ## the picture, everything is drawn on it
var over: Node2D
var text: Label
var foot: HBoxContainer
var note := ""
var sel := ""
var hover := ""
var swirl := 0.0
var clock := 0.0
var liquid := Color("2f5f66")
var flames: CPUParticles2D

func open(which: String) -> void:
	view = which; note = ""; sel = ""; hover = ""; swirl = 0.0
	var back := ColorRect.new()
	back.color = Color(.08, .05, .09); back.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(back)
	board = TextureRect.new()
	board.texture = load("res://art/close/%s.webp" % which)
	board.position = Vector2(160, 0)
	board.gui_input.connect(_input_on_board)
	board.mouse_exited.connect(func(): hover = "")
	back.add_child(board)
	over = Node2D.new()
	over.draw.connect(_draw_over)
	board.add_child(over)
	var strip := PanelContainer.new()
	strip.add_theme_stylebox_override("panel", ui.box(Color(.14, .08, .14, .96), 0, 10, 40))
	strip.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
	strip.offset_top = -148
	var v := VBoxContainer.new()
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 8)
	text = Label.new()
	ui.style(text, 27, ui.PAPER)
	text.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	foot = HBoxContainer.new()
	foot.alignment = BoxContainer.ALIGNMENT_CENTER
	foot.add_theme_constant_override("separation", 12)
	v.add_child(text); v.add_child(foot); strip.add_child(v); back.add_child(strip)
	if which == "brew":
		flames = Stage.bits({"amount": 70, "lifetime": .8, "emission_shape": CPUParticles2D.EMISSION_SHAPE_RECTANGLE, "emission_rect_extents": Vector2(270, 8), "direction": Vector2(0, -1), "spread": 8.0, "gravity": Vector2(0, -160), "initial_velocity_min": 30.0, "initial_velocity_max": 110.0, "scale_amount_min": 1.2, "scale_amount_max": 2.8}, [Color(1, .9, .4, 0), Color(1, .72, .25, .5), Color(1, .3, .08, 0)])
		flames.position = Vector2(100, 112) * Z
		board.add_child(flames)
	back.modulate.a = 0
	create_tween().tween_property(back, "modulate:a", 1.0, .25)
	refresh()

func close() -> void:
	if view == "brew":
		rules.pot_tip()
	view = ""
	for c in get_children():
		c.queue_free()
	done.emit()

func spots() -> Array:
	var out := []
	match view:
		"shelf":
			var ids: Array = rules.story.potions.keys().filter(func(p): return p != "murky")
			for i in ids.size():
				out.append([ids[i], Rect2(4 + (i % 5) * 39, 12 if i < 5 else 68, 36, 44)])
		"brew":
			var ids: Array = rules.story.ingredients.keys()
			for i in ids.size():
				out.append([ids[i], Rect2(3 + i * 24.5, 4, 23, 31)])
			var mine: Array = rules.SPECIAL.filter(func(i): return rules.holds("has:" + i))
			for i in mine.size():
				out.append([mine[i], Rect2(160, 40 + i * 21.5, 34, 23)])
			out.append(["pot", Rect2(54, 46, 92, 60)])
		"stones":
			out = [["a", Rect2(12, 28, 46, 80)], ["b", Rect2(70, 12, 56, 96)], ["c", Rect2(140, 32, 48, 76)]]
	return out

func _input_on_board(e: InputEvent) -> void:
	if e is InputEventMouse:
		hover = ""
		for s in spots():
			if Rect2(s[1].position * Z, s[1].size * Z).has_point(e.position):
				hover = s[0]
		board.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if hover else Control.CURSOR_ARROW
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		tap(hover)

func tap(id: String) -> void:
	note = ""
	match view:
		"brew":
			if id == "pot": stir(); return
			if id and sel == id: add(id); return
			sel = id
		"stones":
			sel = id
			note = {"a": "The carving is worn, but still sharp at the tips.", "b": "This is the tallest one. Moss on one side, moon on the other.", "c": "Somebody has left a flower here. Not very long ago."}.get(id, "")
		_:
			sel = id
	refresh()

func name_of(id: String) -> String:
	return tr(rules.story.items[id].name if rules.story.items.has(id) else rules.story.ingredients[id])

func buttons(list: Array) -> void:
	for c in foot.get_children():
		foot.remove_child(c)
		c.queue_free()
	for b in list:
		if b:
			foot.add_child(ui.button(b[0], b[1], 25))

func refresh() -> void:
	match view:
		"shelf":
			var open_: bool = rules.holds("shopopen") and not rules.holds("shopdone")
			var empty: bool = sel == rules.story.emptyBottle
			var has: bool = sel != "" and rules.holds("has:" + sel)
			if note: text.text = note
			elif sel == "": text.text = "Rows of little bottles, each with its own label. They’ve stopped whispering."
			elif has: text.text = tr("%s. %s It’s in my satchel.") % [name_of(sel), tr(rules.story.items[sel].about)]
			else:
				text.text = tr("%s. %s The label says %s") % [name_of(sel), tr(rules.story.items[sel].about), tr(rules.story.potions[sel])]
				if empty: text.text += tr(" There’s only a drop left. Someone will have to make more.")
				elif not open_: text.text += tr(" I shouldn’t take any without a customer.")
			var id := sel
			buttons([
				["Take it", func(): rules.s.items.append(id); sound.play("pick"); refresh()] if id and open_ and not empty and not has else null,
				["Put it back", func(): rules.s.items = rules.s.items.filter(func(i): return i != id); sound.play("click"); refresh()] if id and has and not empty else null,
				["Step back", close]])
		"brew":
			var p: Dictionary = rules.pot
			var inside: String = ", ".join(p.in.map(func(i): return tr("stir") if i == "stir" else name_of(i).to_lower()))
			var special: bool = p.in.any(func(i): return i in rules.SPECIAL)
			var so_far := tr("So far: %s.") % inside if inside else ""
			if note: text.text = note
			elif sel: text.text = tr("%s. Tap it again to add it. %s") % [name_of(sel), so_far]
			else: text.text = so_far if so_far else "The water’s warm. Pick something from the jars."
			var id := sel
			buttons([
				[tr("Add %s") % name_of(id).to_lower(), func(): add(id)] if id else null,
				["Stir", stir],
				["Fire: high" if p.hot else "Fire: low", func(): rules.pot.hot = not rules.pot.hot; sound.play("click"); note = ""; refresh()],
				["Bottle it", bottle],
				["Recipes", _recipes],
				["Hum a little", func(): rules.pot.hum = true; sound.play("friend"); note = "Hm hm hmmm... oh. It’s humming back."; refresh()] if special and not p.hum else null,
				["Tip it out", func(): rules.pot_tip(); note = "I fished the potion ingredients back out. They seem fine." if special else "All gone. Fresh water."; sound.play("pour"); sel = ""; refresh()] if p.in.size() else null,
				["Step back", close]])
		"stones":
			text.text = note if note else "Three stones, leaning together like old friends. Someone carved them a very long time ago."
			buttons([["Step back", close]])

func _recipes() -> void:
	var pg: Dictionary = rules.story.pages.brewbook
	ui.open_page(pg.title, pg.lines.filter(func(l): return rules.holds(l.get("if"))).map(func(l): return [l.text, ""]), [["Back to the pot", func(): pass]])

func add(id: String) -> void:
	if rules.pot.in.size() >= 21:
		note = "It’s full to the brim."
		refresh()
		return
	rules.pot_add(id)
	sound.play("pour", randf_range(.9, 1.15))
	var from := Vector2(100, 60)
	for s in spots():
		if s[0] == id: from = s[1].get_center()
	var drop := Sprite2D.new()
	if id in rules.SPECIAL:
		drop.texture = Stage.art("things/%s.png" % id)
		drop.scale = Vector2.ONE * .5
		sel = ""
	else:
		drop.texture = Stage.glow(COLORS[id], 90)
	board.add_child(drop)
	var t := drop.create_tween()
	t.tween_method(func(k: float): drop.position = (from.lerp(Vector2(100, 55), k) - Vector2(0, sin(k * PI) * 16)) * Z, 0.0, 1.0, .5)
	t.tween_callback(drop.queue_free)
	note = ""
	refresh()

func stir() -> void:
	if rules.pot.in.size() >= 21:
		return
	rules.pot.in.append("stir")
	swirl = 1.0
	sound.play("pour", .7, -6)
	note = ""
	refresh()

func bottle() -> void:
	var made: String = rules.pot_bottle()
	sel = ""
	match made:
		"empty": note = "That would just be warm water in a bottle."
		"unfinished": note = "It isn’t finished. I’m not wasting those ingredients."
		"draught": note = "It’s glowing. I made that! The Moonwake Draught should go on the kitchen table, where she’ll see it."
		"oddbrew": note = "It’s purple. The recipe didn’t say purple. I’ll put it on the kitchen table and look innocent."
		"murky": note = "It’s brown, and it’s blinking. That isn’t in the book."
		_: note = tr("%s! It even smells right.") % name_of(made)
	if not made in ["empty", "unfinished"]:
		sound.play("gone" if made == "murky" else "spell")
		var s := Sprite2D.new()
		s.texture = Stage.art("things/%s.png" % made)
		s.position = Vector2(100, 50) * Z
		board.add_child(s)
		var t := s.create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		t.tween_property(s, "position:y", 250.0, .7)
		t.parallel().tween_property(s, "scale", Vector2.ONE * 1.5, .7).from(Vector2.ONE * .2)
		t.tween_interval(1.6)
		t.tween_property(s, "modulate:a", 0.0, .4)
		t.tween_callback(s.queue_free)
	refresh()

func _process(dt: float) -> void:
	if view == "":
		return
	clock += dt
	swirl = maxf(0, swirl - dt)
	if view == "brew":
		var things: Array = rules.pot.in.filter(func(i): return i != "stir")
		var want: Color = Color("a04ac0") if rules.pot.hum else COLORS[things[-1]] if things else Color("2f5f66")
		liquid = liquid.lerp(want, 1 - exp(-dt * 4))
		flames.modulate = Color(1, 1, 1, 1.0 if rules.pot.hot else .6)
		flames.speed_scale = 1.7 if rules.pot.hot else .8
		flames.scale = Vector2(1, 1.5 if rules.pot.hot else .7)
	over.queue_redraw()

func ellipse(at: Vector2, r: Vector2, c: Color) -> void:
	var p := PackedVector2Array()
	for i in 40:
		p.append((at + Vector2(cos(i * TAU / 40), sin(i * TAU / 40)) * r) * Z)
	over.draw_colored_polygon(p, c)

func thing(path: String, foot_at: Vector2, tall: float, c := Color.WHITE) -> void:
	var t: Texture2D = Stage.art("things/%s.png" % path)
	var s := Vector2(t.get_width() * tall / t.get_height(), tall) * Z
	over.draw_texture_rect(t, Rect2(foot_at * Z - Vector2(s.x / 2, s.y), s), false, c)

func _draw_over() -> void:
	match view:
		"shelf":
			for s in spots():
				var at := Vector2(s[1].get_center().x, 54.5 if s[1].position.y < 40 else 109.5)
				ellipse(at - Vector2(0, .6), Vector2(11, 1.4), Color(.05, .02, .06, .5))
				if not rules.holds("has:" + s[0]):
					thing("frog_empty" if s[0] == rules.story.emptyBottle else s[0], at, 38 + (1.5 if s[0] in [sel, hover] else 0.0), Color(1.12, 1.1, 1.05) if s[0] in [sel, hover] else Color(.92, .86, .86))
		"brew":
			ellipse(Vector2(99, 56), Vector2(36.5, 5), Color(liquid, .82))
			ellipse(Vector2(94, 54), Vector2(16, 1.6), Color(1, 1, 1, .13))
			if swirl > 0:
				for k in 3:
					var pts := PackedVector2Array()
					for i in 14:
						var a := clock * 9 + k * TAU / 3 + i * .13
						pts.append((Vector2(99, 56) + Vector2(cos(a) * 26, sin(a) * 3.4)) * Z)
					over.draw_polyline(pts, Color(1, 1, 1, .4 * swirl), 7, true)
			var n := 9 if rules.pot.hot else 4
			for i in n:
				var k := fmod(clock * (1.2 if rules.pot.hot else .5) + i * .37, 1.0)
				ellipse(Vector2(74 + (i * 29) % 54, 56 - k * 2.4), Vector2(1, .75) * (.6 + k * 1.8), Color(1, 1, 1, .32 * (1 - k)))
			for s in spots():
				if s[0] in rules.SPECIAL:
					thing(s[0], Vector2(s[1].get_center().x, s[1].end.y), 19)
			for i in rules.pot.in.size():       # what has gone in so far
				var id: String = rules.pot.in[i]
				var at := Vector2(7 + (i % 7) * 6.5, 113 - i / 7 * 6.5)
				ellipse(at, Vector2(2.7, 2.7), Color(.1, .05, .1, .9))
				ellipse(at, Vector2(2.1, 2.1), Color("c08a56") if id == "stir" else COLORS[id])
				if id == "stir": ellipse(at, Vector2(.9, .9), Color(.1, .05, .1))
		"stones":
			for i in 14:
				var s := clock * .4 + i * 2.0
				ellipse(Vector2(fmod(i * 41 + sin(s) * 9 + 200, 200), 30 + (i * 23) % 70 + cos(s * 1.3) * 3), Vector2(.45, .45), Color(1, .93, .5, .5 + .5 * sin(s * 4 + i)))
	for s in spots():
		if s[0] in [hover, sel] and view != "shelf":
			var r := Rect2(s[1].position * Z, s[1].size * Z)
			var c := Color(1, .91, .65, .95 if s[0] == sel else .7)
			for q in [[r.position, 1, 1], [Vector2(r.end.x, r.position.y), -1, 1], [Vector2(r.position.x, r.end.y), 1, -1], [r.end, -1, -1]]:
				over.draw_polyline(PackedVector2Array([q[0] + Vector2(q[1] * 26, 0), q[0], q[0] + Vector2(0, q[2] * 26)]), c, 5, true)
