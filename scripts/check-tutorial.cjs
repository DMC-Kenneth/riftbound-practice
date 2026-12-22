const fs=require('fs'),assert=require('assert');
const tut=fs.readFileSync('dist/tutorial.js','utf8');
const orig=fs.readFileSync('dist/runtime/original.js','utf8');
const bridge=fs.readFileSync('dist/runtime/bridge.js','utf8');
const catalog=JSON.parse(tut.match(/const TUT_CATALOG=(\[.*?\]);/s)[1]);
assert.equal(catalog.length,7,'7 chapters');
assert.equal(catalog.reduce((a,c)=>a+c.lessons.length,0),21,'21 lessons');
for(const ch of catalog)for(const lv of ch.lessons){
  assert(orig.includes(`id:"${lv.id}"`),`engine lesson ${lv.id}`);
  assert(lv.objective,`objective ${lv.id}`);
}
assert(tut.includes('fu-wen-zhan-chang-lian-xi:tutorial:v2'),'v2 progress key');
assert(tut.includes('fu-wen-zhan-chang-lian-xi:tutorial:v1'),'v1 migration key');
assert(tut.includes('guide-hl')||fs.readFileSync('dist/tutorial.css','utf8').includes('.guide-hl'),'highlight css');
assert(bridge.includes('startTutorial'),'bridge startTutorial');
assert(bridge.includes('tutorial:'),'snapshot tutorial state');
assert(!fs.readFileSync('dist/app.js','utf8').includes('原版完整教學模式'),'old split removed');
console.log('PASS tutorial catalog 7 chapters / 21 lessons unified, progress keys, guided overlay wiring');
