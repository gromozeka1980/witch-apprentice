extends Node2D
## The apprentice is a paper puppet: every part is a separate picture turning around its own joint.

signal arrived

const LEG := 218.0               ## leg length in puppet units
const UPPER := 105.0             ## shoulder to elbow
const FORE := 90.0               ## elbow to the palm

@onready var rig: Node2D = $Rig
@onready var parts := {}
var speed := 215.0
var swing := 0.42                ## how far the legs open, in radians
var scarf := false               ## a present from Thessa
var cup := 0.0                   ## seconds of drinking left
var target := NAN
var phase := 0.0
var stride := 0.0                ## 0 standing, 1 walking
var facing := 1.0
var reach := 0.0                 ## 0 arm down, 1 arm raised
var blink_in := 2.0
var clock := 0.0
var mood := ""                   ## "", joy, laugh, surprise, sad or think
var mood_time := 0.0             ## seconds since the mood came
var feeling := 0.0               ## 0 calm, 1 the whole pose of the mood
var pose := ""                   ## the mood whose pose is showing, also while it fades
var talking := false
var grab := 0.0                  ## 0 upright, 1 her hand is at the thing
var grab_at := Vector2.ZERO      ## the thing, seen from her shoulder
var grab_low := 0.0              ## 0 standing, 1 crouching
var braid := 0.0
var near := Vector2.ZERO         ## near arm: angle of the shoulder, angle of the elbow
var far := Vector2.ZERO
var faces := {}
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
	faces[""] = [open_eyes, load("res://art/apprentice/head_talk.png")]
	for m in ["surprise", "sad", "think"]:
		faces[m] = [load("res://art/apprentice/head_%s.png" % m), load("res://art/apprentice/head_%s_talk.png" % m)]
	faces.laugh = [load("res://art/apprentice/head_laugh.png"), load("res://art/apprentice/head_laugh.png")]
	faces.joy = faces.laugh

func walk_to(x: float) -> void:
	target = x

func face(x: float) -> void:
	if absf(x - position.x) > 2.0:
		facing = signf(x - position.x)

func cast() -> void:
	var t := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	t.tween_property(self, "reach", 1.0, 0.35)
	t.tween_callback(func(): $Rig/NearArm/Fore/Spark.restart())
	t.tween_interval(0.55)
	t.tween_property(self, "reach", 0.0, 0.45).set_trans(Tween.TRANS_SINE)
	await get_tree().create_timer(0.4).timeout

## The moods are listed line by line in data/moods.json.
func feel(m: String) -> void:
	if m != mood:
		mood = m
		mood_time = 0.0

## Reaches for a thing; for a low one she crouches. The hand is there after 0.35 seconds.
func take(at: Vector2, low := false) -> void:
	grab_low = 1.0 if low else 0.0
	grab_at = (at - position - (rig.position + home.NearArm * size) * Vector2(facing, 1)) / size
	grab_at.x = maxf(absf(grab_at.x), 90.0)
	grab_at.y = maxf(grab_at.y, -70.0)       # higher, her own hat is in the way
	if low:
		grab_at = Vector2(110, 160)
	var t := create_tween().set_trans(Tween.TRANS_SINE)
	t.tween_property(self, "grab", 1.0, 0.35).set_ease(Tween.EASE_OUT)
	t.tween_interval(0.2)
	t.tween_property(self, "grab", 0.0, 0.4)

## Shoulder and elbow angles that bring the palm to a point seen from the shoulder.
func bend(to: Vector2) -> Vector2:
	var d := clampf(to.length(), 40.0, UPPER + FORE - 3.0)
	var turn := -atan2(to.x, to.y)
	var a := acos(clampf((UPPER * UPPER + d * d - FORE * FORE) / (2.0 * UPPER * d), -1.0, 1.0))
	var e := acos(clampf((UPPER * UPPER + FORE * FORE - d * d) / (2.0 * UPPER * FORE), -1.0, 1.0))
	return Vector2(turn + a, e - PI)

func _process(dt: float) -> void:
	clock += dt
	mood_time += dt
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
	near = Vector2(s * 0.45 + 0.1 - 0.03 * breath, -0.2 - 0.3 * stride - 0.25 * maxf(0.0, -s))
	far = Vector2(-s * 0.45 + 0.05, -0.2 - 0.3 * stride - 0.25 * maxf(0.0, s))
	near = near.lerp(bend(Vector2(118, -30)) if cup > 0.0 else Vector2(-1.6, -0.35), reach)
	parts.Scarf.position = home.Scarf + lift
	parts.ScarfEnd.position = home.ScarfEnd + lift
	parts.Braid.position = home.Braid + lift
	braid = lerpf(braid, 0.16 * stride + 0.07 * sin(phase * 2.0 - 0.8) * stride + 0.02 * sin(clock * 1.3), 1.0 - exp(-8.0 * dt))
	parts.Braid.rotation = braid
	_feelings(dt)
	rig.scale.x = move_toward(rig.scale.x, facing * size, dt * size * 14.0)
	parts.Scarf.visible = scarf
	parts.ScarfEnd.visible = scarf
	cup -= dt
	$Rig/NearArm/Fore/Cup.visible = cup > 0.0
	blink_in -= dt
	parts.Head.texture = closed_eyes if blink_in < 0.12 and mood == "" and not talking else faces[mood][1 if talking and fmod(clock, 0.26) < 0.13 else 0]
	if blink_in < 0.0:
		blink_in = randf_range(1.8, 5.0)

## Adds the pose of the mood and the bending on top of standing and walking.
func _feelings(dt: float) -> void:
	if mood != "" and (pose == mood or feeling == 0.0):
		pose = mood
		feeling = move_toward(feeling, 1.0, dt * 6.0)
	else:
		feeling = move_toward(feeling, 0.0, dt * 8.0)
	var w := smoothstep(0.0, 1.0, feeling) * (1.0 - stride) * (1.0 - grab)
	var lean := 0.0
	var up := 0.0
	match pose:
		"surprise":
			lean = -0.09
			up = 26.0 * sin(PI * clampf(mood_time / 0.3, 0.0, 1.0))
			near = near.lerp(Vector2(-0.45, -1.5), w)
			far = far.lerp(Vector2(-0.75, -1.35), w)
		"joy":
			var wave := 0.18 * sin(mood_time * 15.0)
			up = 34.0 * absf(sin(mood_time * 7.5)) * (1.0 if mood_time < 1.25 else 0.0)
			near = near.lerp(Vector2(-1.5, -0.8 + wave), w)
			far = far.lerp(Vector2(-1.95, -0.65 - wave), w)
		"laugh":
			var shake := sin(mood_time * 19.0) * maxf(0.25, 1.0 - mood_time * 0.45)
			lean = -0.05 + 0.025 * shake
			up = 3.0 * shake
			parts.Head.rotation += (-0.13 + 0.03 * shake) * w
			near = near.lerp(bend(Vector2(62, 118)), w)
		"sad":
			lean = 0.07
			parts.Head.rotation += 0.13 * w
			parts.Head.position.y += 8.0 * w
			near = near.lerp(Vector2(0.0, -0.1), w)
		"think":
			lean = -0.03
			parts.Head.rotation += -0.07 * w
			near = near.lerp(bend(Vector2(104, -50 + 3.0 * sin(clock * 5.0))), w)
	# everything above the hips turns around the hips; the braid and the arms keep hanging
	lean = lean * w + (0.08 + 0.34 * grab_low) * grab
	var hip: Vector2 = home.Body
	for n in ["Body", "Head", "Scarf", "ScarfEnd", "NearArm", "FarArm", "Braid"]:
		parts[n].position = hip + (parts[n].position - hip).rotated(lean)
	parts.Body.rotation += lean * 0.8
	parts.Scarf.rotation = lean
	parts.ScarfEnd.rotation = braid * 0.7        # it swings with the braid
	parts.Head.rotation += lean * 0.6
	parts.Neck.position = parts.Head.position
	parts.Neck.rotation = parts.Head.rotation
	near = near.lerp(bend(grab_at), grab)
	far = far.lerp(Vector2(-0.35, -0.9), grab * grab_low)      # the other hand rests on her knee
	parts.NearArm.rotation = near.x
	$Rig/NearArm/Fore.rotation = near.y
	parts.FarArm.rotation = far.x
	$Rig/FarArm/Fore.rotation = far.y
	$Rig/NearArm/Fore/Cup.rotation = -near.x - near.y
	# crouching: she sinks, the feet stay where they are and the skirt hides the knees
	var low := 112.0 * grab * grab_low
	parts.NearLeg.position.y -= low
	parts.FarLeg.position.y -= low
	rig.position.y += (low - up * w) * size

func drink() -> void:
	cup = 2.4
	var t := create_tween().set_trans(Tween.TRANS_SINE)
	t.tween_property(self, "reach", 1.0, 0.5)
	t.tween_interval(1.4)
	t.tween_property(self, "reach", 0.0, 0.5)

func home_scale(part: String) -> float:
	return parts[part].get_meta("size", 1.0)
