extends RefCounted
# Rigid stage plus three articulated, root-pinned profiles and a free orb.
var canvas_size=Vector2.ZERO
var current=""
var rect: Rect2
var bounds: Rect2
var margin=0.0
var rigs={}
const LINKS=16

func prepare(skin,format):
	if current==format:return
	current=format
	var scene=skin.cast[format]
	canvas_size=Vector2(scene.w,scene.h)
	rigs.clear()
	for key in skin.cast.rigs:
		var spec=skin.cast.rigs[key]
		var shapes=[]
		for contour in spec.shapes:
			var pts=PackedVector2Array()
			for i in range(1,contour.size()):
				var a=contour[i]
				if a.size()==2:
					pts.append(Vector2(a[0],a[1]))
				else:
					var prev=pts[-1]
					for n in range(1,9):
						pts.append(prev.bezier_interpolate(Vector2(a[0],a[1]),Vector2(a[2],a[3]),Vector2(a[4],a[5]),n/8.0))
			if pts[-1]==pts[0]:pts.resize(pts.size()-1)
			for j in pts.size():pts[j]-=Vector2(spec.pin[0],spec.pin[1])
			# Split every edge at each joint before bending. Both sides of a
			# thin strand now follow the same piecewise-linear transform.
			var mesh=PackedVector2Array()
			var step=spec.length/LINKS
			for j in pts.size():
				var a=pts[j-1]
				var b=pts[j]
				for n in LINKS:
					var x=-step*(n if a.x>b.x else LINKS-1-n)
					if x>minf(a.x,b.x)+.001 and x<maxf(a.x,b.x)-.001:
						mesh.append(a.lerp(b,(x-a.x)/(b.x-a.x)))
				mesh.append(b)
			shapes.append([Color(contour[0]),mesh])
		rigs[key]=shapes

# Each joint inherits the previous one's position. Wind arrives progressively
# later at the hem and tips. The projected length shortens as the chain lifts.
func joints(spec,t):
	var chain=PackedVector2Array([Vector2.ZERO])
	var length=spec.length/LINKS
	for i in LINKS:
		var u=(i+.5)/LINKS
		var time=t-spec.delay-.88*u
		var bend=spec.flex*(.85*sin(2.54*time)+.38*sin(4.43*time+.7)+.28*sin(1.21*time))
		var depth=.13*sin(2.54*time+.88)
		chain.append(chain[-1]+length*Vector2(1-cos(bend)*cos(depth),sin(bend)))
	return chain

func flutter(target,spec,key,anchor,t,unit):
	var root=project(Vector2(anchor[0],anchor[1]))
	var scale=Vector2(anchor[2],anchor[3])*unit
	var chain=joints(spec,t)
	for shape in rigs[key]:
		var points:PackedVector2Array=shape[1].duplicate()
		for i in points.size():
			var p=points[i]
			var f=clampf(-p.x/spec.length,0,1)*LINKS
			var k=mini(int(f),LINKS-1)
			var shift=chain[k].lerp(chain[k+1],f-k)
			points[i]=root+(p+shift)*scale
		target.draw_colored_polygon(points,shape[0])
		if shape==rigs[key][0]:
			points.append(points[0])
			target.draw_polyline(points,Color("76bde277"),maxf(.55,unit),true)

func orb_center(anchor,t):
	var lift=.5-.5*cos(2.26*t)
	return project(Vector2(anchor[0],anchor[1]-anchor[2]*(.08+.84*lift)))

func sphere(target,anchor,t,unit):
	var pos=orb_center(anchor,t)
	var r=unit*anchor[2]
	var ink=Color("03152b")
	var shine=Color("83c9ee")
	var a=.1*sin(1.4*t)
	for i in 7:
		var axis=Vector2.from_angle(a-PI*.5+i*TAU/7)
		var side=axis.orthogonal()*.135
		target.draw_colored_polygon(PackedVector2Array([pos+r*(axis*.93+side),pos+r*axis*1.28,pos+r*(axis*.93-side)]),ink)
	target.draw_circle(pos,r+unit*1.4,shine,true,-1,true)
	target.draw_circle(pos,r,ink,true,-1,true)
	target.draw_arc(pos,r*.87,3.44,5.34,18,Color("123657"),r*.085,true)
	var axis=Vector2.from_angle(a)
	var normal=Vector2(-axis.y,axis.x)
	target.draw_line(pos-axis*r*1.17,pos+axis*r*1.17,ink,r*.19,true)
	target.draw_line(pos-axis*r*1.11-normal*r*.09,pos+axis*r*1.11-normal*r*.09,Color("28567c"),maxf(.45,r*.06),true)

func project(p:Vector2)->Vector2:
	var uv=p/canvas_size
	if margin>0:
		var side=minf(uv.x,1-uv.x)
		var x=side*margin/.14 if side<.14 else margin+(side-.14)*(.5-margin)/.36
		uv.x=x if uv.x<=.5 else 1-x
	return rect.position+(uv-bounds.position)*rect.size/bounds.size

# A small light mask is sampled in the same UV space as the artwork.
var light_maps={}
func make_light(source:Image,wide:bool):
	var mask=source.duplicate()
	var w=448 if wide else 240
	var h=252 if wide else 468
	mask.resize(w,h,Image.INTERPOLATE_BILINEAR)
	mask.convert(Image.FORMAT_RGBA8)
	for y in h:
		var v=(float(y)/h-(.61 if wide else .66))/(.329 if wide else .189)
		for x in w:
			var u=(float(x)/w-.5)/(.425 if wide else .565)
			var beam=maxf(0,1-u*u-v*v)*clampf((mask.get_pixel(x,y).g8-42)/78.0,0,1)
			mask.set_pixel(x,y,Color(.737,.961,1,beam*.937))
	light_maps[wide]=ImageTexture.create_from_image(mask)

func paint(target,texture,skin,wide,view,t):
	prepare(skin,"wide" if wide else "tall")
	# Dolly out of the first close shot, then gently drift around the dais.
	var lead=exp(-t*1.08)
	var zoom=.049+.022*sin(.56*t-.7)+.068*lead
	var pan=Vector2(.011*sin(.49*t),.004*cos(.59*t)-.34*zoom)
	rect=Rect2(view*(pan-Vector2.ONE*zoom*.5),view*(1+zoom))
	var sz=texture.get_size()
	var cut=rect.size/maxf(rect.size.x/sz.x,rect.size.y/sz.y)/sz
	var anchor=Vector2(.5,.92 if wide else .7)
	margin=0.0
	if wide and view.x>view.y*2.01:
		cut=Vector2(1,sz.x/(2.01*sz.y))
		margin=.5-.36*2.01*view.y/view.x
	bounds=Rect2((Vector2.ONE-cut)*anchor,cut)
	var light=light_maps.get(wide)
	var glow=Color(1,1,1,.61+.17*sin(t*1.46-.65))
	if margin>0:
		var xs=[0,margin,1-margin,1]
		var us=[0,.14,.86,1]
		for i in 3:
			var dst=Rect2(rect.position+Vector2(xs[i]*rect.size.x,0),Vector2((xs[i+1]-xs[i])*rect.size.x,rect.size.y))
			var src=Rect2(sz.x*us[i],sz.y*bounds.position.y,sz.x*(us[i+1]-us[i]),sz.y*cut.y)
			target.draw_texture_rect_region(texture,dst,src)
			if light:target.draw_texture_rect_region(light,dst,Rect2(src.position/sz*light.get_size(),src.size/sz*light.get_size()),glow)
	else:
		target.draw_texture_rect_region(texture,rect,Rect2(sz*bounds.position,sz*cut))
		if light:target.draw_texture_rect_region(light,rect,Rect2(light.get_size()*bounds.position,light.get_size()*cut),glow)
	var scene=skin.cast[current]
	var unit=rect.size.y/(canvas_size.y*bounds.size.y)
	for key in rigs:
		flutter(target,skin.cast.rigs[key],key,scene[key],t,unit)
	sphere(target,scene.orb,t,unit)
