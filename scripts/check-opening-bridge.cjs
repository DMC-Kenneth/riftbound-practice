/* Opening hand handshake. No game state or network access needed. */
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const w = {}, timers = new Set();
const box = {width:390,height:844,top:0,left:0};
const ctx = vm.createContext({
 window:{addEventListener(){},royalRefresh(){}},URL,
 validFrame:frame=>frame===w,battle:{classList:{add(){},remove(){}}},
 cancelDrag(){},closeSheet(){},tr:s=>s,title:s=>s,art:k=>'art/'+k+'.webp',
 document:{baseURI:'https://test.invalid/',querySelector:()=>({getBoundingClientRect:()=>box})},
 hud:{querySelector:()=>null},
 setTimeout(fn){timers.add(fn);return fn},clearTimeout(fn){timers.delete(fn)}
});
vm.runInContext(fs.readFileSync(__dirname+'/../dist/mulligan.js','utf8'),ctx);
const hand=['one','two','one','four'];
const submit=(deal,picks)=>ctx.acceptOpening(JSON.stringify({deal,picks}));
async function run(){
 const first=ctx.showOpeningHand(w,{hand,first:true});
 const old=ctx.openingModel().deal;
 const second=ctx.showOpeningHand(w,{hand,first:false});
 assert.deepEqual(Array.from(await first),[]);
 const id=ctx.openingModel().deal;
 submit(old,[1]);
 for(const picks of [[1,1],[0,1,2],[4],[-1],[1.5],['2'],null])submit(id,picks);
 assert.equal(ctx.openingModel().stage,'deal');
 submit(id,[0,2]);submit(id,[1]);
 assert.equal(ctx.openingModel().stage,'wait');
 assert.deepEqual(Array.from(await second),[0,2]);
 assert.equal(ctx.openingModel().changed,2);
 await ctx.finishOpeningHand({},[]);
 assert.equal(ctx.openingModel().stage,'wait');
 const after=ctx.finishOpeningHand(w,['two','four','five','six']);
 assert.deepEqual(Array.from(ctx.openingModel().cards,c=>c.name),['two','four','five','six']);
 ctx.completeOpening(old);
 assert.equal(ctx.openingModel().stage,'return');
 ctx.completeOpening(id);ctx.completeOpening(id);
 assert.equal(ctx.openingModel(),undefined);
 assert.equal(timers.size,0);
 await after;
 const third=ctx.showOpeningHand(w,{hand});
 submit(ctx.openingModel().deal,[]);
 assert.deepEqual(Array.from(await third),[]);
 const suspended=ctx.finishOpeningHand(w,hand);
 for(const guard of timers)guard();
 assert.equal(ctx.openingModel(),undefined);
 await suspended;
 console.log('Opening hand selection, duplicate submit, stale deal, cancellation and background resume OK');
}
run().catch(e=>{console.error(e);process.exitCode=1});
