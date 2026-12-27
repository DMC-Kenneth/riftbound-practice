/* Exercise the actual presentation adapter without posting reports. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ops=[],player=()=>({legend:'jinx',score:0,handCount:1,hand:[{id:'a'}],runes:[],runeDeck:12,gear:[],hidden:[],trash:[],units:[],energy:0,xp:0,gold:0});
const ctx={
 game:{players:[player(),player()],canAct:true,turn:0,turnNo:2,fields:[],logs:['latest'],undoDepth:0,undoSteps:[]},
 battleOpts:{},formatEnv:'1',document:{title:'v2.0a',querySelector:()=>null},
 modal:{hidden:true,classList:{add(){}},querySelector:()=>true},
 tr:(a,b)=>a,title:s=>s,en:false,royalRefresh(){},sheet(){ctx.modal.hidden=false},notify(){},closeSheet(){ctx.modal.hidden=true},
 frame:{contentWindow:{royalEngine:{correct:op=>{ops.push(op);return {ok:true,msg:'OK'}}}}}
};
ctx.window=ctx;
vm.createContext(ctx);
for(const file of ['correct','royal/panels'])vm.runInContext(fs.readFileSync(__dirname+'/../dist/'+file+'.js','utf8'),ctx);
const api=ctx.royalReview, model=api.model;
const item=label=>{let row=model().entries.find(x=>x.label.includes(label));assert.ok(row,label);return row};
const pick=label=>api.act('chooseOption',item(label).id);
ctx.correctOpen();
assert.equal(model().screen,'review');
pick('分數');
assert.equal(item('下限').blocked,true);
pick('切換至對方');
const key=item('→').id;
api.act('chooseOption',key);api.act('chooseOption',key);
assert.equal(model().hint,'OK');
assert.deepEqual(ops.map(o=>[o.pi,o.kind,o.delta]),[[1,'score',1]]);
ctx.game.undoDepth=3;
ctx.game.undoSteps=['action A','action B','action C'].map(label=>({label}));
api.act('review0');
pick('action B');
assert.deepEqual(Array.from(model().entries.slice(2),r=>r.label),['2   action B','3   action C']);
pick('確認回退');
assert.equal(ops.at(-1).kind,'undoTo');assert.equal(ops.at(-1).index,1);
api.act('review2');pick('問題類別');pick('漏計征服分');
assert.equal(item('問題類別').detail,'漏計征服分');
pick('戰況紀錄');pick('latest');
assert.equal(item('戰況紀錄').detail,'latest');
assert.equal(ops.length,2);
for(const opts of [{online:true},{tutorial:0},{}]){
 ctx.battleOpts=opts;ctx.game.focus=opts.online||opts.tutorial===0?null:{holder:1};
 for(const key of ['review0','review1']){
   api.act(key);assert.equal(model().entries.length,1);pick('回報問題');assert.equal(model()['?review2'],'selected')
 }
}
assert.equal(ops.length,2);
console.log('PASS review limits, side selection, replay guard, rewind preview, categories, log, tutorial, online and focus locks');
