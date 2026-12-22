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
})().then(()=>console.log('charm/cancel checks passed')).catch(e=>{console.error(e);process.exit(1)});
`);
