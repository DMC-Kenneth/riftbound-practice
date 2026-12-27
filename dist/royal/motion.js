// Shared timings and placement for the illustrated and WebGL arenas.
// Never touches match state, deck data, user settings or network services.
window.royalMotionKit=(()=>{
 const samples={},windows={};
 function sample(key){
  if(document.hidden||windows[key])return;
  let first,last,longest=0,count=0;
  const tick=t=>{
   if(document.hidden||key==='arena'&&battle.hidden||key==='menu'&&!battle.hidden){
    delete windows[key];return
   }
   if(first==null)first=t;
   if(last!=null){longest=Math.max(longest,t-last);count++}
   last=t;
   if(t-first<1600){windows[key]=requestAnimationFrame(tick);return}
   samples[key]={rate:Math.round(1000*count/(t-first)),longest:Math.round(longest),
    mode:key==='arena'?(engineState==='3d'?'Godot 3D':'2D'):(document.querySelector('#sanctuary.native')?'Godot':'2D')};
   delete windows[key]
  };
  windows[key]=requestAnimationFrame(tick)
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)for(const key of Object.keys(windows)){cancelAnimationFrame(windows[key]);delete windows[key]}
 });
 function openSettings(){
  settings();
  modal.querySelector('.sheet>.stack')?.insertAdjacentHTML('afterbegin',btn(tr('動畫檢測','Motion check'),'royalMotionKit.report()'))
 }
 function report(){
  const line=(key,label)=>{
   const v=samples[key];
   return '<p>'+label+' · '+(v?v.mode+' · '+v.rate+' Hz · '+v.longest+' ms':windows[key]?tr('量度中','Measuring'):tr('尚未量度','No sample yet'))+'</p>'
  };
  sheet(tr('動畫檢測','Motion check'),line('menu',tr('主介面','Menus'))+line('arena',tr('對戰','Duel'))+
   '<p>'+tr('數值為最近 1.6 秒取樣的平均畫面回呼頻率、最長間隔。只反映瀏覽器排程，不代表實際繪製幀數。','The last 1.6 s sample shows browser frame callback rate and longest interval. This does not measure rendered FPS.')+'</p>'+
   '<small>'+tr('完成抽牌或出牌後，返回設定查看對戰數值。數據只留在本次遊戲。','Play or draw a card and return here for a duel sample. Results stay in this session.')+'</small>'+
   btn(tr('更新讀數','Refresh readings'),'royalMotionKit.report()','gold'),openSettings)
 }
 function flight(a,p,b,draw){
  const frames=[];
  for(let i=0;i<=32;i++){
   const t=i/32,u=1-t;
   const axis=k=>u*u*a[k]+2*t*u*(2*p[k]-(a[k]+b[k])*.5)+t*t*b[k];
   const lift=Math.sin(Math.PI*t);
   frames.push({transform:'translate3d('+axis('x')+'px,'+axis('y')+'px,0) translate(-50%,-50%) rotate('+(-9*u+7*lift)+'deg) scale('+(.63+lift*(draw?1.03:.64))+')'})
  }
  return frames
 }
 // Use the same 1280 x 600 space as the native flow layer. A portrait crop
 // narrows only the horizontal placement, never the logical field index.
 const colors={spell:'#cf94ff',score:'#ffdf84',damage:'#ff8355',focus:'#7af0ff',play:'#75efd9'};
 let layer,ctx,raf=0,started=0,waves=[];
 function end(){
  if(raf)cancelAnimationFrame(raf);
  layer?.remove();layer=ctx=null;raf=0;waves=[];started=0
 }
 function wave(kind,x=50,y=50){
  if(battle.hidden||document.hidden)return;
  if(engineState==='3d'&&window.royalInput){
   window.royalInput(kind,(x-50)*.32,(y-50)*.15);
   return
  }
  if(!layer){
   layer=document.createElement('canvas');layer.width=1280;layer.height=600;
   layer.className='arena-waves';layer.setAttribute('aria-hidden','true');
   ctx=layer.getContext('2d');if(!ctx){end();return}
   pieces.parentNode.append(layer)
  }
  const crop=portrait?Math.min(1,pieces.clientWidth/Math.max(1,pieces.clientHeight)*600/1280):1;
  if(waves.length>=8)waves.shift();
  waves.push({kind,x:640+(x-50)*12.8*crop,y:y*6,t:0});
  if(!raf)raf=requestAnimationFrame(render)
 }
 function render(now){
  raf=0;
  if(document.hidden||battle.hidden){end();return}
  const dt=started?Math.min(50,now-started):0;started=now;
  ctx.clearRect(0,0,1280,600);
  for(const w of waves){
   w.t+=dt;
   const f=Math.min(1,w.t/920),u=1-(1-f)**3;
   ctx.save();ctx.globalAlpha=1-f;
   if(w.kind==='turnMe'||w.kind==='turnFoe'){
    const side=w.kind==='turnMe'?1:-1;
    ctx.fillStyle=side===1?'#6dffff':'#d09cff';
    const y=300+side*(260-225*u);
    for(let i=0;i<4;i++){
     const width=560*Math.max(0,Math.min(1,f*4-i*.22));
     ctx.globalAlpha=(1-f)*(.46-i*.1);ctx.fillRect(640-width,y+side*i*5,2*width,2)
    }
    ctx.globalAlpha=1-f;
    for(let i=0;i<32;i++){
     ctx.beginPath();ctx.arc(640+Math.sin(i*2.4)*560,y+side*(i%7)*12,1.2+i%3,0,Math.PI*2);ctx.fill()
    }
   }else{
    ctx.translate(w.x,w.y);ctx.strokeStyle=colors[w.kind]||'#8cddff';
    const r=8+(w.kind==='score'?111:87)*u;
    for(let j=0;j<3;j++){
     const a=Math.PI*2*j/3+2*f;
     ctx.lineWidth=3.4;ctx.beginPath();ctx.arc(0,0,r,a,a+1.68);ctx.stroke();
     ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,r*.82,-a,-a+1.43);ctx.stroke()
    }
    ctx.lineWidth=2.3;ctx.fillStyle='#fff';
    for(let j=0;j<18;j++){
     const a=r*(.45+(j%4)*.19),b=a+(18+j%3*8)*(1-f);
     ctx.rotate(Math.PI/9);ctx.beginPath();ctx.moveTo(a,0);ctx.lineTo(b,0);ctx.stroke();
     ctx.beginPath();ctx.arc(b,0,2.5*(1-f),0,2*Math.PI);ctx.fill()
    }
   }
   ctx.restore()
  }
  waves=waves.filter(w=>w.t<920);
  if(waves.length)raf=requestAnimationFrame(render);else end()
 }
 return {sample,settings:openSettings,report,flight,wave,end}
})();
