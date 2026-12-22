"""Apply deterministic, owner-aware target selection and prevent cross-location effects."""
from pathlib import Path
import json, hashlib
p=Path('dist/runtime/original.js')
s=p.read_text()
def swap(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
swap('function bfUnits(bi,pi){return allUnits().filter(u=>u.loc===bi&&(pi===undefined||u.owner===pi))}', '''function bfUnits(bi,pi){return allUnits().filter(u=>u.loc===bi&&(pi===undefined||u.owner===pi))}
/* A base is private to its controller; battlefields are shared locations.
   Keep loc unchanged for all existing state, saves and presentation bridges. */
function locationKey(u){return u.loc==="base"?"base:"+u.owner:u.loc}
function sameLocation(a,b){return !!a&&!!b&&locationKey(a)===locationKey(b)}
function locationKeys(){return ["base:0","base:1",...G.bfs.map((_,i)=>i)]}
function locationLabel(pi,key){return typeof key==="number"?BFS[G.bfs[key].id].zh:key==="base:"+pi?"我方基地":"敵方基地"}
function unitsAtLocation(key){return allUnits().filter(u=>locationKey(u)===key)}''')
# All cross-owner location comparisons should use the canonical helper, even
# where the original caller already requires a battlefield.
for a,b in [('x.loc===self.loc','sameLocation(x,self)'),('x.owner!==pi&&x.loc===t.loc','x.owner!==pi&&sameLocation(x,t)'),('x.owner!==pi&&x.loc===u.loc','x.owner!==pi&&sameLocation(x,u)'),('x.owner!==pi&&x.loc!==u.loc','x.owner!==pi&&!sameLocation(x,u)'),('u.loc===a.loc&&u.uid!==a.uid','sameLocation(u,a)&&u.uid!==a.uid')]:
 assert a in s,a
 s=s.replace(a,b)
# Validate prompt result against the actual legal choices (including distinct target selections).
swap('chosen=uid?unitByUid(uid):null}', 'chosen=uid&&list.some(u=>u.uid===uid)?unitByUid(uid):null}')
# Allow explicit finish buttons for effects with optional targets.
swap('<button onclick="answer(null)">取消</button></div>`);\n  targetMode=null;', '<button onclick="answer(null)">${opts.finishLabel||"取消"}</button></div>`);\n  targetMode=null;')
# Scope Fox-Fire to a single battlefield; both spells prepare choices before the reaction.
start=s.index(' ogn256:async pi=>{let total=0;const picked=[];')
end=s.index('\n ogn260:',start)
s=s[:start]+''' ogn256:async(pi,opts)=>{const picked=(opts?.repeat?null:opts?.scopedTargets?.[0])??await selectScopedTargets(pi,"foxfire",opts);
  await resolveScopedTargets(pi,"foxfire",picked)},'''+s[end:]
start=s.index(' else if(fx.includes("bellows")){')
end=s.index('\n else if(fx.includes("dangerZone"))',start)
s=s[:start]+''' else if(fx.includes("bellows")){
  const batches=opts.repeat?[await selectScopedTargets(pi,"bellows")]:opts.scopedTargets??[await selectScopedTargets(pi,"bellows")];
  for(const picked of batches)await resolveScopedTargets(pi,"bellows",picked)}'''+s[end:]
helper='''/* Scoped target spells. A target is a unit ID, not every unit at the chosen
   location. Split groups after a reaction obey the collective restriction. */
async function selectScopedTargets(pi,kind,opts={}){
 const fox=kind==="foxfire",recall=kind==="recall",name=fox?"魅火":recall?"空砂防壁":"風箱吐息",ai=P(pi).isAI;
 const allowed=u=>!protectedFromChoice(pi,u)&&(recall?u.owner===pi&&typeof u.loc==="number":(!fox||typeof u.loc==="number"&&might(u)<=4)&&(!ai||u.owner!==pi));
 const keys=locationKeys().filter(k=>(!opts.fromHidden||k===opts.bf)&&unitsAtLocation(k).some(allowed));
 if(!keys.length)return [];
 let key;
 if(ai)key=keys.sort((a,b)=>Math.min(3,unitsAtLocation(b).filter(allowed).length)-Math.min(3,unitsAtLocation(a).filter(allowed).length))[0];
 else key=await askP(pi,`<h3>${name}：選擇位置</h3><p>${fox?"選擇同一戰場，目標總戰力最多4。":recall?"選擇同一戰場，再選要召回嘅友方單位。":"選擇獨立基地或戰場，再選最多3名單位。"}</p><div class="acts">${keys.map(k=>`<button onclick="answer(${typeof k==="number"?k:"'"+k+"'"})">${esc(locationLabel(pi,k))}</button>`).join("")}<button onclick="answer(null)">不選目標</button></div>`);
 if(!keys.includes(key))return [];
 const ids=[];let total=0;
 while(fox||recall||ids.length<3){
  const filter=u=>allowed(u)&&locationKey(u)===key&&!ids.includes(u.uid)&&(!fox||total+might(u)<=4);
  if(!allUnits().some(filter))break;
  const t=await chooseUnit(pi,filter,`${name}・${locationLabel(pi,key)}（${fox?"已選戰力 "+total+"/4":"已選 "+ids.length+(recall?"":"/3")}）`,{spell:true,finishLabel:"完成選擇"});
  if(!t||!filter(t))break;
  ids.push(t.uid);total+=might(t);
 }
 log(`${name}：選擇${locationLabel(pi,key)}的 ${ids.length} 名單位。`);
 return ids
}
async function resolveScopedTargets(pi,kind,ids){
 const fox=kind==="foxfire",recall=kind==="recall",name=fox?"魅火":recall?"空砂防壁":"風箱吐息";
 const live=[...new Set(ids)].map(unitByUid).filter(u=>u&&!protectedFromChoice(pi,u)&&(!fox&&!recall||typeof u.loc==="number")&&(!recall||u.owner===pi));
 const groups=new Map();
 for(const u of live){const k=locationKey(u);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(u)}
 let subsets=[];
 for(const arr of groups.values()){
  if(!fox){subsets.push(recall?arr:arr.slice(0,3));continue}
  // All initially selected targets are legal unless a reaction changes Might.
  // Keep maximal legal subsets; never add a new unit.
  const valid=[];
  for(let mask=1;mask<2**arr.length;mask++){const chosen=arr.filter((_,i)=>mask&(1<<i));if(chosen.reduce((n,u)=>n+might(u),0)<=4)valid.push(chosen)}
  subsets.push(...valid.filter(a=>!valid.some(b=>b.length>a.length&&a.every(u=>b.includes(u)))));
 }
 if(!subsets.length)return;
 let targets=subsets[0];
 if(subsets.length>1){
  if(P(pi).isAI)targets=[...subsets].sort((a,b)=>b.length-a.length)[0];
  else{const idx=await askP(pi,`<h3>${name}：目標位置／戰力已改變</h3><p>只可結算其中一組仍然合法嘅原有目標。</p><div class="acts">${subsets.map((a,i)=>`<button onclick="answer(${i})">${esc(locationLabel(pi,locationKey(a[0])))} · ${a.map(u=>esc(unitName(u))).join("、")}</button>`).join("")}</div>`);targets=subsets[idx]||subsets[0]}
 }
 for(const u of targets){if(!unitByUid(u.uid))continue;if(fox)await killUnit(u,"魅火");else if(recall)await moveUnitTo(pi,u,"base",{noShowdown:true});else await dealDamage(u,1,pi,true,{fromSpell:true})}
}
async function prepareScopedSpell(pi,card,opts){
 const p=P(pi),bellows=card.id==="bellows",kind=bellows?"bellows":card.id==="sfd043"?"recall":"foxfire";
 const batches=[await selectScopedTargets(pi,kind,opts)];
 let extra=0;
 if(bellows&&!opts.repeat){
  const energy=G.bfs.some(b=>b.id==="sfdbf211"&&b.controller===pi)?0:1;
  const prior=p._payPurpose;p._payPurpose="spell";
  try{if(canPay(p,energy,1,"Mind")&&(p.isAI?(difficulty==="hard"&&Math.random()<.5):await askYes(pi,"風箱吐息・重複",`額外支付 ${energy} 能量＋1 心智符能，再選一組最多3個同位置目標？`,false))){
    pay(p,energy,1,"Mind");extra=energy;batches.push(await selectScopedTargets(pi,kind))
  }}finally{p._payPurpose=prior}
 }
 return {scopedTargets:batches,extra}
}
'''
swap('/* ===== 法術 ===== */\nfunction spellNeedsTarget', '/* ===== 法術 ===== */\n'+helper+'function spellNeedsTarget')
# Before opponent may react, declare both batches and pay any repeat cost.
swap(' const spentE=opts.spentEnergy!==undefined?opts.spentEnergy:card.energy;\n if(spentE>=4)p.spentSpell4ThisTurn=true;', ''' let spentE=opts.spentEnergy!==undefined?opts.spentEnergy:card.energy;
 if(cardId==="bellows"||cardId==="ogn256"||cardId==="sfd043"){
  const prepared=await prepareScopedSpell(pi,card,opts);opts=Object.assign({},opts,prepared);spentE+=prepared.extra
 }
 if(spentE>=4)p.spentSpell4ThisTurn=true;''')
# Emperor's Divide may recall any number of friendly units, but only from ONE field.
start=s.index(' sfd043:async pi=>{')
end=s.index('\n sfd045:',start)
s=s[:start]+''' sfd043:async(pi,opts)=>{const picked=(opts?.repeat?null:opts?.scopedTargets?.[0])??await selectScopedTargets(pi,"recall",opts);
  await resolveScopedTargets(pi,"recall",picked)},'''+s[end:]
# The first Tentacles target must also satisfy its total Might cap.
swap('x=>x.owner!==pi,"頑皮觸手：選擇敵方單位移動', 'x=>x.owner!==pi&&might(x)<=8,"頑皮觸手：選擇敵方單位移動')
# Dynamic locations for Elder Dragon; only enemy units at each location.
swap(''' unl118:async pi=>{for(const loc of["base",0,1,2]){if(loc!=="base"&&!G.bfs[loc])continue;
   const foes=allUnits().filter(x=>x.owner!==pi&&x.loc===loc);
   if(!foes.length)continue;
   const t=await chooseUnit(pi,x=>x.owner!==pi&&x.loc===loc,"遠古巨龍：對該位置一名敵方單位造成1傷");''',''' unl118:async pi=>{for(const loc of locationKeys()){
   const foes=unitsAtLocation(loc).filter(x=>x.owner!==pi);
   if(!foes.length)continue;
   const t=await chooseUnit(pi,x=>x.owner!==pi&&locationKey(x)===loc,"遠古巨龍：對"+locationLabel(pi,loc)+"一名敵方單位造成1傷");''')
# The Hidden keyword restricts these scoped spell choices to the battlefield
# from which the card was revealed (Core 811.1.d.2).
swap('async function selectScopedTargets(pi,kind,opts={}){','''function scopedHiddenOk(pi,id,bf){if(id==="ogn256")return unitsAtLocation(bf).some(u=>might(u)<=4&&!protectedFromChoice(pi,u));if(id==="sfd043")return unitsAtLocation(bf).some(u=>u.owner===pi);return true}
async function selectScopedTargets(pi,kind,opts={}){''')
# use for both player and AI showdown choices, and reject if direct reveal is attempted
s=s.replace('allHidden(p).filter(h=>!bfUnits(h.bf,opp(pi)).some(u=>u.cardId==="ogn018"))','allHidden(p).filter(h=>scopedHiddenOk(pi,h.id,h.bf)&&!bfUnits(h.bf,opp(pi)).some(u=>u.cardId==="ogn018"))')
swap('const ids=hiddenIds(p,bf);const id=cardId||ids[0];if(!id)return;', 'const ids=hiddenIds(p,bf);const id=cardId||ids[0];if(!id||!ids.includes(id)||!scopedHiddenOk(pi,id,bf))return;')
swap('return c.type==="spell"&&c.timing.includes("reaction")&&\n  !(c.fx.includes("counterAny")', 'return c.type==="spell"&&(c.timing.includes("reaction")||["ogn256","sfd043"].includes(h.id))&&scopedHiddenOk(pi,h.id,h.bf)&&\n  !(c.fx.includes("counterAny")')
# Alpha Strike's card text permits the friendly source at base and enemies
# across different battlefields. Keep the existing damage/XP routine but
# collect distinct targets before applying damage, allocating all damage.
swap(''' unl192:async pi=>{const t=await chooseUnit(pi,x=>x.owner===pi&&typeof x.loc==="number","先聲奪人：揀戰場友方單位",{spell:true});
  if(!t)return;let left=might(t);
  while(left>0){const foes=bfUnits(t.loc,opp(pi));
   if(!foes.length)break;
   const f=await chooseUnit(pi,x=>x.owner!==pi&&sameLocation(x,t),`先聲奪人：分配傷害（剩 ${left}）`,{spell:true});
   if(!f)break;
   const dmg=P(pi).isAI?Math.min(left,might(f)):Number(await askP(pi,`<h3>先聲奪人</h3><p>對「${unitName(f)}」造成幾多傷害？（剩 ${left}）</p><div class="acts">${Array.from({length:left},(_,i)=>i+1).map(n=>`<button onclick="answer(${n})">${n}</button>`).join("")}</div>`));
   const d=Math.max(1,Math.min(left,dmg||1));left-=d;
   const before=unitByUid(f.uid);
   await dealDamage(f,d,pi,true,{fromSpell:true});
   if(before&&!unitByUid(f.uid))gainXP(pi,1)}},''',''' unl192:async pi=>{const t=await chooseUnit(pi,x=>x.owner===pi,"先聲奪人：揀友方單位",{spell:true});
  if(!t)return;let left=might(t);const amounts=[];
  while(left>0){
   const filter=x=>x.owner!==pi&&typeof x.loc==="number"&&!amounts.some(a=>a.uid===x.uid)&&!protectedFromChoice(pi,x);
   if(!allUnits().some(filter))break;
   const f=await chooseUnit(pi,filter,`先聲奪人：分配傷害（剩 ${left}）`,{spell:true,finishLabel:"完成分配"});
   if(!f)break;
   const another=allUnits().some(x=>x.uid!==f.uid&&filter(x));
   const dmg=!another?left:P(pi).isAI?Math.min(left,might(f)):Number(await askP(pi,`<h3>先聲奪人</h3><p>對「${unitName(f)}」造成幾多傷害？（剩 ${left}）</p><div class="acts">${Array.from({length:left},(_,i)=>i+1).map(n=>`<button onclick="answer(${n})">${n}</button>`).join("")}</div>`));
   const d=Math.max(1,Math.min(left,dmg||1));left-=d;amounts.push({uid:f.uid,dmg:d})
  }
  if(left>0&&amounts.length)amounts[amounts.length-1].dmg+=left;
  for(const a of amounts){const f=unitByUid(a.uid);if(!f||typeof f.loc!=="number"||f.owner===pi)continue;
   await dealDamage(f,a.dmg,pi,true,{fromSpell:true});if(!unitByUid(f.uid))gainXP(pi,1)}},''')
# Heroic Charge has two mandatory targets; do not cast with no legal pair.
swap('function sameLocation(a,b){return !!a&&!!b&&locationKey(a)===locationKey(b)}','''function sameLocation(a,b){return !!a&&!!b&&locationKey(a)===locationKey(b)}
function heroicTargetOk(pi,u){return u.owner===pi&&allUnits().some(x=>x.owner!==pi&&sameLocation(x,u)&&!protectedFromChoice(pi,x))}''')
swap('unl155:async pi=>{const t=await chooseUnit(pi,x=>x.owner===pi,','unl155:async pi=>{const t=await chooseUnit(pi,x=>heroicTargetOk(pi,x),')
swap('async function playCardFromHand(pi,cardId,opts){opts=opts||{};const p=P(pi),card=CARDS[cardId];','''async function playCardFromHand(pi,cardId,opts){opts=opts||{};const p=P(pi),card=CARDS[cardId];
 if(cardId==="unl155"&&!allUnits().some(u=>heroicTargetOk(pi,u))){log("英勇衝鋒：需要同一位置有合法友方及敵方單位。");return false}''')
p.write_text(s)
meta=Path('dist/runtime/source.json')
data=json.loads(meta.read_text());data['patches'].append('owner-aware-locations-and-scoped-spell-targets');data['runtime_sha256']=hashlib.sha256(s.encode()).hexdigest();meta.write_text(json.dumps(data,indent=2))
