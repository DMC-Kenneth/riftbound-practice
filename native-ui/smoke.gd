extends SceneTree
func _initialize():
	call_deferred("run")
func run():
	var ui=load("res://main.tscn").instantiate()
	root.add_child(ui)
	root.content_scale_mode=Window.CONTENT_SCALE_MODE_DISABLED
	root.size=Vector2i(390,844)
	ui.set_anchors_and_offsets_preset(Control.PRESET_TOP_LEFT)
	for orientation in ["wide","tall"]:
		var scene=ui.skin.cast[orientation]
		var texture=Image.create(int(scene.w),int(scene.h),false,Image.FORMAT_RGB8)
		texture.fill(Color("34789c"))
		ui.title_cast.make_light(texture,orientation=="wide")
		ui.cache[orientation]=ImageTexture.create_from_image(texture)
	for dims in [Vector2(390,844),Vector2(390,750),Vector2(390,672),Vector2(844,390),Vector2(844,407),Vector2(768,369),Vector2(1024,768),Vector2(1440,900)]:
		ui.size=dims
		for page in ["intro","home","play","queue","decks","builder","learn","online","panel","review","gate","story","mull","editor","viewer"]:
			var rows=[]
			for i in range(14):rows.append({"id":str(i),"name":"試驗牌組","art":"image","domain":"秩序"})
			var m={"line":"試試看","passLabel":"傳遞焦點","entries":[{"kind":"metrics","k0":"主牌","v0":"34"},{"kind":"runeLine","label":"已用 1"},{"kind":"quantity","id":"0","label":"符文"},{"kind":"option","id":"1","label":"選用","image":"fake"},{"kind":"textblock","blocked":true,"label":"描述"},{"kind":"illustration","image":"fake","id":"3"}],"covers":["left","middle","right"],"tint":"ffe088","edition":"ORIGINS","caption":"設定","canClose":true,"active":page,"backdrop":"bg","screen":page,"decks":rows,"pool":rows,"chaptersList":rows,"friendsList":rows,"progressValue":0.3}
			m.merge({"key":int(dims.x+dims.y),"still":false,"max":60,"read":false,"multi":false,"value":"測試","image":"image","deal":int(dims.x+dims.y),"stage":"deal","changed":0,"keep":"保留","one":"一張","two":"兩張","replace":"換走","ready":"就緒","pending":"等候","limit":"上限","cards":[]})
			for i in 4:m.cards.append({"x":0.35+i*0.1,"y":0.85,"h":0.15,"art":"image"})
			if page=="intro":
				m.backdrop="wide"
				m.poster="tall"
			m.duelDialog=page=="panel"
			m.nested=true
			ui.state={}
			ui.receive([JSON.stringify(m)])
			ui.special.began=ui.clock-1.0
			await process_frame
			await process_frame
			await process_frame
			if page=="intro":
				var fx=ui.title_cast
				assert(fx.current==("wide" if dims.x>dims.y else "tall"))
				assert(fx.rigs.size()==3)
				assert(fx.rect.encloses(Rect2(0,0,ui.width,ui.viewport_h)))
				assert(fx.project(fx.canvas_size*.5).distance_to(fx.rect.get_center())<28)
			if page=="panel" and ui.wide:
				assert(ui.dialog_rect.size.x==552 and ui.scroll_box.size.x==528)
				assert(abs(ui.dialog_rect.get_center().x-384)<.1)
				assert(ui.hits.any(func(h):return h[1]=="passFocus" and h[0].size.x==528))
			print(page," size ",ui.size," visible targets ",ui.hits.size()," scroll ",ui.scroll_max)
			if ui.hits.any(func(h):return h[0].size.x>0 and h[0].end.y>ui.viewport_h+1):
				print("overshoot ",page,ui.hits.filter(func(h):return h[0].end.y>ui.viewport_h+1))
				quit(1)
				return
			if ui.hits.is_empty() or (page=="play" and not ui.hits.any(func(h):return h[1]=="field2")):
				quit(1)
				return
			if page=="gate" and not ui.hits.any(func(h):return h[1]=="startPrep"):
				quit(1)
				return
			if page=="editor":
				if not ui.special.field is LineEdit or ui.special.field.text!="測試":quit(1);return
				ui.special.action("editorClear","")
				if ui.special.field.text!="":quit(1);return
				m.multi=true
				m.key+=1
				ui.receive([JSON.stringify(m)])
				await process_frame
				if not ui.special.field is TextEdit:quit(1);return
				m.range=[0,100,1]
				m.value="70"
				m.key+=1
				ui.receive([JSON.stringify(m)])
				await process_frame
				if not ui.special.field is HSlider or ui.special.field.value!=70:quit(1);return
			if page=="mull":
				if ui.hits.filter(func(h):return h[1]=="mullPick").size()!=4:quit(1);return
				for i in [0,1,2]:ui.special.action("mullPick",i)
				if ui.special.picks!=[0,1]:quit(1);return
				ui.special.action("mullPick",0)
				if ui.special.picks!=[1]:quit(1);return
				ui.special.action("mullOk","")
				ui.special.action("mullPick",3)
				if ui.special.picks!=[1]:quit(1);return
				m.stage="return"
				m.changed=1
				ui.receive([JSON.stringify(m)])
				await process_frame
				if not ui.special.picks.is_empty():quit(1);return
			if page=="builder":
				ui.offset=ui.scroll_max
				ui.surface.queue_redraw()
				await process_frame
				await process_frame
				if not ui.hits.any(func(h):return h[2]=="13"):
					quit(1)
					return
				print("last card reachable true")
	# The same paragraph reflows on rotation. The following row must clear
	# the exact final baseline without a spare slot after the second line.
	for dims in [Vector2(390,844),Vector2(844,390)]:
		ui.size=dims
		var first={"kind":"textblock","label":"說明","lines":["第一行","第二行","第三行","第四行"],"wideLines":["第一行","第二行","第三行"],"blocked":true}
		var next={"kind":"option","id":"ok","label":"確認"}
		ui.receive([JSON.stringify({"screen":"panel","key":dims.x,"duelDialog":true,"caption":"戰況紀錄","backdrop":"bg","entries":[first,next],"still":true})])
		await process_frame
		await process_frame
		await process_frame
		var expected=12+21*(3 if ui.wide else 4)
		assert(ui.entry_y.size()==2 and ui.entry_y[1]==expected)
		assert(ui.entries_height()==expected+69)
		print("PASS paragraph flow ",dims," next row ",ui.entry_y[1])
	# Check the narrow-height action prompt with the same two responses as the report.
	ui.size=Vector2(711.36,342)
	var rows=[{"kind":"textblock","blocked":true,"label":"再次傳遞焦點將結束對決並結算戰場。反應牌不會自動打出。"}]
	for n in 2:rows.append({"kind":"option","id":str(n),"image":"card","label":"存在焦慮 · 1費","?color":"deck"})
	ui.receive([JSON.stringify({"screen":"panel","duelDialog":true,"caption":"法術對決 — 業餘排練廳","entries":rows,"passLabel":"傳遞焦點（結束對決・結算戰場）","still":true,"backdrop":"bg"})])
	await process_frame
	await process_frame
	await process_frame
	if ui.scroll_max>0 or ui.hits.filter(func(h):return h[1]=="chooseOption" and h[0].size.x==528).size()!=2:
		print("Invalid focus button layout")
		quit(1)
		return
	print("PASS wide focus prompt")
	# Exercise the actual outgoing/covered/reveal sequence, also on a slow frame.
	ui.size=Vector2(390,844)
	ui.set_process(false)
	var a={"screen":"intro","backdrop":"a","still":false}
	var b={"screen":"home","backdrop":"b","active":"home","still":false}
	ui.receive([JSON.stringify(a)])
	await process_frame
	await process_frame
	assert(ui.hits.size()==1 and ui.hits[0][1]=="enter")
	ui.receive([JSON.stringify(b)])
	ui._process(2.0)
	assert(ui.state.screen=="intro" and ui.phase<.1 and ui.navigating)
	for i in 5:
		ui._process(.05)
		await process_frame
	assert(ui.state.screen=="home" and ui.phase<.55 and ui.waiting.is_empty())
	for i in 14:
		ui._process(.05)
		await process_frame
	assert(ui.phase==1)
	for page in ["play","decks","learn","online"]:
		var m={"screen":page,"backdrop":"b","active":page,"still":false,"progressValue":0,"decks":[],"chaptersList":[],"friendsList":[]}
		ui.receive([JSON.stringify(m)])
		assert(ui.sliding and not ui.navigating and ui.waiting.is_empty())
		for i in 9:
			ui._process(.05)
			await process_frame
		assert(ui.phase==1)
	ui.receive([JSON.stringify(b)])
	assert(ui.navigating and ui.DURATION==.625 and ui.waiting.screen=="home")
	print("PASS intro and return iris, directional tab entrance, slow frame")
	quit()
