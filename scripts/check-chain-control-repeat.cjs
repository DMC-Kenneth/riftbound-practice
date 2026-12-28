if(!process.env.CHAIN_TEST_CHILD){require('node:child_process').execFileSync(process.execPath,[__filename],{env:{...process.env,CHAIN_TEST_CHILD:'1'},stdio:'inherit'});module.exports={};return;}
const assert=require('node:assert');
const {run,context}=require('./runtime-fixture.cjs');
context.assert=assert;context.process=process;
run(`
(async()=>{
 const mk=(cardId,loc,owner)=>{const u={uid:uidSeq++,cardId,owner,loc,ready:true,damage:0,buffs:0,temp:0,equip:0,stunned:false};P(owner).units.push(u);return u};
 const reset=()=>{auditReset(true);G.players.forEach((p,i)=>{p.units=[];p.gear=[];p.hand=[];p.trash=[];p.hidden={};p.isAI=i===1;p.gold=0;p.goldExh=0;p.championZone=null;p.score=0;p.banished=[];p.banishedSpells=[];p.spentSpell4ThisTurn=false;p.playedThisTurn=0;p.tempRepeatNext=false});
  G.combat=null;G.focus=null;G.turn=0;G.phase='main';G.log=[];G.bfs.forEach(b=>b.controller=null);
  // Human prompts: play to battlefield 0 when offered, accept repeat/Jhin.
  askP=async(pi,html)=>{const h=String(html);
   if(h.includes('去邊'))return 0;
   if(h.includes('重複')||h.includes('燼・炫技大師'))return true;
   const m=h.match(/answer\\(([^)]+)\\)/);if(!m)return null;const v=m[1];
   if(v==='true')return true;if(v==='false')return false;
   if(/^['"]/.test(v))return v.slice(1,-1);if(v==='null')return null;return Number(v)||null};};

 // 1) Baited Hook kills sole unit at bf0: found unit can be played back to bf0
 //    (Core Rules 187.4.c: control cannot be lost while chain resolving).
 reset();mk('watchful',0,0);G.bfs[0].controller=0;
 P(0).gear=[{cardId:'ogn242',ready:true,attached:null,might:0}];
 P(0).mainDeck.push('watchful','watchful','watchful','watchful','watchful');
 await useGearAbility(0,P(0).gear[0]);
 assert(P(0).units.some(u=>u.loc===0),'Baited Hook found unit playable to vacated battlefield');
 assert.equal(G.bfs[0].controller,0,'control retained after hook replacement enters');

 // 1b) Hook kills sole unit and player declines found unit: control lost after resolution.
 reset();mk('watchful',0,0);G.bfs[0].controller=0;
 P(0).gear=[{cardId:'ogn242',ready:true,attached:null,might:0}];
 P(0).mainDeck.push('watchful','watchful','watchful','watchful','watchful');
 const prevAsk=askP;askP=async(pi,html)=>String(html).includes('可放逐')?null:prevAsk(pi,html);
 await useGearAbility(0,P(0).gear[0]);askP=prevAsk;
 assert.equal(G.bfs[0].controller,null,'control lost in open state when no replacement played');

 // 2) Glasc Mixologist deathknell: sole unit at bf0 dies to a spell,
 //    trash unit can be played back to bf0.
 reset();mk('sfd165',0,0);G.bfs[0].controller=0;P(0).trash=['watchful'];
 await killUnit(P(0).units[0],'test');
 assert(P(0).units.some(u=>u.cardId==='watchful'&&u.loc===0),'Glasc deathknell unit playable to her battlefield');
 assert.equal(G.bfs[0].controller,0,'control retained after Glasc replacement');

 // 2b) Rift Herald deathknell plays from hand to BASE only (card text), even if bf controlled.
 reset();mk('unl179',0,0);G.bfs[0].controller=0;P(0).hand=['watchful'];
 await killUnit(P(0).units[0],'test');
 assert(P(0).units.some(u=>u.cardId==='watchful'&&u.loc==='base'),'Herald deathknell unit goes to base per card text');

 // 3) Jhin legend + Meticulous Killer: 2-cost spell + Repeat 2 = spent 4.
 reset();P(0).legend=LEGENDS.jhin;P(0).hand=['unl061'];
 await playCardFromHand(0,'unl061',{});
 assert.equal(P(0).spentSpell4ThisTurn,true,'Repeat energy counts toward spent-4 (blue Jhin/neophyte)');
 assert(P(0).banishedSpells.includes('unl061'),'Jhin legend banishes 2+Repeat2 spell');

 // 3b) No repeat: 2-cost spell alone does not trigger.
 reset();P(0).legend=LEGENDS.jhin;P(0).hand=['unl061'];
 const prevAsk2=askP;askP=async(pi,html)=>String(html).includes('重複')?false:prevAsk2(pi,html);
 await playCardFromHand(0,'unl061',{});askP=prevAsk2;
 assert.equal(P(0).spentSpell4ThisTurn,false,'2-cost spell without repeat does not reach 4');
 assert(!P(0).banishedSpells.includes('unl061'),'Jhin legend does not banish unrepeated 2-cost spell');

 // 3c) Lux checks printed cost (Core Rules 206): 4-cost + Repeat 4 does not draw.
 reset();P(0).legend=LEGENDS.lux;P(0).hand=['sfd077'];mk('watchful','base',1);
 const handBefore=P(0).hand.length;
 await playCardFromHand(0,'sfd077',{});
 assert.equal(P(0).hand.length,handBefore-1,'Lux does not draw for printed-4 spell even with Repeat paid');

 console.log('PASS chain control (hook/glasc/herald) + repeat spent (Jhin) + Lux printed cost');
})().catch(e=>{console.error(e);process.exit(1)})
`);
