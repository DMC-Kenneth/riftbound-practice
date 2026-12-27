extends Node3D

# Orthographic mat surface. The same perspective transform projects this viewport,
# its gold inlay and card hit regions into the illustrated stone arena.
var camera := Camera3D.new()
var flash := OmniLight3D.new()
var cyan := OmniLight3D.new()
var violet := OmniLight3D.new()
var stones: Array[MeshInstance3D] = []
var jewels: Array[MeshInstance3D] = []
var portrait_crop := 0.0
var active_player := 0
var focus_player := -1
var ally_fields := 0
var enemy_fields := 0
var handle
var host
var running := true
var flow=preload("res://flow.gd").new()
var time := 0.0
var tween: Tween

func _ready():
	var overlay=CanvasLayer.new()
	add_child(overlay)
	overlay.add_child(flow)
	var world := WorldEnvironment.new()
	world.environment = Environment.new()
	world.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	world.environment.ambient_light_color = Color("#fff1df")
	world.environment.ambient_light_energy = 0.81
	add_child(world)
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.keep_aspect = Camera3D.KEEP_HEIGHT
	camera.size = 15.0
	camera.position = Vector3(0,24,0)
	add_child(camera)
	camera.look_at(Vector3.ZERO, Vector3.FORWARD)
	camera.current = true
	var mat := MeshInstance3D.new()
	var slab := BoxMesh.new()
	slab.size = Vector3(32.0,0.14,15.0)
	var leather := ShaderMaterial.new()
	leather.shader = preload("res://navy_mat.gdshader")
	leather.set_shader_parameter("map_texture", preload("res://assets/cartography.webp"))
	slab.material = leather
	mat.mesh = slab
	add_child(mat)
	for enemy in [false,true]:
		for i in range(5):
			add_gem(enemy,i)
	var sun := DirectionalLight3D.new()
	add_child(sun)
	sun.rotation_degrees = Vector3(-64,-25,0)
	sun.light_energy = .50
	sun.light_color = Color("#ffe8c6")
	lamp(cyan,Vector3(-14,3,4),Color("#56bfff"),1.85)
	lamp(violet,Vector3(14,3,-4),Color("#aa78ff"),1.95)
	lamp(flash,Vector3(0,3,0),Color("#ffda97"),0)
	if OS.has_feature("web"):
		host = JavaScriptBridge.get_interface("window")
		handle = JavaScriptBridge.create_callback(event)
		host.royalInput = handle
		await RenderingServer.frame_post_draw
		host.royalReady()
	print("Ready: cartographic arena")

func lamp(node:OmniLight3D,loc:Vector3,tint:Color,power:float):
	add_child(node)
	node.position=loc
	node.light_color=tint
	node.light_energy=power
	node.omni_range=10
	node.omni_attenuation=0.72

func event(args):
	var op=str(args[0])
	if op=="hide" or op=="show":
		running=op=="show"
		RenderingServer.set_render_loop_enabled(running)
		if not running:
			flow.waves.clear()
			flow.queue_redraw()
			if tween:tween.kill()
			flash.light_energy=0.0
		return
	if op=="live_rules":
		for jewel in jewels:
			jewel.visible=false
		return
	if op=="state":
		active_player=int(args[1])
		focus_player=int(args[2])
		ally_fields=int(args[3])
		enemy_fields=int(args[4])
		return
	if op=="layout":
		portrait_crop=float(args[1])
		for jewel in jewels:
			jewel.visible=false
		return
	var scale_x := portrait_crop if portrait_crop>0.0 else 1.0
	flow.burst(op,Vector2(640+float(args[1])*scale_x*40,300+float(args[2])*40))
	if op.begins_with("turn"):return
	flash.position=Vector3(float(args[1])*scale_x,2.3,float(args[2]))
	flash.light_color=Color("#e093ff") if op=="spell" else Color("#76ffed")
	if tween: tween.kill()
	tween=create_tween()
	flash.light_energy=12.0
	tween.tween_property(flash,"light_energy",0.0,.85).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)

func _process(delta):
	if not running: return
	time+=delta
	for i in stones.size():
		if not stones[i].is_visible_in_tree():continue
		stones[i].mesh.material.emission_energy_multiplier = 1.15+sin(time*2.0+i)*.38
	cyan.light_energy=1.45+sin(time*1.5)*.32+float(ally_fields)*.30+(0.45 if active_player==0 else 0.0)+(0.45 if focus_player==0 else 0.0)
	violet.light_energy=1.45+cos(time*1.2)*.32+float(enemy_fields)*.30+(0.45 if active_player==1 else 0.0)+(0.45 if focus_player==1 else 0.0)

func add_gem(enemy:bool,i:int):
	var jewel := MeshInstance3D.new()
	var crystal := CylinderMesh.new()
	crystal.top_radius = .165
	crystal.bottom_radius = .37
	crystal.height = .19
	crystal.radial_segments = 6
	var active := i < (2 if enemy else 3)
	var metal := StandardMaterial3D.new()
	metal.albedo_color = Color("#f7d289") if active else Color("#6b625a")
	metal.metallic = .5
	metal.roughness = .32
	crystal.material = metal
	jewel.mesh = crystal
	jewel.position = Vector3(-1.12 if enemy else 1.12,.22,-6.195 if enemy else 6.195)
	jewel.position.x += (i-2)*1.38
	add_child(jewel)
	jewels.append(jewel)
	var top := MeshInstance3D.new()
	var gem := CylinderMesh.new()
	gem.top_radius = .055
	gem.bottom_radius = .24
	gem.radial_segments = 6
	gem.height = .21
	var material := StandardMaterial3D.new()
	material.albedo_color = Color("#141921")
	if active:
		material.emission_enabled = true
		material.emission = Color("#bb82ff") if enemy else Color("#57eaff")
		stones.append(top)
	gem.material = material
	top.mesh = gem
	top.position.y = .13
	jewel.add_child(top)
