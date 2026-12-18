extends Node3D
## Doppelpass Rheydt – Hauptszene: Licht, Stadt aus OpenStreetMap, Spieler, Autos, Passanten, Oberfläche

const City = preload("res://scripts/city.gd")
const PlayerScript = preload("res://scripts/player.gd")
const CarScript = preload("res://scripts/car.gd")
const TouchUI = preload("res://scripts/touch_ui.gd")
const Peds = preload("res://scripts/peds.gd")

var W: Dictionary = {}
var player: CharacterBody3D
var cam: Camera3D
var ui: CanvasLayer
var peds: Node3D
var cars: Array = []
var current_car = null
var sun: DirectionalLight3D
var street_t := 0.0
var park_t := 0.0
var roads: Array = []

func _ready() -> void:
	var txt := FileAccess.get_file_as_string("res://data/rheydt_world.json")
	W = JSON.parse_string(txt)
	roads = W.get("roads", [])
	_setup_env()
	City.build(self, W)
	# Spieler am Rheydter Marktplatz
	player = CharacterBody3D.new()
	player.set_script(PlayerScript)
	add_child(player)
	var start := Vector3(0, 0.1, 12)
	for pl in W.get("places", []):
		if pl[0] == "Rheydter Marktplatz":
			start = Vector3(pl[1], 0.1, pl[2])
	player.global_position = start
	cam = player.cam
	# Passanten
	peds = Node3D.new()
	peds.set_script(Peds)
	add_child(peds)
	peds.setup(W, player)
	# Bedienung
	ui = CanvasLayer.new()
	ui.set_script(TouchUI)
	add_child(ui)
	player.ui = ui
	_spawn_parked(true)
	_test_hooks()

# Testmodus: --shot=Datei.png [--pos=x,z] [--yaw=rad] [--frames=n] [--car] -> Bildschirmfoto und beenden
func _test_hooks() -> void:
	var args := OS.get_cmdline_user_args()
	var shot := ""
	var frames := 90
	var drive := false
	for a in args:
		if a.begins_with("--shot="): shot = a.substr(7)
		elif a.begins_with("--frames="): frames = int(a.substr(9))
		elif a.begins_with("--pos="):
			var q := a.substr(6).split(",")
			player.global_position = Vector3(float(q[0]), 0.2, float(q[1]))
		elif a.begins_with("--yaw="): player.yaw = float(a.substr(6))
		elif a.begins_with("--pitch="): player.pitch = float(a.substr(8))
		elif a == "--car": drive = true
	if shot == "":
		return
	for i in frames:
		await get_tree().physics_frame
		if drive and i == 30:
			_spawn_parked(false)
			var c = _nearest_car(80.0)
			if c:
				_enter_car(c)
		if drive and current_car and i > 30:
			current_car.drive_input = {"gas": 1.0, "steer": 0.0}
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	img.save_png(shot)
	print("SHOT ", shot, " fps=", Engine.get_frames_per_second(), " car=", current_car != null, " pos=", player.global_position)
	get_tree().quit()

func _setup_env() -> void:
	var env := Environment.new()
	var sky := Sky.new()
	var sm := ProceduralSkyMaterial.new()
	sm.sky_top_color = Color(0.24, 0.45, 0.78)
	sm.sky_horizon_color = Color(0.72, 0.8, 0.88)
	sm.sky_curve = 0.12
	sm.ground_bottom_color = Color(0.25, 0.24, 0.22)
	sm.ground_horizon_color = Color(0.7, 0.75, 0.8)
	sm.sun_angle_max = 25.0
	sm.sun_curve = 0.1
	sm.sky_energy_multiplier = 1.1
	sky.sky_material = sm
	sky.radiance_size = Sky.RADIANCE_SIZE_256
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 1.3
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_AGX
	env.tonemap_exposure = 1.25
	env.ssao_enabled = true
	env.ssao_radius = 1.4
	env.ssao_intensity = 2.0
	env.ssil_enabled = true
	env.ssil_radius = 4.0
	env.ssil_intensity = 0.8
	env.ssao_power = 1.6
	env.ssao_detail = 0.6
	env.glow_enabled = true
	env.glow_intensity = 0.25
	env.glow_bloom = 0.04
	env.fog_enabled = true
	env.fog_light_color = Color(0.72, 0.78, 0.86)
	env.fog_density = 0.0012
	env.fog_aerial_perspective = 0.6
	env.fog_sky_affect = 0.0
	env.adjustment_enabled = true
	env.adjustment_saturation = 1.06
	env.adjustment_contrast = 1.04
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-38, -32, 0)
	sun.light_energy = 1.25
	sun.light_color = Color(1.0, 0.96, 0.9)
	sun.shadow_enabled = true
	sun.shadow_blur = 1.2
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_max_distance = 120.0
	sun.shadow_bias = 0.03
	sun.shadow_normal_bias = 1.2
	sun.sky_mode = DirectionalLight3D.SKY_MODE_LIGHT_AND_SKY
	add_child(sun)

func _physics_process(delta: float) -> void:
	# Auto: einsteigen / aussteigen
	if current_car == null:
		var near = _nearest_car(3.0)
		ui.show_car_button(near != null, "AUTO")
		if near != null and ui.take_tap("car"):
			_enter_car(near)
	else:
		ui.show_car_button(true, "RAUS")
		if not OS.get_cmdline_user_args().has("--car"):
			current_car.drive_input = ui.drive_state()
		player.global_position = current_car.global_position
		if ui.take_tap("car") and current_car.linear_velocity.length() < 6.0:
			_exit_car()
	park_t -= delta
	if park_t <= 0.0:
		park_t = 1.0
		_spawn_parked(false)
	street_t -= delta
	if street_t <= 0.0:
		street_t = 0.5
		ui.set_street(_street_name())

func _nearest_car(maxd: float):
	var best = null
	var bd := maxd
	for c in cars:
		if not is_instance_valid(c):
			continue
		var d: float = c.global_position.distance_to(player.global_position) - 1.0
		if d < bd:
			bd = d
			best = c
	return best

func _enter_car(c) -> void:
	current_car = c
	c.driven = true
	player.visible = false
	player.set_physics_process(false)
	player.process_mode = Node.PROCESS_MODE_DISABLED
	c.attach_camera(cam)
	ui.set_mode("car")

func _exit_car() -> void:
	var c = current_car
	current_car = null
	c.driven = false
	c.drive_input = {}
	var side: Vector3 = c.global_transform.basis.x * 1.9
	player.process_mode = Node.PROCESS_MODE_INHERIT
	player.global_position = c.global_position + side + Vector3(0, 0.3, 0)
	player.visible = true
	player.set_physics_process(true)
	player.reattach_camera()
	ui.set_mode("foot")

# Geparkte Autos in der Nähe des Spielers (physikalisch, zum Einsteigen und Rammen)
var spawned_slots := {}
func _spawn_parked(first: bool) -> void:
	var p := player.global_position
	var slots: Array = W.get("parking", [])
	for i in slots.size():
		var s = slots[i]
		var d := Vector2(s[0] - p.x, s[1] - p.z).length()
		if d < 70.0 and not spawned_slots.has(i) and spawned_slots.size() < 22:
			var c := VehicleBody3D.new()
			c.set_script(CarScript)
			add_child(c)
			c.setup(["hatch", "sedan", "kombi", "suv", "van", "hatch", "kombi"][i % 7], i)
			c.global_position = Vector3(s[0], 0.6, s[1])
			c.rotation.y = s[2]
			cars.append(c)
			spawned_slots[i] = c
			_static_visible(i, false)
	# weit entfernte, unberührte Autos entfernen
	for i in spawned_slots.keys():
		var c = spawned_slots[i]
		if not is_instance_valid(c):
			spawned_slots.erase(i)
			continue
		if c != current_car and c.global_position.distance_to(p) > 110.0:
			var untouched: bool = c.global_position.distance_to(Vector3(slots[i][0], c.global_position.y, slots[i][1])) < 0.8
			cars.erase(c)
			c.queue_free()
			spawned_slots.erase(i)
			if untouched:
				_static_visible(i, true)

func _static_visible(i: int, on: bool) -> void:
	var refs: Dictionary = get_meta("slot_static", {})
	if not refs.has(i):
		return
	for r in refs[i]:
		var tr: Transform3D = r[2]
		r[0].set_instance_transform(r[1], tr if on else Transform3D(Basis().scaled(Vector3(0.001, 0.001, 0.001)), tr.origin))

func _street_name() -> String:
	var p := player.global_position
	if Vector2(p.x, p.z).length() < 38.0:
		return "Rheydter Marktplatz"
	var best := "Rheydt"
	var bd := 18.0
	for r in roads:
		var pts: Array = r[2]
		for i in range(pts.size() - 1):
			var a := Vector2(pts[i][0], pts[i][1])
			var b := Vector2(pts[i + 1][0], pts[i + 1][1])
			var q := Geometry2D.get_closest_point_to_segment(Vector2(p.x, p.z), a, b)
			var d := q.distance_to(Vector2(p.x, p.z)) - float(r[1]) * 0.5
			if d < bd:
				bd = d
				best = r[0]
	return best
