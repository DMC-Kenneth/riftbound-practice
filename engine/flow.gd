extends Node2D
# The board is 1280 × 600 in its own viewport. The parent applies the same
# crop as the mat, so score and spell rings follow the selected location.
var waves:Array=[]
func burst(kind:String,at:Vector2):
	if waves.size()>=8:waves.pop_front()
	waves.append({"kind":kind,"at":at,"t":0.0})
	set_process(true)
func _process(delta):
	# A single long frame during texture upload must not skip the whole flash.
	for i in range(waves.size()-1,-1,-1):
		waves[i].t+=minf(delta,.05)
		if waves[i].t>=.92:waves.remove_at(i)
	queue_redraw()
	if waves.is_empty():set_process(false)
func _draw():
	for wave in waves:
		var p:Vector2=wave.at
		var f=wave.t/.92
		var u=1.0-pow(1-f,3.0)
		var col=Color({"spell":"cf94ff","score":"ffdf84","damage":"ff8355","focus":"7af0ff","play":"75efd9"}.get(wave.kind,"8cddff"))
		if wave.kind in ["turnMe","turnFoe"]:
			var side=1 if wave.kind=="turnMe" else -1
			var tint=Color("6dffff" if side==1 else "d09cff")
			var y=300+side*(260-225*u)
			for row in 4:
				var x=clampf(f*4.0-row*.22,0,1)
				var wide=560*x
				var pos=Vector2(640,y+side*row*5)
				draw_line(pos-Vector2(wide,0),pos+Vector2(wide,0),Color(tint,(1-f)*(.46-row*.1)),2,true)
			for n in 32:
				var star=Vector2(640+sin(n*2.4)*560,y+side*float(n%7)*12)
				draw_circle(star,1.2+float(n%3),Color(tint,1-f))
			continue
		var r=(111.0 if wave.kind=="score" else 87.0)*u+8
		for i in 3:
			var a=TAU*i/3+f*2
			draw_arc(p,r,a,a+1.68,34,Color(col,(1-f)*.94),3.4,true)
			draw_arc(p,r*.82,-a,-a+1.43,28,Color(col,1-f),1.6,true)
		for j in range(18):
			var dir=Vector2.from_angle(j*TAU/18)
			var start=p+dir*r*(.45+float(j%4)*.19)
			var finish=start+dir*(18+float(j%3)*8)*(1-f)
			draw_line(start,finish,Color(col,1-f),2.3,true)
			draw_circle(finish,2.5*(1-f),Color.WHITE)
