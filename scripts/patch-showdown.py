"""Narrow preview correction for uncontested Showdowns (official Unleashed FAQ, 344.2).
Apply to extracted original.js, never to upstream GitHub."""
from pathlib import Path
import hashlib,json
p=Path('dist/runtime/original.js')
s=p.read_text()
def swap(a,b):
 global s
 if s.count(a)!=1: raise RuntimeError(f'Expected exactly one occurrence: {a[:100]} ({s.count(a)})')
 s=s.replace(a,b,1)
# Stage entry before movement/play triggers, so scoring waits for the real focus window.
swap('function updateControl(){if(!G)return;G.pendingConquer=G.pendingConquer||[];', '''function stageEntryShowdown(pi,bf){
 if(typeof bf!=="number"||!G.bfs[bf]||G.over||G.combat||
    (G._entryStages||[]).some(s=>s.bf===bf))return null;
 if(G.bfs[bf].controller===pi&&!bfUnits(bf,opp(pi)).length)return null;
 const stage={pi,bf};(G._entryStages||(G._entryStages=[])).push(stage);return stage}
function releaseEntryShowdown(stage){if(stage&&G._entryStages)G._entryStages=G._entryStages.filter(s=>s!==stage)}
async function finishEntryShowdown(stage){
 releaseEntryShowdown(stage);
 if(stage&&!G.over&&bfUnits(stage.bf,stage.pi).length)await showdown(stage.pi,stage.bf);
 else{updateControl();await flushPendingConquers()}}
function updateControl(){if(!G)return;G.pendingConquer=G.pendingConquer||[];''')
swap('G.bfs.forEach((bf,i)=>{const a=bfUnits(i,0).length,b=bfUnits(i,1).length;', 'G.bfs.forEach((bf,i)=>{if((G._entryStages||[]).some(s=>s.bf===i)||(G.combat?.bf===i&&G.focus))return;const a=bfUnits(i,0).length,b=bfUnits(i,1).length;')
# Outside a combat, reserve the conquest without granting control before focus.
swap('if(sole!==null&&bf.controller!==sole){bf.controller=sole;', 'if(sole!==null&&bf.controller!==sole){if(G.combat?.bf===i)bf.controller=sole;')
swap('if(G.bfs[bf].controller!==pi||!bfUnits(bf,pi).length||bfUnits(bf,opp(pi)).length){','if((!G.pendingConquer[0].needsFocus&&G.bfs[bf].controller!==pi)||!bfUnits(bf,pi).length||bfUnits(bf,opp(pi)).length){')
swap('G.pendingConquer.push({pi:sole,bf:i})','G.pendingConquer.push({pi:sole,bf:i,needsFocus:!G.combat||G.combat.bf!==i})')
swap('if((G.combat||G._conquering)&&!opts.force)return;', 'if((G._entryStages||[]).length)return;\n if((G.combat||G._conquering)&&!opts.force)return;')
swap('   await conquer(pi,bf)}}\n finally{G._flushingConquer=false}}','   if(G.pendingConquer[0].needsFocus){if(G.combat)break;await showdown(pi,bf)}else await conquer(pi,bf)}}\n finally{G._flushingConquer=false}}')
# Original shortcut skipped the entire focus loop on empty fields.
swap('async function showdown(attacker,bf){G.combat={bf,attacker,defender:opp(attacker)};', '''async function showdown(attacker,bf){
 if(G.combat)return; /* Do not nest another showdown inside a reaction or combat. */
 if(!bfUnits(bf,attacker).length||G.over){updateControl();await flushPendingConquers();return}
 if(G.bfs[bf].controller===attacker&&!bfUnits(bf,opp(attacker)).length&&
    !(G.pendingConquer||[]).some(x=>x.pi===attacker&&x.bf===bf))return;
 G.combat={bf,attacker,defender:opp(attacker)};''')
swap('''/* 無對手單位又無暗藏牌：唔係爭奪，唔使逐個傳遞焦點，直接結算 */
const emptySide=!bfUnits(bf,attacker).length||!bfUnits(bf,opp(attacker)).length;
const hiddenWaiting=allHidden(P(opp(attacker))).length>0||allHidden(P(attacker)).length>0;
let passes=0,cur=attacker,passedBy=null;
while(passes<2&&!G.over&&!(emptySide&&!hiddenWaiting)){''','''/* 未控制戰場即使無防守單位，亦必須開啟法術對決，雙方連續傳遞才結算。 */
let passes=0,cur=attacker,passedBy=null;
while(passes<2&&!G.over){''')
# The ordinary grouped move covers player and AI. Start staging before triggers.
swap('  const from=units.length?units[0].loc:"base";\nconst fromRects=', '  const from=units.length?units[0].loc:"base";\n const entryStage=stageEntryShowdown(pi,dest);\n try{\nconst fromRects=')
swap(' if(dest!=="base"){await showdown(pi,dest)}else{updateControl();await flushPendingConquers()}\n render();return true}', ' await finishEntryShowdown(entryStage);\n render();return true}finally{releaseEntryShowdown(entryStage)}}')
# Effect-driven moves: with noShowdown, the original caller owns the window; pending
# conquered battlefields still pass through the common focus-aware cleanup.
swap(' const from=u.loc;u.loc=dest;\n log(', ' const from=u.loc,entryStage=opts.noShowdown?null:stageEntryShowdown(u.owner,dest);\n try{u.loc=dest;\n log(')
swap(''' updateControl();
 if(dest!=="base"&&!opts.noShowdown&&(bfUnits(dest,opp(u.owner)).length||G.bfs[dest].controller!==u.owner))
  await showdown(u.owner,dest);
 else await flushPendingConquers();return true}''',''' await finishEntryShowdown(entryStage);
 return true}finally{releaseEntryShowdown(entryStage)}}''')
# Normal and special hand plays that can directly enter an uncontrolled battlefield.
swap('''  const u=await playUnit(pi,cardId,loc,{ready:accel||(cardId==="unl194"&&typeof loc==="number"),''','''  const entryStage=stageEntryShowdown(pi,loc);
  try{const u=await playUnit(pi,cardId,loc,{ready:accel||(cardId==="unl194"&&typeof loc==="number"),''')
swap('''  if(typeof loc==="number"&&bfUnits(loc,opp(pi)).length)await showdown(pi,loc);
  else if(typeof loc==="number")await flushPendingConquers();
  return true}''','''  if(typeof loc==="number")await finishEntryShowdown(entryStage);
  return true}finally{releaseEntryShowdown(entryStage)}}''')
# Explicit effect-driven conquer paths must not bypass pending focus.
swap(''' const hadPending=pend>=0;if(hadPending)G.pendingConquer.splice(pend,1);''',''' const hadPending=pend>=0;
 if(hadPending&&G.pendingConquer[pend].needsFocus&&G.combat?.bf!==bf){
  if(G.combat)return false;await showdown(pi,bf);return G.bfs[bf].controller===pi}
 if(hadPending)G.pendingConquer.splice(pend,1);''')
# Transfer status before animation so HUD and actual prompt agree.
swap('if(passes<2&&!G.over){fxFocusPass(cur,next);await animSleep(340)}','if(passes<2&&!G.over){G.focus={kind:"showdown",bf,holder:next,passes,passedBy,stack:null};render();fxFocusPass(cur,next);await animSleep(520)}')
# Neutral battlefields have no combat damage. Give the appropriate end-of-window labels.
swap('雙方連續傳遞就結束對決、結算戰鬥。','雙方連續傳遞就結束對決、結算戰場。')
swap('雙方都傳遞，法術對決結束，結算戰鬥。','雙方都傳遞，法術對決結束，結算戰場。')
swap('if(P(cur).isAI)await animSleep(460);','if(P(cur).isAI)await animSleep(650);')
swap('const myT=bfMight(bf,pi),foeT=bfMight(bf,opp(pi));\nconst choice=await askP(pi,','const myT=bfMight(bf,pi),foeT=bfMight(bf,opp(pi));\nconst endLabel=bfUnits(bf,0).length&&bfUnits(bf,1).length?"結算戰鬥":"結算戰場";\nconst choice=await askP(pi,')
s=s.replace('你再傳遞，法術對決就結束並結算戰鬥。','你再傳遞，法術對決就結束並"+endLabel+"。',1)
s=s.replace('雙方連續傳遞先會結束對決、結算戰鬥。','雙方連續傳遞先會結束對決、"+endLabel+"。',1)
s=s.replace('passes?"（結束對決・結算戰鬥）"','passes?"（結束對決・"+endLabel+"）"',1)
p.write_text(s)
meta=Path('dist/runtime/source.json')
data=json.loads(meta.read_text());data['patches']=['uncontested-showdown-focus-344.2'];data['runtime_sha256']=hashlib.sha256(s.encode()).hexdigest();meta.write_text(json.dumps(data,indent=2))
