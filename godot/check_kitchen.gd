extends SceneTree
## Plays the scene by itself and checks it. Run:  godot --path godot --script check_kitchen.gd
## Add  -- some/folder  to save pictures of each step there.
var shots := ""
func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args: shots = args[0]
	play.call_deferred()
func snap(nm: String) -> void:
	if shots:
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(shots + "/" + nm + ".png")
func pause(s: float) -> void:
	await create_timer(s).timeout
func play() -> void:
	var k = load("res://kitchen.tscn").instantiate()
	root.add_child(k)
	var girl = k.get_node("Apprentice")
	await pause(1.6); await snap("1_cold")
	assert(k.fire == 0.0 and not k.lit)
	k.click(Vector2(675, 650)); await pause(0.55); await snap("2_walk_a")
	await pause(0.17); await snap("3_walk_b")
	await girl.arrived; await pause(0.5); await snap("4_cast")
	await pause(0.45); await snap("5_flare")
	await pause(3.6); await snap("6_lit")
	assert(k.lit and is_equal_approx(k.fire, 1.0) and is_equal_approx(girl.position.x, k.STOVE_SPOT) and girl.facing == -1.0)
	k.click(Vector2(5000, 900)); await pause(1.5); await snap("7_walk_right")
	await girl.arrived; await pause(0.6); await snap("8_right")
	assert(girl.position.x == k.FLOOR.y and k.hide_cat == 1.0)
	print("OK"); quit()
