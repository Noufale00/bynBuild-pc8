extends Node3D
## GEM EMPIRE: RISE OF WORLDS — playable 3D merge/kingdom prototype.

const SAVE_PATH := "user://gem_empire_save.cfg"
const GRID_W := 5
const GRID_H := 4
const CELL_SIZE := 1.55
const MAX_GEM_LEVEL := 8

var gold := 250
var crystals := 25
var energy := 20
var player_level := 1
var island_level := 1
var gems: Array = []
var heroes: Array = ["Astra"]
var selected_hero := "Astra"
var missions_done: Array[String] = []
var language := "en"
var score := 0
var spawn_count := 0

var camera: Camera3D
var board_root: Node3D
var world_root: Node3D
var ui: CanvasLayer
var status_label: Label
var mission_label: Label
var gold_label: Label
var grid_buttons: Array[Button] = []
var hero_label: Label
var toast_label: Label
var texts := {
	"en": {"title":"GEM EMPIRE: RISE OF WORLDS","merge":"MERGE GEMS","spawn":"SPAWN GEM","upgrade":"UPGRADE ISLAND","hero":"UNLOCK HERO","mission":"DAILY QUEST","save":"Progress saves automatically","help":"Tap two matching gems to merge them. Spawn gems, earn gold, grow your island and unlock heroes.","empty":"Empty","gold":"Gold","crystals":"Crystals","energy":"Energy","level":"Level","island":"Island","quest":"Create a Level 3 gem","reward":"Claim +100 gold","claimed":"Quest completed!","noenergy":"Not enough energy","nogold":"Not enough gold","full":"Board is full","merged":"Great merge!","upgraded":"Island upgraded!","unlocked":"Hero unlocked!","need":"Need 500 gold","needcrystal":"Need 20 crystals","heroes":"Heroes","hero_astra":"Astra","hero_bram":"Bram","hero_lyra":"Lyra","lang":"العربية"},
	"ar": {"title":"إمبراطورية الجواهر: صعود العوالم","merge":"ادمج الجواهر","spawn":"استدعاء جوهرة","upgrade":"طوّر الجزيرة","hero":"افتح بطلاً","mission":"المهمة اليومية","save":"يُحفظ تقدمك تلقائياً","help":"اضغط جوهرتين من المستوى نفسه لدمجهما. استدعِ الجواهر واجمع الذهب وطوّر جزيرتك وافتح الأبطال.","empty":"فارغ","gold":"ذهب","crystals":"بلورات","energy":"طاقة","level":"المستوى","island":"الجزيرة","quest":"أنشئ جوهرة مستوى 3","reward":"استلم 100 ذهب","claimed":"اكتملت المهمة!","noenergy":"الطاقة غير كافية","nogold":"الذهب غير كافٍ","full":"اللوحة ممتلئة","merged":"دمج رائع!","upgraded":"تم تطوير الجزيرة!","unlocked":"تم فتح البطل!","need":"تحتاج 500 ذهب","needcrystal":"تحتاج 20 بلورة","heroes":"الأبطال","hero_astra":"أسترا","hero_bram":"برام","hero_lyra":"ليرا","lang":"English"}
}

func _ready() -> void:
	_load_game()
	_build_world()
	_build_ui()
	_refresh_board()
	_update_ui()

func _build_world() -> void:
	var env := WorldEnvironment.new()
	var environment := Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color(0.035, 0.055, 0.11)
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color(0.55, 0.65, 0.9)
	environment.ambient_light_energy = 0.8
	env.environment = environment
	add_child(env)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -30, 0)
	sun.light_energy = 1.4
	add_child(sun)

	camera = Camera3D.new()
	camera.position = Vector3(0, 11, 13)
	camera.rotation_degrees = Vector3(-38, 0, 0)
	camera.current = true
	add_child(camera)

	world_root = Node3D.new()
	world_root.name = "IslandWorld"
	add_child(world_root)
	_make_box(world_root, Vector3(0, -0.65, 0), Vector3(13, 0.8, 11), Color(0.12, 0.36, 0.27))
	_make_box(world_root, Vector3(0, -0.12, 0), Vector3(10, 0.18, 8), Color(0.25, 0.55, 0.35))
	_make_box(world_root, Vector3(0, 0.02, 0), Vector3(8.6, 0.12, 6.8), Color(0.42, 0.32, 0.22))
	# Decorative crystal towers
	for i in range(8):
		var a := float(i) * TAU / 8.0
		var p := Vector3(cos(a) * 5.1, 0.35, sin(a) * 4.2)
		_make_crystal(world_root, p, 0.65 + float(i % 3) * 0.18, Color(0.25, 0.75, 1.0))
	# Small hero statue / player avatar
	_make_character(Vector3(-4.1, 0.15, 1.8), Color(0.95, 0.68, 0.24), 1.0)

	board_root = Node3D.new()
	board_root.name = "GemBoard"
	board_root.position = Vector3(0, 0.18, 0)
	add_child(board_root)

func _make_box(parent: Node3D, pos: Vector3, size: Vector3, color: Color) -> void:
	var body := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	body.mesh = mesh
	body.position = pos
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = 0.82
	body.material_override = mat
	parent.add_child(body)

func _make_crystal(parent: Node3D, pos: Vector3, scale_value: float, color: Color) -> void:
	var gem := MeshInstance3D.new()
	var mesh := PrismMesh.new()
	mesh.size = Vector3(0.45, 1.2, 0.45)
	gem.mesh = mesh
	gem.position = pos
	gem.scale = Vector3.ONE * scale_value
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.metallic = 0.25
	mat.roughness = 0.18
	gem.material_override = mat
	parent.add_child(gem)

func _make_character(pos: Vector3, color: Color, scale_value: float) -> void:
	var root := Node3D.new()
	root.position = pos
	root.scale = Vector3.ONE * scale_value
	world_root.add_child(root)
	var body := MeshInstance3D.new()
	var capsule := CapsuleMesh.new()
	capsule.radius = 0.28
	capsule.height = 1.15
	body.mesh = capsule
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.metallic = 0.2
	body.material_override = mat
	root.add_child(body)
	var head := MeshInstance3D.new()
	var sphere := SphereMesh.new()
	sphere.radius = 0.22
	sphere.height = 0.44
	head.mesh = sphere
	head.position.y = 0.68
	head.material_override = mat
	root.add_child(head)

func _gem_color(level: int) -> Color:
	var colors := [Color(0.2,0.85,1), Color(0.35,0.55,1), Color(0.7,0.35,1), Color(1,0.35,0.62), Color(1,0.62,0.2), Color(0.45,1,0.48), Color(1,0.9,0.3), Color(1,1,1)]
	return colors[clampi(level - 1, 0, colors.size()-1)]

func _make_gem_visual(level: int, pos: Vector3) -> void:
	var gem := MeshInstance3D.new()
	var mesh := SphereMesh.new()
	mesh.radius = 0.36 + level * 0.035
	mesh.height = mesh.radius * 2.0
	gem.mesh = mesh
	gem.position = pos
	var mat := StandardMaterial3D.new()
	mat.albedo_color = _gem_color(level)
	mat.metallic = 0.35
	mat.roughness = 0.16
	mat.emission_enabled = true
	mat.emission = _gem_color(level) * 0.22
	gem.material_override = mat
	board_root.add_child(gem)

func _build_ui() -> void:
	ui = CanvasLayer.new()
	add_child(ui)
	var panel := PanelContainer.new()
	panel.position = Vector2(18, 16)
	panel.size = Vector2(360, 205)
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.025, 0.045, 0.09, 0.92)
	style.border_color = Color(0.2, 0.65, 0.9)
	style.set_border_width_all(2)
	style.set_corner_radius_all(14)
	panel.add_theme_stylebox_override("panel", style)
	ui.add_child(panel)

	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 7)
	panel.add_child(column)
	var title := Label.new()
	title.text = tr("title")
	title.add_theme_font_size_override("font_size", 19)
	title.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	column.add_child(title)
	gold_label = Label.new()
	column.add_child(gold_label)
	status_label = Label.new()
	column.add_child(status_label)
	mission_label = Label.new()
	column.add_child(mission_label)
	hero_label = Label.new()
	column.add_child(hero_label)

	var actions := HBoxContainer.new()
	actions.position = Vector2(18, 238)
	actions.add_theme_constant_override("separation", 8)
	ui.add_child(actions)
	_add_button(actions, tr("spawn"), _spawn_gem)
	_add_button(actions, tr("upgrade"), _upgrade_island)
	_add_button(actions, tr("hero"), _unlock_hero)
	_add_button(actions, tr("reward"), _claim_mission)
	_add_button(actions, tr("lang"), _toggle_language)

	var help := Label.new()
	help.position = Vector2(18, 294)
	help.size = Vector2(355, 110)
	help.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	help.text = tr("help") + "\n" + tr("save")
	help.add_theme_color_override("font_color", Color(0.82,0.9,1))
	ui.add_child(help)

	toast_label = Label.new()
	toast_label.position = Vector2(450, 28)
	toast_label.size = Vector2(390, 42)
	toast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	toast_label.add_theme_font_size_override("font_size", 22)
	toast_label.add_theme_color_override("font_color", Color(1,0.85,0.3))
	ui.add_child(toast_label)

	var grid_panel := PanelContainer.new()
	grid_panel.position = Vector2(820, 190)
	grid_panel.size = Vector2(430, 350)
	var grid_style := StyleBoxFlat.new()
	grid_style.bg_color = Color(0.025,0.045,0.09,0.9)
	grid_style.border_color = Color(0.2,0.65,0.9)
	grid_style.set_border_width_all(2)
	grid_style.set_corner_radius_all(14)
	grid_panel.add_theme_stylebox_override("panel", grid_style)
	ui.add_child(grid_panel)
	var grid := GridContainer.new()
	grid.columns = GRID_W
	grid.add_theme_constant_override("h_separation", 8)
	grid.add_theme_constant_override("v_separation", 8)
	grid_panel.add_child(grid)
	for i in range(GRID_W * GRID_H):
		var b := Button.new()
		b.custom_minimum_size = Vector2(70, 68)
		b.add_theme_font_size_override("font_size", 20)
		b.pressed.connect(_on_cell_pressed.bind(i))
		grid.add_child(b)
		grid_buttons.append(b)

func _add_button(parent: HBoxContainer, label_text: String, callback: Callable) -> void:
	var b := Button.new()
	b.text = label_text
	b.custom_minimum_size = Vector2(112, 48)
	b.pressed.connect(callback)
	parent.add_child(b)

func _refresh_board() -> void:
	for child in board_root.get_children():
		child.queue_free()
	for i in range(GRID_W * GRID_H):
		var level: int = int(gems[i]) if i < gems.size() else 0
		var x := (i % GRID_W - 2) * CELL_SIZE
		var z := (i / GRID_W - 1.5) * CELL_SIZE
		_make_box(board_root, Vector3(x, -0.05, z), Vector3(1.35,0.12,1.35), Color(0.18,0.22,0.32))
		if level > 0:
			_make_gem_visual(level, Vector3(x, 0.48 + level * 0.035, z))
		if i < grid_buttons.size():
			grid_buttons[i].text = tr("empty") if level == 0 else "◆  " + str(level)
			grid_buttons[i].modulate = Color(1,1,1) if level == 0 else _gem_color(level)

func _on_cell_pressed(index: int) -> void:
	if index >= gems.size() or int(gems[index]) == 0:
		return
	if not has_meta("selected_cell"):
		set_meta("selected_cell", index)
		grid_buttons[index].text = "✓ " + str(gems[index])
		return
	var first := int(get_meta("selected_cell"))
	remove_meta("selected_cell")
	if first == index:
		_refresh_board()
		return
	if int(gems[first]) == int(gems[index]):
		var new_level: int = mini(int(gems[index]) + 1, MAX_GEM_LEVEL)
		gems[first] = new_level
		gems[index] = 0
		var reward := 10 * new_level * island_level
		gold += reward
		score += reward
		player_level = maxi(player_level, 1 + int(score / 250))
		if new_level >= 3 and not missions_done.has("gem3"):
			mission_label.text = tr("quest") + " — " + tr("reward")
		_show_toast(tr("merged") + " +" + str(reward) + " gold")
		_refresh_board()
		_save_game()
		_update_ui()
	else:
		_show_toast("Choose two gems of the same level")
		_refresh_board()

func _spawn_gem() -> void:
	if energy <= 0:
		_show_toast(tr("noenergy"))
		return
	var empty_index := -1
	for i in range(gems.size()):
		if int(gems[i]) == 0:
			empty_index = i
			break
	if empty_index < 0:
		_show_toast(tr("full"))
		return
	energy -= 1
	spawn_count += 1
	gems[empty_index] = 1 if spawn_count % 5 != 0 else 2
	_refresh_board()
	_update_ui()
	_save_game()

func _upgrade_island() -> void:
	var cost := 200 * island_level
	if gold < cost:
		_show_toast(tr("nogold") + " (" + str(cost) + ")")
		return
	gold -= cost
	island_level += 1
	_show_toast(tr("upgraded"))
	_update_ui()
	_save_game()

func _unlock_hero() -> void:
	var options := ["Bram", "Lyra"]
	for hero in options:
		if not heroes.has(hero):
			if crystals < 20:
				_show_toast(tr("needcrystal"))
				return
			crystals -= 20
			heroes.append(hero)
			selected_hero = hero
			_show_toast(tr("unlocked") + ": " + hero)
			_update_ui()
			_save_game()
			return
	_show_toast("All heroes unlocked!")

func _claim_mission() -> void:
	if missions_done.has("gem3"):
		_show_toast(tr("claimed"))
		return
	var achieved := false
	for value in gems:
		if int(value) >= 3:
			achieved = true
			break
	if not achieved:
		_show_toast(tr("quest"))
		return
	missions_done.append("gem3")
	gold += 100
	_show_toast(tr("claimed") + " +100")
	_update_ui()
	_save_game()

func _toggle_language() -> void:
	language = "ar" if language == "en" else "en"
	_save_game()
	get_tree().reload_current_scene()

func _update_ui() -> void:
	gold_label.text = tr("gold") + ": " + str(gold) + "   " + tr("crystals") + ": " + str(crystals)
	status_label.text = tr("level") + ": " + str(player_level) + "   " + tr("energy") + ": " + str(energy) + "/20\n" + tr("island") + ": " + str(island_level)
	hero_label.text = tr("heroes") + ": " + ", ".join(PackedStringArray(heroes))
	if missions_done.has("gem3"):
		mission_label.text = tr("mission") + ": " + tr("claimed")
	else:
		mission_label.text = tr("mission") + ": " + tr("quest")

func _show_toast(message: String) -> void:
	toast_label.text = message

func _save_game() -> void:
	var cfg := ConfigFile.new()
	cfg.set_value("game", "gold", gold)
	cfg.set_value("game", "crystals", crystals)
	cfg.set_value("game", "energy", energy)
	cfg.set_value("game", "player_level", player_level)
	cfg.set_value("game", "island_level", island_level)
	cfg.set_value("game", "gems", gems)
	cfg.set_value("game", "heroes", heroes)
	cfg.set_value("game", "selected_hero", selected_hero)
	cfg.set_value("game", "missions_done", missions_done)
	cfg.set_value("game", "language", language)
	cfg.set_value("game", "score", score)
	cfg.set_value("game", "spawn_count", spawn_count)
	cfg.save(SAVE_PATH)

func _load_game() -> void:
	gems.resize(GRID_W * GRID_H)
	gems.fill(0)
	var cfg := ConfigFile.new()
	if cfg.load(SAVE_PATH) != OK:
		gems[2] = 1
		gems[7] = 1
		gems[10] = 2
		gems[14] = 1
		return
	gold = int(cfg.get_value("game", "gold", gold))
	crystals = int(cfg.get_value("game", "crystals", crystals))
	energy = int(cfg.get_value("game", "energy", energy))
	player_level = int(cfg.get_value("game", "player_level", player_level))
	island_level = int(cfg.get_value("game", "island_level", island_level))
	gems = cfg.get_value("game", "gems", gems)
	heroes = cfg.get_value("game", "heroes", heroes)
	selected_hero = str(cfg.get_value("game", "selected_hero", selected_hero))
	missions_done = cfg.get_value("game", "missions_done", missions_done)
	language = str(cfg.get_value("game", "language", language))
	score = int(cfg.get_value("game", "score", score))
	spawn_count = int(cfg.get_value("game", "spawn_count", spawn_count))

func tr(key: String) -> String:
	return str(texts.get(language, texts["en"]).get(key, key))
