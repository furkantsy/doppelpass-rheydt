extends RefCounted
## Baut Rheydt: Stadtgeometrie (aus OpenStreetMap vorberechnet), Kollision, 3D-Fenster, Bäume, Laternen, Schilder

const TILE := 160.0
const FLAT := ["asphalt", "side", "plaza", "markt", "grass", "dirt", "gravel", "parking", "paving", "water", "marking", "path", "cycle", "door", "groundBase", "flat"]
const DETAIL := ["door", "balc", "rail2", "chim", "roofBox", "marking"]
const VCOL := ["f_", "stone", "paving", "brick", "balc", "rail2", "facPark", "facGarage", "fac"]
const FRAMECOL := [Color(0.95, 0.94, 0.92), Color(0.95, 0.94, 0.92), Color(0.95, 0.94, 0.92), Color(0.95, 0.94, 0.92), Color(0.24, 0.25, 0.27), Color(0.36, 0.24, 0.16)]

static func build(root: Node3D, W: Dictionary) -> void:
	var city: Node3D = load("res://data/rheydt_city.glb").instantiate()
	city.name = "Stadt"
	root.add_child(city)
	_fix(city)
	_collisions(root, W)
	_windows(root, W.get("windows", []))
	_trees(root, W.get("trees", []))
	root.set_meta("slot_static", _static_cars(root, W))
	_lamps(root, W.get("lamps", []))
	_signs(root, W.get("signs", []))
	_shops(root, W.get("shops", []))

# Materialien nachbessern: Vertexfarben (Umgebungsverdeckung, Tönung), Filter, Schatten, Sichtweite
static func _fix(n: Node) -> void:
	if n is MeshInstance3D:
		var mi: MeshInstance3D = n
		var nm := String(mi.name)
		var key := nm.get_slice("_", 0)
		if key == "f":
			key = "f_"
		for i in mi.mesh.get_surface_count():
			var m = mi.mesh.surface_get_material(i)
			if m is BaseMaterial3D:
				var bm: BaseMaterial3D = m
				var mn := String(bm.resource_name)
				for v in VCOL:
					if mn.begins_with(v):
						bm.vertex_color_use_as_albedo = true
				bm.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
				if mn.begins_with("f_") or mn == "shopF":
					bm.emission_enabled = false
				# Dachflächen und Giebel beidseitig zeichnen (sonst fehlt je nach Blickwinkel eine Dachseite)
				if mn.begins_with("roof") or mn == "brick" or mn.begins_with("f_") or mn == "spire":
					bm.cull_mode = BaseMaterial3D.CULL_DISABLED
				if mn == "groundBase":
					bm.albedo_color = Color(0.42, 0.41, 0.38)
		var flat := false
		for f in FLAT:
			if nm.begins_with(f):
				flat = true
		if flat:
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for d in DETAIL:
			if nm.begins_with(d):
				mi.visibility_range_end = 220.0
				mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for c in n.get_children():
		_fix(c)

# Gebäude als ausgedehnte Grundrisse (Kollision), Boden
static func _collisions(root: Node3D, W: Dictionary) -> void:
	var body := StaticBody3D.new()
	body.name = "Kollision"
	root.add_child(body)
	for b in W.get("buildings", []):
		var poly: Array = b[0]
		var h: float = maxf(2.5, float(b[1]))
		if poly.size() < 3:
			continue
		var cp := CollisionPolygon3D.new()
		var pts := PackedVector2Array()
		for q in poly:
			pts.append(Vector2(q[0], q[1]))
		cp.polygon = pts
		cp.depth = h
		cp.rotation_degrees = Vector3(90, 0, 0)
		cp.position = Vector3(0, h * 0.5, 0)
		body.add_child(cp)
	var ground := CollisionShape3D.new()
	ground.shape = WorldBoundaryShape3D.new()
	body.add_child(ground)
	# Kartenrand
	var B: Array = W.get("bounds", [-400, -400, 400, 400])
	var edges := [[B[0] - 1, (B[1] + B[3]) / 2.0, 2, B[3] - B[1]], [B[2] + 1, (B[1] + B[3]) / 2.0, 2, B[3] - B[1]], [(B[0] + B[2]) / 2.0, B[1] - 1, B[2] - B[0], 2], [(B[0] + B[2]) / 2.0, B[3] + 1, B[2] - B[0], 2]]
	for e in edges:
		var cs := CollisionShape3D.new()
		var bx := BoxShape3D.new()
		bx.size = Vector3(e[2], 20, e[3])
		cs.shape = bx
		cs.position = Vector3(e[0], 10, e[1])
		body.add_child(cs)
	# Bäume und Laternen als schmale Säulen
	for t in W.get("trees", []) + W.get("lamps", []):
		var cs := CollisionShape3D.new()
		var cy := CylinderShape3D.new()
		cy.radius = 0.22
		cy.height = 4.0
		cs.shape = cy
		cs.position = Vector3(t[0], 2.0, t[1])
		body.add_child(cs)

# ---------- 3D-Fenster (Rahmen, Laibung, Glas, Fensterbank) als Instanzen je Kachel ----------
static func _quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, n: Vector3) -> void:
	for v in [a, b, c, a, c, d]:
		st.set_normal(n)
		st.add_vertex(v)

static func _box_faces(st: SurfaceTool, x0: float, x1: float, y0: float, y1: float, z0: float, z1: float, back := false) -> void:
	_quad(st, Vector3(x0, y0, z1), Vector3(x1, y0, z1), Vector3(x1, y1, z1), Vector3(x0, y1, z1), Vector3(0, 0, 1))
	_quad(st, Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1), Vector3(0, 1, 0))
	_quad(st, Vector3(x0, y0, z0), Vector3(x1, y0, z0), Vector3(x1, y0, z1), Vector3(x0, y0, z1), Vector3(0, -1, 0))
	_quad(st, Vector3(x0, y0, z0), Vector3(x0, y1, z0), Vector3(x0, y1, z1), Vector3(x0, y0, z1), Vector3(-1, 0, 0))
	_quad(st, Vector3(x1, y0, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x1, y0, z1), Vector3(1, 0, 0))
	if back:
		_quad(st, Vector3(x0, y0, z0), Vector3(x1, y0, z0), Vector3(x1, y1, z0), Vector3(x0, y1, z0), Vector3(0, 0, -1))

static func _window_meshes() -> Array:
	var t := 0.065
	var d := 0.11
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_box_faces(st, -0.5 - t, 0.5 + t, 0.5, 0.5 + t, 0, d)
	_box_faces(st, -0.5 - t, 0.5 + t, -0.5 - t, -0.5, 0, d)
	_box_faces(st, -0.5 - t, -0.5, -0.5, 0.5, 0, d)
	_box_faces(st, 0.5, 0.5 + t, -0.5, 0.5, 0, d)
	_box_faces(st, -0.022, 0.022, -0.5, 0.5, 0, 0.05)
	var frame := st.commit()
	var sg := SurfaceTool.new()
	sg.begin(Mesh.PRIMITIVE_TRIANGLES)
	_quad(sg, Vector3(-0.5, -0.5, 0.02), Vector3(0.5, -0.5, 0.02), Vector3(0.5, 0.5, 0.02), Vector3(-0.5, 0.5, 0.02), Vector3(0, 0, 1))
	var glass := sg.commit()
	var ss := SurfaceTool.new()
	ss.begin(Mesh.PRIMITIVE_TRIANGLES)
	_box_faces(ss, -0.5 - t - 0.04, 0.5 + t + 0.04, -0.5 - t - 0.045, -0.5 - t + 0.005, 0, 0.19)
	var sill := ss.commit()
	var mf := StandardMaterial3D.new()
	mf.vertex_color_use_as_albedo = true
	mf.roughness = 0.55
	mf.cull_mode = BaseMaterial3D.CULL_DISABLED
	frame.surface_set_material(0, mf)
	var mg := StandardMaterial3D.new()
	mg.albedo_color = Color(0.36, 0.42, 0.48)
	mg.metallic = 0.55
	mg.roughness = 0.06
	mg.cull_mode = BaseMaterial3D.CULL_DISABLED
	glass.surface_set_material(0, mg)
	var ms := StandardMaterial3D.new()
	ms.albedo_color = Color(0.84, 0.81, 0.76)
	ms.roughness = 0.8
	ms.cull_mode = BaseMaterial3D.CULL_DISABLED
	sill.surface_set_material(0, ms)
	return [frame, glass, sill]

static func _windows(root: Node3D, wins: Array) -> void:
	var meshes := _window_meshes()
	var tiles := {}
	for w in wins:
		var k := "%d,%d" % [floori(w[0] / TILE), floori(w[2] / TILE)]
		if not tiles.has(k):
			tiles[k] = []
		tiles[k].append(w)
	for k in tiles:
		var list: Array = tiles[k]
		for part in 3:
			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.use_colors = part == 0
			mm.mesh = meshes[part]
			mm.instance_count = list.size()
			for i in list.size():
				var w = list[i]
				var n := Vector3(w[3], 0, w[4])
				var u := Vector3(w[4], 0, -w[3])
				var bas := Basis(u * float(w[5]), Vector3.UP * float(w[6]), n)
				mm.set_instance_transform(i, Transform3D(bas, Vector3(w[0], w[1], w[2])))
				if part == 0:
					mm.set_instance_color(i, FRAMECOL[clampi(int(w[7]), 0, FRAMECOL.size() - 1)])
			var mmi := MultiMeshInstance3D.new()
			mmi.multimesh = mm
			mmi.visibility_range_end = 150.0
			mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			root.add_child(mmi)

# ---------- Bäume ----------
static func _tree_mesh() -> Array:
	var trunk := CylinderMesh.new()
	trunk.top_radius = 0.13
	trunk.bottom_radius = 0.27
	trunk.height = 4.6
	trunk.radial_segments = 8
	var tm := StandardMaterial3D.new()
	tm.albedo_color = Color(0.29, 0.23, 0.17)
	tm.roughness = 0.95
	trunk.material = tm
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for c in 14:
		var a := TAU * c / 14.0 + rng.randf_range(-0.3, 0.3)
		var r := 0.0 if c == 0 else rng.randf_range(0.8, 2.3)
		var ctr := Vector3(cos(a) * r, (7.0 if c == 0 else rng.randf_range(4.2, 7.0)) - 2.3, sin(a) * r)
		var s := rng.randf_range(1.5, 2.2)
		for k in 3:
			var ax := Basis.from_euler(Vector3(rng.randf_range(-0.4, 0.4), k * PI / 3.0 + rng.randf(), rng.randf_range(-0.3, 0.3)))
			var vx: Vector3 = ax.x * s
			var vy: Vector3 = ax.y * s
			var nrm := (ctr + Vector3(0, 1.5, 0)).normalized()
			var pts := [ctr - vx - vy, ctr + vx - vy, ctr + vx + vy, ctr - vx + vy]
			var uvs := [Vector2(0, 1), Vector2(1, 1), Vector2(1, 0), Vector2(0, 0)]
			for idx in [0, 1, 2, 0, 2, 3]:
				st.set_normal(nrm)
				st.set_uv(uvs[idx])
				st.add_vertex(pts[idx])
	var leaves := st.commit()
	var lm := StandardMaterial3D.new()
	lm.albedo_texture = load("res://assets/tex/leaves.png")
	lm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
	lm.alpha_scissor_threshold = 0.45
	lm.cull_mode = BaseMaterial3D.CULL_DISABLED
	lm.roughness = 0.8
	lm.backlight_enabled = true
	lm.backlight = Color(0.25, 0.32, 0.12)
	lm.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	leaves.surface_set_material(0, lm)
	return [trunk, leaves]

static func _trees(root: Node3D, trees: Array) -> void:
	var ms := _tree_mesh()
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	var xf: Array = []
	for t in trees:
		var s := (float(t[2]) if t.size() > 2 else 1.0) * rng.randf_range(0.9, 1.25)
		var yaw := rng.randf_range(0, TAU)
		var bas := Basis(Vector3.UP, yaw).scaled(Vector3(s * rng.randf_range(0.9, 1.1), s, s * rng.randf_range(0.9, 1.1)))
		xf.append(Transform3D(bas, Vector3(t[0], 2.3 * s, t[1])))
	# nach Kacheln aufteilen, damit weit entfernte Bäume nicht mitgezeichnet werden
	var tiles := {}
	for tr in xf:
		var k := "%d,%d" % [floori(tr.origin.x / 120.0), floori(tr.origin.z / 120.0)]
		if not tiles.has(k):
			tiles[k] = []
		tiles[k].append(tr)
	for k in tiles:
		for part in 2:
			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.mesh = ms[part]
			mm.instance_count = tiles[k].size()
			for i in tiles[k].size():
				mm.set_instance_transform(i, tiles[k][i])
			var mmi := MultiMeshInstance3D.new()
			mmi.multimesh = mm
			mmi.visibility_range_end = 420.0
			root.add_child(mmi)

# ---------- Abgestellte Autos (Parkplätze und Straßenrand), als Instanzen ----------
const CAR_KINDS := ["hatch", "sedan", "kombi", "suv", "van", "hatch", "kombi"]
const CAR_COLORS := ["#1c2733", "#8c1d18", "#e8e6e1", "#2d2f33", "#46607a", "#5a5f63", "#0f3d2e", "#b8860b", "#202020", "#7d8590", "#c0c4c8", "#d9d9d6", "#2a3f66", "#5b2b2b"]
static func _car_parts(kind: String) -> Array:
	var sc: Node3D = load("res://assets/models/car_%s.glb" % kind).instantiate()
	var out: Array = []
	var stack: Array = [[sc, Transform3D()]]
	while stack.size() > 0:
		var it = stack.pop_back()
		var n: Node = it[0]
		var tr: Transform3D = it[1]
		if n is Node3D and n != sc:
			tr = tr * (n as Node3D).transform
		if n is MeshInstance3D:
			out.append([(n as MeshInstance3D).mesh, tr, String(n.name)])
		for c in n.get_children():
			stack.append([c, tr])
	sc.free()
	return out

static func _static_cars(root: Node3D, W: Dictionary) -> Dictionary:
	var list: Array = []
	var slots: Array = W.get("parking", [])
	for i in slots.size():
		list.append([slots[i][0], slots[i][1], slots[i][2], i % 7, i % CAR_COLORS.size(), i])
	var lots: Array = W.get("lotCars", [])
	for j in lots.size():
		list.append([lots[j][0], lots[j][1], lots[j][2], (j * 3) % 7, (j * 5) % CAR_COLORS.size(), -1])
	var paint := StandardMaterial3D.new()
	paint.vertex_color_use_as_albedo = true
	paint.metallic = 0.45
	paint.roughness = 0.3
	paint.clearcoat_enabled = true
	paint.clearcoat = 1.0
	var glass := StandardMaterial3D.new()
	glass.albedo_color = Color(0.06, 0.08, 0.1)
	glass.metallic = 0.3
	glass.roughness = 0.04
	var groups := {} # "kind|tile" -> Array von Autos
	for c in list:
		var k := "%d|%d,%d" % [c[3], floori(c[0] / 90.0), floori(c[1] / 90.0)]
		if not groups.has(k):
			groups[k] = []
		groups[k].append(c)
	var parts_cache := {}
	var slot_ref := {}
	for k in groups:
		var cars: Array = groups[k]
		var kind: String = CAR_KINDS[int(k.get_slice("|", 0))]
		if not parts_cache.has(kind):
			parts_cache[kind] = _car_parts(kind)
		for part in parts_cache[kind]:
			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.use_colors = part[2] == "body"
			mm.mesh = part[0]
			mm.instance_count = cars.size()
			for i in cars.size():
				var c = cars[i]
				var tr: Transform3D = Transform3D(Basis(Vector3.UP, float(c[2])), Vector3(c[0], 0.0, c[1])) * (part[1] as Transform3D)
				mm.set_instance_transform(i, tr)
				if mm.use_colors:
					mm.set_instance_color(i, Color(CAR_COLORS[c[4]]))
				if int(c[5]) >= 0:
					if not slot_ref.has(int(c[5])):
						slot_ref[int(c[5])] = []
					slot_ref[int(c[5])].append([mm, i, tr])
			var mmi := MultiMeshInstance3D.new()
			mmi.multimesh = mm
			mmi.visibility_range_end = 120.0
			if part[2] == "body":
				mmi.material_override = paint
			elif part[2] == "glass":
				mmi.material_override = glass
			else:
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			root.add_child(mmi)
	return slot_ref

# ---------- Laternen ----------
static func _lamps(root: Node3D, lamps: Array) -> void:
	var st := SurfaceTool.new()
	var pole := CylinderMesh.new()
	pole.top_radius = 0.06
	pole.bottom_radius = 0.1
	pole.height = 6.0
	pole.radial_segments = 8
	st.append_from(pole, 0, Transform3D(Basis(), Vector3(0, 3, 0)))
	var head := BoxMesh.new()
	head.size = Vector3(0.38, 0.14, 0.75)
	st.append_from(head, 0, Transform3D(Basis(), Vector3(0, 6.0, 0.25)))
	var mesh := st.commit()
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.2, 0.22, 0.24)
	m.metallic = 0.6
	m.roughness = 0.45
	mesh.surface_set_material(0, m)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = lamps.size()
	for i in lamps.size():
		mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, float(i) * 1.7), Vector3(lamps[i][0], 0, lamps[i][1])))
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	root.add_child(mmi)

# ---------- Straßenschilder (weißes Schild, schwarze Schrift, beidseitig) ----------
static func _signs(root: Node3D, signs: Array) -> void:
	var plate := BoxMesh.new()
	plate.size = Vector3(1.15, 0.26, 0.03)
	var pm := StandardMaterial3D.new()
	pm.albedo_color = Color(0.96, 0.96, 0.94)
	plate.material = pm
	var pole := CylinderMesh.new()
	pole.top_radius = 0.035
	pole.bottom_radius = 0.035
	pole.height = 2.9
	var polm := StandardMaterial3D.new()
	polm.albedo_color = Color(0.55, 0.57, 0.6)
	polm.metallic = 0.6
	pole.material = polm
	for s in signs:
		var n := Node3D.new()
		n.position = Vector3(s[0], 0, s[1])
		n.rotation.y = float(s[2])
		root.add_child(n)
		var pi_ := MeshInstance3D.new()
		pi_.mesh = pole
		pi_.position = Vector3(0, 1.45, 0)
		n.add_child(pi_)
		var pl := MeshInstance3D.new()
		pl.mesh = plate
		pl.position = Vector3(0, 2.75, 0)
		n.add_child(pl)
		for side in [1, -1]:
			var lb := Label3D.new()
			lb.text = s[3]
			lb.font_size = 64
			lb.pixel_size = 0.0028
			lb.modulate = Color(0.05, 0.05, 0.05)
			lb.outline_size = 0
			lb.double_sided = false
			lb.position = Vector3(0, 2.75, 0.018 * side)
			lb.rotation.y = 0.0 if side == 1 else PI
			lb.width = 380
			lb.autowrap_mode = TextServer.AUTOWRAP_OFF
			lb.visibility_range_end = 80.0
			n.add_child(lb)

# ---------- Ladenschilder mit echten Namen ----------
static func _shops(root: Node3D, shops: Array) -> void:
	for s in shops:
		var w: float = s[4]
		var n := Node3D.new()
		n.position = Vector3(s[0], 3.68, s[1])
		n.rotation.y = atan2(float(s[2]), float(s[3]))
		root.add_child(n)
		var bx := BoxMesh.new()
		bx.size = Vector3(w, w * 84.0 / 512.0, 0.06)
		var m := StandardMaterial3D.new()
		m.albedo_color = Color(s[6])
		m.roughness = 0.4
		bx.material = m
		var mi := MeshInstance3D.new()
		mi.mesh = bx
		mi.position = Vector3(0, 0, 0.03)
		mi.visibility_range_end = 200.0
		n.add_child(mi)
		var lb := Label3D.new()
		lb.text = s[5]
		lb.font_size = 72
		lb.pixel_size = minf(0.0045, w * 0.85 / maxf(1.0, float(String(s[5]).length()) * 40.0))
		lb.modulate = Color(1, 1, 1)
		lb.outline_size = 0
		lb.double_sided = false
		lb.position = Vector3(0, 0, 0.065)
		lb.visibility_range_end = 120.0
		n.add_child(lb)
