extends Node2D
## Shows one room: the painting, the people, the things and all the little lives. Knows nothing about the story;
## positions come from data/story.json, where a room is 320 x 180, so everything is multiplied by K.

const K := 6.0
const FLOOR_Y := 964.0
const TALL := {"witch": 500, "baker": 440, "singer": 460, "pim": 290, "hobbin": 415, "ilva": 425, "wenna": 400, "dob": 440, "bram": 440, "oriel": 455, "thessa": 420, "fen": 400, "nettie": 370, "ghost": 330, "moss": 235, "owl": 170}
## width of small things in the room
const WIDE := {"letter": 92, "cup": 74, "tin": 74, "stool": 150, "emberbook": 104, "cabinetbook": 68, "tea": 58, "duskbook": 104, "can": 130, "globe": 72, "beetle": 66, "cat": 120, "catsleep": 170, "moon": 112, "petalshut": 125, "petalopen": 190, "ghosteyes": 120}
## things that are already part of a painting
const PAINTED := ["sleeper", "wilted", "fresh", "moondisc", "fortunetable"]
## which flag blends in the second painting
const SECOND := {"bedroom": "!awake", "attic": "lantern", "shop": "shoplamp", "shrine": "moonlit", "garden": "watered", "glade": "night"}
const FLAMES := {
	"bedroom": [[1231, 528, 26, 40]], "landing": [[367, 428, 26, 40], [1272, 425, 26, 40]], "library": [[1582, 398, 26, 42]],
	"attic": [[960, 362, 34, 52]], "shop": [[1231, 565, 24, 38], [1476, 825, 80, 40]], "witchroom": [[1205, 497, 26, 40]],
	"bathroom": [[1560, 443, 26, 40]], "neighbour": [[876, 690, 125, 100]], "shrine": [[530, 428, 24, 38], [1738, 450, 24, 38]]}
const WATER := {"glade": [1476, 925, 330, 75], "town": [1530, 700, 175, 190], "forest": [1485, 960, 170, 200]}
const FRONT := {"bedroom": "house", "library": "house", "witchroom": "house", "town": "town", "market": "town", "forest": "forest", "glade": "forest", "garden": "forest"}
const OUTSIDE := ["garden", "town", "market", "forest", "glade"]
## moves one thing so that it stands on the painted table, shelf or ground; a number at the end counts creatures of one room
const NUDGE := {
	"bedroom/globe": Vector2(-3, 14), "bedroom/beetle": Vector2(22, 8), "attic/tea": Vector2(24, -34), "kitchen/tin": Vector2(-78, 20), "kitchen/letter": Vector2(0, -14),
	"library/emberbook": Vector2(0, -18), "library/cabinetbook": Vector2(-10, 24), "library/moss": Vector2(-34, -40), "forest/owl": Vector2(0, 20), "garden/can": Vector2(0, 18), "glade/petalshut": Vector2(0, 14), "glade/petalopen": Vector2(0, 14), "shrine/m3": Vector2(-24, 0),
	"bedroom/hiderSock0": Vector2(0, 6), "landing/hiderSock0": Vector2(0, -15), "attic/hiderSock0": Vector2(-76, -6), "neighbour/mouse0": Vector2(-40, 18), "market/mouse0": Vector2(0, -38),
	"town/hedgehog0": Vector2(0, 42), "forest/shroom0": Vector2(-14, 34), "forest/shroom1": Vector2(0, 62), "glade/sprig0": Vector2(0, 28), "library/hiderBook0": Vector2(0, 22)}
## these look out of something, so their lower part never shows
const PEEK := {"landing/hiderSock0": 0.68, "attic/hiderSock0": 0.68}
## no shadow: they hang, sit inside something or have only eyes
const NO_SHADOW := ["ghosteyes", "owl", "cat", "mole", "sprig"]
## ways of little creatures: birds and moths need something to sit on at both ends, spiders keep to the bare wall
const PERCH := {
	"market": [[[425, 254], [730, 254]], [[2725, 266], [3040, 266]], [[4125, 274], [4430, 274]]],
	"town": [[[1752, 297], [2125, 297]], [[1203, 438], [1092, 337]]],
	"attic": [[[360, 552], [708, 204], [900, 84]], [[1030, 255], [1290, 255]]],
	"bathroom": [[[360, 120], [660, 180], [576, 470]]],
	"library": [[[276, 120], [756, 120], [756, 360]], [[1272, 144], [1600, 118]]],
	"shrine": [[[180, 160], [520, 130]]],
	"kitchen": [[], [[1210, 380], [1210, 270], [1480, 290]]],
	"forest": [[[1176, 120], [1176, 444], [1224, 600]], [[1760, 110], [1745, 420]]],
	"garden": [[[840, 540], [1080, 444], [1356, 552]], [[1500, 552], [1430, 440], [1515, 372]]],
	"glade": [[[1393, 350], [1541, 440]]]}

var rules
var girl: Node2D
var cam: Camera2D
var id := ""
var width := 1920.0
var room: Dictionary
var place: Node2D               ## everything that belongs to this room
var paint: ShaderMaterial
var kitchen: Node2D
var folk := {}                  ## name -> {node, tall, talk, blink, still, ...}
var things := []                ## [node, condition, dial]
var hiders := []
var crawlers := []
var halos := []
var front: Node2D
var change := 0.0
var fire := 0.0
var clock := 0.0
var talking := ""
var tint := Color.WHITE
var lift := 0.0
var stool: Sprite2D

func _ready() -> void:
	girl = load("res://apprentice.tscn").instantiate()
	girl.speed = 360.0
	girl.swing = 0.58
	stool = picture("things/stool", 150)
	cam = Camera2D.new()
	cam.position_smoothing_enabled = true
	cam.position_smoothing_speed = 3.0
	cam.limit_left = 0
	cam.limit_top = 0
	cam.limit_bottom = 1080
	add_child(cam)

## Small pictures stay in memory; the big paintings (.webp) come and go with their room.
static var kept := {}
static func art(path: String) -> Texture2D:
	if kept.has(path):
		return kept[path]
	var t: Texture2D = load("res://art/" + path) if ResourceLoader.exists("res://art/" + path) else null
	if path.ends_with(".png"):
		kept[path] = t
	return t

## A picture that stands on its bottom middle, so it is easy to put on a table or on the floor.
static func picture(path: String, wide := 0.0, tall := 0.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = art(path + ".png")
	s.centered = false
	s.offset = Vector2(-s.texture.get_width() / 2.0, -s.texture.get_height())
	s.scale = Vector2.ONE * (wide / s.texture.get_width() if wide else tall / s.texture.get_height())
	s.set_meta("size", s.scale.y)
	s.light_mask = 2
	return s

static func glow(c: Color, px := 256) -> GradientTexture2D:
	var g := Gradient.new()
	g.colors = PackedColorArray([c, Color(c, c.a * .35), Color(c, 0)])
	g.offsets = PackedFloat32Array([0, .4, 1])
	var t := GradientTexture2D.new()
	t.gradient = g; t.width = px; t.height = px; t.fill = GradientTexture2D.FILL_RADIAL; t.fill_from = Vector2(.5, .5); t.fill_to = Vector2(1, .5)
	return t

static func shine(add := true) -> CanvasItemMaterial:
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	if add:
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return m

static func bits(settings: Dictionary, colors: Array, add := true) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.texture = glow(Color.WHITE, 32)
	p.material = shine(add)
	var g := Gradient.new()
	g.colors = PackedColorArray(colors)
	g.offsets = PackedFloat32Array(range(colors.size()).map(func(i): return i / float(colors.size() - 1)))
	p.color_ramp = g
	for k in settings:
		p.set(k, settings[k])
	return p

func enter(room_id: String, at: float) -> void:
	id = room_id
	room = rules.story.rooms[id]
	width = room.get("width", 320) * K
	if girl.get_parent():
		girl.get_parent().remove_child(girl)
	if stool.get_parent():
		stool.get_parent().remove_child(stool)
	if place:
		place.queue_free()
	folk = {}; things = []; hiders = []; crawlers = []; halos = []; kitchen = null; front = null; paint = null; talking = ""; lift = 0.0
	if id == "kitchen":
		kitchen = load("res://kitchen.tscn").instantiate()
		kitchen.hosted = true
		place = kitchen
	else:
		place = Node2D.new()
	add_child(place)
	move_child(place, 0)
	change = wanted_change()
	fire = wanted_fire()
	if kitchen:
		kitchen.fire = fire
		kitchen.lit = fire > 0
	else:
		_paint_room()
	var live := Node2D.new()
	live.name = "Live"
	place.add_child(live)
	if kitchen:
		place.move_child(live, kitchen.get_node("WindowBeam").get_index())
	# from the wall to the viewer
	_things(live)
	if id == "market":           # the mouse sits on the crates, and those belong to the stalls
		_people(live)
		_hiders(live)
	else:
		_hiders(live)
		_people(live)
	_crawlers(live)
	live.add_child(stool)
	live.add_child(girl)
	girl.position = Vector2(at * K, FLOOR_Y)
	girl.target = NAN
	girl.facing = -1.0 if girl.position.x > width / 2 else 1.0
	if not kitchen:
		_air()
	cam.limit_right = int(width)
	cam.zoom = Vector2.ONE * (1.1 if kitchen else 1.06 if width < 2000 else 1.0)
	cam.make_current()
	_process(0.0)
	cam.reset_smoothing()

func holds(o) -> bool:
	return rules.holds(o.get("if") if o is Dictionary else o)
func wanted_change() -> float:
	return 1.0 if SECOND.has(id) and rules.holds(SECOND[id]) else 0.0
func wanted_fire() -> float:
	return 1.0 if room.has("fire") and holds(room.fire) else 0.0

func _paint_room() -> void:
	var s := Sprite2D.new()
	s.texture = art("rooms/%s.webp" % id)
	s.centered = false
	s.scale = Vector2(width, 1080) / s.texture.get_size()
	paint = ShaderMaterial.new()
	paint.shader = load("res://painting.gdshader")
	paint.set_shader_parameter("size", Vector2(width, 1080))
	paint.set_shader_parameter("second", art("rooms/%s_2.webp" % id) if SECOND.has(id) else s.texture)
	paint.set_shader_parameter("mirrored", id == "market")
	paint.set_shader_parameter("sway", 3.0 if id in ["forest", "glade"] else 0.0)
	var f := []
	for i in 4:
		var q: Array = FLAMES.get(id, [])
		f.append(Vector4(q[i][0], q[i][1], q[i][2], q[i][3]) if i < q.size() else Vector4.ZERO)
	paint.set_shader_parameter("flames", f)
	if WATER.has(id):
		paint.set_shader_parameter("water", Vector4(WATER[id][0], WATER[id][1], WATER[id][2], WATER[id][3]))
	if id == "shop":
		paint.set_shader_parameter("fire_at", Vector2(1476, 800))
	s.material = paint
	place.add_child(s)
	for q in FLAMES.get(id, []):
		var h := Sprite2D.new()
		h.texture = glow(Color(1, .62, .25, .42))
		h.material = shine()
		h.position = Vector2(q[0], q[1])
		h.scale = Vector2.ONE * (1.1 + q[2] / 45.0)
		place.add_child(h)
		var is_fire: bool = q[3] == 40 and q[2] == 80
		halos.append([h, h.scale, "fire" if is_fire else "change" if id in ["attic", "shop"] else "always"])

func _things(live: Node2D) -> void:
	for p in room.props:
		if p.art in PAINTED:
			continue
		if kitchen and p.art == "cup":
			things.append([kitchen.get_node("Cup"), p.get("if"), ""])
			continue
		var n: Sprite2D
		var at := Vector2(p.x * K, p.y * K)
		if p.art.ends_with("stall"):
			continue             # the market puts its sellers inside, see _people
		elif p.art == "owl":
			n = picture("people/owl", 0, TALL.owl)
			at += Vector2(13, 26) * K
			_person("owl", n, true)
		elif p.has("dial"):
			n = picture("things/moon0", WIDE.moon)
			at += Vector2(9, 18) * K
		else:
			n = picture(("life/" if p.art in ["cat", "beetle", "ghosteyes"] else "things/") + ("catsleep" if id == "neighbour" else p.art), WIDE["catsleep" if id == "neighbour" else p.art])
			at += PROTO.get(p.art, Vector2(7, 14)) * K
		n.position = at + NUDGE.get(id + "/" + p.get("dial", p.art), Vector2.ZERO)
		if p.art == "letter":        # it lies on the table
			n.scale.y *= .6
			n.skew = -.35
		if not p.art in NO_SHADOW and not p.has("dial"):
			_shade(n)
		n.name = p.get("dial", p.art)
		live.add_child(n)
		things.append([n, p.get("if"), p.get("dial", "")])
## where the bottom middle of the old small pictures was
const PROTO := {"globe": Vector2(6.5, 14), "beetle": Vector2(7, 9), "letter": Vector2(7, 6), "cup": Vector2(6, 10), "tin": Vector2(7, 16), "stool": Vector2(11, 17), "emberbook": Vector2(9, 7), "cabinetbook": Vector2(8, 20), "tea": Vector2(7, 16), "ghosteyes": Vector2(8, 5), "duskbook": Vector2(9, 7), "can": Vector2(9, 14), "cat": Vector2(9, 14), "petalshut": Vector2(14, 36), "petalopen": Vector2(14, 36)}

func _person(who: String, n: Sprite2D, fixed := false, if_ = null) -> void:
	n.set_meta("still", n.texture)
	folk[who] = {"node": n, "tall": TALL[who], "still": n.texture, "talk": art("people/%s_talk.png" % who), "blink": art("people/%s_blink.png" % who), "in": randf_range(1, 4), "fixed": fixed, "turn": 1.0, "if": if_, "pace": randf_range(1.3, 1.9), "home": Vector2.ZERO}

## Where a small thing is really drawn, or an empty box.
func box_of(spot_id: String) -> Rect2:
	for t in things:
		if t[0].name == spot_id and t[0].visible and t[0].offset.y < 0:
			return t[0].transform * t[0].get_rect()
	return Rect2()

## A soft shadow where it touches the ground.
func _shade(s: Sprite2D, wide := 0.0) -> void:
	if wide == 0:
		wide = s.texture.get_width() * s.scale.x
	var shadow := Sprite2D.new()
	shadow.texture = glow(Color(.05, .02, .08, .6))
	shadow.material = shine(false)
	shadow.scale = Vector2(wide * 1.25 / 256, clampf(wide / 1600, .05, .1)) / s.scale
	shadow.position.y = -3 / s.scale.y
	shadow.show_behind_parent = true
	s.add_child(shadow)

func _people(live: Node2D) -> void:
	for p in room.props:
		if p.art.ends_with("stall") or p.art == "fortunetable":
			var stall := picture("market/" + p.art, 600.0 if p.art != "fortunetable" else 560.0)
			var mid: float = (p.x + (39.0 if p.art != "fortunetable" else 26.0)) * K
			stall.position = Vector2(mid, 846)
			live.add_child(stall)
			for n in room.npcs:
				if absf((n.x + 14) * K - mid) < 100:
					var s := picture("people/" + n.art, 0, TALL[n.art] * 1.05)
					_person(n.art, s)
					if n.art == "nettie":
						s.position = Vector2(mid - 215, 925)
						_shade(s, 164)
						live.add_child(s)
						continue
					# only the part above the counter can be seen
					var counter := 846.0 - stall.texture.get_height() * stall.scale.y * 0.285
					s.position = Vector2(mid, counter)
					var head := 846.0 - stall.texture.get_height() * stall.scale.y * 0.80
					s.region_enabled = true
					s.region_rect = Rect2(0, 0, s.texture.get_width(), (counter - head) / s.scale.y)
					s.offset.y = -s.region_rect.size.y
					folk[n.art].tall = counter - head
					live.add_child(s)
					var goods := picture("market/" + p.art + "_front", 600.0)
					goods.position = stall.position
					live.add_child(goods)
	if id == "market":
		var c := picture("market/crates", 330)
		c.position = Vector2(289 * K, 850)
		live.add_child(c)
		return
	for n in room.get("npcs", []) if room.get("npcs") else []:
		var s := picture("people/" + n.art, 0, TALL[n.art])
		_shade(s, 164)
		s.position = Vector2((n.x + 14) * K, minf((n.y + 56) * K, FLOOR_Y - 10))   # a step behind her, so she is never hidden
		_person(n.art, s, false, n.get("if"))
		live.add_child(s)
	if room.get("moss"):
		var m := picture("people/moss", 0, TALL.moss)
		m.position = Vector2((room.moss.x + 14) * K, (room.moss.y + 37) * K) + NUDGE[id + "/moss"]
		_shade(m)
		_person("moss", m, true)
		m.flip_h = true
		live.add_child(m)
	if room.get("ghost"):
		var g := picture("people/ghost", 0, TALL.ghost)
		g.position = Vector2((room.ghost.x + 18) * K, (room.ghost.y + 58) * K)
		_person("ghost", g, false, room.ghost.get("if"))
		live.add_child(g)

func _hiders(live: Node2D) -> void:
	for i in room.hiders.size():
		var h: Dictionary = room.hiders[i]
		var key := "%s/%s%d" % [id, h.art, i]
		if kitchen:
			break                # the kitchen has its own cat behind the pots
		var file: String = "kitchen/cat" if h.art == "hiderSpoon" else "life/" + h.art
		var n := picture(file, 0, 120.0 if h.art in ["shroom", "mouse"] else 150.0)
		var full := n.texture.get_size()
		n.region_enabled = true
		n.position = Vector2((h.x + 13) * K, h.base * K) + NUDGE.get(key, Vector2.ZERO)
		if not PEEK.has(key) and not h.art in NO_SHADOW:
			_shade(n)
		live.add_child(n)
		hiders.append({"node": n, "full": full, "range": h.range * K, "most": PEEK.get(key, 1.0), "down": 0.0, "pace": randf_range(4, 6)})

func _crawlers(live: Node2D) -> void:
	var ways: Array = PERCH[id] if PERCH.has(id) else room.crawlers.map(func(w): return w.map(func(p): return [p[0] * K, p[1] * K]))
	for i in ways.size():
		if kitchen and i == 0:
			continue             # its own spider hangs there
		var kind: String = room.get("crawler", "crawler")
		var n := picture(("life/" if kind != "crawler" else "things/") + kind, {"crawler": 52, "butterfly": 74, "moth": 74, "sparrow": 84, "beetlebug": 40}[kind])
		n.centered = true
		n.offset = Vector2.ZERO
		live.add_child(n)
		if kind in ["crawler", "beetlebug"]:
			live.move_child(n, 0)    # it walks on the wall, behind everybody
		crawlers.append({"node": n, "kind": kind, "path": ways[i].map(func(p): return Vector2(p[0], p[1])), "t": 0.0 if kind in ["butterfly", "moth", "sparrow"] else i * .4, "dir": 1.0, "rest": 1.0 + i, "fast": 0.0})

func _air() -> void:
	var outside := id in OUTSIDE
	if outside and id != "market":
		var m := ColorRect.new()
		m.size = Vector2(width, 620); m.position = Vector2(0, 330); m.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var noise := FastNoiseLite.new(); noise.frequency = 0.008
		var t := NoiseTexture2D.new(); t.noise = noise; t.seamless = true; t.width = 512; t.height = 512
		var sm := ShaderMaterial.new(); sm.shader = load("res://mist.gdshader"); sm.set_shader_parameter("clouds", t)
		m.material = sm
		place.add_child(m)
		if id != "garden":
			place.move_child(m, 1)
	var dust := bits({"amount": 40 if width < 2000 else 90, "lifetime": 9.0, "preprocess": 9.0, "emission_shape": CPUParticles2D.EMISSION_SHAPE_RECTANGLE, "emission_rect_extents": Vector2(width / 2, 380), "gravity": Vector2(4, 0) if outside else Vector2.ZERO, "spread": 180.0, "initial_velocity_min": 4.0, "initial_velocity_max": 14.0, "scale_amount_min": .06, "scale_amount_max": .2}, [Color(1, .95, .85, 0), Color(1, .95, .85, .55), Color(1, .95, .85, 0)])
	dust.position = Vector2(width / 2, 520)
	place.add_child(dust)
	if room.get("fireflies"):
		var f := bits({"amount": 34, "lifetime": 6.0, "preprocess": 6.0, "emission_shape": CPUParticles2D.EMISSION_SHAPE_RECTANGLE, "emission_rect_extents": Vector2(width / 2, 280), "gravity": Vector2.ZERO, "spread": 180.0, "initial_velocity_min": 8.0, "initial_velocity_max": 32.0, "angular_velocity_min": -90.0, "angular_velocity_max": 90.0, "scale_amount_min": .25, "scale_amount_max": .55}, [Color(.9, 1, .4, 0), Color(1, .95, .5, .9), Color(.8, 1, .4, .1), Color(1, .95, .5, .8), Color(.9, 1, .4, 0)])
		f.position = Vector2(width / 2, 640)
		place.add_child(f)
	if FRONT.has(id):
		front = Node2D.new()
		for side in ["left", "right"]:
			var s := Sprite2D.new()
			s.texture = art("rooms/front_%s_%s.png" % [FRONT[id], side])
			s.centered = false
			s.name = side
			front.add_child(s)
		place.add_child(front)

func rain() -> void:
	var r := bits({"amount": 320, "lifetime": .7, "preprocess": .2, "emission_shape": CPUParticles2D.EMISSION_SHAPE_RECTANGLE, "emission_rect_extents": Vector2(1000, 10), "direction": Vector2(-.12, 1), "spread": 2.0, "gravity": Vector2(0, 900), "initial_velocity_min": 900.0, "initial_velocity_max": 1200.0, "scale_amount_min": .12, "scale_amount_max": .22}, [Color(.7, .85, 1, .8), Color(.7, .85, 1, .5)], false)
	var streak := GradientTexture2D.new()
	streak.gradient = Gradient.new()
	streak.gradient.colors = PackedColorArray([Color(1, 1, 1, 0), Color.WHITE])
	streak.fill_to = Vector2(0, 1)
	streak.width = 3
	streak.height = 64
	r.texture = streak
	r.particle_flag_align_y = true
	r.scale_amount_min = .6
	r.scale_amount_max = 1.2
	r.position = Vector2(cam.get_screen_center_position().x, -30)
	place.add_child(r)
	await get_tree().create_timer(2.2).timeout
	if is_instance_valid(r):
		r.emitting = false

func sparks(at: Vector2, c := Color(1, .85, .45)) -> void:
	var p := bits({"amount": 36, "one_shot": true, "explosiveness": .9, "lifetime": 1.1, "spread": 180.0, "gravity": Vector2(0, 60), "initial_velocity_min": 60.0, "initial_velocity_max": 280.0, "scale_amount_min": .12, "scale_amount_max": .5}, [Color(1, 1, .9), c, Color(c, 0)])
	p.position = at
	place.add_child(p)
	p.finished.connect(p.queue_free)

## Where a speech bubble should point, in room coordinates.
func mouth(who: String) -> Vector2:
	if who == "":
		return Vector2(235, 508) if not rules.holds("awake") else girl.position - Vector2(0, 372)
	if folk.has(who) and folk[who].node.visible:
		return folk[who].node.position - Vector2(0, folk[who].tall + 8)
	var sp: Dictionary = rules.story.speakers[who]
	return Vector2(sp.x, sp.y - 4) * K

func _process(dt: float) -> void:
	if not place:
		return
	clock += dt
	var flick := 0.5 + 0.22 * sin(clock * 9.1) + 0.16 * sin(clock * 14.7 + 1.0) + 0.12 * sin(clock * 23.3)
	change = move_toward(change, wanted_change(), dt * (0.45 if id in ["glade", "garden", "shrine"] else 1.6))
	fire = move_toward(fire, wanted_fire(), dt * 2.0)
	girl.visible = rules.holds("awake")
	girl.position.y = FLOOR_Y - lift
	stool.visible = lift > 1.0
	stool.position = Vector2(girl.position.x, FLOOR_Y + 4)
	if kitchen:
		kitchen.fire = fire
		if fire > 0 and not kitchen.lit:
			kitchen.light_fire()
		elif fire > 0:
			kitchen.get_node("Embers").emitting = true
			kitchen.get_node("Steam").emitting = kitchen.get_node("Steam").emitting or kitchen.clock > 0.5
	else:
		paint.set_shader_parameter("change", change * (lerpf(0.9, 1.0, flick) if id in ["attic", "shop"] else 1.0))
		paint.set_shader_parameter("fire", fire * lerpf(0.86, 1.0, flick))
		var dark: Color = SHADE.get(id, [Color.WHITE])[0]
		tint = dark.lerp(SHADE.get(id, [dark])[-1], change)
		for h in halos:
			var on: float = 1.0 if h[2] == "always" else change if h[2] == "change" else fire
			h[0].modulate.a = on * lerpf(0.55, 1.0, flick)
			h[0].scale = h[1] * lerpf(0.94, 1.05, flick)
		var live: Node2D = place.get_node("Live")
		live.modulate = tint
		if front:
			# near things slide past faster than the room, but never show where they were cut
			var see := cam.get_screen_center_position().x
			var half := 960.0 / cam.zoom.x
			var out := 330.0 if id == "town" else 210.0
			front.get_node("left").position.x = -out - (see - half) * 0.3
			front.get_node("right").position.x = width - front.get_node("right").texture.get_width() + out + (width - half - see) * 0.3
			front.modulate = Color(.75, .75, .85).lerp(Color.WHITE, change)
	for t in things:
		t[0].visible = rules.holds(t[1])
		if t[2] != "":
			t[0].texture = art("things/moon%d.png" % rules.s.dials[t[2]])
	_move_people(dt)
	_move_creatures(dt)
	cam.position = Vector2(girl.position.x, 540)

## colour of people and things in each room: dark painting, light painting
const SHADE := {"bedroom": [Color(.92, .84, .86)], "landing": [Color(.88, .82, .92)], "shop": [Color(.74, .72, .74), Color(1, .9, .8)], "library": [Color(.94, .84, .86)], "attic": [Color(.5, .5, .66), Color(1, .87, .72)], "witchroom": [Color(.82, .74, .9)], "bathroom": [Color(.95, .95, .95)], "garden": [Color(.98, .92, .95), Color(1, .96, .95)], "town": [Color(1, .9, .9)], "neighbour": [Color(1, .92, .84)], "market": [Color(1, .92, .92)], "shrine": [Color(.72, .74, .92), Color(.9, .95, 1.1)], "forest": [Color(.8, .88, .88)], "glade": [Color(.84, .95, .92), Color(.52, .62, .88)]}

func _move_people(dt: float) -> void:
	for who in folk:
		var f: Dictionary = folk[who]
		var n: Sprite2D = f.node
		n.visible = rules.holds(f["if"])
		if not n.visible:
			continue
		if f.home == Vector2.ZERO:
			f.home = n.position
		var s: float = n.get_meta("size")
		f["in"] -= dt
		var tex: Texture2D = f.still
		if who == talking and fmod(clock, 0.26) < 0.14 and f.talk:
			tex = f.talk
		elif f["in"] < 0.13 and f.blink:
			tex = f.blink
		if f["in"] < 0:
			f["in"] = randf_range(1.8, 5.0)
		n.texture = tex
		if not f.fixed:              # they turn to look at her
			var want := signf(girl.position.x - n.position.x)
			f.turn = move_toward(f.turn, want if want else 1.0, dt * 9.0)
		n.scale = Vector2(s * f.turn, s * (1.0 + 0.007 * sin(clock * f.pace)))
		n.rotation = 0.012 * sin(clock * f.pace * 0.6 + f.pace) + (0.02 * sin(clock * 9.0) if who == talking else 0.0)
		if who == "ghost":
			n.position = f.home + Vector2(14 * sin(clock * 0.7), 20 * sin(clock * 1.5))
			n.skew = 0.07 * sin(clock * 1.1)
			n.modulate = Color(1.12, 1.2, 1.35, 0.88)

func _move_creatures(dt: float) -> void:
	for h in hiders:
		var n: Sprite2D = h.node
		var near: bool = absf(n.position.x - girl.position.x) < h.range
		h.down = clampf(h.down + (dt * 5.0 if near else -dt * 0.7), 0.0, 1.0)
		var seen: float = 1.0 - h.down * h.down * (3 - 2 * h.down) + 0.012 * sin(clock * h.pace) - 0.012
		n.visible = seen > 0.02
		n.region_rect = Rect2(0, 0, h.full.x, h.full.y * clampf(seen * h.most, 0.02, 1.0))
		n.offset.y = -n.region_rect.size.y
	var mouse := get_global_mouse_position()
	for c in crawlers:
		var n: Sprite2D = c.node
		var last: int = c.path.size() - 1
		var seg := mini(last - 1, int(c.t))
		var a: Vector2 = c.path[seg]
		var b: Vector2 = c.path[seg + 1]
		var flies: bool = c.kind in ["butterfly", "moth", "sparrow"]
		n.position = a.lerp(b, c.t - seg) + (Vector2(0, 16 * sin(clock * 3.0 + a.x)) if c.kind in ["butterfly", "moth"] else Vector2.ZERO)
		if mouse.distance_to(n.position) < 130 and c.fast <= 0:
			c.fast = 1.2; c.dir *= -1.0; c.rest = 0.0
		c.fast -= dt
		c.rest -= dt
		var moving: bool = c.rest <= 0
		if moving:
			c.t += c.dir * dt * (420.0 if c.fast > 0 else 96.0) / a.distance_to(b)
			if c.t <= 0 or c.t >= last:
				c.t = clampf(c.t, 0.0, last - .001)
				c.dir = 1.0 if c.t <= 0 else -1.0
				if flies and c.fast <= 0:
					c.rest = randf_range(2, 6)      # wings rest only where there is something to sit on
			if c.fast <= 0 and not flies and randf() < dt * .4:
				c.rest = randf_range(1, 4)
		var s: float = n.get_meta("size")
		var way: Vector2 = (b - a) * c.dir
		match c.kind:
			"butterfly", "moth":
				n.scale.x = s * (0.35 + 0.65 * absf(sin(clock * (9.0 if moving else 2.0) + a.x)))
				n.rotation = 0.25 * sin(clock * 1.3 + a.y)
			"sparrow":
				n.texture = art("life/sparrow_fly.png" if moving and fmod(clock, .3) < .18 else "life/sparrow.png")
				n.flip_h = way.x < 0
				if moving and flies:
					n.position.y -= 40 * absf(sin(clock * 2.0))
			_:
				n.rotation = lerp_angle(n.rotation, way.angle() + PI / 2, minf(1, dt * 6)) + (0.09 * sin(clock * 26) if moving else 0.0)
