extends Node2D
## The apprentice is a paper puppet: every part is a separate picture turning around its own joint.

signal arrived

const LEG := 218.0               ## leg length in puppet units

@onready var rig: Node2D = $Rig
@onready var parts := {}
var speed := 215.0
var swing := 0.42                ## how far the legs open, in radians
var scarf := false               ## a present from Sister Ilva
var cup := 0.0                   ## seconds of drinking left
var target := NAN
var phase := 0.0
var stride := 0.0                ## 0 standing, 1 walking
var facing := 1.0
var reach := 0.0                 ## 0 arm down, 1 arm raised
var blink_in := 2.0
var clock := 0.0
var home := {}
var size := 1.0
var open_eyes: Texture2D
@export var closed_eyes: Texture2D

func _ready() -> void:
	size = rig.scale.y
	for p in rig.get_children():
		parts[p.name] = p
		home[p.name] = p.position
	open_eyes = parts.Head.texture

func walk_to(x: float) -> void:
	target = x

func face(x: float) -> void:
	if absf(x - position.x) > 2.0:
		facing = signf(x - position.x)

func cast() -> void:
	var t := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	t.tween_property(self, "reach", 1.0, 0.35)
	t.tween_callback(func(): $Rig/NearArm/Spark.restart())
	t.tween_interval(0.55)
	t.tween_property(self, "reach", 0.0, 0.45).set_trans(Tween.TRANS_SINE)
	await get_tree().create_timer(0.4).timeout

func _process(dt: float) -> void:
	clock += dt
	var moved := 0.0
	if not is_nan(target):
		face(target)
		var before := position.x
		position.x = move_toward(position.x, target, speed * dt)
		moved = absf(position.x - before)
		if position.x == target:
			target = NAN
			arrived.emit()
	stride = move_toward(stride, 1.0 if moved > 0.0 else 0.0, dt * 6.0)
	phase += moved * PI / (2.0 * LEG * sin(swing) * size)
	if moved == 0.0 and stride == 0.0:
		phase = 0.0
	_pose(dt)

func _pose(dt: float) -> void:
	var s := sin(phase) * stride
	var c := cos(phase) * stride
	var breath := sin(clock * 1.9)
	parts.NearLeg.rotation = -s * swing
	parts.FarLeg.rotation = s * swing
	# the leg that swings forward leaves the floor a little
	parts.NearLeg.position = home.NearLeg - Vector2(0, maxf(0.0, c) * 26.0)
	parts.FarLeg.position = home.FarLeg - Vector2(0, maxf(0.0, -c) * 26.0)
	# hips sink when the legs are apart, so the feet stay on the floor
	rig.position.y = LEG * (1.0 - cos(s * swing)) * size
	parts.Body.scale.y = home_scale("Body") * (1.0 + 0.010 * breath)
	parts.Body.rotation = 0.03 * stride
	var lift := Vector2(2.0 * stride, -3.0 * breath)
	parts.Head.position = home.Head + lift
	parts.Head.rotation = 0.012 * sin(clock * 1.1) + 0.025 * sin(phase * 2.0) * stride - 0.08 * reach
	parts.NearArm.position = home.NearArm + lift
	parts.FarArm.position = home.FarArm + lift
	parts.NearArm.rotation = lerpf(s * 0.5 - 0.03 * breath, -1.95, reach)
	parts.FarArm.rotation = -s * 0.5
	parts.Braid.position = home.Braid + lift
	parts.Braid.rotation = lerpf(parts.Braid.rotation, 0.16 * stride + 0.07 * sin(phase * 2.0 - 0.8) * stride + 0.02 * sin(clock * 1.3), 1.0 - exp(-8.0 * dt))
	rig.scale.x = move_toward(rig.scale.x, facing * size, dt * size * 14.0)
	$Rig/Scarf.visible = scarf
	cup -= dt
	$Rig/NearArm/Cup.visible = cup > 0.0
	blink_in -= dt
	parts.Head.texture = closed_eyes if blink_in < 0.12 else open_eyes
	if blink_in < 0.0:
		blink_in = randf_range(1.8, 5.0)

func drink() -> void:
	cup = 2.4
	var t := create_tween().set_trans(Tween.TRANS_SINE)
	t.tween_property(self, "reach", 1.12, 0.5)
	t.tween_interval(1.4)
	t.tween_property(self, "reach", 0.0, 0.5)

func home_scale(part: String) -> float:
	return parts[part].get_meta("size", 1.0)
