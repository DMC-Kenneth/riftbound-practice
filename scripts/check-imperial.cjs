const assert=require('node:assert/strict'),{run}=require('./runtime-fixture.cjs');
(async()=>{
  run(`
  function decreeSetup(pi=0){
    auditReset(true);G.turn=pi;G.players.forEach(p=>{p.units=[];p.gear=[];p.hand=[];p.trash=[];p.energyPool=12;p.powerPool={any:10}});
    G.bfs.forEach(b=>b.controller=null);G.pendingConquer=[];G.log=[];difficulty="easy";
  }
  function decreeUnits(attacker=0,attackMight=1,defendMight=9){
    const a=spawnToken(attacker,'recruit','base',true),d=spawnToken(opp(attacker),'mech',1,true);
    a.tokenMight=attackMight;d.tokenMight=defendMight;G.bfs[1].controller=opp(attacker);return {a,d};
  }
  let pair,left,origKill=killUnit,kills=[];
  `);
  run(`decreeSetup();P(0).hand=['imperial','bellows'];G.bfs[0].controller=1;
    pair=decreeUnits();left=[1,2,3].map(()=>spawnToken(1,'mech',0,true));`);
  await run(`playCardFromHand(0,'imperial',{})`);
  await run(`playCardFromHand(0,'bellows',{})`);
  assert.equal(run('bfUnits(0,1).length'),0);assert.equal(run('P(0).imperial'),1);
  const scoresBefore=run('JSON.stringify(G.players.map(p=>p.score))');
  await run('moveUnits(0,[pair.a],1)');
  assert.equal(run('!!unitByUid(pair.a.uid)||!!unitByUid(pair.d.uid)'),false);
  assert.equal(run('G.bfs[1].controller'),null);assert.equal(run('JSON.stringify(G.players.map(p=>p.score))'),scoresBefore);
  console.log('PASS exact user reproduction: Decree, Bellows left, Recruit 1 vs 9 right, both die and no conquest point');
  run('decreeSetup();pair=decreeUnits()');await run('moveUnits(0,[pair.a],1)');
  assert.equal(run('!!unitByUid(pair.a.uid)'),false);assert.equal(run('!!unitByUid(pair.d.uid)'),true);
  run('decreeSetup(1);pair=decreeUnits(1);P(1).hand=["imperial"]');await run('playCardFromHand(1,"imperial",{})');await run('moveUnits(1,[pair.a],1)');
  assert.equal(run('!!unitByUid(pair.a.uid)||!!unitByUid(pair.d.uid)'),false);
  run('decreeSetup();P(0).imperial=1;pair=decreeUnits();pair.d.preventDamage=true');await run('moveUnits(0,[pair.a],1)');
  assert.equal(run('!!unitByUid(pair.d.uid)'),true);
  run('decreeSetup();P(0).imperial=1;pair=decreeUnits();pair.a.stunned=true');
  // An actual 0 damage event must not create a kill.
  await run('dealDamage(pair.d,0,0,true,{fromSpell:true})');assert.equal(run('!!unitByUid(pair.d.uid)'),true);
  console.log('PASS normal combat, AI-owned Decree, damage prevention, zero spell damage');
  run('decreeSetup();pair=decreeUnits(0,2,9);P(0).imperial=1;left=[spawnToken(1,"mech",1,true)];left[0].tokenMight=9');
  assert.equal(await run('assignDamage(0,bfUnits(1,1),2,"atk").then(a=>Object.values(a).filter(x=>x>0).length)'),1);
  await run('moveUnits(0,[pair.a],1)');assert.equal(run('bfUnits(1,1).length'),1);
  console.log('PASS multiple defenders: unchanged lethal-first damage allocation');
  run('decreeSetup();P(0).imperial=1;pair=decreeUnits();kills=[];killUnit=async(u,c,o)=>{kills.push({uid:u.uid,c,o});return origKill(u,c,o)}');
  await run('dealDamage(pair.a,0,1,true,{fromSpell:true})');
  await run('dealDamage(pair.d,1,1,true,{fromSpell:false})');
  assert.equal(run('!!unitByUid(pair.d.uid)'),false);
  assert.equal(run('kills.find(k=>k.uid===pair.d.uid).o.killerPi'),0);
  assert.equal(run('kills.find(k=>k.uid===pair.d.uid).o.bySpell'),true);
  run('killUnit=origKill');
  console.log('PASS owner attribution: same-turn damage by opposite player still triggers cast owner’s spell kill');
  run('decreeSetup();P(0).imperial=1;pair=decreeUnits();aiTurn=async()=>{}');
  await run('takeTurn(1)');
  assert.equal(run('!!P(0).imperial'),false);assert.equal(run('!!P(1).imperial'),false);
  console.log('PASS actual turn transition expires Decree');
})().catch(e=>{console.error(e);process.exitCode=1});
