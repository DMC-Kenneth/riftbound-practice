const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert');
// Exact official Champion Deck lists by card code (Riot publications via ColleX/RiftMana).
const OFFICIAL={
 jinx:{legend:'OGN-251',main:{'OGN-030':1,'OGN-006':3,'OGN-001':2,'OGN-168':3,'OGN-008':2,'OGN-169':3,'OGN-165':2,'OGN-178':2,'OGN-003':3,'OGN-002':3,'OGN-011':1,'OGN-024':2,'OGN-180':2,'OGN-185':3,'OGN-182':3,'OGN-019':3,'OGN-036':1,'OGN-195':1},fields:['OGN-289','OGN-298','OGN-285']},
 viktor:{legend:'OGN-265',main:{'OGN-117':1,'OGN-090':2,'OGN-209':3,'OGN-213':2,'OGN-083':2,'OGN-093':2,'OGN-206':2,'OGN-094':2,'OGN-216':3,'OGN-095':2,'OGN-084':3,'OGN-208':3,'OGN-086':2,'OGN-101':2,'OGN-103':3,'OGN-222':3,'OGN-118':1,'OGN-233':1,'OGN-111':1},fields:['OGN-294','OGN-293','OGN-275']},
 lee:{legend:'OGN-257',main:{'OGN-151':1,'OGN-052':3,'OGN-136':3,'OGN-055':3,'OGN-132':3,'OGN-043':2,'OGN-128':3,'OGN-053':2,'OGN-135':2,'OGN-125':2,'OGN-137':2,'OGN-058':3,'OGN-147':3,'OGN-060':1,'OGN-142':2,'OGN-065':3,'OGN-152':1,'OGN-157':1},fields:['OGN-282','OGN-289','OGN-280']},
 rumble:{legend:'SFD-181',main:{'SFD-026':2,'SFD-089':1,'SFD-021':2,'SFD-007':3,'OGN-016':3,'SFD-065':3,'SFD-062':3,'SFD-069':3,'SFD-071':2,'OGN-083':2,'OGN-105':1,'SFD-070':2,'SFD-066':2,'SFD-076':3,'OGN-095':2,'OGN-024':3,'SFD-182':1,'SFD-019':1,'SFD-022':1},fields:['SFD-212','SFD-215','SFD-220']},
 fiora:{legend:'SFD-205',main:{'SFD-110':2,'SFD-180':1,'SFD-103':2,'SFD-156':2,'SFD-113':2,'SFD-099':2,'OGN-136':2,'SFD-093':2,'SFD-167':2,'SFD-157':2,'SFD-116':1,'SFD-097':2,'SFD-107':3,'OGN-229':2,'SFD-206':1,'SFD-106':2,'SFD-161':3,'SFD-108':3,'SFD-172':1,'SFD-095':3},fields:['SFD-213','SFD-221','SFD-218']},
 vi:{legend:'UNL-187',main:{'OGN-036':1,'UNL-030':1,'UNL-176':2,'UNL-010':2,'UNL-002':3,'UNL-156':2,'UNL-154':2,'UNL-006':2,'UNL-017':2,'UNL-188':1,'UNL-015':2,'UNL-001':1,'UNL-012':2,'UNL-008':2,'UNL-018':2,'UNL-153':2,'UNL-024':1,'SFD-009':2,'UNL-175':1,'UNL-161':2,'UNL-163':2,'UNL-026':1,'UNL-009':1,'UNL-159':1},fields:['UNL-217','UNL-215','UNL-218']},
 vex:{legend:'UNL-193',main:{'UNL-150':1,'SFD-146':1,'UNL-055':2,'UNL-036':2,'UNL-035':1,'UNL-134':2,'UNL-041':2,'UNL-042':3,'UNL-043':1,'UNL-048':2,'UNL-133':2,'UNL-126':1,'UNL-141':1,'UNL-052':1,'UNL-050':1,'UNL-194':1,'UNL-136':1,'UNL-039':2,'UNL-127':2,'UNL-038':2,'UNL-031':2,'UNL-034':2,'UNL-040':3,'UNL-047':2},fields:['UNL-207','UNL-213','UNL-214']}
};
const ctx={fs,assert,console,btoa,atob,escape,unescape,localStorage:{getItem:()=>null,setItem:()=>{}}};
vm.runInNewContext(fs.readFileSync('dist/db.js','utf8')+'\n'+fs.readFileSync('dist/catalog.js','utf8')+'\n'+fs.readFileSync('dist/builder.js','utf8')+`
let level=3,me=0,foe=1,en=false;const tr=(a,b)=>a,go=()=>{},notify=()=>{},$=()=>({value:''});
globalThis.__api={DECKS,CARDS,LEGENDS,BFS,record,validateDeck,deckMinEnv,openBuilder:typeof openBuilder!=='undefined'?openBuilder:null,getDraft:()=>draft};
`,ctx);
const {DECKS,CARDS,LEGENDS,BFS,record,validateDeck,deckMinEnv}=ctx.__api;
const byCode={};
Object.values(CARDS).forEach(c=>byCode[c.code]=c.id);
Object.entries(BFS).forEach(([id,c])=>byCode[c.code]=id);
const levels={jinx:1,viktor:1,lee:1,rumble:2,fiora:2,vi:3,vex:3};
for(const [id,off] of Object.entries(OFFICIAL)){
 const i=DECKS.findIndex(d=>d.id===id);assert(i>=0,id);
 const d=DECKS[i];assert.equal(d.official,true,id+' official flag');
 assert(d.name.includes('官方預組'),d.name);
 assert.equal(LEGENDS[d.id].code,off.legend,id+' legend');
 const expected={};for(const [code,n] of Object.entries(off.main)){assert(byCode[code],code);expected[byCode[code]]=n}
 assert.deepEqual(d.list,expected,id+' exact main list');
 assert.deepEqual(d.fields,off.fields.map(c=>byCode[c]),id+' exact battlefields');
 assert.equal(Object.values(d.list).reduce((a,b)=>a+b,0),40,id+' main 40');
 assert.equal(d.fields.length,3);assert.deepEqual(d.side||{},{}); // no side deck
 const r=record(i);
 assert.equal(Object.values(r.runes).reduce((a,b)=>a+b,0),12,id+' runes 12');
 assert.deepEqual(Object.values(r.runes).sort(),[6,6],id+' runes 6/6');
 assert.equal(d.level,levels[id],id+' env level');
 assert(CARDS[d.hero]&&CARDS[d.hero].tags.includes(LEGENDS[d.id].champ)&&d.list[d.hero]>=1,id+' chosen champion');
 // validate in its own environment (banned precon exception applies)
 // formatEnv is module-scoped; validateDeck uses current env (set3 default in catalog)
 const errs=validateDeck(r);
 assert.deepEqual(errs.filter(e=>!e.includes('唔可以用')),[],id+' validation (non-env): '+errs);
}
// Jinx banned cards kept exact, exception only for official record
const jinx=DECKS.find(d=>d.id==='jinx');
assert.equal(jinx.list.fightFlight,3);assert.equal(jinx.list.ogn182,3);assert(jinx.fields.includes('ognbf285'));
const jr=record(DECKS.indexOf(jinx));
assert(!validateDeck(jr).some(e=>e.includes('禁卡')),'official Jinx banned exception');
const copy={...jr};delete copy.official;
assert(validateDeck(copy).some(e=>e.includes('禁卡')),'custom copy loses banned exception');
console.log('PASS official precons: 7 exact lists, 40/3/12, env levels, banned exception scoped');
