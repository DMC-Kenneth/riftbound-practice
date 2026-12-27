const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('dist/'+f,'utf8');
const catalog=read('app.js').split('\n').filter(s=>/^const (variantUrl|ART_OVERRIDE)=/.test(s)).join('\n');
const listeners=[];
const ctx={URL,document:{baseURI:'https://example.test/dist/',addEventListener:(k,f)=>listeners.push(f)},HTMLImageElement:class{}};
ctx.window=ctx;
vm.runInNewContext([read('variants.js'),catalog,read('art-recovery.js'),
 'this.all=Object.entries(ART_VARIANTS).flatMap(([k,v])=>v.map(p=>[k,variantUrl(p.code)])).concat(Object.entries(ART_OVERRIDE))'].join('\n'),ctx);
const legends=new Set();
for(const [id,url] of ctx.all){
 const path='art/'+id+'.webp';
 if(id.startsWith('l-'))legends.add(id);
 assert(fs.statSync('dist/'+path).size>0,path);
 assert.equal(ctx.royalBaseArt(url),ctx.document.baseURI+path,id);
 const img=Object.assign(new ctx.HTMLImageElement(),{src:url,getAttribute(){return this.src},dataset:{}});
 listeners.forEach(f=>f({target:img}));
 assert.equal(img.dataset.originalPrint,url);
 assert.equal(img.src,ctx.document.baseURI+path);
 assert.equal(ctx.royalBaseArt(img.src),'')
}
assert.equal(legends.size,36);
const code='const printImages='+read('godot-ui.html').split('const printImages=')[1].split('</script>')[0];
const url=ctx.all.find(([k])=>k==='l-jinx')[1],base=ctx.royalBaseArt(url);
async function scenario(kind){
 const received=[];
 let release,notify;
 const seen=new Promise(r=>notify=r);
 const gate=new Promise(r=>release=r);
 const browser={parent:ctx,URL,Blob,btoa,setTimeout,clearTimeout,AbortController,Image:class{async decode(){if(kind==='bad')throw Error('corrupt')}},
 godotUiImage:(key,data,fallback)=>{assert.equal(key,url);received.push([data,fallback]);notify()},
 async fetch(src){
  if(src===base)return {ok:true,arrayBuffer:async()=>Buffer.from('base')};
  assert.equal(src,url);
  if(kind==='slow')await gate;
  if(kind==='offline')throw Error('offline');
  if(kind==='html')return {ok:true,arrayBuffer:async()=>Buffer.from('<html>')};
  return {ok:true,arrayBuffer:async()=>Buffer.from([137,1,2])}
 }};
 browser.window=browser;
 vm.runInNewContext(code,browser);
 const task=browser.nativeImage(url,url);
 if(kind==='slow'){await seen;release()}
 await task;
 const local=[btoa('base'),true],alternate=[Buffer.from([137,1,2]).toString('base64'),false];
 assert.deepEqual(received,kind==='slow'?[local,alternate]:[kind==='ok'?alternate:local],kind);
}
Promise.all(['ok','offline','slow','html','bad'].map(scenario)).then(()=>{
 console.log('PASS',ctx.all.length,'catalog print URLs,',legends.size,'legends and normal, slow, offline, HTML and corrupt image responses')
}).catch(e=>{console.error(e);process.exitCode=1});
