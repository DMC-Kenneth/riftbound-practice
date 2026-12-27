extends SceneTree
func _initialize():
	call_deferred("run")
func run():
	var ui=load("res://main.tscn").instantiate()
	root.add_child(ui)
	ui.set_anchors_and_offsets_preset(Control.PRESET_TOP_LEFT)
	ui.set_process(false)
	for dims in [Vector2(390,844),Vector2(844,310)]:
		ui.size=dims
		var scene=ui.skin.cast["wide" if dims.x>dims.y else "tall"]
		ui.cache["stage"]=ImageTexture.create_from_image(Image.create(int(scene.w),int(scene.h),false,Image.FORMAT_RGB8))
		ui.receive([JSON.stringify({"screen":"intro","backdrop":"stage","covers":[]})])
		var low=INF
		var high=-INF
		for i in 480:
			ui.clock=.025*i
			ui.queue_redraw()
			await process_frame
			var cast=ui.title_cast
			assert(cast.rigs.size()==3)
			var center=cast.orb_center(scene.orb,ui.clock)
			var distance=cast.project(Vector2(scene.orb[0],scene.orb[1])).y-center.y
			var radius=scene.orb[2]*cast.rect.size.y/(cast.canvas_size.y*cast.bounds.size.y)
			low=minf(low,distance/radius)
			high=maxf(high,distance/radius)
			for spec in ui.skin.cast.rigs.values():
				var joints=cast.joints(spec,ui.clock)
				assert(joints[0]==Vector2.ZERO)
				assert(joints[-1].length()<spec.length*.35)
		assert(low>.07 and high<.93 and high-low>.8)
	print("PASS 960 frames, root anchors, orb travel and wind bounds")
	quit()
