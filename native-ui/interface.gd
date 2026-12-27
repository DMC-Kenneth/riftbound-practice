extends Control
# Royal lobby. Game state and commands cross the web bridge. All screen layout,
# texture compositing, type, list virtualization and gestures run in Godot.
const SANS=preload("res://assets/Sans.otf")
const SERIF=preload("res://assets/Serif.otf")
var layout=preload("res://layout.gd").new().make()
var skin=JSON.parse_string(FileAccess.get_file_as_string("res://skin.json"))
var state={}
var host
var receive_cb
var image_cb
var active_cb
var print_cb
var has_prints=false
var print_shift=Vector2.ZERO
var cache={}
var pending={}
var hits=[]
var viewport_h=844.0
var width=390.0
var wide=false
var saved_scroll={}
var entry_y=[]
var offset=0.0
var velocity=0.0
var scroll_max=0.0
var scroll_box=Rect2()
var press_time=0.0
var peeking=false
var held=false
var start=Vector2.ZERO
var original=0.0
var clock=0.0
var last_tick=0.0
var first=true
var phase=1.0
var special=preload("res://special.gd").new()
var gray_cache={}
var base_shown={}
var slide_dir=1
var curtain:Control
var navigating=false
var waiting={}
const CLOSE_AT=.36
const DURATION=.625
var sliding=false
var haze_key=""
var haze_tex
var title_start=0.0
var title_cast=preload("res://title_cast.gd").new()
const NAV=["intro","home","play","queue","decks","builder","learn","online"]
var dialog_rect=Rect2()
var panel_return={}
var scissor: Control
var surface:Control

func _ready():
	scissor=Control.new()
	scissor.clip_contents=true
	scissor.mouse_filter=Control.MOUSE_FILTER_IGNORE
	add_child(scissor)
	surface=Control.new()
	surface.mouse_filter=Control.MOUSE_FILTER_IGNORE
	scissor.add_child(surface)
	surface.draw.connect(draw_rows)
	special.setup(self)
	curtain=Control.new()
	curtain.mouse_filter=Control.MOUSE_FILTER_IGNORE
	curtain.draw.connect(draw_curtain)
	add_child(curtain)
	resized.connect(refresh)
	get_viewport().transparent_bg=true
	if OS.has_feature("web"):
		host=JavaScriptBridge.get_interface("window")
		receive_cb=JavaScriptBridge.create_callback(receive)
		image_cb=JavaScriptBridge.create_callback(receive_image)
		host.godotUiReceive=receive_cb
		host.godotUiImage=image_cb
		print_cb=JavaScriptBridge.create_callback(receive_print)
		host.godotUiPrint=print_cb
		active_cb=JavaScriptBridge.create_callback(set_active)
		host.godotUiActive=active_cb
		host.nativeReady()
func set_active(args):
	var active=bool(args[0])
	if active==is_processing():return
	set_process(active)
	RenderingServer.set_render_loop_enabled(active)
	if active:refresh()

func refresh():
	queue_redraw()
	surface.queue_redraw()
	curtain.queue_redraw()
func is_crossing(model):
	return model.screen=="home" and state.get("screen") in NAV and state.screen!="home"

# Keep the navigation rail anchored. Upper groups come in from opposite
# edges, main lists and lower actions rise from the bottom.
func entrance(r,kind,cmd,style):
	if not sliding or phase>=1 or cmd.begins_with("go.") or style=="nav":return Vector2.ZERO
	var bottom=kind=="list" or r.get_center().y>viewport_h*.56
	var p=clampf((phase-(.12 if bottom else 0))/(.88 if bottom else 1.0),0,1)
	var v=pow(1.0-p,2)*(1.0-2.5*p)
	if bottom:return Vector2(0,47*v)
	return Vector2((-57 if r.get_center().x<width*.5 else 57)*v,0)

func receive(args):
	var model=JSON.parse_string(str(args[0]))
	if not model is Dictionary or not layout.has(model.get("screen","")):return
	# Keep the outgoing art on screen while the eclipse opens.
	if is_crossing(model):
		if waiting.is_empty():
			phase=0
			navigating=true
			sliding=false
			slide_dir=1 if NAV.find(model.screen)>NAV.find(state.screen) else -1
			held=false
		waiting=model
		refresh()
		return
	waiting={}
	present(model)
func present(model):
	if model.screen=="panel" and state.get("screen")!="panel":
		for row in model.get("entries",[]):
			var src=row.get("image","")
			if base_shown.has(src):
				cache.erase(src)
				warm(src)
	special.receive(model)
	if model.screen=="learn" and (state.get("scrollKey")!=model.get("scrollKey") or state.get("screen")=="story"):center_lesson=true
	var nav_order=NAV
	if model.screen!=state.get("screen"):
		slide_dir=1 if nav_order.find(model.screen)>nav_order.find(state.get("screen")) else -1
	if state.get("screen")!=model.screen or state.get("scrollKey")!=model.get("scrollKey") or state.get("level")!=model.get("level"):
		navigating=is_crossing(model)
		sliding=not navigating and model.screen in NAV and state.get("screen") in NAV and (model.screen!=state.screen or model.screen=="learn")
		if model.screen=="intro":
			# Use the same opening instant across the Canvas to Godot handoff.
			var now=Time.get_unix_time_from_system()
			title_start=clock-maxf(0,now-model.get("openingEpoch",now))
		if model.screen in ["editor","viewer"]:panel_return={"screen":state.get("screen"),"offset":offset,"filter":state.get("scrollKey")}
		if model.screen=="panel" and state.get("screen") not in ["panel","editor","viewer"]:saved_scroll={"key":state.get("screen"),"value":offset,"filter":state.get("scrollKey")}
		offset=saved_scroll.value if state.get("screen")=="panel" and saved_scroll.get("key")==model.screen and model.get("scrollKey")==saved_scroll.get("filter") else 0.0
		if state.get("screen") in ["editor","viewer"] and panel_return.get("screen")==model.screen and model.get("scrollKey")==panel_return.get("filter"):offset=panel_return.offset
		velocity=0.0
		phase=1 if model.screen in ["mull","editor","viewer"] else 0
	state=model
	refresh()
func receive_print(_args):
	refresh()

# Only place display-only prints at Godot's final coordinates. These images
# never receive input. Scroll rows have their own clip and redraw lifecycle.
func place_print(src,rect,kind,rows=false,angle=0.0):
	if not host or not base_shown.has(src) or (navigating and phase<1):return false
	if peeking and (rows or src!=special.preview):return false
	var top=0.0
	var bottom=0.0
	var opacity=modulate.a
	if rows:
		top=maxf(0,-rect.position.y)
		bottom=maxf(0,rect.end.y-scroll_box.size.y)
		if top+bottom>=rect.size.y:return false
		rect.position+=scissor.position*width/size.x
		opacity*=scissor.modulate.a
	elif not peeking:
		rect.position+=print_shift
		opacity*=self_modulate.a
	var ok=host.nativePrint(src,rows,width,rect.position.x,rect.position.y,rect.size.x,rect.size.y,top,bottom,kind,opacity,angle)
	if ok:has_prints=true
	return ok

func receive_image(args):
	var key=str(args[0])
	pending.erase(key)
	if args.size()>2 and args[2]:base_shown[key]=true
	else:base_shown.erase(key)
	gray_cache.erase(key)
	if key==haze_key:haze_key=""
	var data=Marshalls.base64_to_raw(str(args[1]))
	var image=Image.new()
	var err=FAILED
	if data.size()>12:
		if key.begins_with("data:image/svg+xml") or key.get_slice("?",0).ends_with(".svg"):err=image.load_svg_from_buffer(data)
		elif data[0]==137:err=image.load_png_from_buffer(data)
		elif data[0]==255:err=image.load_jpg_from_buffer(data)
		else:err=image.load_webp_from_buffer(data)
	if err==OK:
		if key.ends_with("#field") and image.get_height()>image.get_width():image.rotate_90(COUNTERCLOCKWISE)
		var cap=1920 if key in [state.get("backdrop"),state.get("poster"),state.get("titleMark"),state.get("homeBackdrop")] else 520
		if image.get_width()>cap:image.resize(cap,int(image.get_height()*float(cap)/image.get_width()),Image.INTERPOLATE_BILINEAR)
		if "/legends-" in key:title_cast.make_light(image,"legends-wide" in key)
		cache[key]=ImageTexture.create_from_image(image)
	else: cache[key]=null
	if cache.size()>85:
		for old in cache.keys():
			if old!=state.get("backdrop") and old!=key:
				cache.erase(old)
				break
	refresh()
func warm(src,backup=""):
	if src and host and not cache.has(src) and not pending.has(src) and pending.size()<6:
		pending[src]=true
		host.nativeImage(src,src,backup)
func art(target,src,r,kind,backup=""):
	if not src:return
	if (kind in ["face","avatar","card"]) and (state.screen!="mull" or peeking) and place_print(src,r,kind,target==surface):return
	if not cache.has(src):
		warm(src,backup)
		return
	var tex=cache[src]
	if tex and kind=="gray":
		if not gray_cache.has(src):
			var mono=tex.get_image()
			mono.convert(Image.FORMAT_L8)
			if gray_cache.size()>8:gray_cache.clear()
			gray_cache[src]=ImageTexture.create_from_image(mono)
		tex=gray_cache[src]
		kind="card"
	if not tex:return
	var sz=tex.get_size()
	var area=Rect2(Vector2.ZERO,sz)
	if kind in ["face","avatar"]:
		var a=sz.x*.68
		var b=a*r.size.y/r.size.x
		var focus=skin.focus.get(str(src).split("/l-")[-1].split(".")[0],.29)
		area=Rect2(sz.x*.16,maxf(.06*sz.y,sz.y*focus-b*.5),a,b)
	elif kind=="wash":
		var strength=.42 if r.size.x<200 and r.size.y>53 else .82 if target!=self else 1.0
		target.draw_texture_rect(tex,r,false,Color(1,1,1,strength))
		return
	elif kind in ["card","field","mark"]:
		var k=minf(r.size.x/sz.x,r.size.y/sz.y)
		r=Rect2(r.get_center()-sz*k*.5,sz*k)
	else:
		var k=maxf(r.size.x/sz.x,r.size.y/sz.y)
		var cut=r.size/k
		area=Rect2((sz-cut)*Vector2(.5,.35),cut)
	if kind in ["avatar","brand"]:
		var poly=PackedVector2Array()
		var coords=PackedVector2Array()
		for n in range(44):
			var radial=Vector2.from_angle(TAU*n/44.0)
			poly.append(r.get_center()+radial*r.size*.5)
			coords.append((area.get_center()+radial*area.size*.5)/sz)
		target.draw_colored_polygon(poly,Color.WHITE,coords,tex)
		if kind=="avatar":target.draw_arc(r.get_center(),r.size.x*.5,0,TAU,45,Color("efc27b"),1.4,true)
	else:target.draw_texture_rect_region(tex,r,area)
func fade(t,r,a,b,horizontal=false):
	var p=r.position
	var q=r.end
	t.draw_polygon(PackedVector2Array([p,Vector2(q.x,p.y),q,Vector2(p.x,q.y)]),PackedColorArray([Color(a),Color(b if horizontal else a),Color(b),Color(a if horizontal else b)]))
func octagon(r,e):
	var p=r.position
	var q=r.end
	return PackedVector2Array([Vector2(p.x+e,p.y),Vector2(q.x-e,p.y),Vector2(q.x,p.y+e),Vector2(q.x,q.y-e),Vector2(q.x-e,q.y),Vector2(p.x+e,q.y),Vector2(p.x,q.y-e),Vector2(p.x,p.y+e),Vector2(p.x+e,p.y)])
func panel(t,r,style):
	if style=="empty":return
	if style in ["current","locked","script"]:
		var speech=style=="script"
		var active=style=="current"
		fade(t,r,"07172bf7" if speech else "1d4158" if active else "0d1e31","071325fc" if speech else "0d2039" if active else "081828",true)
		var edge=Color("f6d599" if active or speech else "35475e")
		t.draw_line(r.position,Vector2(r.end.x,r.position.y),edge,1.2)
		t.draw_line(Vector2(r.position.x,r.end.y),r.end,Color("3d5166"),.85)
		if active:t.draw_rect(Rect2(r.position,Vector2(3,r.size.y)),edge)
		if speech:t.draw_line(r.position+Vector2(18,44),r.position+Vector2(94,44),edge,.85)
		return
	if style=="nav":
		t.draw_rect(r,Color("06101f"))
		t.draw_line(r.position,Vector2(r.end.x,r.position.y),Color("88764e"),1)
		return
	if style=="mist":
		fade(t,r,"0d213700","0d2137",true)
		return
	if style=="selected":
		fade(t,r,"1e3044fa","29456244")
		t.draw_line(r.position,Vector2(r.end.x,r.position.y),Color("eac27e"),1.6)
		return
	var gold=style=="gold"
	var deck=style=="deck"
	var e=5 if gold else 2
	var path=octagon(r.grow(-.6),e)
	var colors=PackedColorArray()
	for i in range(8):
		var u=clampf((path[i].y-r.position.y)/r.size.y,0,1)
		colors.append(Color("fff3cb").lerp(Color("d1a463"),u) if gold else Color("101d2df2").lerp(Color("0a1523ed"),(path[i].x-r.position.x)/r.size.x) if deck else Color("081422ba") if style=="veil" else Color("112135d9"))
	t.draw_polygon(path.slice(0,8),colors)
	if not gold:
		if style in ["deck","veil"] and state.has("wash"):
			art(t,state.wash,r,"wash")
		t.draw_line(r.position,Vector2(r.end.x,r.position.y),Color("ddca92a9" if deck else "99bad65e"),.85,true)
		t.draw_line(Vector2(r.position.x,r.end.y),r.end,Color("7799bd68"),.75,true)
		var v=r.position
		t.draw_line(v,v+Vector2(27,0),Color("f2da9b" if deck else "b5d2ecac"),1.4,true)
		return
	t.draw_polyline(path,Color("ffeab4"),1,true)
	if gold:
		t.draw_polyline(octagon(r.grow(-4),e),Color("865f36b9"),.8,true)
		for x in [r.position.x+23,r.end.x-23]:
			var v=Vector2(x,r.get_center().y)
			t.draw_polyline(PackedVector2Array([v+Vector2.UP*5,v+Vector2.RIGHT*5,v+Vector2.DOWN*5,v+Vector2.LEFT*5,v+Vector2.UP*5]),Color("845426"),1.2,true)
func text(t,r,value,style,alpha=1.0):
	var spec=skin.type[style]
	var font=SERIF if spec[3] else SANS
	var px=int(spec[0]) if wide else int({"title":37,"heading":24,"cta":18,"player":16,"edition":18,"name":17,"set":15,"tab":14,"center":15}.get(style,spec[0]))
	var s=str(value)
	if s.is_empty():return
	while px>maxi(12,int(spec[0]*.69)) and font.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x>r.size.x:px-=1
	if font.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x>r.size.x:
		while s.length()>1 and font.get_string_size(s+"…",HORIZONTAL_ALIGNMENT_LEFT,-1,px).x>r.size.x:s=s.left(-1)
		s+="…"
	var pos=r.position+Vector2(0,(r.size.y+font.get_ascent(px)-font.get_descent(px))*.5)
	if style in ["title","brand","player","dawn","overture","enter"]:t.draw_string(font,pos+Vector2(1,2),s,int(spec[2]),r.size.x,px,Color(.01,.03,.07,.8*alpha))
	t.draw_string(font,pos,s,int(spec[2]),r.size.x,px,Color(Color(spec[1]),alpha))
func icon(t,r,id,style):
	for line in skin.icons[id]:
		var arr=PackedVector2Array()
		for i in range(0,line.size(),2):
			arr.append(r.position+Vector2(line[i],line[i+1])*r.size/24)
		t.draw_polyline(arr,Color(skin.colors[style]),1.6,true)
var items=[]
var row_type=""
var columns=1
var row_height=0.0
func paragraph_lines(row):
	return row.get("wideLines" if wide else "lines",[row.get("label","")])

func entry_height(row):
	match row.get("kind",""):
		"textblock":return 12+21*paragraph_lines(row).size()
		"subheading":return 42
		"illustration":return 268
	return 69

func entries_height():
	var total=0
	for row in state.entries:total+=entry_height(row)
	return total

func draw_paragraph(t,rect,lines,px,spacing,color):
	var y=rect.position.y+13+SANS.get_ascent(px)-SANS.get_height(px)*.5
	for line in lines:
		var size=px
		while size>10 and SANS.get_string_size(line,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>rect.size.x:size-=1
		t.draw_string(SANS,Vector2(rect.position.x,y),line,HORIZONTAL_ALIGNMENT_LEFT,-1,size,color)
		y+=spacing

func draw_items(t,scene,model,origin=Vector2.ZERO):
	for item in layout[scene]:
		var rect=Rect2(item[1],item[2],item[3],item[4])
		if t!=self and wide and state.get("duelDialog",false) and scene!="illustration":
			var extra=scroll_box.size.x-366
			rect.position.x-=extra*.5
			if scene=="metrics":
				if item[1]>=186:rect.position.x+=extra*.5
				rect.size.x+=extra*.5
			elif scene=="quantity" and item[1]>=182:rect.position.x+=extra
			elif item[0]=="art":
				if scene=="runeLine":rect.position.x+=extra*(item[1]-12)/(28.5*11)
			else:rect.size.x+=extra
		rect.position+=origin
		if scene=="wide_panel" and state.get("panelArt","").ends_with("#field") and item[5]=="panelArt":rect=Rect2(20,136,322,207)
		if t==self and item[2]<0:rect.position.y+=viewport_h
		var k=item[5]
		var style=item[6]
		var cmd=item[7]
		if cmd=="storySkip" and not model.get("skip"):continue
		if cmd=="studyBack" and not model.get("section",false):
			if item[0]=="icon":continue
			rect.position.x-=27
		if scene=="subheading":rect.size.y=34
		if scene=="chapter" and item[0]=="icon":
			if model.get("locked"):k="lock";style="off"
			elif model.get("complete"):k="check"
		if scene=="reviewRow" and item[0]=="icon" and model.get("blocked",false):continue
		if cmd=="reviewBack" and not state.get("nested",false):continue
		if scene in ["review","wide_review"] and k=="topic" and not state.get("nested",false):
			rect.position.x-=31
			rect.size.x+=31
		if scene=="wide_dialog":
			if cmd=="passFocus" and not state.has("passLabel"):continue
			if cmd=="dismissPanel" and not state.get("canClose",false):continue
			if item[2]<0:rect.position.y+=dialog_rect.end.y-viewport_h
			else:rect.position.y+=dialog_rect.position.y+8
			if item[0]=="list":rect.size.y=dialog_rect.end.y-viewport_h-(65 if state.has("passLabel") else 8)
		if scene=="option" and item[0]=="copy":
			if model.get("image","")!="":
				rect.position.x+=46
				rect.size.x-=46
			if model.get("blocked",false) and not model.get("info",false):style="disabled"
			elif model.get("?color")=="gold":style="panelGold"
		if scene=="panel" or scene=="wide_panel":
			if cmd=="passFocus" and not state.has("passLabel"):continue
			if item[0]=="list" and state.has("passLabel"):rect.size.y=-80
			if scene=="panel" and not state.has("passLabel") and state.entries.size()<=9:
				var dy=maxf(0,(viewport_h-84-entries_height())*.44)
				rect.position.y+=dy
			if k=="panelArt" and not model.get(k,""):k="brand"
			if cmd=="dismissPanel" and not state.get("canClose",false):continue
		if scene=="play" and viewport_h<792:
			if k=="rules" or k=="fieldsLabel":continue
			if cmd.begins_with("field"):
				var shrink=clampf(727.0-viewport_h,0.0,55.0)
				if item[0]=="art":
					rect.position.y=457
					rect.size.y-=shrink
				else:rect.position.y=539-shrink
		if style.begins_with("?"):style=model.get(style,"name" if style=="?type" else "dark")
		if style.begins_with("$"):style="active" if state.active==style.substr(1) else "off"
		if t==self and sliding:rect.position+=entrance(rect,item[0],cmd,style)
		if cmd!="" and not model.get("blocked",false) and not (cmd=="reset" and model.get("reset","")==""):
			var hit=rect.grow((44-rect.size.x)*.5) if item[0]=="icon" else rect
			if t!=self:
				hit.position+=scroll_box.position
				hit=hit.intersection(scroll_box)
			hits.append([hit,cmd,model.get("id",""),t!=self])
		match item[0]:
			"input":special.input_rect(rect)
			"speech":
				var px=int(model.get("voiceSize",17))
				draw_paragraph(t,rect,model.get("speechLines",[model.get(k,"")]),px,px+6,Color("ecf5ff"))
			"copy":
				if scene=="textblock":
					draw_paragraph(t,rect,paragraph_lines(model),14,21,Color(skin.type[style][1]))
					continue
				var spec=skin.type[style]
				var font=SERIF if spec[3] else SANS
				var px=13 if item[6]=="sub" else 14 if state.get("duelDialog",false) and wide else 15
				var value=str(model.get(k,""))
				if scene=="option" and base_shown.has(model.get("image","")) and (not host or not host.printAvailable(model.image)):
					value+="  ·  Base art shown" if state.get("en",false) else "  ·  暫顯基本版"
				var length=font.get_string_size(value,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x
				if length>rect.size.x*1.86:px=12
				var lines=clampi(ceili(font.get_string_size(value,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x/rect.size.x),1,3)
				var pos=rect.position+Vector2(0,(rect.size.y-font.get_height(px)*lines)*.5+font.get_ascent(px))
				t.draw_multiline_string(font,pos,value,int(spec[2]),rect.size.x,px,3,Color(spec[1]),TextServer.BREAK_MANDATORY|TextServer.BREAK_GRAPHEME_BOUND)
			"tile":panel(t,rect,style)
			"art":art(t,model.get(k,""),rect,style,model.get("fallback",""))
			"text":text(t,rect,model.get(k,""),style)
			"icon":icon(t,rect,k,style)
			"bar":
				t.draw_rect(rect,Color("32425a"))
				t.draw_rect(Rect2(rect.position,Vector2(rect.size.x*model[k],4)),Color("75e6e3"))
			"list":
				rect.size.y=maxf(1,viewport_h+rect.size.y-rect.position.y)
				if style=="chapter":rect.size.y=maxf(1,floor((rect.size.y+12)/89))*89-12
				if state.screen=="review":
					# Use whole 69-point rows with a visible scroll cue.
					rect.size.y=floor((rect.size.y+6)/69)*69-6
				scroll_box=rect
				items=model[k]
				row_type="compact" if model.get("compact",false) else style
				columns=4 if row_type=="compact" else 3 if row_type=="card" else 1
				if wide and row_type in ["card","compact"]:columns+=1
				row_height={"compact":194,"card":231,"deckrow":108,"chapter":89,"friend":67,"option":69}[row_type]
				scroll_max=maxf(0,ceil(float(items.size())/columns)*row_height-rect.size.y)
				if row_type=="chapter":
					scroll_max=maxf(0,scroll_max-12)
					if center_lesson:
						offset=maxf(0,state.get("studyIndex",0)-1)*row_height
						center_lesson=false
				if row_type=="option":
					entry_y.clear()
					var total=0
					for entry in items:
						entry_y.append(total)
						total+=entry_height(entry)
					if state.screen=="review":total-=6
					scroll_max=maxf(0,total-rect.size.y)
					if scroll_max<.5:scroll_max=0
				offset=clampf(offset,0,scroll_max)
				scissor.position=rect.position
				scissor.size=rect.size
				surface.size=rect.size
				scissor.show()
				surface.queue_redraw()
func draw_rows():
	if has_prints:host.clearPrints(true)
	if scroll_box.size.y<=0:return
	hits=hits.filter(func(h):return not h[3])
	if items.size()==0:text(surface,Rect2(0,10,scroll_box.size.x,55),state.get("empty",""),"smallcenter")
	if row_type=="option":
		for i in items.size():
			var top=entry_y[i]-offset
			if top>=scroll_box.size.y:break
			if top+entry_height(items[i])<=0:continue
			draw_items(surface,items[i].get("kind","option"),items[i],Vector2((scroll_box.size.x-366)*.5,top))
		if scroll_max>0:
			var span=scroll_box.size.y
			var thumb=maxf(22,span*span/(span+scroll_max))
			surface.draw_rect(Rect2(scroll_box.size.x-4,(span-thumb)*offset/scroll_max,3,thumb),Color("e2bf83"))
		return
	if row_type=="chapter" and scroll_max>0:
		var span=scroll_box.size.y
		var thumb=span*span/(span+scroll_max)
		surface.draw_rect(Rect2(scroll_box.size.x-2,(span-thumb)*offset/scroll_max,2,thumb),Color("e2bf83"))
	var first_row=int(offset/row_height)
	for i in range(first_row*columns,items.size()):
		var y=floor(float(i)/columns)*row_height-offset
		if y>=scroll_box.size.y:break
		draw_items(surface,row_type,items[i],Vector2(i%columns*scroll_box.size.x/columns,y))
# Full-bleed dojo set. Members stand on a common floor, with only the
# current speaker brought forward. Their feet sit behind the dialogue band.
var speaker_mix=0.0
var center_lesson=false
func stage():
	var h=viewport_h
	var bg=Rect2(0,0,width,h)
	art(self,state.backdrop,bg,"hero")
	if state.screen=="learn":
		var anchor=263 if wide else 254
		var x=288 if wide else 303
		var w=171 if wide else 184
		art(self,state.get("master",""),Rect2(x-w*.5,41,w,w*1.785),"card")
		fade(self,Rect2(0,0,width,anchor+48),"030d2099","07152700")
		fade(self,Rect2(0,0,x+18,anchor+50),"030c1cfa","08193106",true)
		fade(self,Rect2(0,0,width,72),"021024e8","07152700")
		if wide:
			fade(self,Rect2(295,0,473,h),"06132300","030d1ef8",true)
			fade(self,Rect2(373,0,395,h),"051326d9","041021f7")
		var bottom=anchor-112
		fade(self,Rect2(0,bottom,width,114),"06132100","061322")
		draw_rect(Rect2(0,bottom+114,width,maxf(0,h-bottom-114)),Color("061322"))
		return
	var base=h if wide else h-184
	var shore=363.0 if wide else 390.0
	var high=clampf(base-(89 if wide else 115),160,530)
	for index in [1,0] if speaker_mix<.5 else [0,1]:
		var power=speaker_mix if index==1 else 1-speaker_mix
		var src=state.get("yi" if index==0 else "garen","")
		if not src:continue
		warm(src)
		var actor=cache.get(src)
		if not actor:continue
		var size_y=minf(477 if wide else 540,high*(.91+.12*power))
		var size_x=actor.get_width()*size_y/actor.get_height()
		var center=shore*(.245 if index==0 else .755)
		var box=Rect2(center-size_x*.5,base-size_y,size_x,size_y)
		draw_texture_rect(actor,box,false,Color(.52,.59,.72,.95).lerp(Color.WHITE,power))
	fade(self,Rect2(0,0,width,145),"030918f7","050e2100")
	fade(self,Rect2(0,0,width,83),"041327ba","04132800")
	if wide:fade(self,Rect2(305,0,463,h),"06132600","05112baa",true)
	fade(self,Rect2(0,h-278,width,278),"06132600","040c1cfb")

func _draw():
	if has_prints:
		host.clearPrints(false)
		host.clearPrints(true)
		has_prints=false
	print_shift=Vector2.ZERO
	if state.is_empty():return
	if size.x<=0:return
	wide=size.x>size.y
	width=768.0 if wide else 390.0
	viewport_h=size.y*width/size.x
	var scale_factor=size.x/width
	draw_set_transform(Vector2.ZERO,0,Vector2.ONE*scale_factor)
	scissor.scale=Vector2.ONE*scale_factor
	hits.clear()
	scroll_box=Rect2()
	scissor.hide()
	scroll_max=0.0
	if state.screen=="mull":
		if special.draw_hand(scale_factor):draw_items(self,("wide_" if wide else "")+"mull",state)
		show_preview()
		return
	if wide and state.get("duelDialog",false):
		draw_dialog(scale_factor)
		return
	draw_rect(Rect2(0,0,width,viewport_h),Color("06111e"))
	if state.screen=="intro":
		overture()
		draw_items(self,"wide_intro" if wide else "intro",state)
		check_ready()
		return
	if state.screen not in ["story","learn"]:art(self,state.backdrop,Rect2(0,0,width,viewport_h if wide else viewport_h-128),"hero")
	if state.screen=="viewer":
		fade(self,Rect2(0,0,width,viewport_h),"030a1dde","020711fc")
		special.show_viewer()
	elif state.screen in ["learn","story"]:
		stage()
	elif state.screen in ["panel","gate"]:
		fade(self,Rect2(0,0,width,viewport_h),"031326b0","020914f4")
	elif state.screen=="home":
		if wide:
			fade(self,Rect2(0,0,width,viewport_h),"06122b48","050e1dfd",true)
			var split=Vector2(412,0)
			var base=Vector2(370,viewport_h)
			var wedge=PackedVector2Array([split,Vector2(width,0),Vector2(width,viewport_h),base])
			legend_backdrop(wedge)
			draw_colored_polygon(wedge,Color("060c217e"))
			draw_line(split,base,Color("efcf84aa"),1.2,true)
			draw_line(split+Vector2(6,0),base+Vector2(6,0),Color("efd99944"),.8,true)
			fade(self,Rect2(0,0,width,100),"020919dc","02091900")
		else:
			fade(self,Rect2(0,0,390,170),"020918ec","06152a00")
			fade(self,Rect2(0,viewport_h-465,390,221),"04102200","061326f9")
			fade(self,Rect2(0,viewport_h-244,390,244),"061326f9","050b16")
		cover()
		for i in range(44):
			var v=fposmod(i*.381+clock*(.043+i%3*.009),1)
			var pos=Vector2(fposmod(i*137+12*sin(clock+i),width),viewport_h*(.8-v*.75))
			var light=(.56+.38*sin(clock*2.1+i))*sin(v*PI)
			draw_circle(pos,3.2,Color(1,.76,.33,light*.25))
			draw_circle(pos,1.0+i%3*.32,Color(1,.89,.63,light))
	else:fade(self,Rect2(0,0,width,viewport_h),"051122cb","040c19")
	var travel=pow(1.0-reveal(),3)
	var shift=Vector2.ZERO if sliding else Vector2(0,travel*12) if state.screen in ["panel","gate","story"] else Vector2(slide_dir*travel*(58 if navigating else 20),0)
	print_shift=shift
	draw_set_transform(shift*scale_factor,0,Vector2.ONE*scale_factor)
	draw_items(self,("wide_" if wide else "")+state.screen,state)
	scissor.position=(scroll_box.position+shift)*scale_factor
	draw_set_transform(Vector2.ZERO,0,Vector2.ONE*scale_factor)
	show_preview()
	check_ready()
func check_ready():
	var opening=state.screen=="intro"
	var background=state.get("poster",state.backdrop) if opening and not wide else state.backdrop
	if opening and state.has("titleMark") and not cache.get(state.titleMark):return
	if first and host and cache.get(background)!=null:
		first=false
		host.nativePainted()
func _process(delta):
	if state.is_empty():return
	clock+=delta
	if state.screen=="story":
		var goal=1.0 if state.get("speaker")=="garen" else 0.0
		if speaker_mix!=goal:
			speaker_mix=move_toward(speaker_mix,goal,delta/.245)
			queue_redraw()
	else:speaker_mix=0.0
	special.tick()
	if phase<1:
		phase=minf(1,phase+minf(delta,.05)*(1.0/DURATION if navigating else 2.65 if sliding else 5.0))
		if not waiting.is_empty() and phase>=CLOSE_AT:
			var arriving=waiting
			waiting={}
			present(arriving)
			phase=CLOSE_AT
		refresh()
	modulate.a=1.0 if navigating else 1.0-.31*pow(1.0-phase,2)
	self_modulate.a=1.0-.7*pow(1.0-phase,3) if sliding else 1.0
	scissor.modulate.a=1.0-.88*pow(1.0-phase,2) if sliding else 1.0
	if held and not peeking and state.screen in ["mull","panel"] and clock-press_time>.385:
		press_time=clock+1000
		for idx in range(hits.size()-1,-1,-1):
			var hit=hits[idx]
			if not hit[0].has_point(start):continue
			if hit[1]=="mullPick":special.preview=state.cards[hit[2]].art
			elif hit[1]=="chooseOption":
				for row in state.entries:
					if row.get("id")==hit[2]:special.preview=row.get("image","")
			peeking=not special.preview.is_empty()
			queue_redraw()
			break
	if not held and absf(velocity)>2:
		offset=clampf(offset+velocity*delta,0,scroll_max)
		velocity*=exp(-8.0*delta)
		surface.queue_redraw()
	if not held and state.screen=="learn" and absf(velocity)<=2 and scroll_max>0:
		var snap=roundf(offset/89)*89
		if offset!=snap:
			offset=move_toward(offset,snap,delta*320)
			surface.queue_redraw()
	if state.screen in ["home","intro"] and clock-last_tick>=.016:
		last_tick=clock
		queue_redraw()
func _gui_input(event):
	if state.is_empty():return
	if state.screen=="viewer":
		if event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT:
			if event.pressed:
				held=true
				start=event.position
				press_time=clock
			elif held:
				held=false
				special.resting=Vector2.ZERO
				if start.distance_to(event.position)<9 and clock-press_time<.4:special.action("viewerClose","")
		if held and event is InputEventMouseMotion:
			special.resting=((event.position*width/size.x-special.card_bounds.get_center())/special.card_bounds.size.max(Vector2.ONE)*2.0).clamp(-Vector2.ONE,Vector2.ONE)
		return
	if event is InputEventMouseButton:
		if event.button_index in [MOUSE_BUTTON_WHEEL_DOWN,MOUSE_BUTTON_WHEEL_UP] and event.pressed:
			var step=89 if state.screen=="learn" else 60
			offset=clampf(offset+(step if event.button_index==MOUSE_BUTTON_WHEEL_DOWN else -step),0,scroll_max)
			surface.queue_redraw()
			return
		if event.button_index!=MOUSE_BUTTON_LEFT:return
		var point=event.position*width/size.x
		if event.pressed:
			if navigating and phase<.55:return
			held=true
			press_time=clock
			start=point
			original=offset
			velocity=0
		elif held:
			held=false
			if peeking:
				peeking=false
				special.preview=""
				queue_redraw()
				return
			if state.screen=="home" and absf(point.x-start.x)>48 and absf(point.y-start.y)<55:
				host.nativeAction("next" if point.x<start.x else "previous","click","")
			elif point.distance_to(start)<10:
				for i in range(hits.size()-1,-1,-1):
					if hits[i][0].has_point(point):
						if not special.action(hits[i][1],hits[i][2]) and host:host.nativeAction(hits[i][1],"click",str(hits[i][2]))
						break
	elif held and not peeking and event is InputEventMouseMotion and scroll_box.has_point(start):
		if start.distance_to(event.position*width/size.x)>7:press_time=clock+1000
		offset=clampf(original+start.y-event.position.y*width/size.x,0,scroll_max)
		velocity=-event.velocity.y*width/size.x
		surface.queue_redraw()

func legend_backdrop(wedge):
	var key=state.get("mineArt","")
	if not key:return
	warm(key)
	if not cache.get(key):return
	if key!=haze_key:
		var im=cache[key].get_image()
		im.resize(80,112,Image.INTERPOLATE_LANCZOS)
		haze_tex=ImageTexture.create_from_image(im)
		haze_key=key
	var focus=skin.focus.get(state.get("legendId",""),.29)
	var span=clampf(.53*viewport_h/398,.31,.52)
	var top=clampf(focus-span*.4,.07,.65-span)
	var uv=PackedVector2Array()
	for v in wedge:uv.append(Vector2(.15+.71*(v.x-370)/398,top+span*v.y/viewport_h))
	draw_colored_polygon(wedge,Color.WHITE,uv,haze_tex)

func cover():
	if not state.has("covers"):return
	var cx=240.0 if wide else 195.0
	var space=viewport_h-(114 if wide else 398)
	var cy=(69 if wide else 124)+space*.49
	var height=minf(space*.79,190) if wide else clampf(space*.884,72,306)
	var scale_factor=size.x/width
	var accent=Color(state.tint)
	var bob=5.3*sin(clock*1.85)
	var origin=Vector2(cx,cy+bob)
	for i in range(3):
		draw_arc(origin,height*(.59+i*.064),0,TAU,96,Color(accent,.62-i*.18),1.15,true)
	var angle=clock*.57
	for j in 4:
		var a=angle+j*PI*.5
		draw_arc(origin,height*.655,a,a+.58,22,Color("ffdb95ee"),2.1,true)
		var point=origin+Vector2.from_angle(a)*height*.655
		draw_circle(point,7,Color("ffe5a52c"))
		draw_circle(point,2.7,Color("ffecb8"))
	for i in 32:
		var n=Vector2.from_angle(TAU*i/32-angle*.47)
		draw_line(origin+n*height*.71,origin+n*(height*.71+(6 if i%4==0 else 3)),Color("ffd88caf"),1.3,true)
	for j in [0,2,1]:
		var k=j-1
		var spread=height*.42 if wide else minf(94,180-height*.388)
		var deal=1.0-pow(1.0-reveal(),3)
		var anchor=origin+Vector2(k*spread*deal,abs(k)*height*.055+20*(1-deal))
		draw_set_transform(anchor*scale_factor,k*.21*deal,Vector2.ONE*scale_factor*(.81+.19*deal))
		var h=height*(.88 if k else 1.0)
		var rect=Rect2(-h*.357,-h*.5,h*.714,h)
		draw_rect(rect.grow(4),Color("010610aa"))
		draw_rect(rect.grow(1),accent,false,1.5)
		art(self,state.covers[j],rect,"card")
	draw_set_transform(Vector2.ZERO,0,Vector2.ONE*scale_factor)
	hits.append([Rect2(cx-175,cy-height*.5,350,height+12),"env","",false])
	if not wide:
		for edge in [20,279]:
			draw_line(Vector2(edge,viewport_h-244),Vector2(edge+90,viewport_h-244),Color("c4a168"),1.0)

func show_preview():
	if not peeking or not special.preview:return
	scissor.hide()
	draw_rect(Rect2(0,0,width,viewport_h),Color("030717ee"))
	art(self,special.preview,Rect2(14,19,width-28,viewport_h-38),"card")
func _input(event):
	if event is InputEventKey and event.pressed and event.keycode==KEY_ESCAPE:
		if state.get("screen")=="viewer":special.action("viewerClose","")
		if state.get("screen")=="editor":special.action("editorCancel","")

func draw_dialog(sf):
	var need=72+(57 if state.has("passLabel") else 0)
	for row in state.entries:need+=entry_height(row)
	var height=minf(viewport_h-20,need)
	dialog_rect=Rect2(108,(viewport_h-height)*.5+5*pow(1-phase,3),552,height)
	draw_rect(dialog_rect,Color("071824fa"))
	draw_rect(dialog_rect,Color("bca979"),false,1.0)
	for v in [dialog_rect.position,dialog_rect.end]:
		draw_circle(v,2.2,Color("f4deac"))
	draw_items(self,"wide_dialog",state)
	scissor.position=scroll_box.position*sf
	show_preview()

func reveal():
	if not waiting.is_empty():return 1.0
	return clampf((phase-CLOSE_AT)/(1.0-CLOSE_AT),0,1) if navigating else phase

func overture():
	var h=viewport_h
	var t=clock-title_start
	var mid=width*.5
	var cy=h*(.145 if wide else .223)
	var breathe=cos(t*1.68)
	var background=state.backdrop if wide else state.get("poster",state.backdrop)
	warm(background)
	if cache.get(background):
		title_cast.paint(self,cache[background],skin,wide,Vector2(width,h),t)
	var mark=state.get("titleMark","")
	warm(mark)
	warm(state.get("homeBackdrop",""))
	warm(state.get("wash",""))
	for src in state.get("covers",[]):warm(src)
	fade(self,Rect2(0,0,width,h*.39),"020d1d6b","09193100")
	fade(self,Rect2(0,h*.69,width,h*.31),"06132600","030b19ef")
	var mark_size=Vector2(width*(.35 if wide else .82),h*(.206 if wide else .235))
	if mark and cache.get(mark):
		art(self,mark,Rect2(Vector2(mid,cy)-mark_size*.5,mark_size),"mark")
	elif not mark or cache.has(mark):
		text(self,Rect2(8,cy-32,width-16,64),state.get("title",""),"dawn")
	var y=h-maxf(39,h*.108) if wide else h*.865
	for side in [-1,1]:
		var a=mid+side*(96 if state.get("en",false) else 78)
		draw_line(Vector2(a,y),Vector2(a+side*(51+5*breathe),y),Color("dfc18a"),1,true)
		draw_circle(Vector2(a,y),3.2,Color(1,.85,.56,.78+.21*breathe))
	text(self,Rect2(0,y-20,width,40),state.get("enter",""),"enter",.65+.35*breathe)
	text(self,Rect2(0,h-(25 if wide else 32),width,22),state.get("notice",""),"tiny")
	hits.append([Rect2(0,0,width,h),"enter","",false])

# Expanding iris covers the scene swap. No viewport readback on mobile.
func draw_curtain():
	if not navigating or phase>=1 or size.x<=0:return
	var sf=size.x/width
	var center=Vector2(width,viewport_h)*.5
	var far=center.length()+5
	var closing=phase<CLOSE_AT
	var p=clampf(phase/CLOSE_AT,0,1) if closing else reveal()
	var radius=far*(p*p if closing else p*p*(3-2*p))
	var ang=phase*slide_dir*3.4
	curtain.draw_set_transform(center*sf,0,Vector2.ONE*sf)
	var ink=Color("071b26")
	if closing:
		curtain.draw_circle(Vector2.ZERO,radius,ink)
	else:
		curtain.draw_arc(Vector2.ZERO,(radius+far)*.5,0,TAU,100,ink,far-radius+1)
	var energy=pow(sin(phase*PI),.5)
	var light=Color(1,.85,.53,energy)
	# Give the rim a soft halo and animate the ticks counter to the outer arcs.
	for i in range(3):
		curtain.draw_arc(Vector2.ZERO,radius+6+i*5,0,TAU,96,Color(1,.68,.25,(.16-.04*i)*energy),8,true)
	for i in range(24):
		var n=Vector2.from_angle(i*TAU/24-ang*.48)
		curtain.draw_line(n*(radius+11),n*(radius+(23 if i%3==0 else 16)),light,1.5,true)
	for i in range(3):
		var a=ang+i*TAU/3
		curtain.draw_arc(Vector2.ZERO,maxf(1,radius-5),a,a+1.88,48,light,3.2,true)
		curtain.draw_arc(Vector2.ZERO,radius+7,a+.3,a+1.4,30,Color(light,.47*light.a),9,true)
		curtain.draw_circle(Vector2.from_angle(a)*radius,3,light)
	var ray=sin(phase*PI)
	var line=Rect2(-width*.5,-1,width*.5,2)
	fade(curtain,line,"ffd37c00",Color(1,.81,.47,ray*.82),true)
	fade(curtain,Rect2(0,-1,width*.5,2),Color(1,.81,.47,ray*.82),"ffd37c00",true)
	for i in 38:
		var spark=Vector2.from_angle(i*2.4+ang*.18)*(radius*(.49+.09*(i%6))+i%4*9)
		curtain.draw_circle(spark,1+i%3*.65,light)
	if phase<.78:
		var z=1.3*sin(phase/.78*PI)
		curtain.draw_set_transform(center*sf,ang,Vector2.ONE*sf*z)
		curtain.draw_circle(Vector2.ZERO,32,ink)
		curtain.draw_arc(Vector2.ZERO,32,0,TAU,48,Color("f4cf90"),1.5,true)
		icon(curtain,Rect2(-21,-21,42,42),"sigil","gold")
