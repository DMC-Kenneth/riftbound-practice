extends RefCounted
# State owned by the scene. The engine only receives one confirmed index list.
var ui
var picks=[]
var token=-1
var stage=""
var began=0.0
var caution=0.0
var blocked=false
var closing=false
var field
var foil=TextureRect.new()
var tilt=Vector2.ZERO
var resting=Vector2.ZERO
var card_bounds=Rect2()
var preview=""
var light:ShaderMaterial
func setup(target):
	ui=target
	foil.mouse_filter=Control.MOUSE_FILTER_IGNORE
	foil.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	foil.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	light=ShaderMaterial.new()
	light.shader=preload("res://foil.gdshader")
	foil.material=light
	foil.hide()
	ui.add_child(foil)
func receive(m):
	var entering=ui.state.get("screen")!=m.screen or m.get("key")!=ui.state.get("key")
	if entering:
		ui.held=false
		ui.peeking=false
		preview=""
		if field:
			field.queue_free()
			field=null
		foil.hide()
		blocked=false
		tilt=Vector2.ZERO
		resting=Vector2.ZERO
		if m.screen=="editor":make_input(m)
	if m.screen=="mull" and (m.deal!=token or stage!=m.stage):
		if token!=m.deal:
			picks=[]
			token=m.deal
			blocked=false
			caution=0
		stage=m.stage
		began=ui.clock
		closing=false
		if stage=="return":
			picks=[]
			blocked=false
func make_input(m):
	if m.get("range"):
		field=HSlider.new()
		field.min_value=m.range[0]
		field.max_value=m.range[1]
		field.step=m.range[2]
		field.value=float(m.value)
		field.value_changed.connect(func(_v):ui.queue_redraw())
	else:
		field=TextEdit.new() if m.multi else LineEdit.new()
		field.editable=not m.read
		field.virtual_keyboard_enabled=true
		if m.multi:
			field.wrap_mode=TextEdit.LINE_WRAPPING_BOUNDARY
		else:
			field.max_length=int(m.max)
			field.text_submitted.connect(func(_v):action("editorApply",""))
		field.text=m.value
		field.add_theme_font_override("font",ui.SANS)
		field.add_theme_color_override("font_color",Color("fff6de"))
		field.add_theme_color_override("caret_color",Color("70f8ef"))
		field.add_theme_color_override("selection_color",Color("237482"))
		var box=StyleBoxFlat.new()
		box.bg_color=Color("061526")
		box.set_border_width_all(1)
		box.border_color=Color("69cbd8")
		box.set_content_margin_all(10)
		field.add_theme_stylebox_override("normal",box)
		field.add_theme_stylebox_override("read_only",box)
		field.add_theme_stylebox_override("focus",box)
	ui.add_child(field)
	if not m.get("range"):
		field.call_deferred("grab_focus")
		if not m.multi:field.call_deferred("select_all")
func input_rect(r):
	if not is_instance_valid(field):return
	var sf=ui.size.x/ui.width
	if field is HSlider:
		ui.text(ui,Rect2(r.position,r.size*Vector2(1,.42)),str(int(field.value))+"%","edition")
		r.position.y+=53
		r.size.y=50
	else:
		field.add_theme_font_size_override("font_size",maxi(16,roundi(17*sf)))
		if field is LineEdit:
			r.position.y+=28
			r.size.y=60
	field.position=r.position*sf
	field.size=r.size*sf
func send(k,v=""):
	if ui.host:ui.host.nativeAction(k,"click",v)
func action(k,id):
	if k=="viewerClose":
		send(k)
		return true
	if k.begins_with("editor"):
		if not field or blocked:return true
		if k=="editorClear":
			if field is HSlider:field.value=field.min_value
			elif ui.state.read:field.select_all()
			else:field.clear()
			field.grab_focus()
		else:
			blocked=true
			var value=str(int(field.value)) if field is HSlider else field.text
			if ui.state.max>0:value=value.left(int(ui.state.max))
			field.release_focus()
			send(k,value)
		return true
	if k=="mullPick" or k=="mullOk":
		if stage!="deal" or blocked:return true
		caution=0
		if k=="mullOk":
			blocked=true
			closing=true
			began=ui.clock
		elif picks.has(id):picks.erase(id)
		elif picks.size()<2:picks.append(id)
		else:caution=ui.clock+1.2
		ui.refresh()
		return true
	return false
func tick():
	var m=ui.state
	var dt=ui.clock-began
	if m.screen=="mull":
		if closing and (m.still or dt>.26):
			closing=false
			send("acceptOpening",JSON.stringify({"deal":token,"picks":picks}))
		elif stage=="return" and not blocked and (m.still or dt>(1.13 if m.changed else .67)):
			blocked=true
			send("completeOpening",str(int(token)))
		if dt<1.55 or caution>ui.clock-.1:ui.queue_redraw()
	elif m.screen=="viewer":
		tilt=tilt.lerp(resting,.17)
		if tilt.distance_to(resting)>.001 or ui.held:ui.queue_redraw()
func show_viewer():
	var m=ui.state
	var space=Rect2(15,40,ui.width-30,ui.viewport_h-92)
	if not ui.cache.get(m.image):
		ui.art(ui,m.image,space,"card")
		return
	foil.texture=ui.cache[m.image]
	var sf=ui.size.x/ui.width
	var tex=foil.texture.get_size()
	var dims=tex*minf(space.size.x/tex.x,space.size.y/tex.y)
	card_bounds=Rect2(space.get_center()-dims*.5,dims)
	foil.size=dims*sf
	foil.pivot_offset=foil.size*.5
	foil.position=(card_bounds.position+tilt*6)*sf
	foil.rotation=tilt.x*.056
	foil.scale=Vector2(1.0-.052*absf(tilt.x),1.0-.04*absf(tilt.y))
	light.set_shader_parameter("cursor",Vector2(.5,.5)+tilt*.4)
	light.set_shader_parameter("shine",.14+.76*minf(1,tilt.length()+(.4 if ui.held else 0.0)))
	var overlay=Rect2(card_bounds.get_center()+tilt*6-dims*foil.scale*.5,dims*foil.scale)
	foil.visible=not ui.place_print(m.image,overlay,"card",false,foil.rotation)
func draw_hand(sf):
	var m=ui.state
	var dt=ui.clock-began
	var h=ui.viewport_h
	var w=ui.width
	var wide=ui.wide
	var deal=stage=="deal"
	var fly=stage=="return"
	var delay=.43 if m.changed else .04
	var out=clampf((dt-delay)/.6,0,1) if fly else 0.0
	var n=m.cards.size()
	var length=minf((h-174)*.88,203) if wide else minf(180,(h-230)*.46)
	var step=minf(length*.69,(w-44-length*.714)/maxi(n-1,1))
	var cy=h*.505 if wide else h*.49
	var dim=Color("030917",.78*(1-out))
	ui.draw_rect(Rect2(0,0,w,h),dim)
	m.count=str(picks.size())+" / 2"
	m.confirm=m.ready if fly else m.pending if blocked else [m.keep,m.one,m.two][picks.size()]
	if caution>ui.clock:m.confirm=m.limit
	for i in n:
		var data=m.cards[i]
		var d=i-(n-1)*.5
		var marked=picks.has(i)
		var gap=absf(d)*9
		var to=Vector2(data.x*w,data.y*h)
		var pos=Vector2(w*.5+d*step,cy+gap+(9 if marked else 0))
		var scale=.94 if marked else 1.0
		var angle=d*.071
		if not m.still:
			var t=0.0
			if deal and not blocked:t=pow(1-clampf((dt-.035*i)/.43,0,1),3)
			elif fly:t=smoothstep(0,1,(dt-delay-.038*i)/.46)
			if fly and i>=n-m.changed:
				var a=pow(1-clampf(dt/.39,0,1),3)
				pos.y-=a*120
				scale-=a*.36
			pos=pos.lerp(to,t)
			scale=lerpf(scale,data.h*h/length,t)
			angle*=1-t
			if marked and blocked:
				var p=1.0 if not deal else smoothstep(0,.26,dt)
				pos=pos.lerp(Vector2(w*.14,h*.74),p)
				scale*=1.0-p*.99
				if p>=1.0:continue
		var tall=length*scale
		var r=Rect2(-tall*.357,-tall*.5,tall*.714,tall)
		ui.draw_set_transform(pos*sf,angle,Vector2.ONE*sf)
		ui.draw_rect(r.grow(3),Color("020817"))
		ui.draw_rect(r.grow(1),Color("a6b6ca" if marked else "fce1a6"),false,1.5,true)
		ui.art(ui,data.art,r,"gray" if marked else "card",data.get("fallback",""))
		if marked:
			ui.draw_rect(r,Color("05081566"))
			var tag=Rect2(-33,-16,66,32) if wide else Rect2(-tall*.357+3,-15,59,30)
			ui.panel(ui,tag,"deck")
			ui.text(ui,tag,m.replace,"smallcenter")
		if deal and not blocked:ui.hits.append([Rect2(pos+r.position,r.size),"mullPick",i,false])
	ui.draw_set_transform(Vector2.ZERO,0,Vector2.ONE*sf)
	return out<.08
