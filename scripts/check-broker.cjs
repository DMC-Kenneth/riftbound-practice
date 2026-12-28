if(!process.env.BROKER_TEST_CHILD){require('node:child_process').execFileSync(process.execPath,[__filename],{env:{...process.env,BROKER_TEST_CHILD:'1'},stdio:'inherit'});module.exports={};return;}
const assert=require('node:assert');
const {run,context}=require('./runtime-fixture.cjs');
context.assert=assert;context.process=process;
run(`
(async()=>{
 const mk=(cardId,loc,owner)=>{const u={uid:uidSeq++,cardId,owner,loc,ready:true,damage:0,buffs:0,temp:0,equip:0,stunned:false};P(owner).units.push(u);return u};
 const reset=()=>{auditReset(true);G.players.forEach(p=>{p.units=[];p.gear=[];p.hand=[];p.trash=[];p.hidden={};p.isAI=true;p.gold=0;p.goldExh=0;p.championZone=null;p.score=0});G.combat=null;G.turn=0;G.phase='main';G.log=[];G.bfs.forEach(b=>b.controller=null)};
 // Broker in play + flip hidden unit -> 1 exhausted Gold.
 reset();mk('sfd121','base',0);P(0).hidden={0:['watchful']};
 await playHidden(0,0,'watchful');
 assert.equal(P(0).goldExh,1,'broker makes 1 exhausted Gold on hidden unit flip');
 assert.equal(P(0).gold,0,'Gold enters exhausted, not ready');
 assert(G.log.some(l=>l.includes('黑市掮客觸發')),'broker trigger is logged');
 // Flip hidden spell -> also triggers.
 reset();mk('sfd121',0,0);P(0).hidden={0:['discipline']};
 await playHidden(0,0,'discipline');
 assert.equal(P(0).goldExh,1,'broker triggers on hidden spell flip');
 // Two brokers -> 2 Gold (each triggers once).
 reset();mk('sfd121','base',0);mk('sfd121',0,0);P(0).hidden={0:['watchful']};
 await playHidden(0,0,'watchful');
 assert.equal(P(0).goldExh,2,'two brokers make 2 Gold');
 // No broker -> no Gold.
 reset();P(0).hidden={0:['watchful']};
 await playHidden(0,0,'watchful');
 assert.equal(P(0).goldExh,0,'no broker, no Gold');
 // Enemy broker does not trigger for your flip.
 reset();mk('sfd121','base',1);P(0).hidden={0:['watchful']};
 await playHidden(0,0,'watchful');
 assert.equal(P(0).goldExh+P(1).goldExh,0,'enemy broker does not trigger');
 // Playing from hand does not trigger.
 reset();mk('sfd121','base',0);P(0).hand=['watchful'];
 await playCardFromHand(0,'watchful',{});
 assert.equal(P(0).goldExh,0,'playing from hand does not trigger broker');
 // Counter from face down (resolveCounter path) also triggers.
 reset();mk('sfd121','base',1);
 const counterId=Object.values(CARDS).find(c=>c.fx.includes('counterAny'))?.id||'unl190';
 P(1).hidden={0:[counterId]};
 const spellCard=CARDS['discipline'];
 const res=await resolveCounter(0,spellCard,counterId,{bf:0,id:counterId});
 assert.equal(P(1).goldExh,1,'broker triggers on face-down counter');
 console.log('PASS Black Market Broker: flip unit/spell, two brokers, none, enemy, hand, counter');
})().catch(e=>{console.error(e);process.exit(1)})
`);
