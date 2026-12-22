const {run}=require('./runtime-fixture.cjs');
(async()=>{
 const cases=run('auditCards.map(c=>({id:c.id,type:c.type,zh:c.zh}))'),fails=[],counts={spell:0,unit:0,gear:0,legend:0,battlefield:0};
 const tests=[
 ...cases.map(c=>({id:c.id,kind:c.type,code:c.type==="spell"?`await resolveSpell(0,CARDS[id],{})`:c.type==="unit"?`const u=await playUnit(0,id,0,{ready:true});if(unitByUid(u.uid)){await conquerTriggers(0,0,true);await holdTriggers(0,0)}if(unitByUid(u.uid))await killUnit(u,"audit");`:`const g={cardId:id,ready:true,attached:null,might:1};p.gear.push(g);await useGearAbility(0,g);if(p.gear.includes(g)&&CARDS[id].tags.includes("Equipment"))await equipGear(0,g,true);if(p.gear.includes(g))await killGear(0,g,"audit");`})),
 ...run('Object.keys(LEGENDS)').map(id=>({id,kind:'legend',code:`p.legend=LEGENDS[id];p.legendReady=true;await legendAbility(0);await conquerTriggers(0,0,true);await holdTriggers(0,0);if(!G.over)await takeTurn(0)`})),
 ...run('Object.keys(BFS)').map(id=>({id,kind:'battlefield',code:`G.bfs[0].id=id;await conquerTriggers(0,0,true);await holdTriggers(0,0);if(!G.over)await takeTurn(0)`}))
 ];
 for(const t of tests){counts[t.kind]++;try{const bad=await run(`(async()=>{auditReset(true);const id=${JSON.stringify(t.id)},p=P(0);${t.code};await flushPendingTriggers();await flushPendingConquers();return auditState()})()`);if(bad.length)fails.push({...t,error:bad.join('; ')})}catch(e){fails.push({...t,error:e.stack.split('\n').slice(0,5).join('\n')})}}
 console.log('Direct effect/trigger scenarios',counts,'failures',fails.length);for(const f of fails)console.log(f.id,f.kind,f.error.split('\n')[0]);
 require('fs').writeFileSync('/tmp/rift-trigger-failures.json',JSON.stringify(fails,null,2));
 if(fails.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
