from pathlib import Path
import hashlib,json
p=Path("dist/runtime/original.js")
s=p.read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
# Token-safe names, minimum printed Might 1 (not a constant "floor" after separate effects).
rep('const t=await T(u=>true,`令一名單位本回合戰力-${amt}`);if(t){t.temp-=amt;log(`「${CARDS[t.cardId].zh}」本回合戰力-${amt}（現 ${might(t)}）。`);if(t.damage>=might(t)&&t.damage>0)await killUnit(t)}',
    'const t=await T(u=>true,`令一名單位本回合戰力-${amt}（最低1）`);if(t)await tempMight(pi,t,-Math.min(amt,Math.max(0,might(t)-1)))')
rep('「${CARDS[u.cardId].zh}」變為威猛。','「${unitName(u)}」變為威猛。')
rep('休眠「${CARDS[ready.cardId].zh}」抽2張？','休眠「${unitName(ready)}」抽2張？')
rep('else if(kind==="debuffAny"){const t=await pick(u=>u.owner!==pi,"令敵方單位本回合戰力-"+a);if(t){t.temp=(t.temp||0)- +a;if(t.damage>=might(t)&&t.damage>0)await killUnit(t)}}',
    'else if(kind==="debuffAny"){const t=await pick(u=>true,"令一名單位本回合戰力-"+a+"（最低1）");if(t)await tempMight(pi,t,-Math.min(+a,Math.max(0,might(t)-1)))}')
# AI uses exact same legal target checks and Deflect payments as human.
rep('const pick=async(filter,title)=>{const list=allUnits().filter(filter);if(!list.length)return null;\n  if(p.isAI)return list.sort((x,y)=>might(y)-might(x))[0];\n  return chooseUnit(pi,filter,title)};',
    'const pick=async(filter,title)=>chooseUnit(pi,filter,title);')
rep('if(kind==="dmgBF"||kind==="dmgAny"){const t=await pick(kind==="dmgBF"?enemyBF:u=>u.owner!==pi,"造成"+a+"點傷害");',
    'if(kind==="dmgBF"||kind==="dmgAny"){const t=await pick(kind==="dmgBF"?u=>typeof u.loc==="number":u=>u.owner!==pi,"造成"+a+"點傷害");')
rep('else if(kind==="stunAny"||kind==="stunEnemy"){const t=await pick(u=>u.owner!==pi,"暈眩敵方單位");',
    'else if(kind==="stunAny"||kind==="stunEnemy"){const t=await pick(u=>kind==="stunAny"||u.owner!==pi,"暈眩單位");')
# Dreaming Tree only triggers for SPELL choices, not activated or triggered abilities.
rep('if(typeof chosen.loc==="number"&&G.bfs[chosen.loc].id==="ognbf292"&&!P(pi).dreamTreeTurn){','if(opts.spell&&typeof chosen.loc==="number"&&G.bfs[chosen.loc].id==="ognbf292"&&!P(pi).dreamTreeTurn){')
# Avoid stale ability-specific payment permission when play exits early.
rep('async function playCardFromHand(pi,cardId,opts){opts=opts||{};const p=P(pi),card=CARDS[cardId];',
    '''async function playCardFromHand(pi,cardId,opts){
 const p=P(pi),card=CARDS[cardId];if(!card||G.over||!p.hand.includes(cardId))return false;
 const purpose=p._payPurpose;p._payPurpose=card.type;
 try{return await playCardFromHandCore(pi,cardId,opts)}finally{p._payPurpose=purpose}
}
async function playCardFromHandCore(pi,cardId,opts){opts=opts||{};const p=P(pi),card=CARDS[cardId];''')
# All cards with accelerate show two explicit options. With insufficient resources
# the extra choice remains visibly disabled. No accidental extra charge.
rep(''' if(card.fx.includes("accel")){
  /* 海怪獵人：急速嘅+1符能都計入總費用，可用增益減免，所以先以減免後最低符能判斷付唔付得起 */
  const accelMinPower=card.fx.includes("krakenBuffPowerCost")?Math.max(0,power+1-Math.min(power+1,krakenBuffsAvailable(p))):power+1;
  if(canPay(p,energy+Math.max(0,1-ezDiscount),accelMinPower,domain)&&
   await askYes(pi,"急速",`額外付1能量+1${DOM[card.domains[0]]}符能，令「${card.zh}」活躍進場？`,true)){
   accel=true;energy+=Math.max(0,1-ezDiscount);power+=1}}''',
 ''' if(card.fx.includes("accel")||(card.type==="unit"&&opts.fromZone&&opts.fromZone!=="hand"&&p.units.some(u=>u.cardId==="sfd029"))){
  const extraEnergy=Math.max(0,1-ezDiscount),totalEnergy=energy+extraEnergy;
  const accelMinPower=card.fx.includes("krakenBuffPowerCost")?Math.max(0,power+1-Math.min(power+1,krakenBuffsAvailable(p))):power+1;
  const available=canPay(p,totalEnergy,accelMinPower,domain),dom=DOM[domain]||"任意";
  const yes=p.isAI?(available&&await askYes(pi,"加速",`額外付${extraEnergy}能量+1${dom}符能，令「${card.zh}」活躍進場？`,true)):
   await askP(pi,`<h3>加速 · ${esc(card.zh)}</h3><p class="mut">普通打出：${energy} 能量${power?" + "+power+" 符能":""}。<br>加速（活化進場）：額外支付 ${extraEnergy} 能量 + 1 ${dom}符能，合共 ${totalEnergy} 能量 + ${accelMinPower} 符能。</p>${available?"":'<p class="err">目前能量或指定流派符能不足，未能選擇加速。</p>'}<div class="acts"><button onclick="answer(false)">普通打出（休眠）</button><button class="primary" ${available?'onclick="answer(true)"':'disabled'}>加速打出（活化）</button></div>`);
  if(available&&yes===true){accel=true;energy=totalEnergy;power+=1}}''')
# Proper exhaustion when the deck and trash are BOTH empty; never push undefined
# into a hand; compulsory repeated burn out cannot be prevented.
rep('''function drawCard(p,silent){if(p.mainDeck.length===0){if(p.trash.length===0)return null;
   p.mainDeck=shuffle(p.trash.filter(id=>CARDS[id]));p.trash=[];const o=P(opp(G.players.indexOf(p)));
   log(`<b>燃盡！</b>${whoOf(p)}主牌堆抽空，棄牌區洗回，對手得1分。`);gainPoint(G.players.indexOf(o),"燃盡")}
 const id=p.mainDeck.pop();p.hand.push(id);''',
 '''function drawCard(p,silent){
 if(!G||G.over)return null;
 let burns=0;
 while(!p.mainDeck.length&&!G.over){
  p.mainDeck=shuffle(p.trash.filter(id=>CARDS[id]));p.trash=[];
  const other=opp(G.players.indexOf(p));
  log(`<b>燃盡！</b>${whoOf(p)}主牌堆抽空，回收棄牌，對手得1分。`);
  gainPoint(other,"燃盡",undefined,burns++>0);
 }
 if(G.over||!p.mainDeck.length)return null;
 const id=p.mainDeck.pop();p.hand.push(id);''')
rep('function gainPoint(pi,why,bf){const p=P(pi),who=whoOf(p);\n if(P(opp(pi)).units.some','function gainPoint(pi,why,bf,unpreventable=false){if(G.over)return false;const p=P(pi),who=whoOf(p);\n if(!unpreventable&&P(opp(pi)).units.some')
rep('if(bf!==undefined&&G.bfs[bf].id==="sfdbf209"&&p.turnsTaken<3)','if(!unpreventable&&bf!==undefined&&G.bfs[bf].id==="sfdbf209"&&p.turnsTaken<3)')
rep(' const sw=P(opp(pi)).gear.find(g=>g.cardId==="unl085");if(sw){drawCard(P(opp(pi)));log("沉底工坊：對手得分，你抽1張牌。")}\n checkWin();return true}',
    ' if(unpreventable)checkWin();\n const sw=P(opp(pi)).gear.find(g=>g.cardId==="unl085");if(sw&&!G.over){drawCard(P(opp(pi)));log("沉底工坊：對手得分，你抽1張牌。")}\n checkWin();return true}')
# Movement validation for both AI and direct action, including same-source and readiness.
rep('async function moveUnits(pi,units,dest){const p=P(pi);',
    'async function moveUnits(pi,units,dest){const p=P(pi);\n if(!units.length||new Set(units.map(u=>u.uid)).size!==units.length||units.some(u=>u.owner!==pi||!u.ready||!unitByUid(u.uid))||!moveDestsFor(units).includes(dest))return false;')
# A rejected explicit unit destination must NOT silently place the unit in a different location.
# Keep prior special play rules intact (Stalking Wolf's location only becomes available after cost choice).
rep(' let energy=opts.energyOverride!==undefined?opts.energyOverride:cardCost(p,card,opts);',
    ' if(card.type==="unit"&&opts.loc!==undefined&&cardId!=="unl166"&&!legalPlayLocs(pi,card).includes(opts.loc)){log("指定位置不合法，未支付費用。");return false}\n let energy=opts.energyOverride!==undefined?opts.energyOverride:cardCost(p,card,opts);')
# Pick legal AI placement instead of repeatedly proposing an illegal one.
rep('const loc=controlled.length&&bfUnits(controlled[0],pi).length<2?controlled[0]:"base";',
    'const locs=legalPlayLocs(pi,CARDS[pick]);if(!locs.length)break;\n  const preferred=controlled.length&&bfUnits(controlled[0],pi).length<2?controlled[0]:"base";const loc=locs.includes(preferred)?preferred:locs[0];')
# All hidden cards with a straightforward single-location unit target must honor the hidden battlefield.
# Leave multi-location or explicitly impossible scopes (Smoke and Mirrors etc.) to their individual handling.
rep('function scopedHiddenOk(pi,id,bf){if(id==="ogn256")return unitsAtLocation(bf).some(u=>might(u)<=4&&!protectedFromChoice(pi,u));if(id==="sfd043")return unitsAtLocation(bf).some(u=>u.owner===pi);return true}',
'''function scopedHiddenOk(pi,id,bf){
 const legal=unitsAtLocation(bf).filter(u=>!protectedFromChoice(pi,u));
 if(id==="ogn256")return legal.some(u=>might(u)<=4);
 if(id==="sfd043"||id==="ogn053")return legal.some(u=>u.owner===pi);
 if(id==="facebreaker")return legal.some(u=>u.owner===pi)&&legal.some(u=>u.owner!==pi);
 if(id==="sfd145")return legal.length>=2;
 if(id==="sfd202")return legal.some(u=>u.owner!==pi);
 if(["block","fightFlight","hiddenBlade","sfd017","wages","unl013","unl042"].includes(id))return legal.length>0;
 return true
}''')
# Temporarily install battlefield target scope only during the corresponding spell's effect; nested spell resolution
# receives its own scope and restores the previous one.
rep('async function resolveSpell(pi,card,opts){opts=opts||{};const p=P(pi),fx=card.fx;',
'''async function resolveSpell(pi,card,opts){
 opts=opts||{};const previous=G._hiddenSpellScope;
 const scoped=["ogn053","block","fightFlight","hiddenBlade","facebreaker","sfd017","wages","sfd145","sfd202","unl013","unl042"];
 G._hiddenSpellScope=opts.fromHidden&&scoped.includes(card.id)&&typeof opts.bf==="number"?{pi,bf:opts.bf}:null;
 try{return await resolveSpellCore(pi,card,opts)}finally{G._hiddenSpellScope=previous}
}
async function resolveSpellCore(pi,card,opts){opts=opts||{};const p=P(pi),fx=card.fx;''')
rep(' let list=allUnits().filter(filter);\n /* 廢墟奔跑者', ' let list=allUnits().filter(filter);\n const scope=G._hiddenSpellScope;if(scope&&scope.pi===pi)list=list.filter(u=>u.loc===scope.bf);\n /* 廢墟奔跑者')
# Previously the initial show-down choice passed an arbitrary AI target directly, bypassing
# Deflect, selection effects, hidden location, and "first spell" effects.
rep('const T=async(filter,title)=>opts.target&&unitByUid(opts.target.uid)&&filter(opts.target)&&!protectedFromChoice(pi,opts.target)?opts.target:await chooseUnit(pi,filter,title,{spell:true});',
    'const T=async(filter,title)=>chooseUnit(pi,filter,title,{spell:true,preferred:opts.target?.uid});')
rep('if(P(pi).isAI)chosen=[...list].sort((a,b)=>might(b)-might(a))[0];',
    'if(P(pi).isAI)chosen=list.find(u=>u.uid===opts.preferred)||[...list].sort((a,b)=>might(b)-might(a))[0];')
# While choosing real targets, AI must not pay unavailable Deflect cost by making an illegal pick.
rep(' if(!list.length)return null;\n let chosen=null;',
    ' if(opts.spell||opts.ability!==false)list=list.filter(u=>u.owner===pi||canPay(P(pi),0,deflectAmt(u)+(u.tempDeflect||0),"any"));\n if(!list.length)return null;\n let chosen=null;')
p.write_text(s)
q=Path("dist/runtime/source.json")
d=json.loads(q.read_text());d["runtime_sha256"]=hashlib.sha256(p.read_bytes()).hexdigest();d["patches"].append("audit-token-minimum-might-accelerate-burnout-target-choice-hidden-scope-moves");q.write_text(json.dumps(d,indent=2)+"\n")
