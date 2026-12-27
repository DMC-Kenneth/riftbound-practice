/* Run actual startTutorial, iframe actions, rule prompts and saved progress.
   Only the DOM, animation clock, and player input are simulated. */
const fs=require('fs'),assert=require('assert/strict');
const {context:c,run}=require('./runtime-fixture.cjs');
const tut=fs.readFileSync("dist/tutorial.js","utf8");
const guardFor=require("vm").runInNewContext(tut.slice(tut.indexOf("const TUT_CATALOG="),tut.indexOf("let guideIdx="))+"guidedActions");
let finish,forceTarget,seed=3,board,errors=[],result,asked=[],responses=[],count=0;
const store=new Map();
const trace=(...a)=>{if(process.env.TRACE)console.log(...a)};
const flush=()=>new Promise(r=>setImmediate(r));
c.rngStart=()=>{let state=seed;c.Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)};c.scrollTo=()=>{};c.queueMicrotask=queueMicrotask;c.setTimeout=fn=>queueMicrotask(fn);
c.MutationObserver=class{observe(){}};
c.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
c.document.createElement=()=>({set innerHTML(s){this.textContent=s.replace(/<[^>]*>/g,'')}});
c.document.querySelector=s=>s==='.tut-rpg'?null:c.document.body;
c.parent={royalRuntime:{state:(_,g)=>board=g,ready(){},exit(){},fx(){},toast(){},sound(){},error:(_,e)=>errors.push(e),mulligan:()=>[],prompt(){}}};
c.choose=async html=>{
 if(html.includes('tut-rpg'))return 'go';
 if(html.includes('tutdone')){result=html;return new Promise(resolve=>{finish=resolve})}
 if(++count>240)throw Error('Prompt loop');
 const choices=Array.from(html.matchAll(/onclick="answer\(([^)]*)\)"/g),m=>m[1].replace(/^['"]|['"]$/g,''));
 const label=html.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
 let key=choices[0];
 if(choices.includes('counter:defy'))key='counter:defy';else if(choices.includes('pass')&&html.includes('class="focusprompt"')){key=responses.shift()||'pass'}
 else if(choices.includes('defy'))key='defy';
 else if(choices.includes('pass'))key='pass';
 else if(choices.includes('true'))key='true';
 else if(choices.includes('auto'))key='auto';
 if(forceTarget&&choices.includes('null')&&choices.includes('1')){key=forceTarget;forceTarget=null}
 trace('?',label.slice(0,42),choices,'->',key);asked.push({choices,key,label});
 if(!choices.includes(key)){errors.push('unavailable: '+key+' '+choices);return null}
 return ['true','false','null'].includes(key)||/^-?\d+$/.test(key)?JSON.parse(key):key
};
run('ask=choose;askP=async(pi,h)=>ask(h)');
for(const f of ['preparation','bridge'])run(fs.readFileSync('dist/runtime/'+f+'.js','utf8'));
async function tick(){
 await flush();run('tutCheck()');await flush();
 assert.deepEqual(errors,[]);assert.equal(run('auditState().join()'),'');
 trace(board.tutorial?.step,board.turnNo,board.phase,board.players.map(p=>p.score),board.logs.slice(0,2));
}
async function act(name,arg){
 assert(board.canAct,'cannot '+name);
 const guard=guardFor(board);if(guard){assert(guard.allow(name,arg),"blocked "+name+" step "+board.tutorial.step);if(name==="move")assert(!guard.allow(name,1-arg));if(name==="play")assert(!guard.allow(name,{id:"unrelated",choice:arg.choice}))}
 if(name==='move')assert(board.move.includes(arg),'illegal destination');
 c.royalEngine.action(name,arg);await tick()
}
async function play(id,choice='play'){
 let h=board.players[0].hand.find(x=>x.id===id);
 assert(h?.choices.some(x=>x.choice===choice),'cannot play '+id+' '+choice+' '+JSON.stringify(h));
 await act('play',{id,idx:h.idx,choice})
}
async function move(...ids){
 const dest=ids.pop();
 for(let id of ids){const u=board.players[0].units.find(u=>u.ready&&u.cardId===id&&!board.selection.includes(u.uid));assert(u,id);await act('select',u.uid)}
 await act('move',dest)
}
const base=id=>play(id,'loc:base'),end=()=>act('end');
const check=expr=>assert(run(expr),expr);
const tests=[
 async()=>{await base('stalwart');await end()},
 async()=>{const n=run('P(0).hand.length');await base('clockwork');assert.equal(run('P(0).hand.length'),n);assert(asked[0].label.includes('止靜'));await end()},
 async()=>play('ogs004','loc:base'),
 async()=>{await base('stalwart');check('!P(0).units[0].ready');await end();check('P(0).units[0].ready');await move('stalwart',0)},
 async()=>{await play('confront');await base('stalwart');check('P(0).units[0].ready');await move('stalwart',0)},
 async()=>move('stalwart',0),
 async()=>play('wielder','loc:0'),
 async()=>move('ogs009','playful',0),
 end,
 async()=>{await play('discipline');check('might(P(0).units[0])===4');await move('wielder',0)},
 async()=>move('wielder',0),
 async()=>{responses=['enGarde','pass'];await move('wielder',0)},
 async()=>{responses=['pass','discipline','pass'];await move('playful','clockwork',0)},
 async()=>{responses=['hidden:0:block','pass'];await end()},
 async()=>{await play('block','hide:0');await end()},
 async()=>{const n=run('P(0).hand.length');await play('meditation');assert.equal(run('P(0).hand.length'),n);check('P(0).hand.includes("enGarde")');await base('stalwart')},
 async()=>move('ogs009',1),
 async()=>{await play('sfd042');await act('equip',0);await move('wielder',0)},
 async()=>{await move('wielder',0);check('P(0).score===7&&P(0).hand.includes("clockwork")');await end()},
 async()=>play('meditation'),
 async()=>{
 for(let t=0;t<24&&!board.over;t++){
  for(let i=0;i<8&&!board.over;i++){
   const h=board.players[0].hand.filter(h=>h.choices.some(o=>o.choice==='loc:base')).sort((a,b)=>a.cost-b.cost)[0];
   if(!h)break;await base(h.id)
  }
  for(const bf of [0,1]){
   if(board.over||board.fields[bf].controller===0)continue;
   const ready=board.players[0].units.filter(u=>u.ready&&u.loc==='base');
   if(ready.length)await move(...ready.map(u=>u.cardId),bf)
  }
  if(!board.over)await end()
 }
 }
];
const effects=[
 'tutorial.flags.mulligan&&P(0).units.some(u=>u.cardId==="stalwart")',
 'G.turnNo===2&&P(0).units.some(u=>u.cardId==="clockwork")',
 'P(0).runes.length===5&&P(0).units[0].cardId==="ogs004"',
 ...Array(3).fill('G.bfs[0].controller===0&&P(0).score===1'),
 'P(0).score===1&&bfUnits(0,0).some(u=>u.cardId==="wielder")',
 'tutorial.flags.pair&&bfUnits(0,1).length===0',
 'P(0).score===2&&!bfUnits(0,1).length',
 'P(0).trash.includes("discipline")&&P(0).score===1',
 'tutorial.flags.passedFocus&&P(0).score===1',
 'P(0).trash.includes("enGarde")&&P(0).score===1',
 'tutorial.flags.reply&&P(1).trash.includes("enGarde")&&P(0).score===1',
 'P(0).trash.includes("block")&&!hiddenIds(P(0),0).length&&P(0).score===2',
 'P(0).trash.includes("defy")&&P(1).trash.includes("hiddenBlade")&&bfUnits(0,0).length>0',
 'P(0).trash.includes("meditation")&&!P(0).units[0].ready',
 'P(0).score===2&&G.bfs[1].controller===0',
 'unitByUid(P(0).gear[0].attached).cardId==="wielder"&&P(0).score===1',
 'P(0).score===8&&tutorial.flags.scenarioWon',
 'P(1).score===1&&P(0).mainDeck.length===2',
 'G.over&&P(0).score===8&&tutorial.flags.fullWon'
];
async function negative(i){
 if(i===9){
  const before=run('JSON.stringify([P(0).hand,P(0).runes,P(0).energyPool])');
  forceTarget='null';await play('discipline');
  assert.equal(run('JSON.stringify([P(0).hand,P(0).runes,P(0).energyPool])'),before);
  assert.equal(board.tutorial.step,0);assert(!result);
  console.log('PASS cancel and refund');return
 }
 if(i===11)await move('wielder',0);
 else if(i===12){forceTarget='2';await tests[i]()}
 else if(i===13)await end();
 else if(i===20)await tests[i]();
 else return;
 assert(result?.includes(i===20?'練習賽落敗':'請再試一次'),'failure prompt missing');
 assert(!run('tutProgress.done.includes('+i+')'));
 assert(!JSON.parse(store.get('fu-wen-zhan-chang-lian-xi:tutorial:v3')||'{"done":[]}').done.includes(i));
 result=null;asked=[];seed=3;count=0;finish(i===20?'full':'retry');await tick();
 assert.equal(board.tutorial.idx,i);assert(!result);console.log('PASS retry',i+1)
}
(async()=>{
 for(let i=0;i<tests.length;i++){
  if(process.argv[2]&&i+1!==+process.argv[2])continue;
  try{
   asked=[];responses=[];result=null;count=0;errors=[];
   if(i===20){seed=1;run('rngStart()')}if(process.argv[2])run('tutProgress.done=Array.from({length:'+i+'},(_,j)=>j)');
   run('startTutorial('+i+')');await tick();
   assert.equal(board.tutorial.idx,i);
   await negative(i);await tests[i]();await tick();check(effects[i]);
   if(i===7)assert(asked[0].label.includes("坦克優先"));
   assert(result?.includes('教學進度'),'incomplete: '+board.tutorial.step+' '+board.logs.slice(0,5));
   assert.equal(responses.length,0);
   assert(JSON.parse(store.get('fu-wen-zhan-chang-lian-xi:tutorial:v3')).done.includes(i));
   console.log('PASS',i+1,board.tutorial.lesson,board.players.map(p=>p.score),asked.length);
  }catch(e){console.error(i+1,e.message,board?.logs.slice(0,5));process.exitCode=1;break}
 }
})()
