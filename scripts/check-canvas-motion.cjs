// Feed the actual compatibility renderer deterministic frame times. Record
// drawing commands and opacity, not cached screenshots or browser FPS.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=k=>fs.readFileSync('dist/royal/'+k,'utf8');
async function check(width,height,hz){
 let now=100,next=0,events=[],pending=new Map(),callbacks={};
 const ctx=new Proxy({
  globalAlpha:1,measureText:s=>({width:s.length*10}),
  createLinearGradient:()=>({addColorStop(){}}),
  fillText(text){events.push(['text',text,this.globalAlpha])}
 },{get:(o,k)=>o[k]??((...a)=>events.push([k,...a]))});
 const canvas={parentNode:{classList:{contains:()=>false}},getContext:()=>ctx,getBoundingClientRect:()=>({width,height})};
 const model={screen:'intro',title:'Title',enter:'Enter',backdrop:'wide',poster:'tall',titleMark:'mark',wash:'ink',covers:['a','b','c'],mineArt:'legend',tint:'ddaeff',still:false};
 const env={clearTimeout,document:{hidden:false,querySelector:()=>canvas,createElement:()=>({getContext(){return {drawImage(){},getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(152)}),putImageData:p=>{this.mask=p.data}}}}),fonts:{load:async()=>0},addEventListener:(k,f)=>callbacks[k]=f},
  root:{style:{setProperty(){}}},addEventListener:(k,f)=>callbacks[k]=f,
  Image:class{
   naturalWidth=560;naturalHeight=782;complete=true;
   get src(){return this.url}
   set src(url){this.url=url;if(url==='wide'||url==='tall'){
    const scene=JSON.parse(read('skin.json')).cast[url];
    this.naturalWidth=scene.w;this.naturalHeight=scene.h
   }}
  },devicePixelRatio:3,performance:{now:()=>now},
  ResizeObserver:class{observe(){}},royalBaseArt:()=>'',royalModel:()=>model,
  fetch:async path=>({json:async()=>JSON.parse(read(path.split('/')[1].split('?')[0]))}),
  requestAnimationFrame:fn=>{pending.set(++next,fn);return next}
 };
 env.window=env;
 await vm.runInNewContext(read('render.js'),env);
 const frame=(time=1000/hz)=>{
  now+=time;events=[];
  const tick=[...pending.values()];pending.clear();tick.forEach(f=>f(now));
  assert(pending.size<=1,'multiple ambient loops');return events
 };
 const alpha=()=>events.find(e=>e[0]==='text'&&e[1]==='Enter')[2];
 frame(0);assert.equal(alpha(),1);
 const intro=events.filter(e=>e[0]==='drawImage');
 assert.equal(intro[0][1].src,width>height?'wide':'tall');
 const mask=intro.find(e=>e[1].mask)?.[1].mask;assert(mask&&mask[3]===0&&mask.some((v,i)=>i%4===3&&v>210));
 assert.equal(intro.at(-1)[1].src,'mark');
 const center=()=>events.find(e=>e[0]==='translate').slice(1);
 const strokes=()=>events.filter(e=>e[0]==='lineTo');
 const first=strokes(),startOrb=center();
 assert(first.length>200);
 const opening=events.find(e=>e[0]==='drawImage').at(-1);
 frame(1870);assert(alpha()<.31);assert.notEqual(opening,events.find(e=>e[0]==='drawImage').at(-1));
 assert.notDeepEqual(strokes(),first);assert.notDeepEqual(center(),startOrb);
 const altitude=[];
 for(let sample=0;sample<32;sample++){
  frame(301);
  const traces=strokes();assert.equal(traces.length,first.length);
  assert(traces.every(e=>Number.isFinite(e[1])&&Number.isFinite(e[2])));
  assert(!events.some(e=>e[0]==='arc'&&e[3]===1.65),'old glints still active');
  const [x,y]=center();
  const tile=events.find(e=>e[0]==='drawImage'&&e[1].src===intro[0][1].src&&x>=e[6]&&x<e[6]+e[8]);
  const [ox,oy,r]=JSON.parse(read('skin.json')).cast[tile[1].src].orb;
  assert(Math.abs(tile[2]+(x-tile[6])*tile[4]/tile[8]-ox)<.01);
  const lift=(oy-tile[3]-(y-tile[7])*tile[5]/tile[9])/r;
  assert(lift>.07&&lift<.93);altitude.push(lift);
  const images=events.filter(e=>e[0]==='drawImage'&&e[1].src===intro[0][1].src);
  assert.equal(images.length,width/height>2.01?3:1);
  const end=images.at(-1);
  assert(images[0][6]<=0&&images[0][7]<=0);
  assert(end[6]+end[8]>=(width>height?768:390)&&end[7]+end[9]>=(width>height?768:390)*height/width);
 }
 assert(Math.max(...altitude)-Math.min(...altitude)>.8);
 const go=screen=>env.royalCanvas.update({...model,screen,active:screen,decks:[],fields:[]});
 function testTransition(screen,duration,iris){
  go(screen);frame(20);let elapsed=0,ring=false;
  while(env.royalCanvas.inFlight()&&elapsed<1500){
   const cmds=frame();elapsed+=1000/hz;
   ring ||=cmds.some(e=>e[0]==='fill'&&e[1]==='evenodd')
  }
  assert.equal(ring,iris,screen);assert(Math.abs(elapsed-duration)<1000/hz+1,screen+' '+elapsed)
 }
 testTransition('home',625,true);
 const hand=()=>events.find(e=>e[0]==='translate'&&e[1]===(width>height?240:195));
 frame(50);const y=hand()[2],spark=events.filter(e=>e[0]==='arc').at(-1);
 frame(650);assert.notEqual(hand()[2],y);assert.notDeepEqual(spark,events.filter(e=>e[0]==='arc').at(-1));
 env.document.hidden=true;frame(90);assert.equal(pending.size,0);
 env.document.hidden=false;callbacks.visibilitychange();callbacks.pageshow();assert.equal(pending.size,1);frame(40);
 testTransition('play',378,false);testTransition('decks',378,false);testTransition('home',625,true);
}
(async()=>{
 for(const hz of [30,60,120])for(const [w,h] of [[390,844],[844,390],[1440,900]])await check(w,h,hz);
 console.log('PASS animated silhouettes and floating orb, camera coverage and fade, particles, floating cards, home-only iris and resume in nine simulated display profiles')
})().catch(e=>{console.error(e);process.exitCode=1});
