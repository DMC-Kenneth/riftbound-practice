extends RefCounted
# Positions are in portrait design points. Negative y is measured from the safe bottom.
var screens={}
var nodes=[]
func frame(id):
	nodes=[]
	screens[id]=nodes
func add(kind,x,y,w,h,data="",style="",action=""):
	nodes.append([kind,x,y,w,h,data,style,action])
func txt(x,y,w,h,key,style="body",action=""):
	add("text",x,y,w,h,key,style,action)
func icon(x,y,size,key,style="gold",action=""):
	add("icon",x,y,size,size,key,style,action)
func art(x,y,w,h,key,style="portrait",action=""):
	add("art",x,y,w,h,key,style,action)
func tile(x,y,w,h,style,action=""):
	add("tile",x,y,w,h,"",style,action)
func button(x,y,w,h,key,action,style="dark"):
	tile(x,y,w,h,style,action)
	txt(x+5,y,w-10,h,key,"cta" if style=="gold" else "center",action)
func tabs(y,count,prefix,x=18,w=354):
	var span=w/count
	for i in range(count):
		var id=prefix+str(i)
		tile(x+i*span,y,span,42,"?"+id,id)
		txt(x+i*span+2,y,span-4,42,id,"tab",id)
func nav():
	tile(0,-75,390,75,"nav")
	for i in range(5):
		var id=["home","play","decks","learn","online"][i]
		var x=i*78
		tile(x,-75,78,75,"?nav."+id,"go."+id)
		icon(x+26,-64,26,id,"$"+id,"go."+id)
		txt(x,-36,78,26,"nav."+id,"$"+id,"go."+id)
func heading(key):
	txt(19,14,205,45,key,"heading")
	tile(233,13,139,45,"outline","env")
	txt(239,14,112,21,"set","smallcenter","env")
	txt(235,34,124,20,"setSub","tiny","env")
	icon(350,27,16,"down","gold","env")
	nav()
func deck(y,side):
	tile(19,y,352,81,"deck",side)
	art(20,y+1,104,79,side+"Art","face",side)
	tile(20,y+1,105,79,"mist",side)
	txt(134,y+6,180,21,side+"Label","meta",side)
	txt(134,y+28,195,27,side,"name",side)
	txt(134,y+54,185,20,side+"Sub","sub",side)
	icon(329,y+28,24,"swap","gold",side)
func make():
	frame("intro")
	frame("wide_intro")
	frame("home")
	art(17,13,43,43,"avatar","avatar","profile")
	txt(70,11,130,25,"username","player","profile")
	txt(70,35,139,20,"onlineCount","online","profile")
	icon(244,22,23,"bell","ivory","news")
	txt(278,11,49,46,"lang","center","lang")
	icon(342,21,25,"settings","ivory","settings")
	tile(18,72,150,50,"veil","env")
	txt(27,74,115,24,"set","set","env")
	txt(27,97,119,21,"setSub","sub","env")
	icon(140,86,18,"down","gold","env")
	art(119,-257,27,27,"brand","brand")
	txt(155,-264,180,41,"title","crest")
	tile(19,-219,352,62,"deck","mine")
	art(20,-218,94,60,"mineArt","face","mine")
	tile(20,-218,94,60,"mist","mine")
	txt(117,-216,115,22,"mineLabel","meta","mine")
	txt(213,-216,108,22,"mineSub","sub","mine")
	txt(117,-194,204,31,"mine","name","mine")
	icon(329,-199,22,"swap","gold","mine")
	tile(19,-149,352,48,"gold","prepare")
	icon(124,-137,23,"play","ink","prepare")
	txt(148,-149,130,48,"prepare","cta","prepare")
	txt(8,-101,374,25,"notice","tiny")
	nav()
	frame("play")
	heading("duelTitle")
	tabs(77,2,"mode")
	deck(141,"mine")
	icon(182,229,26,"play","gold")
	deck(261,"enemy")
	txt(20,362,210,32,"difficulty","meta")
	txt(237,356,135,43,"random","link","random")
	tabs(405,3,"diff")
	txt(19,462,350,29,"fieldsLabel","meta")
	for i in range(3):
		var field="field"+str(i)
		art(19+i*119,497,113,80,field+"Art","field",field)
		txt(19+i*119,579,113,24,field,"field",field)
	txt(15,-181,360,30,"rules","tiny")
	button(19,-144,352,53,"start","start","gold")
	frame("queue")
	heading("duelTitle")
	tabs(77,2,"mode")
	deck(141,"mine")
	art(19,250,352,127,"fieldArt","wide")
	txt(19,391,352,39,"queueInfo","center")
	txt(19,432,352,37,"queueTime","smallcenter")
	button(19,-144,352,53,"queue","queue","gold")
	frame("decks")
	heading("vaultTitle")
	tabs(74,3,"library")
	button(18,130,230,47,"new","new","gold")
	button(258,130,114,47,"backup","backup")
	add("list",18,195,354,-84,"decks","deckrow")
	frame("deckrow")
	tile(0,0,354,96,"deck","edit")
	art(1,1,111,94,"art","face","edit")
	tile(1,1,112,94,"mist","edit")
	txt(122,9,152,31,"name","name","edit")
	txt(122,41,150,22,"domain","sub","edit")
	txt(122,64,150,23,"edition","meta","edit")
	button(276,23,69,49,"pick","pick","?picked")
	frame("learn")
	nav()
	training(false)
	frame("chapter")
	tile(0,0,350,77,"?row","open")
	txt(4,11,47,56,"number","edition","open")
	txt(58,7,218,33,"name","?type","open")
	txt(58,40,265,25,"detail","sub","open")
	txt(273,9,48,30,"done","count","open")
	icon(326,28,17,"right","gold","open")
	frame("online")
	heading("roomTitle")
	deck(85,"mine")
	button(18,189,354,56,"create","create","gold")
	button(18,259,354,56,"join","join")
	txt(15,324,360,38,"matchRule","tiny")
	txt(19,374,195,40,"friends","meta")
	txt(225,374,145,40,"addFriend","link","addFriend")
	add("list",18,422,354,-83,"friendsList","friend")
	frame("friend")
	tile(0,0,354,59,"deck")
	txt(15,5,164,48,"name","body")
	button(191,7,103,45,"invite","invite")
	icon(310,19,22,"close","gold","remove")
	frame("builder")
	icon(16,21,23,"left","gold","back")
	txt(53,8,239,46,"draft","name","rename")
	icon(294,22,22,"edit","gold","rename")
	icon(343,22,25,"more","gold","more")
	tabs(64,2,"zone")
	for i in range(4):
		var id=["legend","champion","runes","fields"][i]
		button(18+90*i,119,84,42,id,id)
	button(18,173,181,42,"search","search")
	button(205,173,98,42,"type","type")
	button(310,173,62,42,"grid","grid")
	tabs(226,2,"scope")
	add("list",15,280,360,-105,"pool","card")
	txt(12,-103,366,38,"validation","smallcenter","check")
	button(17,-63,139,49,"save","save")
	button(165,-63,208,49,"equip","equip","gold")
	frame("card")
	art(3,1,114,160,"art","card","inspect")
	txt(3,159,114,26,"name","smallcenter","inspect")
	button(3,185,39,39,"minus","minus")
	txt(43,185,34,39,"n","center")
	button(78,185,39,39,"plus","plus","?allowed")
	frame("compact")
	art(3,1,84,118,"art","card","inspect")
	txt(3,119,84,23,"name","tiny","inspect")
	button(2,145,30,37,"minus","minus")
	txt(32,145,26,37,"n","smallcenter")
	button(58,145,30,37,"plus","plus","?allowed")
	wide()
	sheets()
	preparation()
	conversation()
	specials()
	review()
	return screens

func rail(id):
	frame("wide_"+id)
	tile(0,0,69,720,"nav")
	for i in range(5):
		var key=["home","play","decks","learn","online"][i]
		tile(0,3+i*70,69,69,"?nav."+key,"go."+key)
		icon(22,14+i*70,25,key,"$"+key,"go."+key)
		txt(0,40+i*70,69,26,"nav."+key,"$"+key,"go."+key)

func wide_head(id,key):
	rail(id)
	txt(90,7,248,43,key,"heading")
	tile(588,8,160,45,"veil","env")
	txt(591,8,135,22,"set","smallcenter","env")
	txt(591,28,135,20,"setSub","tiny","env")
	icon(724,22,16,"down","gold","env")

func wide_deck(x,y,side):
	tile(x,y,313,74,"deck",side)
	art(x+1,y+1,84,72,side+"Art","face",side)
	tile(x+1,y+1,85,72,"mist",side)
	txt(x+94,y+4,182,18,side+"Label","meta",side)
	txt(x+94,y+22,177,27,side,"name",side)
	txt(x+94,y+49,178,20,side+"Sub","sub",side)
	icon(x+276,y+26,22,"swap","gold",side)

func wide():
	rail("home")
	art(90,14,44,44,"avatar","avatar","profile")
	txt(143,11,156,26,"username","player","profile")
	txt(143,34,156,23,"onlineCount","online","profile")
	icon(615,22,23,"bell","ivory","news")
	txt(649,11,49,46,"lang","center","lang")
	icon(716,21,25,"settings","ivory","settings")
	tile(418,13,165,48,"veil","env")
	txt(424,13,129,24,"set","smallcenter","env")
	txt(424,35,129,21,"setSub","tiny","env")
	icon(555,29,16,"down","gold","env")
	art(425,-281,23,23,"brand","brand")
	txt(456,-283,275,28,"wordmark","brand")
	txt(423,-257,323,64,"title","title")
	wide_deck(425,-186,"mine")
	button(425,-99,313,55,"prepare","prepare","gold")
	txt(416,-38,331,26,"notice","tiny")
	for page in ["play","queue"]:
		wide_head(page,"duelTitle")
		tabs(11,2,"mode",318,245)
		wide_deck(90,76,"mine")
		if page=="play":
			icon(234,155,23,"play","gold")
			wide_deck(90,183,"enemy")
			txt(91,259,147,36,"difficulty","meta")
			txt(256,258,146,36,"random","link","random")
			tabs(297,3,"diff",90,313)
			txt(427,74,288,34,"fieldsLabel","meta")
			for i in range(3):
				var k="field"+str(i)
				art(426+i*108,116,102,76,k+"Art","field",k)
				txt(426+i*108,194,102,24,k,"field",k)
			txt(430,236,309,37,"rules","tiny")
			button(429,-77,313,54,"start","start","gold")
		else:
			art(90,170,313,150,"fieldArt","wide")
			txt(427,108,314,45,"queueInfo","center")
			txt(427,168,314,45,"queueTime","smallcenter")
			button(429,-77,313,54,"queue","queue","gold")
	wide_head("decks","vaultTitle")
	tabs(11,3,"library",256,312)
	button(90,79,212,54,"new","new","gold")
	button(90,148,212,49,"backup","backup")
	add("list",330,69,354,-10,"decks","deckrow")
	rail("learn")
	training(true)
	wide_head("online","roomTitle")
	wide_deck(88,74,"mine")
	button(88,174,313,54,"create","create","gold")
	button(88,243,313,52,"join","join")
	txt(89,305,313,37,"matchRule","tiny")
	txt(418,70,172,43,"friends","meta")
	txt(594,70,150,43,"addFriend","link","addFriend")
	add("list",410,121,354,-11,"friendsList","friend")
	frame("wide_builder")
	tile(0,0,286,710,"nav")
	icon(14,18,24,"left","gold","back")
	txt(50,7,143,46,"draft","name","rename")
	icon(199,18,22,"edit","gold","rename")
	icon(247,18,24,"more","gold","more")
	tabs(60,2,"zone",14,258)
	for i in range(4):
		var k=["legend","champion","runes","fields"][i]
		button(14+i%2*134,114+floor(i/2.0)*53,124,44,k,k)
	txt(8,216,270,33,"validation","smallcenter","check")
	button(14,-109,258,43,"save","save")
	button(14,-56,258,45,"equip","equip","gold")
	button(302,11,234,43,"search","search")
	button(544,11,119,43,"type","type")
	button(672,11,82,43,"grid","grid")
	tabs(65,2,"scope",302,452)
	add("list",298,118,462,-5,"pool","card")

func sheets():
	for landscape in [false,true]:
		frame("wide_panel" if landscape else "panel")
		var w=768 if landscape else 390
		var x=378 if landscape else 12
		var a=366
		if landscape:
			icon(165,27,31,"sigil","gold")
			txt(12,63,338,27,"panelHint","smallcenter")
			txt(16,94,330,48,"caption","edition")
			art(57,150,247,203,"panelArt","card")
		tile(x,8,a,63,"deck")
		icon(x+14,27,23,"sigil","gold")
		txt(x+49,13,a-107,52,"caption","name")
		icon(x+a-39,26,25,"close","ivory","dismissPanel")
		add("list",x,77,a,-12,"entries","option")
		button(x,-69,a,55,"passLabel","passFocus","gold")
	frame("option")
	tile(0,0,366,62,"?color","chooseOption")
	art(7,3,46,55,"image","card","chooseOption")
	add("copy",14,1,338,60,"label","body","chooseOption")
	frame("quantity")
	tile(0,0,366,62,"deck")
	txt(14,3,164,56,"label","name")
	button(182,8,48,46,"minus","decrease")
	txt(235,6,57,50,"count","center","chooseOption")
	button(299,8,51,46,"plus","increase")
	frame("illustration")
	art(12,1,342,262,"image","card","chooseOption")
	frame("textblock")
	add("copy",12,3,341,59,"label","sub")
	frame("subheading")
	txt(12,4,344,51,"label","meta")

func preparation():
	for landscape in [false,true]:
		frame("wide_gate" if landscape else "gate")
		var x=389 if landscape else 13
		var cx=198 if landscape else 195
		var y=75 if landscape else 109
		var card_h=169 if landscape else 178
		var card_w=round(card_h*.716)
		var mid=189 if landscape else 195
		icon(mid-12,y+card_h/2-13,25,"play","gold")
		for side in [0,1]:
			var dx=mid-91+side*182
			var id="p"+str(side)
			tile(dx-card_w*.5-4,y-4,card_w+8,card_h+8,"deck")
			art(dx-card_w*.5,y,card_w,card_h,id+"art","card")
			txt(dx-86,y+card_h+9,172,21,id+"who","smallcenter")
			txt(dx-86,y+card_h+30,172,31,id+"name","edition")
			txt(dx-86,y+card_h+61,172,25,id+"sub","tiny")
		var h=31 if landscape else 20
		icon(x+9,h+9,25,"sigil","gold")
		txt(x+48,h,305,42,"caption","heading")
		var info=102 if landscape else 397
		tile(x,info,364,111,"deck")
		txt(x+15,info+7,330,32,"sideTitle","meta")
		add("copy",x+15,info+39,333,61,"label","body")
		button(x,-141,364,51,"adjust","adjustPrep")
		button(x,-79,364,56,"start","startPrep","gold")
	frame("metrics")
	for i in range(2):
		tile(i*186,0,180,62,"deck")
		txt(i*186+4,3,172,23,"k"+str(i),"tiny")
		txt(i*186+6,26,168,32,"v"+str(i),"edition")
	frame("runeLine")
	tile(0,0,366,62,"dark")
	txt(13,1,338,24,"label","meta")
	for i in range(12):
		art(12+i*28.5,28,23,23,"r"+str(i),"card")

func training(landscape):
	var x=90 if landscape else 18
	var w=278 if landscape else 354
	var right=394 if landscape else 18
	var y=8 if landscape else 253
	var top=71 if landscape else 61
	icon(x+3,21,20,"left","gold","studyBack")
	txt(x+27,8,178,46,"training","heading","studyBack")
	txt(x+w-93,10,93,42,"progress","count")
	txt(x+2,top+1,w-74,25,"focusLabel","meta")
	txt(x+2,top+29,w-79,36,"focusName","course")
	txt(x+2,top+68,w-65,26,"focusHint","body")
	add("bar",x+2,top+101,w-92,4,"progressValue")
	button(x,top+123,w,48,"resume","resume","gold")
	txt(right,y,113,43,"chapters","name")
	txt(right+120,y,88,43,"formatName","smallcenter","env")
	icon(right+197,y+15,14,"down","gold","env")
	txt(right+228,y,121,43,"reset","link","reset")
	add("list",right,y+47,354,-10 if landscape else -83,"chaptersList","chapter")

func conversation():
	for landscape in [true,false]:
		frame("wide_story" if landscape else "story")
		var x=377 if landscape else 14
		var w=372 if landscape else 362
		var y=-225
		icon(22,20,20,"left","gold","storyBack")
		txt(49,7,205,43,"chapter","set","storyBack")
		txt(258 if not landscape else 602,7,112 if not landscape else 142,43,"skip","count","storySkip")
		txt(20,49,350,34,"caption","lesson")
		tile(x,y,w,155,"script","storyNext")
		txt(x+18,y+9,w-125,32,"who","mentor","storyNext")
		txt(x+w-94,y+10,74,30,"position","count","storyNext")
		add("speech",x+18,y+51,w-36,94,"line","voice","storyNext")
		button(x,-60,115,46,"previous","storyPrev","veil")
		button(x+126,-60,w-126,46,"next","storyNext","gold")

func specials():
	for landscape in [false,true]:
		var prefix="wide_" if landscape else ""
		var center=384 if landscape else 195
		var x=center-180
		frame(prefix+"editor")
		var top=17 if landscape else 55
		tile(x,top,360,61,"deck")
		icon(x+15,top+18,25,"sigil","gold")
		txt(x+53,top+5,290,51,"caption","name")
		add("input",x,top+74,360,116,"value")
		button(x,top+204,95,49,"cancel","editorCancel")
		button(x+103,top+204,95,49,"clear","editorClear")
		button(x+206,top+204,154,49,"apply","editorApply","gold")
		frame(prefix+"viewer")
		txt(center-175,-43,350,33,"caption","smallcenter","viewerClose")
		icon(center*2-43,16,25,"close","ivory","viewerClose")
		frame(prefix+"mull")
		var y=7 if landscape else 31
		tile(x,y,360,53,"veil")
		icon(x+13,y+15,22,"sigil","gold")
		txt(x+44,y,148,53,"caption","name")
		txt(x+197,y,72,53,"order","smallcenter")
		txt(x+271,y,76,53,"count","center")
		txt(x,y+52,360,26,"hint","tiny")
		button(center-145,-61 if landscape else -90,290,50,"confirm","mullOk","gold")

func review():
	# Content scrolls independently of navigation and the battle return action.
	for landscape in [false,true]:
		frame("wide_review" if landscape else "review")
		var x=57 if landscape else 12
		var w=256 if landscape else 366
		icon(x+5,21,25,"flag","gold")
		txt(x+41,11,w-86,44,"caption","name")
		icon(x+w-35,21,23,"close","ivory","reviewClose")
		txt(x+7,56,w-14,23,"status","reviewInfo")
		for i in 3:
			var k="review"+str(i)
			var left=x if landscape else x+i*122
			var top=97+i*58 if landscape else 90
			var span=w if landscape else 120
			tile(left,top,span,49,"?"+k,k)
			icon(left+11,top+15,19,["undo","tools","flag"][i],"gold",k)
			txt(left+34,top,span-39,49,k,"tab",k)
		var a=345 if landscape else 12
		var b=14 if landscape else 152
		icon(a+3,b+9,19,"left","gold","reviewBack")
		txt(a+33,b,327,37,"topic","reviewTitle")
		txt(a+2,b+39,360,26,"hint","reviewHint")
		add("list",a,b+74,366,-12 if landscape else -78,"entries","option")
		button(x,-63,w,49,"resume","reviewClose")
	frame("reviewRow")
	tile(0,0,366,62,"?color","chooseOption")
	txt(15,4,311,29,"label","reviewText","chooseOption")
	txt(15,32,311,24,"detail","reviewHint","chooseOption")
	icon(332,21,18,"right","gold","chooseOption")
	frame("wide_dialog")
	tile(120,0,528,48,"deck")
	icon(134,13,22,"sigil","gold")
	txt(168,1,429,46,"caption","name")
	icon(611,12,24,"close","ivory","dismissPanel")
	add("list",120,56,528,-8,"entries","option")
	tile(120,-57,528,49,"gold","passFocus")
	txt(158,-57,452,49,"passLabel","decision","passFocus")
