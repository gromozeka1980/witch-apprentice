extends Node
## Music and sounds. The waltz is always playing in eight parts at once; most of them are silent at first.
## Caring for the house brings them back one by one. The parts are made by tools/make-sound.py.

const PARTS := ["box", "harp", "clarinet", "choir", "bass", "bells", "accordion", "drone"]
## which part wakes up when, and how loud it is
const WAKE := {"harp": "stove", "clarinet": "leavesmade", "choir": "befriended", "bass": "catdone", "bells": "moonlit", "accordion": "shopopen"}
const LOUD := {"box": .5, "harp": .55, "clarinet": .2, "choir": .3, "bass": .5, "bells": .3, "accordion": .22, "drone": .3}
## some places have a voice of their own, whatever has happened so far
const ALWAYS := {"town": ["harp"], "market": ["harp", "accordion", "bass"], "shrine": ["choir", "bells"], "forest": ["drone", "harp"], "glade": ["drone", "bells", "choir"], "neighbour": ["bass", "clarinet"], "garden": ["harp"], "attic": ["drone"]}
const AIR := {"garden": ["birds", "wind"], "town": ["birds", "water"], "market": ["birds"], "forest": ["wind", "birds", "water"], "glade": ["wind", "night"], "attic": ["wind"], "neighbour": ["fire", "clock"], "library": ["clock"], "bedroom": ["wind"], "bathroom": ["water"]}
const FLOORS := {"garden": "soft", "forest": "soft", "glade": "soft", "town": "stone", "market": "stone", "kitchen": "stone", "shop": "stone", "shrine": "stone", "bathroom": "stone"}
## everybody has a different voice
const VOICE := {"": 1.5, "witch": .95, "baker": 1.15, "singer": 1.0, "pim": 1.9, "bram": .7, "oriel": 1.2, "thessa": 1.1, "fen": 1.3, "nettie": .9, "owl": .8, "hobbin": .75, "wenna": 1.25, "dob": .62, "ilva": 1.05, "ghost": 1.45, "moss": .85, "under": .55, "pickle": .7, "pickle2": .7}

var on := true
var mix := AudioStreamSynchronized.new()
var music := AudioStreamPlayer.new()
var level := []
var air := {}
var pool := []
var next := 0
var step_in := 0.0
var bed := ""

func _ready() -> void:
	mix.stream_count = PARTS.size()
	for i in PARTS.size():
		mix.set_sync_stream(i, _loop("music_" + PARTS[i]))
		mix.set_sync_stream_volume(i, -80.0)
		level.append(0.0)
	music.stream = mix
	add_child(music)
	music.play()
	for a in ["wind", "fire", "birds", "night", "water", "clock"]:
		var p := AudioStreamPlayer.new()
		p.stream = _loop("air_" + a)
		p.volume_db = -80
		add_child(p)
		p.play()
		air[a] = [p, 0.0]
	for i in 8:
		pool.append(AudioStreamPlayer.new())
		add_child(pool[i])

func _loop(file: String) -> AudioStreamWAV:
	var w: AudioStreamWAV = load("res://sound/%s.wav" % file).duplicate()
	w.loop_mode = AudioStreamWAV.LOOP_FORWARD
	w.loop_end = int(round(w.get_length() * w.mix_rate))
	return w

func play(file: String, pitch := 1.0, volume := 0.0) -> void:
	if not on or not ResourceLoader.exists("res://sound/%s.wav" % file):
		return
	var p: AudioStreamPlayer = pool[next]
	next = (next + 1) % pool.size()
	p.stream = load("res://sound/%s.wav" % file)
	p.pitch_scale = pitch
	p.volume_db = volume
	p.play()

func blip(who: String) -> void:
	play("blip", VOICE.get(who, 1.0) * randf_range(.92, 1.1), -9)

func walk(room: String, dt: float) -> void:
	step_in -= dt
	if step_in <= 0:
		step_in = 0.28
		play("step_%s%d" % [FLOORS.get(room, "wood"), randi() % 3], randf_range(.93, 1.07), -8)

func loudness(part: String, rules, scene: String) -> float:
	if scene == "title":
		return LOUD[part] * (1.0 if part in ["box", "harp", "bells"] else 0.0)
	if scene == "list":          # the quiet ending
		return LOUD[part] * (0.7 if part == "box" else 0.0)
	if scene != "":              # all the friends you made play at the end
		return LOUD[part] if part in ["box", "harp", "bass"] or (WAKE.has(part) and rules.holds(WAKE[part])) else 0.0
	if not rules.holds("awake"):
		return LOUD[part] * 0.5 if part == "box" else 0.0
	var here: String = rules.s.room
	if here == "attic" and not rules.holds("lantern"):
		return LOUD[part] if part == "drone" else 0.0
	if here == "attic" and rules.holds("banished"):
		return LOUD[part] * 0.4 if part == "box" else 0.0
	if here == "glade" and rules.holds("night"):
		return LOUD[part] if part in ["box", "choir", "bells", "drone"] else 0.0
	if part == "drone":
		return LOUD[part] if part in ALWAYS.get(here, []) else 0.0
	if part == "box":
		return LOUD[part] * (0.55 if here in ["market", "town"] else 1.0)
	return LOUD[part] if part in ALWAYS.get(here, []) or rules.holds(WAKE[part]) else 0.0

func mixdown(rules, scene: String, dt: float) -> void:
	for i in PARTS.size():
		level[i] = move_toward(level[i], loudness(PARTS[i], rules, scene) if on else 0.0, dt * (.35 if on else 2.0))
		mix.set_sync_stream_volume(i, linear_to_db(maxf(level[i] * .8, .0001)))
	var want: Array = AIR.get(rules.s.room, []).duplicate() if scene == "" else []
	if scene == "" and ((rules.s.room == "kitchen" and rules.holds("stove")) or (rules.s.room == "shop" and rules.holds("cauldronlit"))):
		want.append("fire")
	if rules.s.room == "glade" and rules.holds("night"):
		want.erase("wind")
	elif rules.s.room == "glade":
		want.erase("night")
	for a in air:
		var full: float = {"wind": .3, "birds": .55, "water": .16 if rules.s.room != "forest" else .3, "fire": .8, "clock": .5, "night": .4}[a]
		air[a][1] = move_toward(air[a][1], full if on and a in want else 0.0, dt * .5)
		air[a][0].volume_db = linear_to_db(maxf(air[a][1], .0001))
