// Exercise the actual extracted showdown loop and pending-conquest logic with
// deterministic players and animation/trigger spies. Browser playtest additionally
// checks the real AI and runtime scoring, not only these isolated scenarios.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/runtime/original.js','utf8');
function section(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j)}
const functions=[
 section('function cleanupBattlefieldControl(', 'async function dealDamage('),
 section('async function showdown(attacker,bf)', 'function playableInShowdown('),
].join('\n');
(async()=>{
 for(const [label,attacker,moves] of [['player enters',0,[false,false]],['AI enters',1,[false,false]],['play resets passes',0,[false,true,false,false]]]){
  const players=[{units:[],score:0,isAI:false,hidden:{},trash:[]},{units:[],score:0,isAI:true,hidden:{},trash:[]}];
  const G={bfs:[{id:'arena',controller:null}],over:false,focus:null,pendingConquer:[]};
  const seen=[];let idx=0;const P=i=>players[i],opp=i=>1-i,bfUnits=(b,i)=>P(i).units.filter(u=>u.loc===b);
  const ctx={G,P,opp,bfUnits,hiddenIds:(p,b)=>p.hidden[b]||[],BFS:{arena:{zh:'arena'}},whoOf:p=>p.isAI?'AI':'player',render(){},log(){},fxPhaseBanner(){},animSleep:async()=>{},fxFocusPass(){},flushPendingTriggers:async()=>{},
   showdownAction:async(i,b,pass)=>{assert.equal(G.bfs[b].controller,null);assert.equal(P(attacker).score,0);assert.equal(G.focus.holder,i);seen.push([i,pass]);return moves[idx++]},
   conquer:async(i,b)=>{assert.equal(G.focus,null);assert.equal(idx,moves.length);G.pendingConquer=[];G.bfs[b].controller=i;P(i).score++},
   combat:async()=>assert.fail('Empty field must not perform combat')};
  vm.createContext(ctx);vm.runInContext(functions,ctx);
  const stage=vm.runInContext('stageEntryShowdown('+attacker+',0)',ctx);
  assert(stage);P(attacker).units.push({loc:0});
  await vm.runInContext('updateControl();flushPendingConquers()',ctx);
  assert.equal(G.bfs[0].controller,null);assert.equal(idx,0);
  ctx.stage=stage;await vm.runInContext('finishEntryShowdown(stage)',ctx);
  assert.equal(G.bfs[0].controller,attacker);assert.equal(P(attacker).score,1);assert.equal(G.focus,null);
  assert.deepEqual(seen,moves.length===2?[[attacker,0],[opp(attacker),1]]:[[attacker,0],[opp(attacker),1],[attacker,0],[opp(attacker),1]]);
  assert.equal(vm.runInContext('stageEntryShowdown('+attacker+',0)',ctx),null);
  console.log('Showdown regression:',label,'passed');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
