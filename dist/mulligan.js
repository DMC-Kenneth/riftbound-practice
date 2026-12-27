/* The rules engine owns the actual deck. Pass only selected hand positions across
   the bridge and wait for the Godot return animation before starting the turn. */
let openingHand=null,dealNumber=0;
function cancelOpeningHand(){
 const o=openingHand;if(!o)return;
 openingHand=null;clearTimeout(o.guard);battle.classList.remove('mulligan-active');
 o.resolve?.([]);o.done?.();window.royalRefresh?.()
}
function showOpeningHand(w,data){
 if(!validFrame(w))return Promise.resolve([]);
 cancelOpeningHand();cancelDrag();closeSheet();
 return new Promise(resolve=>{
  openingHand={w,resolve,token:++dealNumber,ids:[...data.hand],first:data.first,picks:[],stage:'deal'};
  battle.classList.add('mulligan-active');window.royalRefresh()
 })
}
function openingModel(){
 const o=openingHand;if(!o)return;
 const box=document.querySelector('#sanctuary').getBoundingClientRect();
 return {screen:'mull',deal:o.token,stage:o.stage,changed:o.picks.length,
  cards:o.ids.map((k,i)=>{
   const b=hud.querySelector('.hand [data-i="'+i+'"]')?.getBoundingClientRect();
   return {fallback:new URL("art/"+k+".webp",document.baseURI).href,art:new URL(art(k),document.baseURI).href,name:title(k),x:b?.width&&box.width?(b.left+b.width/2-box.left)/box.width:.5+(i-1.5)*.1,
    y:b?.height&&box.height?(b.top+b.height/2-box.top)/box.height:.85,h:b?.height&&box.height?b.height/box.height:.16}
  }),
  caption:tr('起手換牌','Opening hand'),order:o.first?tr('先手','First'):tr('後手','Second'),
  hint:tr('點選最多兩張換走，長按放大卡牌','Replace up to two cards · Hold to inspect'),
  replace:tr('換走','Replace'),keep:tr('保留手牌','Keep hand'),ready:tr('手牌就緒','Hand ready'),pending:tr('換牌中…','Drawing…'),
  one:tr('確認換一張','Replace 1 card'),two:tr('確認換兩張','Replace 2 cards'),limit:tr('最多換兩張','Two cards maximum')}
}
function acceptOpening(payload){
 const o=openingHand;if(!o||!validFrame(o.w))return;
 const {deal,picks}=JSON.parse(payload);
 if(deal!==o.token||o.stage!=='deal'||!Array.isArray(picks)||picks.length>2||new Set(picks).size!==picks.length||
  picks.some(i=>!Number.isInteger(i)||i<0||i>=o.ids.length))return;
 o.stage='wait';o.picks=picks;const reply=o.resolve;o.resolve=null;reply(picks);window.royalRefresh()
}
function completeOpening(token){
 const o=openingHand;if(!o||o.token!==Number(token)||o.stage!=='return')return;
 cancelOpeningHand()
}
async function finishOpeningHand(w,ids){
 const o=openingHand;if(!o||o.w!==w||!validFrame(w)||o.stage!=='wait')return;
 o.ids=[...ids];o.stage='return';
 await new Promise(done=>{
  o.done=done;window.royalRefresh();
  // Background tabs can suspend rendering. Never stall the rules coroutine.
  o.guard=setTimeout(()=>completeOpening(o.token),2350)
 })
}
window.addEventListener('resize',()=>{if(openingHand)requestAnimationFrame(()=>window.royalRefresh())});
