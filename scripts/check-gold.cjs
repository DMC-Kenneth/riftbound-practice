const assert=require('node:assert/strict'),{run}=require('./runtime-fixture.cjs');
(async()=>{
  run(`const savedAsk=askP;let asked=[],reply=null;
  function goldSetup(){auditReset(false);let p=P(0);p.isAI=false;p.runes=[{domain:"Mind",ready:true},{domain:"Mind",ready:false},{domain:"Fury",ready:true}];p.runeDeck=[];p.gold=2;p.goldExh=3;p.powerPool={};p.energyPool=0;P(1).gold=P(1).goldExh=0;asked=[];askP=async(pi,html)=>{asked.push({pi,html});return reply}}
  function goldState(p=P(0)){return [p.gold,p.goldExh,p.runes.length,p.runeDeck.length,p.runes.filter(r=>r.ready).length]}`);
  const check=(expected)=>assert.equal(run('JSON.stringify(goldState())'),JSON.stringify(expected));
  run('goldSetup();reply="gold:1"');await run('pay(P(0),1,1,"Mind")');check([1,3,3,0,1]);assert.equal(run('asked.length'),1);assert(run('asked[0].html.includes("gold:0")&&asked[0].html.includes("gold:1")'));
  run('goldSetup();reply="gold:0"');await run('pay(P(0),1,1,"Mind")');check([2,3,2,1,1]);assert.equal(run('asked.length'),1);
  run('goldSetup();reply="gold:1"');await run('pay(P(0),0,2,"Mind")');check([1,3,2,1,2]);assert(run('asked[0].html.includes("gold:2")'));
  run('goldSetup();reply="gold:2"');await run('pay(P(0),0,2,"Mind")');check([0,3,3,0,2]);
  run('goldSetup();P(0).gold=0');await run('pay(P(0),0,1,"Mind")');check([0,3,2,1,2]);assert.equal(run('asked.length'),0);
  run('goldSetup();P(0).runes=[];P(0).gold=0');assert.equal(run('canPay(P(0),0,1,"Mind")'),false);
  run('goldSetup();P(0).runes=[]');await run('pay(P(0),0,1,"Calm")');check([1,3,0,0,0]);assert.equal(run('asked.length'),0);
  run('goldSetup();P(0).powerPool={any:1}');await run('pay(P(0),0,1,"Mind")');check([2,3,3,0,2]);assert.equal(run('asked.length'),0);assert.equal(run('P(0).powerPool.any'),0);
  run('goldSetup();P(0).isAI=true');await run('pay(P(0),0,1,"Mind")');check([1,3,3,0,2]);assert.equal(run('asked.length'),0);
  console.log('PASS Gold: all-rune, all-gold, mixed, forced-only, spent Gold excluded, pool priority, distinct domain, AI');
  for(const own of [false,true])for(const other of [false,true])for(const pi of [0,1]){
    run(`goldSetup();P(0).gold=P(0).goldExh=0;P(1).isAI=false;askP=async(i,h)=>{asked.push({pi:i,html:h});return i===${pi}?${own}:${other}}`);
    await run(`FULL_PLAY.sfd081(${pi})`);
    assert.equal(run(`P(${pi}).goldExh`),Number(own)+Number(other));
    assert.equal(run(`P(${1-pi}).goldExh`),Number(other));
    assert.equal(run('P(0).gold+P(1).gold'),0);assert.equal(run('asked.length'),2);assert.equal(run('asked[0].pi'),pi);assert.equal(run('asked[1].pi'),1-pi);
  }
  run('goldSetup();P(0).gold=P(0).goldExh=0;P(1).hand=[];reply=true');await run('FULL_PLAY.sfd081(0)');assert.equal(run('P(0).goldExh'),1);assert.equal(run('P(1).goldExh'),0);
  run('goldSetup();P(0).gold=P(0).goldExh=0;P(1).hand=[Object.values(CARDS).find(c=>c.power>0).id];reply=false');await run('FULL_PLAY.sfd081(0)');assert.equal(run('P(0).goldExh'),1);assert.equal(run('P(1).goldExh'),1);assert.equal(run('asked.length'),1);
  run('goldSetup();P(0).gold=P(0).goldExh=0;reply=false');await run('FULL_PLAY.sfd081(1)');assert.equal(run('P(1).goldExh'),1);assert.equal(run('P(0).goldExh'),0);assert.equal(run('asked[0].pi'),0);
  console.log('PASS Card Sharp: all 8 accept/decline combinations and ownerships, AI agrees or refuses based on demand, player can refuse AI');
})().catch(e=>{console.error(e);process.exitCode=1})
