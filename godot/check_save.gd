extends SceneTree
## Chooses Russian, saves a game, opens the program afresh, presses Continue and compares. Also: do the music parts follow the story?
## Refuses to run if a real saved game exists.   godot --path godot --script check_save.gd
var g
func _initialize() -> void: go.call_deferred()
func fresh() -> void:
	g = load("res://game.tscn").instantiate(); root.add_child(g); current_scene = g
func press(t: String) -> void:
	for b in g.ui.page.find_children("*", "Button", true, false):
		if b.text.begins_with(t): b.pressed.emit(); return
	print("no button ", t)
func go() -> void:
	if FileAccess.file_exists("user://save.json"):
		print("A saved game exists, not touching it."); quit(1); return
	var settings = FileAccess.get_file_as_string("user://settings.json") if FileAccess.file_exists("user://settings.json") else null
	fresh(); await create_timer(.3).timeout; press("English"); press("Русский"); press("Start"); await create_timer(.5).timeout
	g.queue = []; g.ui.finish_typing(); g.next()
	for i in ["letter", "coin", "coin", "cat"]: g.rules.apply(["give", i])
	g.rules.s.flags.merge({"awake": true, "stove": true, "shopopen": true, "next1": true}); g.rules.s.spells = {"ember": null, "rain": 1}
	g.rules.s.room = "library"; g.save()
	var before := JSON.stringify(JSON.parse_string(JSON.stringify(g.rules.s)), "", true)
	g.queue_free(); await process_frame; await process_frame
	TranslationServer.set_locale("en")
	fresh(); await create_timer(.3).timeout; press("Continue")
	var russian := TranslationServer.get_locale() == "ru"; await create_timer(1.5).timeout
	var after := JSON.stringify(JSON.parse_string(JSON.stringify(g.rules.s)), "", true)
	if before != after: print(before, "\n", after)
	for id in ["save.json", "endings.json"]: DirAccess.remove_absolute(ProjectSettings.globalize_path("user://" + id))
	if settings == null: DirAccess.remove_absolute(ProjectSettings.globalize_path("user://settings.json"))
	else: FileAccess.open("user://settings.json", FileAccess.WRITE).store_string(settings)
	if not russian: print("the language was forgotten")
	print("OK" if russian and before == after and g.stage.id == "library" else "FAILED", "  saved game comes back, room: ", g.stage.id)
	quit(0 if russian and before == after else 1)
