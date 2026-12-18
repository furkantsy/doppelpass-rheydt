extends VehicleBody3D
## Auto mit echter Fahrphysik (Federung, Reifenhaftung), Verfolgerkamera beim Fahren

const COLORS := ["#1c2733", "#8c1d18", "#e8e6e1", "#2d2f33", "#46607a", "#5a5f63", "#0f3d2e", "#b8860b", "#202020", "#7d8590", "#c0c4c8", "#d9d9d6", "#2a3f66", "#5b2b2b"]
const FWD := 1.0 # Vorzeichen der Motorkraft (Fahrzeug-Vorderseite = +Z)

var driven := false
var drive_input := {}
var cam: Camera3D = null
var rig: Node3D
var cam_yaw := 0.0
var steer_now := 0.0

func setup(kind: String, seed: int) -> void:
	mass = 1250.0
	center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM
	center_of_mass = Vector3(0, 0.35, 0)
	var model: Node3D = load("res://assets/models/car_%s.glb" % kind).instantiate()
	add_child(model)
	var paint := StandardMaterial3D.new()
	paint.albedo_color = Color(COLORS[seed % COLORS.size()])
	paint.metallic = 0.45
	paint.roughness = 0.28
	paint.clearcoat_enabled = true
	paint.clearcoat = 1.0
	paint.clearcoat_roughness = 0.08
	var body: MeshInstance3D = model.find_child("body", true, false)
	if body:
		body.set_surface_override_material(0, paint)
		var cs := CollisionShape3D.new()
		cs.shape = body.mesh.create_convex_shape(true, true)
		add_child(cs)
	var glass: MeshInstance3D = model.find_child("glass", true, false)
	if glass:
		var gm := StandardMaterial3D.new()
		gm.albedo_color = Color(0.06, 0.08, 0.1)
		gm.metallic = 0.3
		gm.roughness = 0.04
		glass.set_surface_override_material(0, gm)
	for i in 4:
		var wm: MeshInstance3D = model.find_child("wheel%d" % i, true, false)
		if wm == null:
			continue
		var w := VehicleWheel3D.new()
		var r: float = wm.mesh.get_aabb().size.y * 0.5
		w.wheel_radius = r
		w.wheel_rest_length = 0.14
		w.suspension_travel = 0.18
		w.suspension_stiffness = 45.0
		w.suspension_max_force = 12000.0
		w.damping_compression = 0.85
		w.damping_relaxation = 1.1
		w.wheel_friction_slip = 2.6
		w.wheel_roll_influence = 0.25
		var front: bool = wm.position.z > 0.0
		w.use_as_steering = front
		w.use_as_traction = not front
		w.position = Vector3(wm.position.x, r + 0.1, wm.position.z)
		add_child(w)
		wm.reparent(w, false)
		wm.position = Vector3.ZERO
	brake = 40.0

func attach_camera(c: Camera3D) -> void:
	cam = c
	if rig == null:
		rig = Node3D.new()
		rig.top_level = true
		add_child(rig)
	cam_yaw = rotation.y
	cam.reparent(rig, false)
	cam.current = true

func _physics_process(delta: float) -> void:
	var spd := linear_velocity.dot(global_transform.basis.z)
	if not driven:
		engine_force = 0.0
		brake = 40.0 if absf(spd) < 1.0 else 8.0
		steering = 0.0
		return
	var st: float = drive_input.get("steer", 0.0)
	var gas: float = drive_input.get("gas", 0.0)
	var br: float = drive_input.get("brake", 0.0)
	var hb: bool = drive_input.get("hb", false)
	var max_st: float = 0.55 / (1.0 + absf(spd) / 14.0)
	steer_now = lerpf(steer_now, st * max_st, minf(1.0, 6.0 * delta))
	steering = steer_now
	engine_force = 0.0
	brake = 0.0
	if gas > 0.0:
		engine_force = FWD * 5200.0 * gas * (1.0 - clampf(spd / 50.0, 0.0, 1.0))
	if br > 0.0:
		if spd > 1.0:
			brake = 28.0 * br
		else:
			engine_force = -FWD * 3200.0 * br
	if hb:
		brake = 22.0
	# Kamera hinter dem Auto
	if cam and rig:
		var target_yaw := rotation.y if spd > -2.0 else rotation.y + PI
		cam_yaw = lerp_angle(cam_yaw, target_yaw, minf(1.0, 3.0 * delta))
		var dist := 6.6 + absf(spd) * 0.06
		var back := Vector3(sin(cam_yaw), 0, cos(cam_yaw))
		var want := global_position - back * dist + Vector3(0, 2.5 + absf(spd) * 0.012, 0)
		rig.global_position = rig.global_position.lerp(want, minf(1.0, 10.0 * delta))
		rig.look_at(global_position + back * 4.0 + Vector3(0, 1.1, 0), Vector3.UP)
		cam.position = Vector3.ZERO
		cam.rotation = Vector3.ZERO
		cam.fov = lerpf(cam.fov, 62.0 + minf(14.0, absf(spd) * 0.3), minf(1.0, 3.0 * delta))
