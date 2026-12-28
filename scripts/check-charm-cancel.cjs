const assert=require('node:assert');
const {run,context}=require('./runtime-fixture.cjs');
context.assert=assert;context.process=process;
run(`
(async()=>{
 const answers=[];let prompts=[];
 askP=async(pi,html)=>{prompts.push(html);return answers.length?answers.shift():null};
 ask=async html=>askP(0,html);
 function setup(){
  auditReset(false);
  const p=G.players[0],e=G.players[1];
  p.isAI=false;e.isAI=true;
  p.hand=['ogn043','ogn003','ogn004'];p.trash=['ogn005','ogn006','ogn007'];
  p.runes=[{domain:'Calm',ready:true},{domain:'Calm',ready:true},{domain:'Fury',ready:true},{domain:'Fury',ready:true}];
  p.runeDeck=['Calm','Calm','Fury','Fury'];p.energyPool=0;p.powerPool={any:0};p.playedThisTurn=0;p.gold=0;p.goldExh=0;
  e.hand=[];e.units=[
   {uid:9001,cardId:'ogn039',owner:1,loc:'base',ready:true,damage:0,buffs:0,temp:0,equip:0,stunned:false},
   {uid:9002,cardId:'watchful',owner:1,loc:0,ready:true,damage:0,buffs:0,temp:0,equip:0,stunned:false}];
  p.units=[];G.bfs=[{id:'ravenbloom',controller:1},{id:'ognbf276',controller:null}];
  G.turn=0;G.phase='main';G.combat=null;G.focus=null;G.over=false;
  answers.length=0;prompts=[];
  return p;
 }
 // A) Charm can target enemy unit at base (Kai'Sa) and move it to a battlefield
 let p=setup();
 answers.push(9001,'0'); // target Kai'Sa at base, destination battlefield 0
 let ok=await playCardFromHand(0,'ogn043',{});
 assert.equal(ok,true,'charm cast ok');
 assert.equal(G.players[1].units.find(u=>u.uid===9001).loc,0,'Kai\\'Sa moved from base to battlefield');
 assert(prompts.some(h=>h.includes('凱莎')),'picker offered base Kai\\'Sa');
 assert(!p.hand.includes('ogn043')&&p.trash.includes('ogn043'),'charm in trash after resolving');
 console.log('PASS charm targets base enemy unit and moves to chosen battlefield');

 // A2) Charm can also move battlefield enemy back to base
 p=setup();answers.push(9002,'base');
 ok=await playCardFromHand(0,'ogn043',{});
 assert.equal(ok,true);
 assert.equal(G.players[1].units.find(u=>u.uid===9002).loc,'base');
 console.log('PASS charm moves battlefield enemy to base');

 // B) Cancelling target selection refunds card + runes, nothing discarded
 p=setup();
 const handBefore=[...p.hand],trashBefore=[...p.trash],runesBefore=JSON.stringify(p.runes),deckBefore=[...p.runeDeck];
 answers.push(null); // cancel at target picker
 ok=await playCardFromHand(0,'ogn043',{});p=G.players[0];
 assert.equal(ok,false,'cancelled cast returns false');
 assert.equal(JSON.stringify(p.hand),JSON.stringify(handBefore),'card back in hand');
 assert.equal(JSON.stringify(p.trash),JSON.stringify(trashBefore),'nothing discarded');
 assert.equal(JSON.stringify(p.runes),runesBefore,'runes refunded');
 assert.equal(JSON.stringify(p.runeDeck),JSON.stringify(deckBefore),'rune deck unchanged');
 assert.equal(p.playedThisTurn,0,'not counted as played');
 assert.equal(G.players[1].units.find(u=>u.uid===9001).loc,'base','no unit moved');
 console.log('PASS cancel target selection refunds card and cost');

 // B2) Cancelling at destination picker also refunds
 p=setup();answers.push(9001,null);
 ok=await playCardFromHand(0,'ogn043',{});p=G.players[0];
 assert.equal(ok,false);
 assert(p.hand.includes('ogn043')&&!p.trash.includes('ogn043'),'card refunded after destination cancel');
 assert.equal(p.runes.filter(r=>r.ready).length,4,'all runes ready again');
 assert.equal(G.players[1].units.find(u=>u.uid===9001).loc,'base');
 console.log('PASS cancel destination selection refunds card and cost');

 // B3) Generic targeted spell (damage) cancel refunds too
 p=setup();p.hand=['ogn127','ogn003']; // check below replaced if not targeted
 const dmg=Object.values(CARDS).find(c=>c.type==='spell'&&fxOps(c,'sp').some(o=>o.startsWith('stunAny')));
 p.hand=[dmg.id,'ogn003'];p.runes=Object.keys(DOM).flatMap(d=>[{domain:d,ready:true},{domain:d,ready:true}]);
 const readyBefore=p.runes.filter(r=>r.ready).length;
 answers.push(null);
 ok=await playCardFromHand(0,dmg.id,{});p=G.players[0];
 assert.equal(ok,false);
 assert(p.hand.includes(dmg.id)&&!p.trash.includes(dmg.id),'damage spell refunded');
 assert.equal(p.runes.filter(r=>r.ready).length,readyBefore,'runes refunded for damage spell');
 console.log('PASS generic targeted spell cancel refunds ('+dmg.id+')');

 // D) R-BJG6CZDE: cancelling a showdown spell must NOT count as played/pass
 //    (Core Rules 347) — focus prompt returns, player may then pass explicitly.
 function showdownSetup(){
  const p=setup();
  p.hand=['punchFirst','discipline'];
  p.runes=[{domain:'Body',ready:true},{domain:'Body',ready:true},{domain:'Body',ready:true},
           {domain:'Calm',ready:true},{domain:'Calm',ready:true}];
  p.units=[{uid:9101,cardId:'watchful',owner:0,loc:0,ready:false,damage:0,buffs:0,temp:0,equip:0,stunned:false}];
  G.combat={bf:0,attacker:0,defender:1};
  return p;
 }
 p=showdownSetup();
 answers.push('punchFirst',null,'pass'); // pick spell, cancel target, then pass
 let acted=await showdownAction(0,0,0);p=G.players[0];
 assert.equal(acted,false,'cancel then explicit pass = pass, not played');
 assert.equal(p.playedThisTurn,0,'cancelled showdown spell not counted as played');
 assert(p.hand.includes('punchFirst')&&!p.trash.includes('punchFirst'),'spell refunded to hand');
 assert.equal(prompts.filter(h=>h.includes('法術對決')).length,2,'focus prompt shown again after cancel');
 console.log('PASS showdown cancel keeps focus (R-BJG6CZDE)');

 // E) After cancelling, player can still play another card with the same focus
 p=showdownSetup();
 answers.push('punchFirst',null,'discipline',9101);
 acted=await showdownAction(0,0,0);p=G.players[0];
 assert.equal(acted,true,'second card played with same focus');
 assert(p.hand.includes('punchFirst'),'cancelled spell still in hand');
 assert(p.trash.includes('discipline'),'discipline resolved');
 assert.equal(p.units.find(u=>u.uid===9101).temp,2,'discipline buff applied');
 console.log('PASS showdown cancel then play another card');

 // F) Cancelling a hidden spell flip also keeps focus and restores the hidden card
 p=showdownSetup();p.hand=[];p.hidden={0:['discipline']};
 answers.push('hidden:0:discipline',null,'pass');
 acted=await showdownAction(0,0,0);p=G.players[0];
 assert.equal(acted,false,'hidden cancel then pass = pass');
 assert.equal(p.playedThisTurn,0,'hidden cancel not counted as played');
 assert.deepEqual(hiddenIds(p,0),['discipline'],'hidden card restored');
 console.log('PASS hidden spell cancel keeps focus');
})().then(()=>console.log('charm/cancel checks passed')).catch(e=>{console.error(e);process.exit(1)});
`);
