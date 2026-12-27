# Run from the repository with godot --headless --path engine --script ../scripts/arena-motion.gd
extends SceneTree

func _initialize():
	call_deferred("run")

func run():
	var arena=load("res://main.tscn").instantiate()
	root.add_child(arena)
	await process_frame
	var flow=arena.flow
	flow.set_process(false)
	for crop in [1.0, .375]:
		arena.event(["layout",crop])
		for kind in ["turnMe","turnFoe","spell","play","damage","focus","score"]:
			arena.event([kind,8.0,0.0])
			assert(flow.waves.size()==1)
			assert(flow.waves[0].at.is_equal_approx(Vector2(640+crop*320,300)))
			flow._process(2.0)
			assert(flow.waves.size()==1 and flow.waves[0].t<=.051)
			for i in 60:flow._process(1.0/60)
			assert(flow.waves.is_empty())
	for i in 12:arena.event(["play",0.0,0.0])
	assert(flow.waves.size()==8)
	arena.event(["hide"])
	assert(flow.waves.is_empty() and arena.flash.light_energy==0 and not arena.running)
	arena.event(["show"])
	assert(arena.running)
	print("PASS Godot bursts in both orientations, frame stalls, queue cap and background cleanup")
	quit()
