extends CanvasLayer
## Everything made of paper: speech bubbles, the satchel, letters, choices, the endings and the title page.

signal closed                    ## a bubble or a page was put away
signal slot_pressed(id: String)
signal button_pressed(id: String)

const PAPER := Color("f6eedb")
const INK := Color("2a1a20")
const PLUM := Color("4a2c44")
const GOLD := Color("e0b04f")

var font := SystemFont.new()
var bold := SystemFont.new()
var bubble := PanelContainer.new()
var who := Label.new()
var words := Label.new()
var tail := Polygon2D.new()
var label := Label.new()
var bag := HBoxContainer.new()
var bar := HBoxContainer.new()
var held := TextureRect.new()
var veil := ColorRect.new()      ## darkens the room behind a page
var page: Control
var curtain := ColorRect.new()   ## black, between two rooms
var typed := 0.0
var tip := ""

func _ready() -> void:
	font.font_names = PackedStringArray(["Georgia", "Noto Serif", "serif"])
	bold.font_names = font.font_names
	bold.font_weight = 700
	add_child(held)
	held.mouse_filter = Control.MOUSE_FILTER_IGNORE
	held.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	held.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	held.size = Vector2(84, 84)
	held.modulate.a = 0.92
	# satchel
	add_child(bag)
	bag.add_theme_constant_override("separation", 10)
	bag.alignment = BoxContainer.ALIGNMENT_CENTER
	bag.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
	bag.offset_top = -80; bag.offset_bottom = -4
	bag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bar)
	bar.add_theme_constant_override("separation", 10)
	bar.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	bar.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	bar.offset_right = -18; bar.offset_top = 14
	for b in [["hint", "Hint"], ["look", "Look around"], ["sound", "Sound on"], ["again", "Start again"]]:
		var n := button(b[1], func(): button_pressed.emit(b[0]), 20)
		n.name = b[0]
		n.modulate.a = 0.82
		bar.add_child(n)
	# speech
	bubble.add_theme_stylebox_override("panel", box(PAPER, 26, 18, 28))
	bubble.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 0)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bubble.add_child(v)
	style(who, 24, Color("8c3b5a"), bold)
	style(words, 32, INK)
	v.add_child(who); v.add_child(words)
	tail.color = PAPER
	tail.polygon = PackedVector2Array([Vector2(-15, -3), Vector2(15, -3), Vector2(2, 24)])
	add_child(tail); add_child(bubble)
	bubble.hide(); tail.hide()
	style(label, 25, PAPER)
	label.add_theme_color_override("font_outline_color", Color(.1, .05, .1, .9))
	label.add_theme_constant_override("outline_size", 12)
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(label)
	curtain.color = Color(.05, .035, .07, 0)
	curtain.mouse_filter = Control.MOUSE_FILTER_IGNORE
	curtain.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(curtain)
	veil.color = Color(.06, .03, .08, .62)
	veil.set_anchors_preset(Control.PRESET_FULL_RECT)
	veil.hide()
	add_child(veil)

func style(l: Control, size: int, c: Color, f: Font = null) -> void:
	l.add_theme_font_override("font", f if f else font)
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", c)

func box(c: Color, round := 18, pad := 12, side := 22) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = c
	s.set_corner_radius_all(round)
	s.set_content_margin_all(pad)
	s.content_margin_left = side; s.content_margin_right = side
	s.shadow_color = Color(0, 0, 0, .28); s.shadow_size = 7
	return s

func button(text: String, act: Callable, size := 28) -> Button:
	var b := Button.new()
	b.text = text
	style(b, size, PAPER)
	for state in ["font_hover_color", "font_focus_color", "font_pressed_color"]:
		b.add_theme_color_override(state, Color("fff7dc"))
	b.add_theme_stylebox_override("normal", box(PLUM, 16, 9, 20))
	b.add_theme_stylebox_override("hover", box(Color("6d4263"), 16, 9, 20))
	b.add_theme_stylebox_override("pressed", box(Color("38202f"), 16, 9, 20))
	var ring := box(Color(0, 0, 0, 0), 16, 9, 20)
	ring.set_border_width_all(3); ring.border_color = GOLD; ring.shadow_size = 0
	b.add_theme_stylebox_override("focus", ring)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.pressed.connect(act)
	return b

# ---- speech ----
func speak(name_: String, text: String) -> void:
	text = tr(text)
	who.text = name_
	who.visible = name_ != ""
	words.text = text
	words.autowrap_mode = TextServer.AUTOWRAP_OFF
	words.custom_minimum_size.x = 0
	var wide := font.get_multiline_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, 32).x
	if wide > 640:
		words.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		words.custom_minimum_size.x = 640 if wide > 1100 else maxf(430, wide * .56)
	words.visible_characters = 0
	typed = 0.0
	bubble.reset_size()
	bubble.show(); tail.show()
	bubble.pivot_offset = Vector2(bubble.size.x / 2, bubble.size.y)
	bubble.scale = Vector2(.86, .86)
	create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT).tween_property(bubble, "scale", Vector2.ONE, .22)

## Returns true while letters are still appearing.
func typing(dt: float) -> bool:
	if not bubble.visible or words.visible_characters < 0:
		return false
	typed += dt * 48.0
	words.visible_characters = int(typed)
	if typed >= words.text.length():
		words.visible_characters = -1
	return words.visible_characters >= 0

func finish_typing() -> void:
	words.visible_characters = -1

func quiet() -> void:
	bubble.hide(); tail.hide()

func place(at: Vector2) -> void:
	if not bubble.visible:
		return
	var s := bubble.size
	at.y = maxf(at.y, s.y + 40)
	bubble.position = Vector2(clampf(at.x - s.x / 2, 16, 1904 - s.x), clampf(at.y - s.y - 22, 62, 1080 - s.y - 40))
	tail.position = Vector2(clampf(at.x, bubble.position.x + 34, bubble.position.x + s.x - 34), bubble.position.y + s.y)

# ---- satchel ----
func fill_bag(slots: Array, using: String) -> void:
	for c in bag.get_children():
		bag.remove_child(c)
		c.queue_free()
	for s in slots:
		if s.id == "":
			var gap := Control.new(); gap.custom_minimum_size.x = 26; gap.mouse_filter = Control.MOUSE_FILTER_IGNORE
			bag.add_child(gap); continue
		var b := Button.new()
		b.name = "slot_" + s.id
		b.icon = load("res://art/things/%s.png" % s.id) if ResourceLoader.exists("res://art/things/%s.png" % s.id) else load("res://art/life/%s.png" % s.id)
		b.expand_icon = true
		b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.custom_minimum_size = Vector2(76, 76)
		b.focus_mode = Control.FOCUS_NONE
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		var on: bool = s.id == using
		for state in ["normal", "hover", "pressed"]:
			var st := box(Color(.16, .09, .16, .66) if not on else Color("7a5230"), 20, 7, 7)
			if on or state == "hover":
				st.set_border_width_all(3); st.border_color = GOLD
			b.add_theme_stylebox_override(state, st)
		if s.note != "":
			var n := Label.new(); n.text = s.note; style(n, 22, PAPER, bold)
			n.add_theme_color_override("font_outline_color", INK); n.add_theme_constant_override("outline_size", 9)
			n.position = Vector2(48, 44)
			b.add_child(n)
		b.mouse_entered.connect(func(): tip = s.tip)
		b.mouse_exited.connect(func(): tip = "")
		b.pressed.connect(func(): slot_pressed.emit(s.id))
		bag.add_child(b)
	tip = ""

func show_held(id: String) -> void:
	held.visible = id != ""
	if id != "":
		var p := "res://art/things/%s.png" % id
		held.texture = load(p if ResourceLoader.exists(p) else "res://art/life/%s.png" % id)

func follow(at: Vector2, text: String) -> void:
	held.position = at + Vector2(14, 12)
	label.visible = text != ""
	label.text = text
	label.reset_size()
	label.position = Vector2(clampf(at.x - label.size.x / 2, 10, 1910 - label.size.x), at.y - label.size.y - 14 if at.y > 90 else at.y + 40)

# ---- pages, questions ----
func close_page() -> void:
	if page:
		page.queue_free()
		page = null
	veil.hide()

## lines: [text, "" | "task" | "done" | "center"]; buttons: [text, what to do]
func open_page(title: String, lines: Array, buttons: Array) -> void:
	close_page()
	quiet()
	veil.show()
	var middle := CenterContainer.new()
	middle.set_anchors_preset(Control.PRESET_FULL_RECT)
	var paper := PanelContainer.new()
	paper.add_theme_stylebox_override("panel", box(PAPER, 14, 40, 56))
	paper.custom_minimum_size.x = 860
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 15)
	var t := Label.new(); t.text = title; style(t, 44, Color("6b2f4a"), bold)
	t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(t)
	for l in lines:
		var row := Label.new()
		row.text = {"task": "•  ", "done": "✓  "}.get(l[1], "") + tr(l[0])
		style(row, 30, Color("8a7f6d") if l[1] == "done" else INK)
		row.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(row)
	var foot: BoxContainer = HBoxContainer.new() if buttons.size() < 3 else VBoxContainer.new()
	foot.alignment = BoxContainer.ALIGNMENT_CENTER
	foot.add_theme_constant_override("separation", 14)
	for b in buttons:
		foot.add_child(button(b[0], func(): close_page(); b[1].call()))
	var space := Control.new(); space.custom_minimum_size.y = 8
	v.add_child(space); v.add_child(foot)
	paper.add_child(v); middle.add_child(paper); add_child(middle)
	page = middle
	paper.modulate.a = 0
	create_tween().tween_property(paper, "modulate:a", 1.0, .18)
	foot.get_child(0).grab_focus()

# ---- full pictures: title and endings ----
func open_picture(path: String, title: String, text: String, small: String, buttons: Array, big := false) -> void:
	var same: bool = page != null and page.get_meta("path", "") == path
	var root_: Control
	if same:
		root_ = page
		root_.get_child(1).queue_free()
		root_.remove_child(root_.get_child(1))
	else:
		close_page()
		root_ = Control.new()
		root_.set_anchors_preset(Control.PRESET_FULL_RECT)
		root_.set_meta("path", path)
		var pic := TextureRect.new()
		pic.texture = load(path)
		pic.set_anchors_preset(Control.PRESET_FULL_RECT)
		pic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		pic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		pic.pivot_offset = Vector2(960, 420)
		root_.add_child(pic)
		var t := pic.create_tween().set_loops().set_trans(Tween.TRANS_SINE)
		t.tween_property(pic, "scale", Vector2.ONE * 1.06, 14).from(Vector2.ONE)
		t.tween_property(pic, "scale", Vector2.ONE, 14)
		add_child(root_)
		page = root_
		root_.modulate.a = 0
		create_tween().tween_property(root_, "modulate:a", 1.0, .8)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 14)
	var foot := HBoxContainer.new()
	foot.add_theme_constant_override("separation", 14)
	for b in buttons:
		foot.add_child(button(b[0], b[1], 38 if big else 28))
	var h := Label.new(); h.text = title
	if big:
		style(h, 92, Color("fff3d6"), bold)
		h.add_theme_color_override("font_shadow_color", Color(.15, .05, .15, .7)); h.add_theme_constant_override("shadow_offset_y", 5)
		h.add_theme_constant_override("line_spacing", -14)
		v.add_theme_constant_override("separation", 34)
		v.add_child(h)
		v.add_child(foot)
		v.position = Vector2(110, 120)
		root_.add_child(v)
	else:
		style(h, 38, GOLD, bold)
		h.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var l := Label.new(); l.text = text; style(l, 32, PAPER)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.custom_minimum_size = Vector2(1240, 0)
		foot.alignment = BoxContainer.ALIGNMENT_CENTER
		v.add_child(h); v.add_child(l)
		if small != "":
			var s := Label.new(); s.text = small; style(s, 23, Color(PAPER, .75)); s.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			v.add_child(s)
		v.add_child(foot)
		var p := PanelContainer.new()
		p.add_theme_stylebox_override("panel", box(Color(.12, .07, .13, .84), 24, 22, 50))
		p.add_child(v)
		p.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM)
		p.grow_horizontal = Control.GROW_DIRECTION_BOTH
		p.grow_vertical = Control.GROW_DIRECTION_BEGIN
		p.offset_bottom = -28; p.offset_top = -28
		root_.add_child(p)
	foot.get_child(0).grab_focus()
