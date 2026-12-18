extends Node3D
## Passanten auf den Gehwegen (laufen die echten Gehweg-Linien entlang)

const SHIRTS := ["#7a1f1f", "#1f3a5f", "#d9d4c8", "#2f4f2f", "#5a5f66", "#c9a227", "#3d2f4f", "#1d1e22", "#8c4a2f", "#e7e2d6"]
const SKINS := ["#f0c8a8", "#e0b08a", "#c58a62", "#8d5a3b", "#6b4329"]
var lines: Array = []
var player: Node3D
var walkers: Array = []
var scene: PackedScene
var rng := RandomNumberGenerator.new()
var max_n := 12

func setup(W: Dictionary, p: Node3D) -> void:
	lines = W.get("walk", [])
	player = p
	scene = load("res://assets/models/xbot.glb")

func _spawn() -> void:
	if lines.is_empty():
		return
	for k in 20:
		var li := rng.randi() % lines.size()
		var l: Array = lines[li]
		if l.size() < 2:
			continue
		var i := rng.randi() % l.size()
		var pos := Vector3(l[i][0], 0, l[i][1])
		var d := pos.distance_to(player.global_position)
		if d < 14.0 or d > 80.0:
			continue
		var m: Node3D = scene.instantiate()
		add_child(m)
		m.global_position = pos
		var shirt := Color(SHIRTS[rng.randi() % SHIRTS.size()])
		var skin := Color(SKINS[rng.randi() % SKINS.size()])
		_style(m, shirt, skin)
		var ap := _find_anim(m)
		if ap and ap.has_animation("walk"):
			ap.get_animation("walk").loop_mode = Animation.LOOP_LINEAR
			ap.play("walk")
			ap.speed_scale = rng.randf_range(0.85, 1.1)
		walkers.append({"n": m, "li": li, "i": i, "dir": 1 if rng.randf() < 0.5 else -1, "spd": rng.randf_range(1.15, 1.5), "side": rng.randf_range(-0.4, 0.4)})
		return

func _style(n: Node, shirt: Color, skin: Color) -> void:
	if n is MeshInstance3D:
		var mi: MeshInstance3D = n
		for i in mi.mesh.get_surface_count():
			var src = mi.mesh.surface_get_material(i)
			var m := StandardMaterial3D.new()
			m.albedo_color = skin if String(mi.name).to_lower().contains("joint") else shirt
			m.roughness = 0.85
			mi.set_surface_override_material(i, m)
	for c in n.get_children():
		_style(c, shirt, skin)

func _find_anim(n: Node) -> AnimationPlayer:
	if n is AnimationPlayer:
		return n
	for c in n.get_children():
		var a := _find_anim(c)
		if a:
			return a
	return null

func _physics_process(delta: float) -> void:
	if walkers.size() < max_n:
		_spawn()
	for w in walkers.duplicate():
		var n: Node3D = w.n
		var l: Array = lines[w.li]
		var ni: int = w.i + w.dir
		if ni < 0 or ni >= l.size():
			w.dir = -w.dir
			continue
		var t := Vector3(l[ni][0], 0, l[ni][1])
		var to := t - n.global_position
		to.y = 0
		if to.length() < 0.7:
			w.i = ni
			continue
		var v: Vector3 = to.normalized() * float(w.spd)
		n.global_position += v * delta
		n.rotation.y = lerp_angle(n.rotation.y, atan2(v.x, v.z), minf(1.0, 6.0 * delta))
		if n.global_position.distance_to(player.global_position) > 110.0:
			walkers.erase(w)
			n.queue_free()
