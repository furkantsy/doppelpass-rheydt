extends CharacterBody3D
## Spielfigur: laufen, sprinten, umsehen (Touch und Tastatur), Schulterkamera

var ui = null
var model: Node3D
var anim: AnimationPlayer
var pivot: Node3D
var arm: SpringArm3D
var cam: Camera3D
var yaw := PI
var pitch := -0.12
var cur_anim := ""
var sprint_lock := false

func _ready() -> void:
	var col := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.35
	cap.height = 1.75
	col.shape = cap
	col.position = Vector3(0, 0.875, 0)
	add_child(col)
	model = load("res://assets/models/xbot.glb").instantiate()
	add_child(model)
	_style(model)
	anim = _find_anim(model)
	if anim:
		for n in ["idle", "walk", "run"]:
			if anim.has_animation(n):
				anim.get_animation(n).loop_mode = Animation.LOOP_LINEAR
		_play("idle")
	model.rotation.y = yaw
	pivot = Node3D.new()
	pivot.top_level = true
	add_child(pivot)
	arm = SpringArm3D.new()
	arm.spring_length = 3.4
	arm.margin = 0.25
	var sh := SphereShape3D.new()
	sh.radius = 0.2
	arm.shape = sh
	arm.add_excluded_object(get_rid())
	pivot.add_child(arm)
	cam = Camera3D.new()
	cam.fov = 66
	cam.far = 900
	arm.add_child(cam)
	cam.current = true

# Figur einfärben (Jacke, Haut) statt Schaufensterpuppe in Einheitsfarbe
func _style(n: Node) -> void:
	if n is MeshInstance3D:
		var mi: MeshInstance3D = n
		for i in mi.mesh.get_surface_count():
			var m := StandardMaterial3D.new()
			var joints := String(mi.name).to_lower().contains("joint")
			m.albedo_color = Color(0.55, 0.56, 0.58) if joints else Color(0.1, 0.11, 0.13)
			m.roughness = 0.8
			mi.set_surface_override_material(i, m)
	for c in n.get_children():
		_style(c)

func _find_anim(n: Node) -> AnimationPlayer:
	if n is AnimationPlayer:
		return n
	for c in n.get_children():
		var a := _find_anim(c)
		if a:
			return a
	return null

func _play(n: String, speed := 1.0) -> void:
	if anim == null or not anim.has_animation(n):
		return
	anim.speed_scale = speed
	if cur_anim != n:
		anim.play(n, 0.2)
		cur_anim = n

func reattach_camera() -> void:
	if cam.get_parent() != arm:
		cam.reparent(arm, false)
	cam.position = Vector3.ZERO
	cam.rotation = Vector3.ZERO
	cam.current = true

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		yaw -= e.relative.x * 0.0025
		pitch = clampf(pitch - e.relative.y * 0.0025, -1.1, 0.9)
	if e is InputEventMouseButton and e.pressed and not DisplayServer.is_touchscreen_available():
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	if e is InputEventKey and e.pressed and e.keycode == KEY_ESCAPE:
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE

func _physics_process(delta: float) -> void:
	var mv := Vector2.ZERO
	var sprint := false
	if ui:
		var look: Vector2 = ui.take_look()
		yaw -= look.x * 0.0045
		pitch = clampf(pitch - look.y * 0.0045, -1.1, 0.9)
		mv = ui.move
		if ui.take_tap("sprint"):
			sprint_lock = not sprint_lock
	var kb := Vector2(Input.get_axis("ui_left", "ui_right"), Input.get_axis("ui_down", "ui_up"))
	if Input.is_key_pressed(KEY_W): kb.y += 1
	if Input.is_key_pressed(KEY_S): kb.y -= 1
	if Input.is_key_pressed(KEY_A): kb.x -= 1
	if Input.is_key_pressed(KEY_D): kb.x += 1
	if kb.length() > 0.1:
		mv = kb.limit_length(1.0)
		sprint = Input.is_key_pressed(KEY_SHIFT)
	var mag := mv.length()
	if mag < 0.2:
		sprint_lock = false
	sprint = sprint or sprint_lock or mag > 0.95
	var spd := 1.7 * mag / 0.6 if mag < 0.6 else 1.7 + 2.3 * minf(1.0, (mag - 0.6) / 0.3)
	if sprint and mag > 0.5:
		spd = 6.4
	var fwd := Vector3(sin(yaw), 0, cos(yaw))
	var right := Vector3(-cos(yaw), 0, sin(yaw))
	var wish := fwd * mv.y + right * mv.x
	if wish.length() > 1.0:
		wish = wish.normalized()
	var target := wish.normalized() * spd if mag > 0.05 else Vector3.ZERO
	var k := 1.0 - exp(-(7.0 if mag > 0.05 else 9.0) * delta)
	velocity.x = lerpf(velocity.x, target.x, k)
	velocity.z = lerpf(velocity.z, target.z, k)
	if not is_on_floor():
		velocity.y -= 20.0 * delta
	else:
		velocity.y = -0.5
	move_and_slide()
	var hv := Vector2(velocity.x, velocity.z).length()
	if hv > 0.4:
		var face := atan2(velocity.x, velocity.z)
		model.rotation.y = lerp_angle(model.rotation.y, face, minf(1.0, (6.0 if sprint else 9.0) * delta))
	if hv < 0.35:
		_play("idle")
	elif hv < 3.2:
		_play("walk", clampf(hv / 1.5, 0.6, 1.8))
	else:
		_play("run", clampf(hv / 5.0, 0.8, 1.4))
	# Kamera
	pivot.global_position = global_position + Vector3(0, 1.62, 0)
	pivot.rotation = Vector3(pitch, yaw + PI, 0)
	arm.position = Vector3(0.55, 0.1, 0)
	var fov_t := 72.0 if (sprint and hv > 5.0) else 66.0
	cam.fov = lerpf(cam.fov, fov_t, minf(1.0, 4.0 * delta))
