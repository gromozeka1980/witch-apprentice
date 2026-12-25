extends Node2D
## The kitchen: click to walk, click the stove to light it.

const FLOOR := Vector2(150, 1600)
const STOVE := Rect2(505, 350, 330, 490)
const STOVE_SPOT := 830.0

var hosted := false              ## true when the whole game shows this kitchen as one of its rooms
@onready var girl: Node2D = $Apprentice
@onready var cam: Camera2D = $Camera
@onready var room: ShaderMaterial = $Room.material
var fire := 0.0
var lit := false
var busy := false
var clock := 0.0
var hide_cat := 0.0

func _ready() -> void:
	if hosted:                   # the game brings its own apprentice, camera and bubbles
		for n in [$Apprentice, $Camera, $UI]:
			remove_child(n)
			n.queue_free()
		girl = get_parent().girl
		cam = get_parent().cam
		return
	cam.position.x = clampf(girl.position.x, 873, 1047)
	cam.reset_smoothing()
	await get_tree().create_timer(1.2).timeout
	if not lit and not busy:
		think("The kettle’s full, but the stove is stone cold.")

func _unhandled_input(event: InputEvent) -> void:
	if not hosted and event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		click(get_global_mouse_position())

func click(at: Vector2) -> void:
	if busy:
		return
	$UI/Bubble.hide()
	if STOVE.has_point(at):
		use_stove()
	else:
		girl.walk_to(clampf(at.x, FLOOR.x, FLOOR.y))

func use_stove() -> void:
	busy = true
	if absf(girl.position.x - STOVE_SPOT) > 1.0:
		girl.walk_to(STOVE_SPOT)
		await girl.arrived
	girl.face(STOVE.get_center().x)
	if lit:
		think("The kettle’s singing. First cheerful sound all day.")
	else:
		await get_tree().create_timer(0.15).timeout
		await girl.cast()
		light_fire()
		await get_tree().create_timer(1.1).timeout
		think("There. Suddenly it feels like a kitchen again.")
	busy = false

func light_fire() -> void:
	lit = true
	$Sparks.restart()
	var t := create_tween()
	t.tween_property(self, "fire", 1.12, 0.35).set_ease(Tween.EASE_OUT)
	t.tween_property(self, "fire", 1.0, 0.8)
	$Embers.emitting = true
	await get_tree().create_timer(2.0).timeout
	$Steam.emitting = true

func think(words: String) -> void:
	$UI/Bubble/Words.text = words
	$UI/Bubble.reset_size()
	$UI/Bubble.show()
	var mine := words
	await get_tree().create_timer(4.5).timeout
	if $UI/Bubble/Words.text == mine:
		$UI/Bubble.hide()

func _process(dt: float) -> void:
	clock += dt
	# two flickers that never quite repeat
	var f := 0.5 + 0.22 * sin(clock * 9.1) + 0.16 * sin(clock * 14.7 + 1.0) + 0.12 * sin(clock * 23.3)
	var l := 0.5 + 0.3 * sin(clock * 5.3) + 0.2 * sin(clock * 11.9 + 2.0)
	room.set_shader_parameter("fire", fire * lerpf(0.86, 1.04, f))
	room.set_shader_parameter("lamp", lerpf(0.72, 0.86, l))
	$FireLight.energy = fire * lerpf(0.75, 1.05, f)
	$LampLight.energy = lerpf(0.55, 0.7, l)
	$Mood.color = Color(0.62, 0.66, 0.80).lerp(Color(0.74, 0.68, 0.72), fire)
	$Front.modulate = Color(0.42, 0.46, 0.62).lerp(Color(0.95, 0.86, 0.86), fire)
	# things that hang sway, each at its own pace
	for i in $Hanging.get_child_count():
		$Hanging.get_child(i).rotation = 0.022 * sin(clock * (0.9 + i * 0.13) + i * 1.7)
	$Hanging/Lamp/Flame.scale = Vector2(0.13 + 0.012 * l, 0.27 + 0.05 * f)
	$Spider.position.y = 175 + 38 * sin(clock * 0.45)
	$Spider/Thread.points[0].y = (62 - $Spider.position.y) / $Spider.scale.y
	# the cat ducks behind the pots when she comes near
	hide_cat = move_toward(hide_cat, 1.0 if girl.position.x > 1400 else 0.0, dt * (4.0 if girl.position.x > 1400 else 0.7))
	$Front/Cat.position.y = 806 + 140 * hide_cat + 3 * sin(clock * 1.6)
	$Front.position.x = (960 - cam.get_screen_center_position().x) * 0.4
	if not hosted:
		_play_alone()

func _play_alone() -> void:
	var keys := Input.get_axis("ui_left", "ui_right")
	if keys and not busy:
		$UI/Bubble.hide()
		girl.walk_to(clampf(girl.position.x + keys * 12.0, FLOOR.x, FLOOR.y))
	cam.position.x = clampf(girl.position.x, 873, 1047)
	Input.set_default_cursor_shape(Input.CURSOR_POINTING_HAND if STOVE.has_point(get_global_mouse_position()) else Input.CURSOR_ARROW)
	var head := get_viewport().get_canvas_transform() * (girl.position + Vector2(0, -375))
	var b: Control = $UI/Bubble
	b.position = Vector2(clampf(head.x - b.size.x / 2, 20, 1900 - b.size.x), head.y - b.size.y)
