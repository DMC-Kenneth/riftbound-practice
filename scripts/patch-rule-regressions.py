"""Small validated corrections found during rule-path audit."""
from pathlib import Path
import hashlib,json
p=Path('dist/runtime/original.js')
s=p.read_text()
def swap(a,b):
 global s
 if s.count(a)!=1: raise RuntimeError(f'Expected one occurrence: {a[:100]} ({s.count(a)})')
 s=s.replace(a,b,1)
# Already-scored battlefield can be reclaimed, but is not another Conquer.
swap(''' p.conqueredThisTurn.add(bf);
 G._conquering=''', ''' if(p.scoredBF.has(bf)){
  log(`${who}重新控制${bfName}，但本回合已喺呢度得過分：不再觸發征服或計分。`);
  return false
 }
 p.conqueredThisTurn.add(bf);
 G._conquering=''')
# Purpose-specific power pools need to count in the affordability gate.
swap(''' if(power>0&&powerSources(p,domain)<power)return false;''',''' if(power>0&&(p.runes.filter(r=>domain==="any"||r.domain===domain).length+p.gold+poolPower(p,domain))<power)return false;''')
# AI standard moves must originate at the same location (same rule as player).
swap('''  const attackers=[...readyBase,...gankers];if(!attackers.length)continue;''','''  const groups=[readyBase,...[...new Set(gankers.map(u=>u.loc))].map(loc=>gankers.filter(u=>u.loc===loc))].filter(a=>a.length);
  if(!groups.length)continue;''')
swap('''  const sorted=attackers.sort((a,b)=>might(a,"atk")-might(b,"atk"));
  let group=[],sum=mine.reduce((s,u)=>s+might(u,"atk"),0);
  for(const u of sorted){group.push(u);sum+=might(u,"atk");if(!defenders.length||sum>defTotal)break}''','''  const candidates=groups.map(source=>{
   const sorted=[...source].sort((a,b)=>might(a,"atk")-might(b,"atk"));
   let group=[],sum=mine.reduce((s,u)=>s+might(u,"atk"),0);
   for(const u of sorted){group.push(u);sum+=might(u,"atk");if(!defenders.length||sum>defTotal)break}
   return {group,sum}
  }).sort((a,b)=>(b.sum>defTotal)-(a.sum>defTotal)||a.group.length-b.group.length||b.sum-a.sum);
  const {group,sum}=candidates[0];''')
# A declined/invalid AI play cannot falsely restart the focus loop forever;
# a countered but genuinely paid/played card still counts as an action.
swap('''return await playCardFromHand(pi,choice,{showdownBF:bf})}''','''const before=p.playedThisTurn;
const ok=await playCardFromHand(pi,choice,{showdownBF:bf});
return !!ok||p.playedThisTurn>before}''')
for expr in ['buff,{target:mine[0],bf}','"ogs020",{bf}','removal,{target:t,bf}','ambush,{loc:bf,showdownBF:bf}']:
 swap('await playCardFromHand(pi,'+expr+');return true','const before=p.playedThisTurn;return !!(await playCardFromHand(pi,'+expr+'))||p.playedThisTurn>before')
p.write_text(s)
meta=Path('dist/runtime/source.json')
data=json.loads(meta.read_text());data['patches'].append('same-turn-score-gate-471.1-purpose-power-and-standard-move');data['runtime_sha256']=hashlib.sha256(s.encode()).hexdigest();meta.write_text(json.dumps(data,indent=2))
