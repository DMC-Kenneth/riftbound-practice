const {run}=require('./runtime-fixture.cjs'),assert=require('node:assert/strict');
(async()=>{
 for(const [domains,choice,available,ready,len,unspent] of [
 [['Fury','Mind','Mind'],true,true,true,2,0],
 [['Fury','Mind','Mind'],false,true,false,3,1],
 [['Fury','Mind'],false,false,false,2,0],
 [['Mind','Mind','Mind'],false,false,false,3,1],
 ]){
  const r=await run(`(async()=>{auditReset(false);const p=P(0);p.isAI=false;p.runes=${JSON.stringify(domains)}.map(domain=>({domain,ready:true}));p.runeDeck=[];p.energyPool=0;p.powerPool={};p.hand=['legionRear'];let prompt='';const old=askP;try{askP=async(pi,html)=>{if(html.includes('加速 ·')){prompt=html;return ${choice}}return ask(html)};const ok=await playCardFromHand(0,'legionRear',{loc:'base'});return {ok,prompt,ready:p.units.find(u=>u.cardId==='legionRear')?.ready,len:p.runes.length,unspent:readyRunes(p),runeDeck:p.runeDeck.slice()}}finally{askP=old}})()`);
  assert(r.ok);assert(r.prompt.includes('加速 · 軍團後衛'));assert.equal(r.prompt.includes(' disabled'),!available);assert.equal(r.ready,ready);assert.equal(r.len,len);assert.equal(r.unspent,unspent);assert.equal(r.runeDeck.includes('Fury'),ready);
 }
 console.log('PASS Legion Rearguard: accept, decline, insufficient energy, insufficient Fury; actual payment and ready state');
 const cards=run('auditCards.filter(c=>c.fx.includes("accel")).map(c=>c.id)');
 let prompted=0;
 for(const id of cards){
  const r=await run(`(async()=>{auditReset(true);const p=P(0);p.isAI=false;p.hand.push('${id}');let seen=false;const old=askP;try{askP=async(pi,html)=>{if(html.includes('加速 ·')){seen=true;return false}return ask(html)};const ok=await playCardFromHand(0,'${id}',{loc:'base'});return {ok,seen,bad:auditState()}}finally{askP=old}})()`);
  assert(r.seen,id);assert.equal(r.bad.length,0,id);prompted++;
 }
 console.log('PASS all '+prompted+' printed Accelerate cards display choice');
 const granted=await run(`(async()=>{auditReset(true);const p=P(0);p.isAI=false;await playUnit(0,"sfd029","base",{ready:true});const id=basicUnit(1);p.hand.push(id);let prompts=0,duplicate=0;const old=askP,oldYes=askYes;try{askP=async(pi,html)=>{if(html.includes('加速 ·')){prompts++;return true}return ask(html)};askYes=async(pi,title,...rest)=>{if(title.includes('雷珂煞'))duplicate++;return false};const ok=await playCardFromHand(0,id,{loc:"base",fromZone:"trash"});return {ok,prompts,duplicate}}finally{askP=old;askYes=oldYes}})()`);
 assert(granted.ok&&granted.prompts===1&&granted.duplicate===0);console.log('PASS Rek’Sai granted Accelerate prompts and pays only once');
 const burn=await run(`(async()=>{auditReset(false);let p=P(0);p.mainDeck=[];p.trash=[basicUnit(1)];let b=P(1).score;let id=drawCard(p);let first=!!id&&P(1).score===b+1;p.mainDeck=[];p.trash=[];p.gear=[{cardId:'unl085',ready:true,attached:null}];drawCard(p);return {first,over:G.over,winner:G.winner}})()`);
 assert(burn.first&&burn.over&&burn.winner===1);console.log('PASS burnout recycle and empty deck termination without recursive trigger');
})().catch(e=>{console.error(e);process.exitCode=1});
