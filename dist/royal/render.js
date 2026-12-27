/* Lightweight Canvas2D compatibility backend for the exported Godot scene data. */
(async()=>{
const canvas=document.querySelector('#sanctuary-preview'),c=canvas.getContext('2d'),shell=canvas.parentNode;
const [layouts,skin]=await Promise.all(['layout','skin'].map(k=>fetch('royal/'+k+'.json?rev='+'v20a').then(r=>r.json())));
const cache=new Map();let motion=true;
let centerLesson=false;
let W=390,wide=false,saved=null,H=844,scale=1,m,hits=[],scroll=0,limit=0,listRect=null,down=null,raf=0,origin=0;
function refresh(){if(!raf)raf=requestAnimationFrame(paint)}
// Request one frame at a time, also on 30 Hz power-saving displays.
let lastAmbient=-Infinity;
function ambient(now){
 if(document.hidden||raf)return;
 lastAmbient=now;
 function tick(t){
  if(t-lastAmbient>=15.8||document.hidden){raf=0;if(!document.hidden)paint(t)}
  else raf=requestAnimationFrame(tick)
 }
 raf=requestAnimationFrame(tick)
}
function resize(){const rect=canvas.getBoundingClientRect();if(!rect.width)return;wide=rect.width>rect.height;W=wide?768:390;H=W*rect.height/rect.width;scale=rect.width/W;const d=Math.min(2.5,devicePixelRatio||1,Math.sqrt(2200000/(rect.width*rect.height)));const px=Math.round(rect.width*d),py=Math.round(rect.height*d);if(px!==canvas.width)canvas.width=px;if(py!==canvas.height)canvas.height=py;c.setTransform(canvas.width/W,0,0,canvas.width/W,0,0);refresh()}
new ResizeObserver(resize).observe(canvas);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
window.addEventListener('pageshow',resize);
const baseShown=new Set();
function img(src,fallback){
 const local=window.royalBaseArt(src);
 fallback=local||fallback;
 if(!src)return;
 let i=cache.get(src);
 if(!i){i=new Image();i.onload=()=>{
  if(i.src===src)baseShown.delete(src);
  if(src.endsWith('#field')&&i.naturalHeight>i.naturalWidth){
   const v=document.createElement('canvas');v.width=v.naturalWidth=i.naturalHeight;v.height=v.naturalHeight=i.naturalWidth;
   const g=v.getContext('2d');g.translate(0,v.height);g.rotate(-Math.PI/2);g.drawImage(i,0,0);cache.set(src,v)
  }
  refresh()
 };
 i.onerror=()=>{if(fallback&&fallback!==src){baseShown.add(src);i.onerror=null;i.src=fallback}};
 i.src=src;cache.set(src,i);if(cache.size>90)cache.delete(cache.keys().next().value)}
 if(i.complete&&i.naturalWidth)return i;
 if(local&&local!==src){
  baseShown.add(src);
  return img(local)
 }
}
function art(src,x,y,w,h,type,backup){
 const a=img(src,backup);if(!a)return;
 let iw=a.naturalWidth,ih=a.naturalHeight;
 c.save();if(type==='avatar'||type==='brand'){c.beginPath();c.arc(x+w/2,y+h/2,w/2-1,0,7);c.clip()}
 if(type==='face'||type==='avatar'){iw*=.68;ih=iw*h/w;c.drawImage(a,a.naturalWidth*.16,Math.max(.06*a.naturalHeight,a.naturalHeight*(skin.focus[src.split('/l-').pop().split('.')[0]]||.29)-ih/2),iw,ih,x,y,w,h)}
 else if(type==='card'||type==='field'||type==='mark'){const k=Math.min(w/iw,h/ih);c.drawImage(a,x+(w-iw*k)/2,y+(h-ih*k)/2,iw*k,ih*k)}
 else{let k=Math.max(w/iw,h/ih);c.drawImage(a,(iw-w/k)*.5,(ih-h/k)*.35,w/k,h/k,x,y,w,h)}
 c.restore();
 if(type==='avatar'){c.strokeStyle='#efc27b';c.lineWidth=1.6;c.beginPath();c.arc(x+w/2,y+h/2,w/2,0,7);c.stroke()}
}
function grad(x,y,w,h,stops){let g=c.createLinearGradient(x,y,x+w,y+h);for(const [i,v] of stops)g.addColorStop(i,v);return g}
function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function panel(x,y,w,h,style){
 if(style==='empty')return;
 if(['current','locked','script'].includes(style)){
  const speech=style==='script',active=style==='current',edge=active||speech?'#f6d599':'#35475e';
  fill(x,y,w,h,grad(x,y,w,0,[[0,speech?'#07172bf7':active?'#1d4158':'#0d1e31'],[1,speech?'#071325fc':active?'#0d2039':'#081828']]));
  fill(x,y,w,1.2,edge);fill(x,y+h-1,w,.85,'#3d5166');
  if(active)fill(x,y,3,h,edge);
  if(speech)fill(x+18,y+44,76,.85,edge);return
 }
 if(style==='mist')return fill(x,y,w,h,grad(x,y,w,0,[[0,'#0a1c3000'],[.57,'#0a1c3011'],[1,'#0d2137']]));
 if(style==='nav'){fill(x,y,w,h,'#06101f');fill(x,y,w,1,'#88764e');return}
 const gold=style==='gold',sel=style==='selected',deck=style==='deck';
 if(sel){fill(x,y,w,h,grad(x,y,0,h,[[0,'#1e3044fa'],[1,'#29456244']]));fill(x+3,y,w-6,1.6,'#eac27e');return}
 if(!gold){
  fill(x,y,w,h,deck?grad(x,y,w,0,[[0,'#101d2df2'],[1,'#0a1523ed']]):style==='veil'?'#081422ba':'#112135d9');
  const ink=(deck||style==='veil')&&img(m.wash);
  if(ink){c.save();c.globalAlpha*=w<200&&h>53?.42:listRect&&x>=listRect[2]&&x<listRect[3]?.82:1;c.drawImage(ink,x,y,w,h);c.restore()}
  fill(x,y,w,.85,deck?'#ddca92a9':'#99bad65e');fill(x,y+h-1,w,.75,'#7799bd68');fill(x,y,27,1.4,deck?'#f2da9b':'#b5d2ecac');return
 }
 const edge=5;
 function shape(p){c.beginPath();c.moveTo(x+p+edge,y+p);c.lineTo(x+w-p-edge,y+p);c.lineTo(x+w-p,y+p+edge);c.lineTo(x+w-p,y+h-p-edge);c.lineTo(x+w-p-edge,y+h-p);c.lineTo(x+p+edge,y+h-p);c.lineTo(x+p,y+h-p-edge);c.lineTo(x+p,y+p+edge);c.closePath()}
 shape(.6);
 c.fillStyle=grad(0,y,0,h,[[0,'#fff3cb'],[1,'#d1a463']]);c.fill();c.strokeStyle='#ffeab4';c.lineWidth=1;c.stroke();
 shape(4);c.strokeStyle='#865f36b9';c.stroke();for(const u of [x+23,x+w-23]){c.save();c.translate(u,y+h/2);c.rotate(.7854);c.strokeRect(-4,-4,8,8);fill(-2,-2,4,4,'#83531b');c.restore()}
}
function text(str,x,y,w,h,style){
 let [sz,col,align,serif]=skin.type[style]||skin.type.body;
 if(!wide)sz=({title:37,heading:24,cta:18,player:16,edition:18,name:17,set:15,tab:14,center:15})[style]||sz;let s=String(str??'');if(!s)return;
 c.save();if(['title','brand','player','dawn','overture','enter'].includes(style)){c.shadowColor='#010613';c.shadowBlur=9;c.shadowOffsetY=2}
 const font=()=>c.font=sz+'px '+(serif?'RSerif, Georgia, serif':'RSans, sans-serif');font();
 while(c.measureText(s).width>w&&sz>Math.max(12,skin.type[style][0]*.69)){sz--;font()}
 if(c.measureText(s).width>w){while(s.length>1&&c.measureText(s+'…').width>w)s=s.slice(0,-1);s+='…'}
 c.textBaseline='middle';c.textAlign=['left','center','right'][align];c.fillStyle='#'+col;c.fillText(s,x+align*w/2,y+h/2);c.restore()
}
function icon(k,x,y,w,style){
 c.save();c.translate(x,y);c.scale(w/24,w/24);c.strokeStyle='#'+skin.colors[style];c.lineCap='round';c.lineJoin='round';c.lineWidth=1.6;
 for(let a of skin.icons[k]||[]){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}c.restore()
}
function paragraphLines(row){return (wide?row.wideLines:row.lines)||[row.label]}
function rowHeight(row){
 if(row.kind==='textblock')return 12+21*paragraphLines(row).length;
 if(row.kind==='subheading')return 42;
 return row.kind==='illustration'?268:69
}
function draw(layout,d,ox=0,oy=0){
 for(let [kind,x,y,w,h,key,style,action] of layouts[layout]){
 if(wide&&m.duelDialog&&['option','textblock','subheading','runeLine','quantity','metrics'].includes(layout)){
  const extra=listRect[3]-listRect[2]-366;
  if(layout==='metrics'){if(x<186)x-=extra/2;w+=extra/2}
  else if(layout==='quantity'&&x>=182)x+=extra/2;
  else{x-=extra/2;if(kind!=='art')w+=extra;else if(layout==='runeLine')x+=extra*(x+extra/2-12)/(28.5*11)}
 }
 x+=ox;y+=oy;if(y<0&&['home','review','dialog','decks','online','learn','play','queue','builder','panel','gate','story','mull','viewer','editor'].includes(layout.replace('wide_','')))y+=H;
 if(action==='passFocus'&&!m.passLabel)continue;
 if(action==='storySkip'&&!d.skip)continue;
 if(action==='studyBack'&&!d.section){if(kind==='icon')continue;x-=27}
 if(layout==='chapter'&&kind==='icon'){
  if(d.locked){key='lock';style='off'}else if(d.complete)key='check'
 }
 if(layout==='reviewRow'&&kind==='icon'&&d.blocked)continue;
 if(action==='reviewBack'&&!m.nested)continue;
 if(key==='topic'&&!m.nested){x-=31;w+=31}
 if(kind==='list'&&m.passLabel)h=-80;
 if(layout==='wide_dialog'){
   if(action==='passFocus')y+=dialogY+dialogH-H;else y+=dialogY+8;
   if(kind==='list')h=dialogY+dialogH-H-(m.passLabel?65:8)
 }
 if(layout==='panel'&&!m.passLabel&&m.entries.length<=9)y+=Math.max(0,(H-84-m.entries.reduce((sum,e)=>sum+rowHeight(e),0))*.44);
 if(layout==='wide_panel'&&key==='panelArt'&&d[key]?.endsWith('#field')){x=20;y=136;w=322;h=207}
 if(key==='panelArt'&&!d[key])key='brand';
 if(action==='dismissPanel'&&!m.canClose)continue;
 if(layout==='option'&&kind==='copy'){if(d.image){x+=46;w-=46}if(d.blocked&&!d.info)style='disabled';else if(d['?color']==='gold')style='panelGold'}
 if(layout==='play'&&H<792){
  if(key==='rules'||key==='fieldsLabel')continue;
  if(action.startsWith('field')){
   const shrink=Math.max(0,Math.min(55,727-H));
   if(kind==='art'){y=457;h-=shrink}else y=539-shrink;
  }
 }
 if(style.startsWith('?'))style=d[style]||'dark';
 if(style.startsWith('$'))style=m.active===style.slice(1)?'active':'off';
 if(sliding&&navPhase<1&&d===m&&style!=='nav'&&!action.startsWith('go.')){
  const lower=kind==='list'||y+h/2>H*.56;
  const p=Math.max(0,(navPhase-(lower?.12:0))/(lower?.88:1)),v=(1-p)**2*(1-2.5*p);
  if(lower)y+=47*v;else x+=(x+w/2<W/2?-57:57)*v
 }
 if(action&&!d.blocked&&!(action==='reset'&&!d.reset)){let e=kind==='icon'?(44-w)/2:0;hits.push([x-e,y-e,w+2*e,h+2*e,action,d.id,['card','compact','chapter','deckrow','friend','option','reviewRow','illustration','quantity'].includes(layout)])}
 if(layout==='subheading')h=34;
 if(layout==='textblock'||kind==='speech'){
   const speech=kind==='speech',size=speech?d.voiceSize||17:14;
   const parts=speech?d.speechLines||[d[key]]:paragraphLines(d);
   c.font=size+'px RSans';c.textAlign='left';c.textBaseline='middle';c.fillStyle='#'+skin.type[style][1];
   parts.forEach((l,i)=>c.fillText(l,x,y+13+i*(speech?size+6:21),w))
 }else if(kind==='copy'){
   let size=style==='sub'?13:wide&&m.duelDialog?14:15,words=String(d[key]||'');
   if(layout==='option'&&baseShown.has(d.image))words+=m.en?'  ·  Base art shown':'  ·  暫顯基本版';c.font=size+'px RSans';
   if(c.measureText(words).width>w*1.86)size=12;
   c.font=size+(style==='panelGold'?'px RSerif':'px RSans');let parts=[],line='';
   for(let ch of words){if(ch==='\n'){parts.push(line);line='';continue}if(c.measureText(line+ch).width>w){parts.push(line);line=''}line+=ch}
   parts.push(line);c.textAlign=style==='panelGold'?'center':'left';c.textBaseline='middle';c.fillStyle='#'+skin.type[style][1];
   parts.forEach((l,i)=>c.fillText(l,x+(style==='panelGold'?w/2:0),y+h/2+(i-(parts.length-1)/2)*(size+3)))
 }
 if(kind==='input')editField(x,y,w,h);
 if(kind==='tile')panel(x,y,w,h,style);
 if(kind==='text')text(d[key],x,y,w,h,style);
 if(kind==='icon')icon(key,x,y,w,style);
 if(kind==='art')art(d[key],x,y,w,h,style,d.fallback);
 if(kind==='bar'){fill(x,y,w,h,'#32425a');fill(x,y,w*d[key],h,'#75e6e3')}
 if(kind==='list'){
  const a=d[key]||[],cols=style==='card'?(m.compact?4:3)+(wide?1:0):1,gap=({card:m.compact?194:231,friend:67,chapter:89,deckrow:108})[style],vh=style==='chapter'?Math.max(1,Math.floor((H+h-y+12)/89))*89-12:m.screen==='review'?Math.floor((H+h-y+6)/69)*69-6:H+h-y;
  const opts=style==='option';
  limit=Math.max(0,(opts?a.reduce((n,row)=>n+rowHeight(row),m.screen==='review'?-6:0):Math.ceil(a.length/cols)*gap-(style==='chapter'?12:0))-vh);
  if(style==='chapter'&&centerLesson){scroll=Math.max(0,(m.studyIndex||0)-1)*89;centerLesson=false}
  if(limit<.5)limit=0;scroll=Math.max(0,Math.min(scroll,limit));listRect=[y,y+vh,x,x+w];
  c.save();c.beginPath();c.rect(x,y,w,vh);c.clip();
  if(opts){let top=y-scroll;for(const row of a){let rh=rowHeight(row);if(top+rh>y&&top<y+vh)draw(row.kind||'option',row,x+(w-366)/2,top);top+=rh}
   if(limit){const thumb=Math.max(22,vh*vh/(vh+limit));fill(x+w-4,y+(vh-thumb)*scroll/limit,3,thumb,'#e2bf83')}
   c.restore();continue}
  if(style==='chapter'&&limit){
    const thumb=vh*vh/(vh+limit);fill(x+w-2,y+(vh-thumb)*scroll/limit,2,thumb,'#e2bf83')
  }
  if(!a.length)text(m.empty,x,y+10,w,55,'smallcenter');
  for(let i=0;i<a.length;i++){const top=y+Math.floor(i/cols)*gap-scroll;if(top+gap<=y||top>=y+vh)continue;draw(style==="card"&&m.compact?'compact':style,a[i],x+i%cols*w/cols,top)}c.restore()
 }
 }
}
// Non-WebGL devices consume the same scene keys and send the same result data.
const previous=document.createElement('canvas');previous.width=0;
// Use presented frames as the clock. A cold cache, renderer swap or WebKit stall
// may delay the first paint, and must never consume the entire animation.
const CLOSE_AT=.36,NAV_MS=625;
let sliding=false,openedAt=0;
let navPhase=1,lastFrame=null;
function advance(now){
 if(navPhase===1)return;
 if(lastFrame!==null)navPhase=Math.min(1,navPhase+Math.min(50,Math.max(0,now-lastFrame))/(sliding?378:NAV_MS));
 lastFrame=now;
}
let navigating=false,dialogY=0,dialogH=0;
let field=null,peek='',tilt=[0,0],elapsed=0,transition=0,dir=1;
let dealId=-1,stage='',picks=[],began=0,sending=false,submitted=false,warnUntil=0;
function prepare(data){
 motion=!data.still;
 const changing=data.screen!==m?.screen||m.key!==data.key;
 if(data.screen==='learn'&&(data.scrollKey!==m?.scrollKey||m?.screen==='story'))centerLesson=true;
 if(changing||data.level!==m?.level||data.scrollKey!==m?.scrollKey){
  const nav=['intro','home','play','queue','decks','builder','learn','online'];
  const crossing=(changing||data.screen==='learn'&&data.scrollKey!==m?.scrollKey)&&nav.includes(data.screen)&&nav.includes(m?.screen)&&!shell.classList.contains('native');
  navigating=crossing&&data.screen==='home';
  sliding=crossing&&!navigating;
  navPhase=crossing?0:1;lastFrame=null;
  if(navigating){
   previous.width=canvas.width;previous.height=canvas.height;previous.getContext('2d').drawImage(canvas,0,0)
  }
  dir=nav.indexOf(data.screen)>nav.indexOf(m?.screen)?1:-1;
  transition=motion&&!['viewer','editor','mull'].includes(data.screen)?performance.now():0
 }
 if(data.screen==='intro'&&changing){
  openedAt=performance.now()-(data.openingEpoch?Math.max(0,Date.now()-data.openingEpoch*1000):0);img(data.titleMark);img(data.homeBackdrop);img(data.wash);data.covers.forEach(url=>img(url))
 }
 if(changing){
  if(data.screen==='panel')for(const row of data.entries||[]){
   if(baseShown.has(row.image))cache.delete(row.image)
  }
  field?.remove();field=null;tilt=[0,0];peek='';down=null;peeking=false;clearTimeout(longTimer);
 }
 if(data.screen==='mull'&&(dealId!==data.deal||stage!==data.stage)){
  if(dealId!==data.deal){dealId=data.deal;picks=[];warnUntil=0}
  stage=data.stage;began=performance.now();sending=false;submitted=false;
  if(stage==='return')picks=[]
 }
}
function editField(x,y,w,h){
 if(!field){
  field=document.createElement(m.multi?'textarea':'input');
  field.className='ime-entry';field.setAttribute('aria-label',m.caption);
  if(m.range){field.type='range';[field.min,field.max,field.step]=m.range}
  if(m.max)field.maxLength=m.max;
  field.readOnly=m.read;field.value=m.value;
  field.oninput=refresh;
  field.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!m.multi){e.preventDefault();royalDispatch('editorApply',field.value)}};
  shell.append(field);if(!m.range){field.focus({preventScroll:true});if(!m.multi)field.select()}
 }
 if(m.range){text(field.value+'%',x,y,w,44,'edition');y+=53;h=50}
 else if(!m.multi){y+=28;h=60}
 Object.assign(field.style,{left:x*scale+'px',top:y*scale+'px',width:w*scale+'px',height:h*scale+'px',fontSize:Math.max(16,17*scale)+'px'})
}
function hand(now){
 const t=Math.max(0,now-began),fly=stage==='return',delay=m.changed?430:40;
 const n=m.cards.length,h=wide?Math.min((H-174)*.88,203):Math.min(180,(H-230)*.46),step=Math.min(h*.69,(W-44-h*.714)/Math.max(n-1,1));
 const smooth=f=>f<0?0:f>1?1:f*f*(3-2*f);
 if(sending&&!submitted&&(!motion||t>260)){
  submitted=true;royalDispatch('acceptOpening',JSON.stringify({deal:dealId,picks}))
 }
 if(fly&&!submitted&&(!motion||t>(m.changed?1130:670))){submitted=true;royalDispatch('completeOpening',String(dealId))}
 const out=fly?smooth((t-delay)/600):0;
 c.clearRect(0,0,W,H);fill(0,0,W,H,'rgba(3,9,23,'+.78*(1-out)+')');
 m.count=picks.length+' / 2';m.confirm=fly?m.ready:stage!=='deal'||sending?m.pending:now<warnUntil?m.limit:[m.keep,m.one,m.two][picks.length];
 for(let i=0;i<n;i++){
  let item=m.cards[i],d=i-(n-1)*.5,marked=picks.includes(i),x=W/2+d*step,y=H*(wide?.505:.49)+Math.abs(d)*9+(marked?9:0),length=h*(marked?.94:1),angle=d*.071;
  if(motion){
   const u=fly?smooth((t-delay-i*38)/460):!sending&&stage==='deal'?Math.pow(1-Math.max(0,Math.min(1,(t-i*35)/430)),3):0;
   if(fly&&i>=n-m.changed){let a=Math.pow(1-Math.min(1,t/390),3);y-=120*a;length*=1-.36*a}
   x+=(W*item.x-x)*u;y+=(H*item.y-y)*u;angle*=1-u;length+=(H*item.h-length)*u;
   if(marked&&(sending||stage==='wait')){let a=stage==='wait'?1:smooth(t/260);if(a===1)continue;x+=(W*.14-x)*a;y+=(H*.74-y)*a;length*=1-.99*a}
  }
  const w=length*.714;
  c.save();c.translate(x,y);c.rotate(angle);c.shadowColor='#000';c.shadowBlur=16;fill(-w/2-2,-length/2-2,w+4,length+4,marked?'#a6b6ca':'#fce1a6');c.shadowBlur=0;
  const filtered='filter' in c;
  if(marked&&filtered)c.filter='grayscale(1) brightness(0.61)';
  art(item.art,-w/2,-length/2,w,length,'card',item.fallback);
  if(filtered)c.filter='none';
  if(marked&&!filtered){
   c.save();c.globalCompositeOperation='saturation';fill(-w/2,-length/2,w,length,'#888');c.restore();
   fill(-w/2,-length/2,w,length,'#06081768')
  }
  if(marked){let tx=wide?-33:-w/2+3,tw=wide?66:59;panel(tx,-15,tw,30,'deck');text(m.replace,tx,-15,tw,30,'smallcenter')}
  c.restore();if(stage==='deal'&&!sending)hits.push([x-w/2,y-length/2,w,length,'mullPick',i])
 }
 if(out<.08)draw(wide?'wide_mull':'mull',m);
 if(t<1550||now<warnUntil+100)refresh()
}
function showCard(src,foil){
 fill(0,0,W,H,'#030717ed');
 const a=img(src);if(!a)return;
 const k=Math.min((W-28)/a.naturalWidth,(H-(foil?92:38))/a.naturalHeight),w=a.naturalWidth*k,h=a.naturalHeight*k;
 c.save();c.translate(W/2,H/2-(foil?6:0));
 if(foil){c.rotate(tilt[0]*.056);c.scale(1-.052*Math.abs(tilt[0]),1-.04*Math.abs(tilt[1]))}
 art(src,-w/2,-h/2,w,h,'card');
 if(foil){
  const x=tilt[0]*w*.4,y=tilt[1]*h*.4;
  c.globalCompositeOperation='screen';c.globalAlpha=down?.56:.12;
  fill(-w/2,-h/2,w,h,grad(x-w*.42,y-h*.15,w*.84,h*.3,[[0,'#11283000'],[.27,'#59bfff55'],[.48,'#fff4bdc9'],[.65,'#dc79ff77'],[1,'#8859ff00']]))
 }
 c.restore()
}
function route(key,id){
 if(key==='editorClear'){if(m.read)field.select();else field.value=m.range?m.range[0]:'';field.focus();refresh();return}
 if(key==='editorApply')return royalDispatch(key,field.value);
 if(key==='mullPick'||key==='mullOk'){
  if(stage!=='deal'||sending)return;
  warnUntil=0;
  if(key==='mullOk'){sending=true;began=performance.now()}
  else if(picks.includes(id))picks=picks.filter(i=>i!==id);
  else if(picks.length<2)picks.push(id);else warnUntil=performance.now()+1200;
  refresh();return
 }
 royalDispatch(key,id)
}

// Follow the same root-pinned chains as the native scene, in artwork units.
const rigGeometry=new Map();
function contours(spec){
 if(!rigGeometry.has(spec))rigGeometry.set(spec,spec.shapes.map(([color,...parts])=>{
  const pts=[];
  for(const a of parts){
   if(a.length===2){pts.push(a);continue}
   const q=pts.at(-1);
   for(let j=1;j<=8;j++){
    const f=j/8,v=1-f;
    pts.push([0,1].map(n=>v*v*v*q[n]+3*v*v*f*a[n]+3*v*f*f*a[n+2]+f*f*f*a[n+4]))
   }
  }
  return {color:'#'+color,pts:pts.map(([x,y])=>[x-spec.pin[0],y-spec.pin[1]])}
 }));
 return rigGeometry.get(spec)
}
function flutter(spec,anchor,project,t,unit){
 const root=project(anchor),step=spec.length/16,dx=[0],dy=[0];
 for(let i=0;i<16;i++){
  const time=t-spec.delay-.88*(i+.5)/16;
  const bend=spec.flex*(.85*Math.sin(2.54*time)+.38*Math.sin(4.43*time+.7)+.28*Math.sin(1.21*time));
  const depth=.13*Math.sin(2.54*time+.88);
  dx.push(dx[i]+step*(1-Math.cos(bend)*Math.cos(depth)));
  dy.push(dy[i]+step*Math.sin(bend))
 }
 const shapes=contours(spec);
 for(const shape of shapes){
  c.beginPath();let start=true;
  for(const [x,y] of shape.pts){
   const f=Math.min(16,Math.max(0,-x/step)),k=Math.min(15,Math.floor(f)),u=f-k;
   const a=root.x+(x+dx[k]*(1-u)+dx[k+1]*u)*unit*anchor[2];
   const b=root.y+(y+dy[k]*(1-u)+dy[k+1]*u)*unit*anchor[3];
   if(start)c.moveTo(a,b);else c.lineTo(a,b);
   start=false
  }
  c.closePath();c.fillStyle=shape.color;c.fill();
  if(shape===shapes[0]){c.strokeStyle='#76bde277';c.lineWidth=Math.max(.55,unit);c.stroke()}
 }
}
function floatingBall([x,y,size],project,t,unit){
 const lift=.5-.5*Math.cos(2.26*t);
 const pos=project([x,y-size*(.08+.84*lift)]),r=size*unit;
 c.save();c.translate(pos.x,pos.y);c.rotate(.1*Math.sin(1.4*t));
 const ink='#03152b';
 c.fillStyle=ink;
 for(let i=0;i<7;i++){
  c.beginPath();c.moveTo(-.135*r,-.93*r);c.lineTo(0,-1.28*r);c.lineTo(.135*r,-.93*r);c.fill();
  c.rotate(Math.PI*2/7)
 }
 for(const [radius,color] of [[r+unit*1.4,'#83c9ee'],[r,ink]]){
  c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 c.strokeStyle='#123657';c.lineWidth=r*.085;c.beginPath();c.arc(0,0,.87*r,3.44,5.34);c.stroke();
 c.fillStyle=ink;c.fillRect(-r*1.17,-r*.095,r*2.34,r*.19);
 c.fillStyle='#28567c';c.fillRect(-r*1.11,-r*.12,r*2.22,Math.max(.45,r*.06));
 c.restore()
}
// Cache a luminance matte at low resolution, keeping the black silhouettes intact.
const lightMaps=new WeakMap();
function backlight(image,wide){
 if(lightMaps.has(image))return lightMaps.get(image);
 const map=document.createElement('canvas'),w=map.width=wide?448:240,h=map.height=wide?252:468;
 const g=map.getContext('2d');if(!g)return;g.drawImage(image,0,0,w,h);
 const pixels=g.getImageData(0,0,w,h),p=pixels?.data;
 if(!p)return;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  const u=(x/w-.5)/(wide?.425:.565),v=(y/h-(wide?.61:.66))/(wide?.329:.189);
  const beam=Math.max(0,1-u*u-v*v)*Math.max(0,Math.min(1,(p[i+1]-42)/78));
  p[i]=188;p[i+1]=245;p[i+2]=255;p[i+3]=beam*239
 }
 g.putImageData(pixels,0,0);lightMaps.set(image,map);return map
}
function paintTitle(image,t){
 const scene=wide?skin.cast.wide:skin.cast.tall;
 const lead=Math.exp(-t*1.08),z=.049+.022*Math.sin(.56*t-.7)+.068*lead;
 const w=W*(1+z),h=H*(1+z),x=W*(.011*Math.sin(.49*t)-z*.5),y=H*(.004*Math.cos(.59*t)-.84*z);
 const iw=image.naturalWidth,ih=image.naturalHeight,scale=Math.max(w/iw,h/ih);
 const stretch=wide&&w>2.01*h,margin=stretch?.5-.36*2.01*h/w:0;
 const sw=stretch?iw:w/scale,sh=stretch?iw/2.01:h/scale,left=(iw-sw)*.5,top=(ih-sh)*(wide?.92:.7);
 if(stretch){
  const xs=[0,margin,1-margin,1],us=[0,.14,.86,1];
  for(let i=0;i<3;i++)c.drawImage(image,iw*us[i],top,iw*(us[i+1]-us[i]),sh,x+xs[i]*w,y,(xs[i+1]-xs[i])*w,h)
 }else c.drawImage(image,left,top,sw,sh,x,y,w,h);
 const light=backlight(image,wide);
 if(light){
  c.save();c.globalAlpha=.61+.17*Math.sin(t*1.46-.65);
  if(stretch){
   const xs=[0,margin,1-margin,1],us=[0,.14,.86,1];
   for(let j=0;j<3;j++)c.drawImage(light,light.width*us[j],top*light.height/ih,light.width*(us[j+1]-us[j]),sh*light.height/ih,x+xs[j]*w,y,(xs[j+1]-xs[j])*w,h)
  }else c.drawImage(light,left*light.width/iw,top*light.height/ih,sw*light.width/iw,sh*light.height/ih,x,y,w,h);
  c.restore()
 }
 const project=([px,py])=>{
  let u=px/scene.w;
  if(stretch){
   const side=Math.min(u,1-u),s=side<.14?side*margin/.14:margin+(side-.14)*(.5-margin)/.36;
   u=u<=.5?s:1-s
  }
  return {x:x+(u*iw-left)*w/sw,y:y+(py/scene.h*ih-top)*h/sh}
 };
 c.save();c.lineJoin='round';
 const unit=h*ih/(scene.h*sh);
 for(const [key,spec] of Object.entries(skin.cast.rigs))flutter(spec,scene[key],project,t,unit);
 floatingBall(scene.orb,project,t,unit);
 c.restore()
}

function overture(now){
 const t=Math.max(0,(now-openedAt)/1000),cy=H*(wide?.145:.223),y=wide?H-Math.max(39,H*.108):H*.865,pulse=Math.cos(1.68*t);
 c.clearRect(0,0,W,H);
 const scene=img(wide?m.backdrop:m.poster||m.backdrop);
 if(scene){paintTitle(scene,t);if(!m.titleMark||img(m.titleMark))window.royalReveal?.()}
 fill(0,0,W,H,grad(0,0,0,H,[[0,'#020d1d6b'],[.39,'#09193100'],[.69,'#06132600'],[1,'#030b19ef']]));
 c.globalAlpha=1;
 const mw=W*(wide?.35:.82),mh=H*(wide?.206:.235);
 if(img(m.titleMark))art(m.titleMark,(W-mw)/2,cy-mh/2,mw,mh,'mark');
 else if(!m.titleMark||cache.get(m.titleMark)?.complete)text(m.title,8,cy-32,W-16,64,'dawn');
 for(let sign of [-1,1]){
  const a=W/2+sign*(m.en?96:78);
  fill(a,y,sign*(51+5*pulse),1,'#dfc18a');
  c.save();c.translate(a,y);c.rotate(Math.PI/4);c.globalAlpha=.78+.21*pulse;fill(-3,-3,6,6,'#ffda90');c.restore()
 }
 c.globalAlpha=.65+.35*pulse;text(m.enter,0,y-20,W,40,'enter');c.globalAlpha=1;text(m.notice,0,H-(wide?25:32),W,22,'tiny');hits.push([0,0,W,H,'enter']);
 if(motion)ambient(now)
}
function curtain(phase){
 const closing=phase<CLOSE_AT,p=closing?phase/CLOSE_AT:(phase-CLOSE_AT)/(1-CLOSE_AT),far=Math.hypot(W,H)/2+5,r=far*(closing?p*p:p*p*(3-2*p)),ang=phase*dir*3.4;
 c.save();c.translate(W/2,H/2);c.fillStyle='#071b26';c.beginPath();
 if(!closing)c.rect(-W/2,-H/2,W,H);
 c.moveTo(r,0);c.arc(0,0,r,0,Math.PI*2);c.fill('evenodd');
 const energy=Math.sqrt(Math.max(0,Math.sin(phase*Math.PI)));
 c.strokeStyle='#ffac40';c.lineWidth=8;
 for(let i=0;i<3;i++){c.globalAlpha=(.16-.04*i)*energy;c.beginPath();c.arc(0,0,r+6+i*5,0,Math.PI*2);c.stroke()}
 c.strokeStyle=c.fillStyle='#ffda88';
 c.globalAlpha=energy;c.lineWidth=1.5;c.beginPath();
 for(let i=0;i<24;i++){
   const a=i*Math.PI/12-ang*.48,x=Math.cos(a),y=Math.sin(a),outer=r+(i%3?16:23);
   c.moveTo(x*(r+11),y*(r+11));c.lineTo(x*outer,y*outer)
 }
 c.stroke();
 for(let i=0;i<3;i++){
   const a=ang+i*2*Math.PI/3;c.globalAlpha=energy;
   c.beginPath();c.arc(0,0,Math.max(1,r-5),a,a+1.88);c.lineWidth=3.2;c.stroke();
   c.beginPath();c.arc(r*Math.cos(a),r*Math.sin(a),3,0,7);c.fill();
   c.globalAlpha*=.47;c.beginPath();c.arc(0,0,r+7,a+.3,a+1.4);c.lineWidth=9;c.stroke()
 }
 c.globalAlpha=Math.sin(phase*Math.PI);
 fill(-W/2,-1,W,2,grad(-W/2,0,W,0,[[0,'#ffd37c00'],[.5,'#ffce78cf'],[1,'#ffd37c00']]));
 for(let i=0;i<38;i++){
  const angle=i*2.4+ang*.18,dist=r*(.49+.09*(i%6))+i%4*9;
  c.beginPath();c.arc(dist*Math.cos(angle),dist*Math.sin(angle),1+i%3*.65,0,7);c.fillStyle='#ffda88';c.fill()
 }
 if(phase<.78){
   const z=1.3*Math.sin(phase/.78*Math.PI);c.globalAlpha=1;c.rotate(ang);c.scale(z,z);
   c.beginPath();c.arc(0,0,32,0,7);c.fillStyle='#071b26';c.fill();c.lineWidth=1.5;c.stroke();icon('sigil',-21,-21,42,'gold')
 }
 c.restore()
}
let hazeImage=null,haze=null;
function legendHaze(){
 const a=img(m.mineArt);if(!a)return;
 if(hazeImage!==a){
  hazeImage=a;haze=document.createElement('canvas');haze.width=80;haze.height=112;
  const ctx=haze.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(a,0,0,80,112)
 }
 const span=Math.max(.31,Math.min(.52,.53*H/398)),top=Math.max(.07,Math.min(.65-span,(skin.focus[m.legendId]||.29)-span*.4));
 c.drawImage(haze,12,top*112,56.8,span*112,370,0,398,H)
}
let speakerMix=0,stageFrame=0;
function drawDojo(now){
 art(m.backdrop,0,0,W,H,'hero');
 const shade=(x,y,w,h,a,b,side=false)=>fill(x,y,w,h,grad(x,y,side?w:0,side?0:h,[[0,'#'+a],[1,'#'+b]]));
 if(m.screen==='learn'){
  const anchor=wide?263:254,x=wide?288:303,w=wide?171:184;
  art(m.master,x-w*.5,41,w,w*1.785,'card');
  shade(0,0,W,anchor+48,'030d2099','07152700');
  shade(0,0,x+18,anchor+50,'030c1cfa','08193106',true);
  shade(0,0,W,72,'021024e8','07152700');
  if(wide){shade(295,0,473,H,'06132300','030d1ef8',true);shade(373,0,395,H,'051326d9','041021f7')}
  shade(0,anchor-112,W,114,'06132100','061322');
  fill(0,anchor+2,W,Math.max(0,H-anchor-2),'#061322');return
 }
 const delta=Math.min(1,Math.max(0,now-stageFrame)/245);stageFrame=now;
 const target=m.speaker==='garen'?1:0;
 speakerMix+=Math.max(-delta,Math.min(delta,target-speakerMix));
 if(speakerMix!==target)refresh();
 const base=wide?H:H-184,shore=wide?363:390,high=Math.max(160,Math.min(530,base-(wide?89:115)));
 for(const index of speakerMix<.5?[1,0]:[0,1]){
  const power=index?speakerMix:1-speakerMix,actor=img(index?m.garen:m.yi);
  if(!actor)continue;
  const h=Math.min(wide?477:540,high*(.91+.12*power)),w=actor.naturalWidth*h/actor.naturalHeight;
  c.save();c.filter='brightness('+(58+42*power)+'%)';c.globalAlpha=.95+.05*power;
  c.drawImage(actor,shore*(index?.755:.245)-w/2,base-h,w,h);c.restore()
 }
 shade(0,0,W,145,'030918f7','050e2100');
 shade(0,0,W,83,'041327ba','04132800');
 if(wide)shade(305,0,463,H,'06132600','05112baa',true);
 shade(0,H-278,W,278,'06132600','040c1cfb')
}
function paint(now){
 raf=0;if(!m||!canvas.width||shell.hidden||shell.classList.contains('native'))return;
 const home=m.screen==='home';hits=[];limit=0;listRect=null;
 advance(now);
 const phase=navigating||sliding?navPhase:transition?Math.max(0,Math.min(1,(now-transition)/200)):1;
 if(m.screen==='intro'){overture(now);draw(wide?'wide_intro':'intro',m);return}
 if(navigating&&phase<CLOSE_AT&&previous.width){
  c.drawImage(previous,0,0,W,H);curtain(phase);refresh();return
 }
 if(previous.width)previous.width=0;
 const reveal=navigating?Math.max(0,(phase-CLOSE_AT)/(1-CLOSE_AT)):phase;
 if(m.screen==='mull'){hand(now);if(peek)showCard(peek,false);return}
 if(wide&&m.duelDialog){
   c.clearRect(0,0,W,H);
   const t=transition?Math.max(0,1-(now-transition)/250):0;
   dialogH=Math.min(H-20,72+(m.passLabel?57:0)+m.entries.reduce((n,e)=>n+rowHeight(e),0));
   dialogY=(H-dialogH)/2+5*t**3;
   fill(108,dialogY,552,dialogH,'#071824fa');c.strokeStyle='#bca979';c.lineWidth=1;c.strokeRect(108,dialogY,552,dialogH);
   draw('wide_dialog',m);
   if(peek)showCard(peek,false);
   if(t)refresh();
   return
 }
 if(m.screen==='viewer'){fill(0,0,W,H,'#040915');showCard(m.image,true);draw(wide?'wide_viewer':'viewer',m);return}
 fill(0,0,W,H,'#06111e');if(!['learn','story'].includes(m.screen))art(m.backdrop,0,0,W,wide?H:H-128,'hero');
 if(['story','learn'].includes(m.screen)){drawDojo(now)}else if(m.screen==='gate'||m.screen==='panel'){fill(0,0,W,H,grad(0,0,0,H,[[0,'#031326b0'],[1,'#020914f4']]))}else if(home&&wide){
  fill(0,0,W,H,grad(0,0,W,0,[[0,'#06122b45'],[.43,'#06122b62'],[.76,'#061426ec'],[1,'#050e1dfd']]));
  c.save();c.beginPath();c.moveTo(412,0);c.lineTo(W,0);c.lineTo(W,H);c.lineTo(370,H);c.closePath();
  c.save();c.clip();legendHaze();c.restore();c.fillStyle='#060c217e';c.fill();
  for(const dx of [0,6]){c.beginPath();c.moveTo(412+dx,0);c.lineTo(370+dx,H);c.strokeStyle=dx?'#efd99944':'#efcf84aa';c.lineWidth=dx?.8:1.2;c.stroke()}
  c.restore();
  fill(0,0,W,105,grad(0,0,0,105,[[0,'#030918da'],[1,'#03091800']]));
 }else
 if(home){fill(0,0,390,180,grad(0,0,0,180,[[0,'#020918ee'],[.37,'#06152aa6'],[1,'#06152a00']]));
 fill(0,H-465,390,465,grad(0,H-465,0,465,[[0,'#04102200'],[.23,'#04102265'],[.46,'#061326ef'],[.7,'#061020'],[1,'#050b16']]));
 }else fill(0,0,W,H,grad(0,0,0,H,[[0,'#051122bf'],[.33,'#081830e5'],[.88,'#040c19']]));
 if(home){
  const x=wide?240:195,space=H-(wide?114:398),y=(wide?69:124)+space*.49,h=wide?Math.min(space*.79,190):Math.min(306,Math.max(72,space*.884));
  c.save();c.translate(x,y+(5.3*Math.sin(now*.00185)));c.strokeStyle='#'+m.tint;
  for(let i=0;i<3;i++){c.globalAlpha=.62-i*.18;c.beginPath();c.arc(0,0,h*(.59+i*.064),0,7);c.stroke()}
  c.globalAlpha=1;
  const deal=1-(1-reveal)**3;
  c.save();c.strokeStyle='#f5d093cc';c.lineWidth=2.1;c.fillStyle='#ffecb8';
  for(let j=0;j<32;j++){
   const a=Math.PI*j/16-now*.00057*.47,r=h*.71,r2=r+(j%4?3:6);
   c.beginPath();c.moveTo(r*Math.cos(a),r*Math.sin(a));c.lineTo(r2*Math.cos(a),r2*Math.sin(a));c.stroke()
  }
  for(let j=0;j<4;j++){
    const a=(now*.00057)+j*Math.PI*.5,r=h*.655;
    c.beginPath();c.arc(0,0,r,a,a+.58);c.stroke();
    c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,2.7,0,7);c.fill()
  }
  c.restore();
  for(let j of [0,2,1]){let k=j-1,hh=k?h*.88:h,ww=hh*.714;c.save();c.translate(k*deal*(wide?h*.42:Math.min(94,180-h*.388)),Math.abs(k)*h*.055+20*(1-deal));c.rotate(k*.21*deal);c.scale(.81+.19*deal,.81+.19*deal);c.shadowBlur=17;c.shadowColor='#000';fill(-ww/2,-hh/2,ww,hh,'#040e1a');c.shadowBlur=0;c.strokeRect(-ww/2-1,-hh/2-1,ww+2,hh+2);art(m.covers[j],-ww/2,-hh/2,ww,hh,'card');c.restore()}
  c.restore();
  for(let i=0;i<44;i++){
   const v=(i*.381+now*(.000043+i%3*.000009))%1,sx=(i*137+12*Math.sin(now/1000+i))%W,sy=H*(.8-v*.75);
   const light=(.56+.38*Math.sin(now*.0021+i))*Math.sin(v*Math.PI);
   c.globalAlpha=light*.25;c.beginPath();c.arc(sx,sy,3.2,0,7);c.fillStyle='#ffc253';c.fill();
   c.globalAlpha=light;c.beginPath();c.arc(sx,sy,1+i%3*.32,0,7);c.fillStyle='#ffe7aa';c.fill()
  }
  c.globalAlpha=1;hits.push([x-175,y-h/2,350,h+12,'env']);
  if(!wide)for(const edge of [20,279])fill(edge,H-244,90,1,'#c4a168')
 }
 c.save();

 if(phase<1){
  let p=sliding?0:(1-reveal)**3;
  if(['panel','gate','story'].includes(m.screen))c.translate(0,12*p);else c.translate((navigating?58:20)*dir*p,0);
  c.globalAlpha=sliding?1-.8*(1-phase)**2:1-.33*p;refresh()
 }
 draw((wide?'wide_':'')+m.screen,m);c.restore();
 if(navigating&&phase<1)curtain(phase);
 else if((navigating||sliding)&&phase===1){navigating=false;sliding=false;window.royalMotionDone?.()}
 if(peek)showCard(peek,false);
 if(home)ambient(now)
}
function xy(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/scale,(e.clientY-r.top)/scale]}
let longTimer,peeking=false;
function stopPeek(){clearTimeout(longTimer);if(peeking){peeking=false;peek='';refresh();return true}}
canvas.onpointerdown=e=>{const [x,y]=xy(e);if(down||navigating&&navPhase<.55)return;down={x,y,scroll,inside:listRect&&x>=listRect[2]&&x<listRect[3]&&y>=listRect[0]&&y<listRect[1]};canvas.setPointerCapture(e.pointerId);
 if(m.screen==='mull'||m.screen==='panel'&&down.inside){
 const hit=hits.slice().reverse().find(([u,v,w,h,k])=>(k==='chooseOption'||k==='mullPick')&&x>=u&&x<u+w&&y>=v&&y<v+h);
 const src=hit&&(m.screen==='mull'?m.cards[hit[5]].art:m.entries.find(row=>row.id===hit[5])?.image);
 if(src)longTimer=setTimeout(()=>{peeking=true;peek=src;refresh()},385)
 }};
canvas.onpointermove=e=>{if(!down||peeking)return;let [x,y]=xy(e);
 if(m.screen==='viewer'){tilt=[(x/W-.5)*2,(y/H-.5)*2];refresh();return}
 if(Math.hypot(x-down.x,y-down.y)>7)clearTimeout(longTimer);if(down.inside){scroll=down.scroll+down.y-y;refresh()}};
canvas.onpointercancel=()=>{stopPeek();down=null};
canvas.onpointerup=e=>{if(stopPeek()||!down){down=null;return}let [x,y]=xy(e),d=down;down=null;
 if(m.screen==='viewer'){tilt=[0,0];refresh();if(Math.hypot(d.x-x,d.y-y)<9)route('viewerClose');return}
 if(m.screen==='home'&&Math.abs(d.x-x)>50&&Math.abs(d.y-y)<55)return royalDispatch(d.x>x?'next':'previous');
 if(m.screen==='learn'&&d.inside){scroll=Math.round(scroll/89)*89;refresh()}
 if(Math.hypot(d.x-x,d.y-y)>10)return;
 let hit=hits.slice().reverse().find(([u,v,w,h,k,id,inside])=>x>=u&&x<u+w&&y>=v&&y<v+h&&(!inside||d.inside));
 if(hit&&(!hit[6]||listRect&&x>=listRect[2]&&x<listRect[3]&&y>=listRect[0]&&y<listRect[1]))route(hit[4],hit[5])
};
canvas.onwheel=e=>{if(limit){e.preventDefault();scroll+=m.screen==='learn'?Math.sign(e.deltaY)*89:e.deltaY/scale;refresh()}};
window.royalCanvas={inFlight:()=>(navigating||sliding)&&navPhase<1,suspend(){sliding=false;navigating=false;navPhase=1;previous.width=0;field?.remove();field=null;down=null;peek='';clearTimeout(longTimer);m=null},update(data){if(!data)return;prepare(data);if(data.screen!==m?.screen||data.scrollKey!==m?.scrollKey||data.level!==m?.level){
 if(data.screen==='panel'&&m?.screen!=='panel'&&!['viewer','editor'].includes(m?.screen))saved={screen:m?.screen,key:m?.scrollKey,scroll};
 if(!['editor','viewer'].includes(data.screen)&&!['editor','viewer'].includes(m?.screen))
 scroll=m?.screen==='panel'&&saved?.screen===data.screen&&saved.key===data.scrollKey?saved.scroll:0;
 }m=data;root.style.setProperty('--scene','url("'+m.backdrop+'")');resize();refresh()}};
window.royalCanvas.update(royalModel());for(let family of ['RSerif','RSans'])document.fonts.load('18px '+family).then(refresh)
})();
