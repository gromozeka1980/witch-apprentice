extends Node2D
## The whole game: listens to clicks, asks the rules what happens and lets stage, ui and sound show it.
## Story and words live in game/story.js, town.js and endings.js (then: node tools/export-story.js).

const Rules := preload("res://rules.gd")
const K := 6.0
const SAVE := "user://save.json"
const FOUND := "user://endings.json"
const SETTINGS := "user://settings.json"
## where she stands so that she does not hide what she is doing (otherwise the place from the story)
const BESIDE := {"kitchen/tin": 247, "kitchen/stove": 141, "shop/cauldron": 219, "neighbour/fire": 112, "library/moss": 210, "attic/teatable": 180}

@onready var stage := $Stage
@onready var ui := $UI
@onready var closeup := $Closeup
@onready var sound := $Sound
var story: Dictionary
var moods: Dictionary            ## which of her lines go with which face
var rules
var girl: Node2D
var queue := []                  ## story actions still to happen
var waiting := ""                ## "", bubble, page, pause, zoom, ending, title
var using := ""                  ## item or spell in hand
var then := Callable()           ## what to do when she arrives
var walking := false
var idle := 0.0
var last_hint := ""
var looking := 0.0               ## seconds left of showing every spot
var scene := ""                  ## "title", an ending, or ""
var ending_step := 0
var speaker := ""                ## whose bubble is on the screen
var keep := true                 ## tests switch saving off
var hurry := 1.0                 ## tests make pauses shorter

func _ready() -> void:
	story = Rules.read_story()
	moods = JSON.parse_string(FileAccess.get_file_as_string("res://data/moods.json"))
	var russian := Translation.new()
	russian.locale = "ru"
	var words: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/ru.json"))
	for w in words:
		russian.add_message(w, words[w].replace("-", "-\u2060"))   # never break a line inside «кто-то»
	TranslationServer.add_translation(russian)
	var settings = read(SETTINGS)
	speak_language(settings.language if settings is Dictionary and settings.get("language") in ["en", "ru"] else ("ru" if OS.get_locale_language() == "ru" else "en"))
	girl = stage.girl
	closeup.rules = null
	closeup.ui = ui
	closeup.sound = sound
	closeup.done.connect(func(): save(); next())
	ui.slot_pressed.connect(press_slot)
	ui.button_pressed.connect(press_button)
	girl.arrived.connect(_arrived)
	stage.get_node("Marks").draw.connect(_draw_marks)
	var saved = read(SAVE)
	if not (saved is Dictionary and saved.has("room") and story.rooms.has(saved.room)):
		saved = null
	begin(saved)
	title(saved != null and saved.flags.has("awake"))

# ---- saving ----
func read(path: String):
	return JSON.parse_string(FileAccess.get_file_as_string(path)) if keep and FileAccess.file_exists(path) else null
func write(path: String, what) -> void:
	if keep:
		var f := FileAccess.open(path, FileAccess.WRITE)
		if f:
			f.store_string(JSON.stringify(what))
## Buttons and labels translate themselves when their whole text is in data/ru.json; the rest uses tr().
func speak_language(l: String) -> void:
	TranslationServer.set_locale(l)

func save() -> void:
	rules.s.x = girl.position.x / K
	write(SAVE, rules.s)

func begin(saved) -> void:
	rules = Rules.new(story, saved)
	stage.rules = rules
	closeup.rules = rules
	queue = []; waiting = ""; using = ""; then = Callable(); scene = ""
	ui.quiet()
	stage.enter(rules.s.room, rules.s.x)
	bags()

func title(can_continue: bool) -> void:
	waiting = "title"; scene = "title"
	var b := [["Start", start_again]]
	if can_continue:
		b = [["Continue", func(): fade(func(): ui.close_page(); scene = ""; waiting = ""; bags())], ["Start again", start_again]]
	ui.open_picture("res://art/title.webp", "The Witch’s\nApprentice", "", "", b, true)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 14)
	for l in [["en", "English"], ["ru", "Русский"]]:
		var pick: Button = ui.button(l[1], func():
			speak_language(l[0])
			write(SETTINGS, {"language": l[0]})
			sound.play("click")
			title(can_continue), 26)
		pick.modulate.a = 1.0 if TranslationServer.get_locale() == l[0] else 0.6
		row.add_child(pick)
	ui.page.get_child(1).add_child(row)

func start_again() -> void:
	fade(func():
		ui.close_page()
		begin(null)
		write(SAVE, null)
		run(story.intro))

func fade(middle: Callable) -> void:
	waiting = "pause"
	var t := create_tween()
	t.tween_property(ui.curtain, "color:a", 1.0, .35 / hurry)
	t.tween_callback(func(): waiting = ""; middle.call())
	t.tween_property(ui.curtain, "color:a", 0.0, .5 / hurry)

# ---- running story actions one after another ----
func run(actions: Array) -> void:
	queue.append_array(actions)
	if waiting == "":
		next()

func next() -> void:
	waiting = ""
	girl.feel("")
	ui.quiet()
	stage.talking = ""
	while queue:
		var a: Array = queue.pop_front()
		var p = a[1] if a.size() > 1 else null
		var q = a[2] if a.size() > 2 else null
		match a[0]:
			"reach":
				girl.take(p, q)
				pause(.35)
				return
			"if":
				queue = (q if rules.holds(p) else (a[3] if a.size() > 3 else [])) + queue
				continue
			"finale":
				queue.push_front(["end", rules.finale()])
				continue
			"zoom":
				bags(); waiting = "zoom"; closeup.open(p)
				return
			"wait":
				bags(); pause(p)
				return
			"climb":
				create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT).tween_property(stage, "lift", 100.0, .3)
				pause(.35)
				return
			"down":
				create_tween().tween_property(stage, "lift", 0.0, .2)
				continue
			"card":
				bags(); save(); show_page(story.cards[p])
				return
			"go":
				sound.play("door" if not p in ["forest", "glade", "garden", "town", "market"] else "page")
				waiting = "pause"
				var t := create_tween()
				t.tween_property(ui.curtain, "color:a", 1.0, .22 / hurry)
				t.tween_callback(func():
					rules.apply(a)
					stage.enter(p, q)
					save(); bags(); next())
				t.tween_property(ui.curtain, "color:a", 0.0, .35 / hurry)
				return
			"end":
				save(); show_ending(p)
				return
		rules.apply(a)
		match a[0]:
			"think":
				speak("", p); return
			"say":
				speak(p, q); return
			"read":
				show_page(story.pages[p]); return
			"choose":
				ui.open_page(p, [], q.map(func(o): return [o[0], func(): queue = o[1] + queue; next()]))
				waiting = "page"
				return
			"sip":
				girl.drink()
			"sound":
				sound.play(p)
				if p == "spell":
					girl.cast()
					stage.sparks(girl.position + Vector2(130 * girl.facing, -200))
			"give":
				sound.play("pick")
				float_up(p)
			"take":
				if p == "canfull":
					sound.play("pour")
			"spend":
				if p == "rain":
					stage.rain(); sound.play("rain")
		bags()
	bags(); save()

func pause(seconds: float) -> void:
	waiting = "pause"
	await get_tree().create_timer(seconds / hurry).timeout
	if waiting == "pause":
		next()

func speak(who: String, text: String) -> void:
	waiting = "bubble"
	stage.talking = who
	speaker = who
	girl.feel(mood_of(text) if who == "" else "")
	ui.speak(story.speakers[who].name if who else "", text)
	ui.place(on_screen(stage.mouth(who)))

func mood_of(text: String) -> String:
	for m in moods:
		for beginning in moods[m]:
			if text.begins_with(beginning):
				return m
	return ""

## Puts her hand out just before the first thing changes hands.
func reaching(acts: Array, at: Vector2, low: bool) -> Array:
	var before := -1
	for i in acts.size():
		match acts[i][0]:
			"if":
				if i > 0:
					return acts     # the answer may still change on the way
				var way = acts[0][2] if rules.holds(acts[0][1]) else (acts[0][3] if acts[0].size() > 3 else [])
				return reaching(way + acts.slice(1), at, low)
			"set":
				if before < 0: before = i
			"give", "take":
				return acts.slice(0, before if before >= 0 else i) + [["reach", at, low]] + acts.slice(before if before >= 0 else i)
			_:
				before = -1
	return acts

func show_page(pg: Dictionary, extra := []) -> void:
	waiting = "page"
	sound.play("page")
	var lines := []
	for l in pg.lines:
		if rules.holds(l.get("if")):
			lines.append([l.task, "done" if l.has("done") and rules.holds(l.done) else "task"] if l.has("task") else [l.text, ""])
	ui.open_page(pg.title, lines, [["Close", next]] + extra)

## A little picture rises above her head when she gets something.
func float_up(id: String) -> void:
	var path := "res://art/things/%s.png" % id
	var s: Sprite2D = stage.picture("things/" + id if ResourceLoader.exists(path) else "life/" + id, 0, 110)
	s.position = girl.position - Vector2(0, 460)
	s.z_index = 5
	s.material = stage.shine(false)
	stage.place.add_child(s)
	var t := s.create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	t.tween_property(s, "position:y", s.position.y - 100, .9)
	t.tween_interval(.7)
	t.tween_property(s, "modulate:a", 0.0, .35)
	t.tween_callback(s.queue_free)

# ---- endings ----
func show_ending(id: String) -> void:
	var found = read(FOUND)
	found = found if found is Array else []
	if not id in found:
		found.append(id)
	write(FOUND, found)
	scene = id; ending_step = 0; waiting = "ending"; using = ""
	ui.set_meta("found", tr("The end. You have found %d of %d endings.") % [found.size(), story.endings.size()])
	sound.play("friend")
	ending_page()

func ending_page() -> void:
	var e: Dictionary = story.endings[scene]
	var last: bool = ending_step == e.lines.size() - 1
	var b := [["Next", func(): ending_step += 1; sound.play("page"); ending_page()]]
	if last:
		b = [["Keep exploring", func(): fade(func(): ui.close_page(); scene = ""; next())], ["Watch again", func(): ending_step = 0; ending_page()], ["Start again", start_again]]
	ui.open_picture("res://art/endings/%s.webp" % scene, e.title, e.lines[ending_step], ui.get_meta("found") if last else "", b)

# ---- the satchel ----
func about(id: String) -> String:
	var o: Dictionary = story.spells.get(id, story.items.get(id, {}))
	return tr(o.name) + (": " + tr(o.about) if o.has("about") else "")

func bags() -> void:
	if using and not rules.holds(("has:" if story.items.has(using) else "knows:") + using):
		using = ""
	var slots := []
	if rules.s.coins > 0:
		slots.append({"id": "coin", "note": str(int(rules.s.coins)), "tip": tr("Coins")})
	for i in rules.s.items:
		slots.append({"id": i, "note": "", "tip": about(i)})
	if slots and rules.s.spells:
		slots.append({"id": ""})
	for i in rules.s.spells:
		var n = rules.s.spells[i]
		slots.append({"id": i, "note": "" if n == null else str(int(n)), "tip": about(i)})
	ui.fill_bag(slots, using)
	ui.show_held(using)
	girl.scarf = rules.holds("scarf")

## True when the click was needed to go on reading.
func busy() -> bool:
	if waiting == "bubble":
		if ui.words.visible_characters >= 0:
			ui.finish_typing()
		else:
			next()
	return waiting != "" or ui.bubble.visible

func press_slot(id: String) -> void:
	idle = 0
	if waiting != "":
		busy()
		return
	if story.spells.has(id):
		using = "" if using == id else id
		sound.play("click")
		bags()
		return
	if using and story.items.has(using) and using != id:
		var other := using
		using = ""
		run(rules.combine(other, id))
		return
	var item: Dictionary = story.items[id]
	if using == "" and item.has("read"):
		show_page(story.pages[item.read], [["Use it on something", func(): using = id; next()]])
		return
	if using == "" and item.has("self"):
		waiting = "page"
		ui.open_page(item.name, [], [[item["self"].label, func(): queue = rules.use_on_self(id) + queue; next()], [item["self"].other, func(): using = id; next()], ["Not now", next]])
		return
	using = "" if using else id
	sound.play("click")
	bags()

func press_button(id: String) -> void:
	idle = 0
	match id:
		"look":
			looking = 3.5
		"sound":
			sound.on = not sound.on
			ui.bar.get_node("sound").text = "Sound on" if sound.on else "Sound off"
		"hint":
			if waiting == "": run([["think", rules.hint()]])
			else: busy()
		"again":
			if waiting != "": busy()
			else:
				waiting = "page"
				ui.open_page("Start again from the beginning?", [], [["Keep playing", next], ["Start again", start_again]])

# ---- walking and clicking ----
func on_screen(at: Vector2) -> Vector2:
	return stage.get_viewport_transform() * stage.get_global_transform() * at

func find(at: Vector2):
	var m := at / K
	var best = null
	var score := 1e9
	for s in rules.spots():
		if stage.box_of(s.id).has_point(at):
			return s
		var d := Vector2(maxf(maxf(s.x - m.x, 0), m.x - s.x - s.w), maxf(maxf(s.y - m.y, 0), m.y - s.y - s.h)).length()
		if d < 4 and d * 1e5 + s.w * s.h < score:
			score = d * 1e5 + s.w * s.h
			best = s
	return best

func go(x: float, act := Callable()) -> void:
	then = act
	var to := clampf(x, stage.room.min, stage.room.max) * K
	if absf(to - girl.position.x) < 4:
		_arrived()
	else:
		girl.walk_to(to)

func _arrived() -> void:
	var act := then
	then = Callable()
	if act.is_valid():
		act.call()

func activate(spot: Dictionary) -> void:
	var with := using
	go(BESIDE.get(rules.s.room + "/" + spot.id, spot.walk), func():
		var box: Rect2 = stage.box_of(spot.id)
		var middle := box.get_center() if box.has_area() else Vector2(spot.x + spot.w / 2.0, spot.y + spot.h / 2.0) * K
		girl.face(middle.x)
		using = ""
		var on_floor: bool = spot.y >= 100 and spot.y + spot.h > 118 and spot.y + spot.h < 141
		run(reaching(rules.use(spot.id, with), middle, on_floor)))

func click(at: Vector2) -> void:
	idle = 0
	if waiting != "":
		busy()
		return
	var s = find(at)
	if s:
		activate(s)
		return
	if absf(at.x - girl.position.x) < 80 and at.y > 640 and at.y < 990:
		var own = rules.use_on_self(using) if story.items.has(using) else null
		using = ""
		bags()
		run(own if own else [["think", rules.hint()]])
		return
	if using:
		using = ""
		bags()
	go(at.x / K)

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_LEFT:
			click(get_viewport().get_canvas_transform().affine_inverse() * e.position)
		elif e.button_index == MOUSE_BUTTON_RIGHT and waiting == "":
			using = ""
			bags()
	if e is InputEventKey and e.pressed and e.keycode == KEY_ESCAPE and closeup.view and not ui.page:
		closeup.close()
		return
	if not (e is InputEventKey and e.pressed and not e.echo) or ui.page or closeup.view:
		return
	idle = 0
	match e.keycode:
		KEY_ENTER, KEY_SPACE:
			if waiting != "":
				busy()
				return
			var near = null
			for s in rules.spots():
				var d := absf(s.walk * K - girl.position.x)
				if d < 156 and (near == null or d < absf(near.walk * K - girl.position.x)):
					near = s
			if near: activate(near)
		KEY_H: press_button("hint")
		KEY_ESCAPE:
			using = ""
			bags()

func _process(dt: float) -> void:
	sound.mixdown(rules, scene, dt)
	looking -= dt
	girl.talking = waiting == "bubble" and speaker == "" and ui.words.visible_characters >= 0
	ui.bag.visible = scene == "" and waiting != "zoom"
	ui.bar.visible = ui.bag.visible and rules.holds("awake")
	var was: int = ui.words.visible_characters
	if ui.typing(dt) and ui.words.visible_characters / 4 != was / 4:
		sound.blip(stage.talking)
	if ui.bubble.visible and not ui.typing(0):
		stage.talking = ""
	if ui.bubble.visible:
		ui.place(on_screen(stage.mouth(speaker)))
	var free := waiting == ""
	if free:
		var keys := Input.get_axis("ui_left", "ui_right")
		if keys:
			then = Callable()
			girl.walk_to(clampf(girl.position.x + keys * 40, stage.room.min * K, stage.room.max * K))
			walking = true
		elif walking:
			walking = false
			girl.target = NAN
		idle += dt
		if idle > 40:
			idle = 0
			var h: String = rules.hint()
			if h != last_hint:
				last_hint = h
				run([["think", h]])
	if girl.stride > .5 and girl.is_inside_tree():
		sound.walk(rules.s.room, dt)
	var at := get_viewport().get_mouse_position()
	var spot = find(get_global_mouse_position()) if free else null
	var over_ui := get_viewport().gui_get_hovered_control() != null
	if over_ui:
		spot = null
	Input.set_default_cursor_shape(Input.CURSOR_POINTING_HAND if spot else Input.CURSOR_ARROW)
	var words := ""
	if free:
		if ui.tip: words = ui.tip
		elif spot and using: words = tr("Cast %s on %s" if story.spells.has(using) else "Use %s on %s") % [about(using).split(":")[0], tr(spot.name)]
		elif spot: words = spot.name
	ui.held.visible = using != "" and free
	ui.follow(at, words)
	stage.get_node("Marks").queue_redraw()

func _draw_marks() -> void:
	if looking <= 0 or waiting != "":
		return
	var marks: Node2D = stage.get_node("Marks")
	var a := clampf(looking, 0, 1)
	for s in rules.spots():
		var c := Vector2(s.x + s.w / 2.0, s.y + s.h / 2.0) * K
		var r := 17.0 + 4.0 * sin(looking * 6 + s.x)
		marks.draw_circle(c, r + 9, Color(1, .8, .4, .22 * a))
		marks.draw_circle(c, r * .55, Color(1, .95, .75, .9 * a))
		marks.draw_arc(c, r + 6, 0, TAU, 40, Color(1, .9, .6, .8 * a), 3, true)
