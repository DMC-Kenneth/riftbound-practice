const fs=require('fs'),vm=require('vm'),assert=require('assert');
const {execFileSync}=require('child_process');
assert.equal(fs.readFileSync('VERSION','utf8').trim(),'v1.4 beta');
assert(fs.readFileSync('legacy.html').equals(execFileSync('git',['show','755e071:index.html'],{maxBuffer:5e6})));
assert(fs.readFileSync('manifest.webmanifest').equals(execFileSync('git',['show','755e071:manifest.webmanifest'],{maxBuffer:5e6})));
assert(fs.readFileSync('sw.js','utf8').includes('riftbound-practice-v1.4-beta-arcane-royal'));
const root=fs.readFileSync('index.html','utf8');
assert(root.includes('<base href="./dist/">'));
for(const [,path] of root.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(path==='./dist/')continue;
 const url=new URL(path,'https://dmc-kenneth.github.io/riftbound-practice/dist/');
 assert(url.pathname.startsWith('/riftbound-practice/'));
 assert(fs.existsSync(decodeURIComponent(url.pathname.slice('/riftbound-practice/'.length))),path)
}
const storage=new Map();
const ctx={fs,assert,console,btoa,atob,escape,unescape,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},navigator:{},location:{protocol:'file:'},setTimeout,clearTimeout};
vm.runInNewContext(fs.readFileSync('dist/db.js','utf8')+'\n'+fs.readFileSync('dist/catalog.js','utf8')+'\n'+fs.readFileSync('dist/builder.js','utf8')+'\n'+fs.readFileSync('dist/release.js','utf8').replace(/\nimportLegacyDecks\(\);/,'')+`
let level=3,me=0,foe=1,page='home';const render=()=>{},notify=()=>{},tr=(a,b)=>a;
(async()=>{
 const d={...record(0),id:'old-test',name:'Classic deck'},newer={...record(1),id:'old-test',name:'Locally edited'};
 const original=JSON.stringify({v:1,savedAt:10,decks:[d]})
 localStorage.setItem(CLASSIC_KEYS[0],original);
 await importLegacyDecks();
 assert.equal(myDecks.length,1);assert.equal(myDecks[0].name,'Classic deck');
 assert.equal(localStorage.getItem(CLASSIC_KEYS[0]),original);
 assert.equal(mergeClassicCopies({decks:[d]},[newer]).length,0);
 await importLegacyDecks(true);
 assert.equal(myDecks.length,1);assert.equal(localStorage.getItem(CLASSIC_KEYS[0]),original);
 assert.equal(JSON.parse(localStorage.getItem(PREVIEW_STORE)).decks.length,1);
 console.log('PASS original loader + manifest unchanged; same-root asset paths; classic deck copy + duplicate protection')
})().catch(e=>{console.error(e);process.exitCode=1})
`,{...ctx,process})
