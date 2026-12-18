extends CanvasLayer
## Touch-Steuerung: linke Hälfte = Joystick, rechte Hälfte = Umsehen, Knöpfe rechts unten; Straßenname unten

var move := Vector2.ZERO
var _look := Vector2.ZERO
var _taps := {}
var mode := "foot"
var joy_id := -1
var joy_origin := Vector2.ZERO
var look_id := -1
var look_last := Vector2.ZERO
var btn := {} # Name -> {node, label, hold_id, visible, mode, hold}
var holds := {}
var joy_ring: Panel
var joy_knob: Panel
var street: Label
var street_sub: Label
var root: Control

func _ready() -> void:
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)
	joy_ring = _circle(124, Color(1, 1, 1, 0.06), Color(1, 1, 1, 0.35))
	joy_knob = _circle(54, Color(1, 1, 1, 0.45), Color(1, 1, 1, 0.0))
	joy_ring.visible = false
	joy_knob.visible = false
	_add_btn("sprint", "SPRINT", 70, "foot")
	_add_btn("car", "AUTO", 70, "any")
	_add_btn("gas", "GAS", 100, "car", true)
	_add_btn("brake", "BREMSE", 74, "car", true)
	_add_btn("hb", "DRIFT", 64, "car", true)
	btn["car"].visible = false
	street = Label.new()
	street.add_theme_font_size_override("font_size", 40)
	street.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.8))
	street.add_theme_constant_override("outline_size", 8)
	root.add_child(street)
	street_sub = Label.new()
	street_sub.text = "Mönchengladbach-Rheydt  ·  © OpenStreetMap-Mitwirkende"
	street_sub.add_theme_font_size_override("font_size", 15)
	street_sub.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.8))
	street_sub.add_theme_constant_override("outline_size", 5)
	root.add_child(street_sub)
	set_mode("foot")

func _circle(d: float, fill: Color, line: Color) -> Panel:
	var p := Panel.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = fill
	sb.border_color = line
	sb.set_border_width_all(3)
	sb.set_corner_radius_all(int(d / 2))
	sb.anti_aliasing = true
	p.add_theme_stylebox_override("panel", sb)
	p.size = Vector2(d, d)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(p)
	return p

func _add_btn(name: String, text: String, d: float, m: String, hold := false) -> void:
	var p := _circle(d, Color(0.04, 0.06, 0.09, 0.55) if name != "gas" else Color(0.9, 0.22, 0.23, 0.5), Color(1, 1, 1, 0.4))
	var l := Label.new()
	l.text = text
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.size = Vector2(d, d)
	l.add_theme_font_size_override("font_size", 20 if d > 80 else 16)
	p.add_child(l)
	btn[name] = {"node": p, "label": l, "mode": m, "hold": hold, "visible": true, "d": d}

func _layout() -> void:
	var s := root.get_viewport_rect().size
	var m := 22.0
	var pos := {"sprint": Vector2(s.x - m - 70 - 110, s.y - m - 70 - 40), "car": Vector2(s.x - m - 70, s.y - m - 70 - 150),
		"gas": Vector2(s.x - m - 100, s.y - m - 100 - 10), "brake": Vector2(s.x - m - 100 - 120, s.y - m - 74), "hb": Vector2(s.x - m - 64 - 120, s.y - m - 64 - 110)}
	for k in btn:
		var b = btn[k]
		b.node.position = pos[k]
		b.node.visible = b.visible and (b.mode == "any" or b.mode == mode)
	street.position = Vector2(m + 4, s.y - 92)
	street_sub.position = Vector2(m + 6, s.y - 44)

func set_mode(m: String) -> void:
	mode = m
	move = Vector2.ZERO
	holds.clear()
	_layout()

func show_car_button(on: bool, text: String) -> void:
	btn["car"].visible = on
	btn["car"].label.text = text

func set_street(t: String) -> void:
	street.text = t

func take_tap(n: String) -> bool:
	if _taps.has(n):
		_taps.erase(n)
		return true
	return false

func take_look() -> Vector2:
	var l := _look
	_look = Vector2.ZERO
	return l

func drive_state() -> Dictionary:
	var st := -move.x
	var gas := 1.0 if holds.has("gas") else 0.0
	var br := 1.0 if holds.has("brake") else 0.0
	if Input.is_key_pressed(KEY_A): st = 1.0
	if Input.is_key_pressed(KEY_D): st = -1.0
	if Input.is_key_pressed(KEY_W): gas = 1.0
	if Input.is_key_pressed(KEY_S): br = 1.0
	if gas == 0.0 and br == 0.0 and move.y > 0.4: gas = move.y
	return {"steer": st, "gas": gas, "brake": br, "hb": holds.has("hb") or Input.is_key_pressed(KEY_SPACE)}

func _hit_button(p: Vector2) -> String:
	for k in btn:
		var b = btn[k]
		if not b.node.visible:
			continue
		var c: Vector2 = b.node.position + Vector2(b.d, b.d) * 0.5
		if p.distance_to(c) < b.d * 0.6:
			return k
	return ""

func _input(e: InputEvent) -> void:
	if e is InputEventScreenTouch:
		if e.pressed:
			var k := _hit_button(e.position)
			if k != "":
				if btn[k].hold:
					holds[k] = e.index
				else:
					_taps[k] = true
				btn[k].node.modulate = Color(1.5, 1.3, 0.6)
				return
			if e.position.x < root.get_viewport_rect().size.x * 0.42 and joy_id == -1:
				joy_id = e.index
				joy_origin = e.position
				joy_ring.position = e.position - joy_ring.size * 0.5
				joy_knob.position = e.position - joy_knob.size * 0.5
				joy_ring.visible = true
				joy_knob.visible = true
			elif look_id == -1:
				look_id = e.index
				look_last = e.position
		else:
			for k in holds.keys():
				if holds[k] == e.index:
					holds.erase(k)
			for k in btn:
				btn[k].node.modulate = Color(1, 1, 1)
			if e.index == joy_id:
				joy_id = -1
				move = Vector2.ZERO
				joy_ring.visible = false
				joy_knob.visible = false
			if e.index == look_id:
				look_id = -1
	elif e is InputEventScreenDrag:
		if e.index == joy_id:
			var d: Vector2 = e.position - joy_origin
			if d.length() > 58.0:
				d = d.normalized() * 58.0
			move = Vector2(d.x / 58.0, -d.y / 58.0)
			joy_knob.position = joy_origin + d - joy_knob.size * 0.5
		elif e.index == look_id:
			_look += (e.position - look_last) * 1.6
			look_last = e.position
		else:
			for k in holds:
				if holds[k] == e.index:
					_look += e.relative * 1.2

func _process(_d: float) -> void:
	_layout()
