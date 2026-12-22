"""Clear stale battlefield control at open-state cleanup, per official Unleashed FAQ.
Preview-only patch; does not modify the upstream repository."""
from pathlib import Path
import hashlib,json
p=Path('dist/runtime/original.js')
s=p.read_text()
def swap(a,b):
 global s
 if s.count(a)!=1: raise RuntimeError(f'Expected one occurrence: {a[:100]} ({s.count(a)})')
 s=s.replace(a,b,1)
swap('''/* 控制權跟真實規則：征服後就算單位離開/被消滅、戰場變空，仍然由征服者控制，
   所以之後可以直接將單位打到自己控制嘅空戰場、暗藏牌亦保留。
   只有對手單位獨佔戰場（征服）先會轉手；雙方都有單位時維持原控制者。 */
function stageEntryShowdown(pi,bf){''','''/* Open-state cleanup: a player who no longer has units at a battlefield
   loses control unless a Showdown/Combat is ongoing there. Unleashed FAQ 187.4.c / 323.6.
   Hidden cards that no longer belong to the controller go to their owner's Trash. */
function cleanupBattlefieldControl(i){
 const bf=G.bfs[i];
 if(!bf||G.focus||G.combat?.bf===i||(G._entryStages||[]).some(s=>s.bf===i))return;
 if(bf.controller!==null&&!bfUnits(i,bf.controller).length){
  log(`${whoOf(P(bf.controller))}失去${BFS[bf.id].zh}控制權：已無單位留守。`);
  bf.controller=null;
 }
 for(const pi of [0,1])if(bf.controller!==pi){
  const p=P(pi),ids=hiddenIds(p,i);
  if(ids.length){p.trash.push(...ids);delete p.hidden[i];
   log(`${whoOf(p)}喺${BFS[bf.id].zh}嘅${ids.length}張暗藏牌因失去控制權進入棄牌區。`)}
 }
}
function stageEntryShowdown(pi,bf){''')
swap(''' if(G.bfs[bf].controller===pi&&!bfUnits(bf,opp(pi)).length)return null;''',''' cleanupBattlefieldControl(bf); // repair stale control before a new entrant arrives
 if(G.bfs[bf].controller===pi&&!bfUnits(bf,opp(pi)).length)return null;''')
swap('''G.bfs.forEach((bf,i)=>{if((G._entryStages||[]).some(s=>s.bf===i)||(G.combat?.bf===i&&G.focus))return;const a=bfUnits(i,0).length,b=bfUnits(i,1).length;''','''G.bfs.forEach((bf,i)=>{if((G._entryStages||[]).some(s=>s.bf===i)||(G.combat?.bf===i&&G.focus))return;cleanupBattlefieldControl(i);const a=bfUnits(i,0).length,b=bfUnits(i,1).length;''')
# Movement can have no updateControl call when all move triggers are empty. Clear origin
# immediately at the open movement cleanup, before finishing the destination stage.
swap('''units.forEach(u=>{u.ready=false;u.loc=dest});
log(`${whoOf(p)}將''','''units.forEach(u=>{u.ready=false;u.loc=dest});
if(typeof from==="number")cleanupBattlefieldControl(from);
log(`${whoOf(p)}將''')
swap(''' try{u.loc=dest;
 log(`「${unitName(u)}」移動到''',''' try{u.loc=dest;
 if(typeof from==="number")cleanupBattlefieldControl(from);
 log(`「${unitName(u)}」移動到''')
# A defender left alone after the focus window also establishes control in that
# same window, rather than triggering a second showdown due to cleanup.
swap('''else if(d.length){/* 防守方留守：若防守方先係新控制者，flush 會派征服分 */}''','''else if(d.length&&G.bfs[bf].controller!==opp(attacker))await conquer(opp(attacker),bf);''')
swap('''雙方同歸於盡，戰場控制權不變，冇人征服得分。''','''雙方同歸於盡，戰場在結算後回復中立，冇人征服得分。''')
p.write_text(s)
meta=Path('dist/runtime/source.json')
data=json.loads(meta.read_text());data['patches'].append('unoccupied-battlefield-control-187.4.c-323.6');data['runtime_sha256']=hashlib.sha256(s.encode()).hexdigest();meta.write_text(json.dumps(data,indent=2))
