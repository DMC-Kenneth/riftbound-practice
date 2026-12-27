/* Map existing game commands to typed Godot controls. Never parse onclick code,
   replay a decision, mutate the rules state or answer a disabled choice. */
(()=>{
 let story=null,pass=null,gate=null,actions=[],revision=0,lastRoot=null,signature='',special,serial=0;
 const txt=e=>e?.textContent?.replace(/\s+/g,' ').trim()||'';
 const clean=s=>String(s||'').replace(/[\u{1F300}-\u{1FAFF}\uFE0F]/gu,'').trim();
 const say=e=>Array.from(e.childNodes).map(n=>n.nodeType===3?n.textContent:n.tagName==='BR'?' ':/^(P|DIV|LI|H[1-6])$/.test(n.tagName)?' '+say(n)+' ':say(n)).join('').replace(/\s+/g,' ').trim();
 window.royalArt=src=>{
   if(!src||src.startsWith('data:')||src.endsWith('#field'))return src;
   const key=src.split('/').pop().split('.')[0];
   return Object.hasOwn(BFS,key)?src+'#field':src
 };
 function preview(image){
  image=royalArt(image);
  if(!image)return;
  special={model:{screen:'viewer',key:++serial,image,caption:tr('拖動查看閃卡效果  ·  輕觸返回','Drag for foil · Tap to return')}};
  window.royalRefresh()
 }
 window.royalSpecial=()=>special?.model;
 window.openCardViewer=k=>{if(k&&k!=='back')preview(new URL(art(k),document.baseURI).href)};
 window.closeCardViewer=()=>{if(special?.model.screen==='viewer')window.royalSpecialAction('viewerClose')};
 window.royalEdit=({title,value,max=0,multi=false,read=false,apply,range})=>{
   special={apply,model:{screen:'editor',key:++serial,caption:title,value,max,multi,read,range,
    cancel:tr('取消','Cancel'),apply:read?tr('返回','Back'):tr('完成','Done'),clear:read?tr('全選','Select all'):tr('清除','Clear'),
    subtitle:tr('符文戰場','RIFTBOUND')}};
   window.royalRefresh()
 };
 window.royalSpecialAction=(key,value)=>{
   const old=special;if(!old)return;
   if((old.model.screen==='viewer')!==(key==='viewerClose'))return;
   special=null;
   if(key==='editorApply'&&!old.model.read)old.apply(String(value??''));
   window.royalRefresh()
 };
 function keyboard(node,label){
  if(!node.isConnected||node.disabled)return;
  window.royalEdit({title:label,value:node.value,max:Math.max(0,node.maxLength||0),multi:node.matches('textarea'),read:node.readOnly,
   range:node.type==='range'?[+node.min,+node.max,+node.step||1]:null,apply:value=>{
    if(!node.isConnected||node.disabled||node.readOnly)return;
    node.value=value;
    for(const kind of ['input','change'])node.dispatchEvent(new node.ownerDocument.defaultView.Event(kind,{bubbles:true}))
   }})
 }
 function source(){
  if(!modal.hidden){const body=modal.querySelector('.sheet>.stack');if(body)return {body,heading:modal.querySelector('h3'),close:dismiss,owner:modal}}
  if(!battle.hidden&&frame?.classList.contains('prompting')){
    const doc=frame.contentDocument;if(!doc)return;
    const zoom=doc.querySelector('.zoomcard');
    const body=zoom||doc.querySelector('.modal');
    if(body?.querySelector('.tut-rpg .tut-rpg-box'))return {body,owner:frame,dialogue:true};
    if(!body)return;
    return {body,heading:body.querySelector('h3,h2,.sheettitle'),owner:frame,close:zoom?()=>frame.contentWindow.closeZoom():null}
  }
  if(page==='online'&&netState()&&battle.hidden){
    const body=lobby.querySelector('.page>.stack');if(body)return {body,owner:lobby,room:true}
  }
 }
 function describe(){
  const src=source();
  modal.classList.remove('in-godot');frame?.classList.remove('in-godot');
  gate=null;story=null;pass=null;
  if(!src){lastRoot=null;return null}
  const {body,heading,owner,close,room}=src,entries=[],callbacks=[];
  if(src.dialogue&&body.querySelector('.tut-vn-char.speaking')&&body.querySelectorAll('.tut-vn-acts button').length===2){
    const get=q=>body.querySelector(q),lead=get('.tut-vn-char.speaking'),opts=get('.tut-vn-acts')?.querySelectorAll('button');
    const goal=txt(get('.tut-quest b')),line=txt(get('.tut-rpg-text'));

    const steps=goal.split(' → ');
    const mission=steps.length>1&&steps.length<=3&&steps.every(x=>x.length<=18)
     ?steps.map((step,j)=>(j+1)+'   '+step).join('\n'):goal;
    const data=get('.tut-rpg').dataset,i=+data.index,total=+data.pages;
    story={storyNext:goal?opts[0]:get('.tut-rpg-box'),storySkip:opts[0],storyBack:opts[1],storyPrev:i?get('.prev-line'):opts[1]};
    owner.classList.add('in-godot');
    return {screen:'story',chapter:txt(get('.tut-vn-head span')),caption:txt(get('.tut-vn-head b')),
      speaker:lead.classList.contains('yi')?'yi':'garen',skip:goal?'':tr('跳過對話','Skip dialogue'),
      position:goal?'':(i+1)+'  /  '+total,previous:i?tr('上一句','Previous'):tr('返回目錄','Lessons'),
      who:goal?tr('本課任務','Objective'):txt(get('.tut-rpg-name')),line:mission||line,
      next:goal?tr('開始實戰','Start practice'):i+1===total?tr('查看任務','Objective'):tr('繼續對話','Continue')}
  }
  const done=body.querySelector('.tutdone'),retry=body.querySelector('button[onclick*="retry"]'),list=body.querySelector('button[onclick*="list"]');
  if(done&&retry&&list&&done.querySelector('.tutyi')&&done.querySelector('.mut')?.textContent.includes('教學進度')){
    const next=body.querySelector('button[onclick*="next"]');
    story={storyNext:next||list,storyBack:list,storySkip:list,storyPrev:retry};
    owner.classList.add('in-godot');
    return {screen:'story',speaker:'yi',chapter:tr('返回章節','Chapters'),caption:txt(done.querySelector('h2')),
      line:txt(done.querySelector('.tutyi'))+'  '+txt(done.querySelector('.mut')).split('・教學進度 ').pop(),
      who:tr('易大師','Master Yi'),previous:tr('重玩本課','Replay'),next:next?tr('下一課','Next lesson'):tr('完成修練','Finish'),skip:'',position:''}
  }
  const name=clean(txt(heading))||tr(room?'對戰房間':'對戰選擇',room?'Match room':'Choose action');
  const action=(entry,cmd)=>{entry.id=String(callbacks.length);callbacks.push({...cmd,image:entry.image});entries.push(entry)};
  const note=(label,kind='textblock')=>{
    const value=clean(label).replace(/\s+/gu,' ').trim();
    if(value)entries.push({label:value,kind:kind==='subheading'&&Array.from(value).length>21?'textblock':kind,blocked:true})
  };
  const imageOf=n=>{const im=n.matches('img')?n:n.querySelector('img');if(!im)return '';
   let url=royalArt(im.dataset?.originalPrint||im.src);return url.startsWith('data:')&&url.length>1000000?'':url};
  const prep=body.querySelector('.pre-gate');
  if(prep){
    const buttons=prep.querySelectorAll('.prep-actions button'),players=prep.querySelectorAll('.pre-player');
    if(players.length===2&&buttons.length===2){
      const data={screen:'gate',caption:name,adjust:txt(buttons[0]),start:txt(buttons[1]),sideTitle:txt(prep.querySelector('.prep-note h4')),label:txt(prep.querySelector('.prep-note p'))};
      players.forEach((player,i)=>{let k='p'+i;data[k+'art']=imageOf(player);data[k+'name']=txt(player.querySelector('b'));data[k+'who']=txt(player.querySelector('small'));data[k+'sub']=txt(player.querySelector('span'))});
      gate=buttons;owner.classList.add('in-godot');return data
    }
  }
  function choose(n){
    const image=imageOf(n);
    if(n.matches('.inspect-card')){action({kind:'illustration',image},{run:()=>n.click()});return}
    let label=clean(n.matches('.prep-card')?n.getAttribute('aria-label'):say(n))||n.getAttribute('aria-label')||n.querySelector('img')?.alt||n.querySelector('img')?.dataset.artLabel||n.title||tr('選擇','Select');
    const picked=n.matches('.chosen,.on,.selected,.current,[aria-pressed=true]');
    if(picked&&!label.startsWith('✓'))label='✓ '+label;
    if(Array.from(label).length>50){note(label);label=tr('選擇','Choose')+' · '+label.slice(0,18)+'…'}
    action({label,image,blocked:n.disabled,'?color':n.disabled?'dark':n.matches('.gold,.primary,.passfocus')?'gold':picked?'selected':'deck'},{run:()=>{if(n.isConnected&&!n.disabled)n.click()}})
  }
  function visit(n){
   if(n===heading||n.hidden||n.nodeType===8)return;
   if(n.nodeType===3){if(txt(n))note(txt(n));return}
   if(n.nodeType!==1||n.matches('style,script,svg,br,[aria-hidden=true],.prep-vs')||n.style.display==='none')return;
   if(n.matches('.focusprompt .passfocus')&&!n.disabled){pass=n;return}
   if(n.matches('button,a[href],[role=button],[data-ract]')||n.matches('[onclick]:not(input,textarea,select)')&&!n.querySelector('button,input,select,textarea'))return choose(n);
   if(n.matches('select')){
    note(n.getAttribute('aria-label')||name,'subheading');
    for(const opt of n.options)action({label:(opt.selected?'✓  ':'')+txt(opt),blocked:n.disabled||opt.disabled,'?color':opt.selected?'selected':'deck'},{run:()=>{if(n.isConnected&&!opt.disabled){n.selectedIndex=opt.index;n.dispatchEvent(new n.ownerDocument.defaultView.Event('change',{bubbles:true}))}}});return
   }
   if(n.matches('input[type=hidden]'))return;
   if(n.matches('input[type=checkbox],input[type=radio]')){action({label:(n.checked?'✓  ':'○  ')+(n.getAttribute('aria-label')||n.value),blocked:n.disabled},{run:()=>n.click()});return}
   if(n.matches('canvas')){try{const image=n.toDataURL();action({kind:'illustration',image},{run:()=>preview(image)})}catch{}return}
   if(n.matches('[contenteditable=true]')){action({label:txt(n)||name},{run:()=>window.royalEdit({title:name,value:n.textContent,multi:true,apply:v=>{n.textContent=v;n.dispatchEvent(new n.ownerDocument.defaultView.Event('input',{bubbles:true}))}})});return}
   if(n.matches('input,textarea')){
     const label=n.id==='nick'?tr('玩家名稱','Player name'):n.placeholder||n.getAttribute('aria-label')||name;
     action({blocked:n.disabled,label:'✎  '+(n.value||label).slice(0,36),'?color':'selected'},{run:()=>keyboard(n,label)});return
   }
   if(n.matches('.vol-row,.config-row')){
     const q=n.querySelector('input[type=range]'),buttons=n.querySelectorAll('button');
     const adjust=d=>{if(q){q.value=String(+q.value+d);q.dispatchEvent(new Event('input',{bubbles:true}));q.dispatchEvent(new Event('change',{bubbles:true}))}else buttons[d<0?0:1]?.click()};
     action({kind:'quantity',label:clean(q?q.getAttribute('aria-label'):txt(n.querySelector('b'))),minus:'−',plus:'＋',count:q?q.value+'%':txt(n.querySelector('.quantity b'))},{dec:()=>adjust(-1),inc:()=>adjust(1),run:q?()=>keyboard(q,q.getAttribute('aria-label')):null});return
   }
   if(n.matches('.pre-player,.netfighter,.prep-opponent,summary')){
    entries.push({label:say(n),image:imageOf(n),blocked:true,info:true,'?color':'deck'});return
   }
   if(n.matches('.resource-stats')){
    let stats=[...n.children].map(line=>[txt(line.querySelector('small')),txt(line.querySelector('b'))]);
    const pile=n.parentNode.querySelector('.cardgrid');
    if(pile?.previousElementSibling?.matches('p')){const p=pile.previousElementSibling;stats.push(say(p).split(/ *· */));}
    for(let i=0;i<stats.length;i+=2)entries.push({kind:'metrics',blocked:true,k0:stats[i][0],v0:stats[i][1],k1:stats[i+1]?.[0]||'',v1:stats[i+1]?.[1]||''});
    return
   }
   if(n.matches('p')&&n.nextElementSibling?.matches('.cardgrid')&&body.querySelector('.resource-stats'))return;
   if(n.matches('.resource-runes')){
     const slots=[...n.children],ready=slots.filter(r=>!r.matches('.exhausted')).length;
     for(let i=0;i<slots.length;i+=12){
       const group={kind:'runeLine',blocked:true,label:tr('活躍','Ready')+' '+ready+'    ·    '+tr('已用','Spent')+' '+(slots.length-ready)};
       slots.slice(i,i+12).forEach((r,j)=>{let svg=r.querySelector('svg')?.outerHTML;if(!svg)return;
        const color=r.matches('.exhausted')?'#687988':r.style.getPropertyValue('--r');
        svg=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" ').replaceAll('currentColor',color);
        group['r'+j]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
       });entries.push(group)
     }return
   }
   if(n.matches('img')){const image=imageOf(n);if(image)action({kind:'illustration',image},{run:()=>{preview(image)}});return}
   if(!n.querySelector('button,a[href],[role=button],[onclick],[contenteditable],canvas,select,input,textarea,img,.vol-row,.config-row,h3,h2,p,.logrow,.netfighter')&&!n.matches('.resource-runes,.netchatlist,.prep-status')){
    note(say(n),n.matches('small,h3,h4,b,.fp-who,.sheettitle')?'subheading':'textblock');return
   }
   for(const child of n.childNodes)visit(child)
  }
  if(room){action({label:tr('更改環境','Change format'),'?color':'deck'},{run:()=>window.royalDispatch('env')})}
  for(const child of body.childNodes)visit(child);
  if(!entries.length&&!pass&&!close)return null;
  if(lastRoot!==body||signature!==name){revision++}
  lastRoot=body;signature=name;actions=callbacks;
  owner.classList.add('in-godot');window.royalDismiss=close;
  return {screen:'panel',...(pass?{passLabel:txt(pass)}:{}),caption:name,canClose:!!close,entries,scrollKey:'panel-'+name,revision,panelArt:entries.find(e=>e.image)?.image||'',panelHint:room?tr('連線對戰','Online'):body.querySelector('.focusprompt')?tr('法術焦點','Spell focus'):!battle.hidden?tr('對戰中','Duel'):tr('符文戰場','Riftbound')}
 }
 window.royalPanel=describe;
 window.royalOption=(key,id)=>{
  if(key==='endHold')return;
  if(key==='passFocus'){if(pass?.isConnected&&!pass.disabled){const ok=pass;pass=null;ok.click();window.royalRefresh()}return}
  if(story?.[key]?.isConnected){story[key].click();window.royalRefresh();return}
  if(key==='startPrep'||key==='adjustPrep'){const btn=gate?.[key==='startPrep'?1:0];if(btn?.isConnected&&!btn.disabled){gate=null;btn.click();window.royalRefresh()}return}
  if(!lastRoot?.isConnected)return;
  if(key==='dismissPanel'){window.royalDismiss?.();window.royalRefresh();return}
  const item=actions[Number(id)];if(!item)return;

  const cmd={chooseOption:'run',decrease:'dec',increase:'inc'}[key];
  if(cmd){item[cmd]?.();window.royalRefresh()}
 };
})();

/* One task per tab. Only explicit, current selections can call the original
   game correction API. Viewing logs and composing a report are read-only. */
(()=>{
 const t=tr, you=i=>i?t('對方','Opponent'):t('我方','You');
 const pages=['undo','fix','report'];
 const categories=[
 ['暗藏無法翻開','Cannot reveal'],['單位不應被消滅','Unit should survive'],['單位應被消滅','Unit should die'],
 ['費用應減 1','Missing discount'],['費用不正確','Incorrect cost'],['漏計征服分','Missing conquest point'],
 ['不應得分','Unexpected point'],['戰力不正確','Wrong might'],['傷害不正確','Wrong damage'],['目標選擇錯誤','Wrong target'],
 ['效果沒有觸發','Missing effect'],['效果不應觸發','Unexpected effect'],['AI 行動違規','Illegal AI play'],['其他','Other']
 ];
 const editable=()=>corrMode()==='ai'&&game?.canAct&&!game.busy&&!game.combat&&!game.focus&&!game.over;
 let tab,view,pi,uid,sub,index,actions,version=0,notice='',until=0;
 function feedback(msg){
   notice=String(msg).replace(/^[⚑↩️ ]+/u,'');
   until=Date.now()+2400;
   window.royalRefresh();
   if(window.setTimeout)window.setTimeout(()=>{if(current()&&Date.now()>=until)window.royalRefresh()},2410)
 }
 const current=()=>!modal.hidden&&modal.querySelector('[data-review]');
 function open(){
   tab=editable()?(game.undoDepth?0:1):2;
   sheet(t('半自動糾正','Correction'),'<div data-review></div>');
   switchTo(tab)
 }
 function show(next){notice='';view=next;version++;window.royalRefresh()}
 function switchTo(i){tab=i;show(pages[i])}
 function back(){
   const parent={unit:'units',trash:'player',hand:'player',unitRemove:'unit',confirm:'undo'};
   if(pages.includes(view))return closeSheet();
   show(parent[view]||pages[tab])
 }
 function act(key,id){
   if(!current()||!game||!corr)return;
   if(key==='reviewClose')return closeSheet();
   if(key==='reviewBack')return back();
   if(/^review[012]$/.test(key))return switchTo(+key.at(-1));
   const [rev,n]=String(id).split('/');
   if(key==='chooseOption'&&+rev===version)actions[n]?.()
 }
 function model(){
   if(!game||!corr||modal.hidden||!current())return;
   modal.classList.add('in-godot');
   const g=game,player=g.players[pi],can=editable(),entries=[],depth=g.undoDepth||0,steps=g.undoSteps||[];
   const m={screen:'review',caption:t('半自動糾正','Correction'),status:t('回合 ','Turn ')+g.turnNo+'   ·   '+t('我方 ','You ')+g.players[0].score+'  /  '+you(1)+' '+g.players[1].score,
      review0:t('回退操作','Undo'),review1:t('修改局面','Edit'),review2:t('回報問題','Report'),resume:t('返回戰場','Resume duel'),
      entries,scrollKey:'review-'+view+'-'+(view==='player'?sub+pi:''),nested:!pages.includes(view)};
   m['?review'+tab]='selected';
   actions=[];
   function add(label,run,detail='',color='dark'){
     const id=version+'/'+actions.length;
     actions.push(run);
     entries.push({id,label,detail,kind:detail?'reviewRow':'option',blocked:!run,info:run===null,'?color':color})
   }
   const head=(topic,hint)=>Object.assign(m,{topic,hint:notice&&Date.now()<until?notice:hint});
   const edit=op=>{
     if(!editable())return switchTo(2);
     version++;
     if(corrDo(op)&&['kill','bounce'].includes(op.kind))view='units';
     if(op.kind==='discard'&&op.idx!=null)view='player';
     window.royalRefresh()
   };
   const label=i=>steps[i]?.label||t('操作 ','Action ')+(i+1);
   const preview=i=>{index=i;show('confirm')};
   const choose=(key,v)=>{corr[key]=corr[key]===v?'':v;show('report')};
   const select=(key,v,name)=>add((corr[key]===v?'✓  ':'')+name,()=>choose(key,v),'',corr[key]===v?'deck':'dark');
   const unitName=u=>u.name+'  ·  '+corrLocName(u.loc);
   const cat=c=>categories[CORR_CATS.indexOf(c)]?.[en?1:0]||c;
   const titleBar=t('只可回報問題','Reporting only');
   if(tab!==2&&!can){
     head(titleBar,corrMode()==='ai'?t('請等到我方主階段，再修改或回退。','Wait for your main phase to edit.'):t('連線及教學對戰不允許修改局面。','Online and tutorial games are read-only.'));
     add(m.review2,()=>switchTo(2),'','gold');
   }else if(view==='undo'){
     head(t('可回退 ','Undo history · ')+depth+t(' 步',''),t('由最新開始排列，選一步預覽取消範圍。','Newest first. Select a step to preview.'));
     if(depth){
       add(t('回退上一步','Undo last step'),()=>preview(depth-1),label(depth-1),'deck');
       for(let i=depth-2;i>0;i--)add((i+1)+'   '+label(i),()=>preview(i));
       if(depth>1)add(t('回退全部','Undo all'),()=>preview(0),t('回到「','Before ')+label(0)+t('」之前',''))
     }else{
       add(t('尚無可回退的操作','Nothing to undo'),null,t('出牌、移動或修改局面後，紀錄會在此處顯示。','Play, move or edit to create a step.'));
       add(m.review1,()=>switchTo(1))
     }
   }else if(view==='confirm'){
     head(t('確認回退','Confirm rewind'),t('以下操作會一併取消。','All of the following actions will be undone.'));
     const sign=JSON.stringify(steps);
     add(t('保留操作，返回','Cancel'),back);
     add(t('確認回退 ','Undo ')+(depth-index)+t(' 步',' action(s)'),()=>{
       if(!editable()||JSON.stringify(game.undoSteps)!==sign||index>=depth)return switchTo(0);
       const target=index;
       switchTo(0);
       // Keep the current correction workspace open after the engine update.
       if(target===depth-1)corrUndo(false);else if(target===0)corrUndo(true);else corrUndoTo(target)
     },'','gold');
     for(let i=index;i<depth;i++)add((i+1)+'   '+label(i),null)
   }else if(view==='fix'){
     head(t('請選擇要修改的項目','What needs fixing?'),t('修改即時生效。可以在「回退操作」還原。','Changes apply immediately. Undo to restore.'));
     add(t('場上單位','Units in play'),()=>show('units'),t('戰力、傷害、狀態、移動及移除','Might, damage, status, move or remove'),'deck');
     for(const [key,zh,eng] of [['score','分數','Score'],['cards','抽牌與棄牌','Draw and discard'],['costs','能量、經驗與金幣','Energy, XP and gold'],['runes','符文','Runes'],['trash','從棄牌區取回','Retrieve from trash'],['legend','傳奇狀態','Legend state']]){
       const summary=g.players.map((p,i)=>you(i)+' '+({score:p.score,cards:p.handCount,costs:[p.energy,p.xp,p.gold].join(' / '),runes:p.runes.filter(r=>r.ready).length+' / '+p.runes.length,trash:p.trash.length,legend:p.legendReady?t('活躍','Ready'):t('休眠','Exhausted')})[key]).join('     ·     ');
       add(t(zh,eng),()=>{pi=0;sub=key;show('player')},summary)
     }
   }else if(view==='units'||view==='involved'){
     const picking=view==='involved';
     head(picking?t('涉及單位','Unit involved'):t('選擇單位','Select unit'),picking?t('再選一次即可取消。','Select again to clear.'):t('按陣營及位置分辨同名單位。','Check side and location before editing.'));
     for(const [i,p] of g.players.entries())for(const u of p.units){
       const who=you(i)+'  ·  '+unitName(u);
       if(picking)select('unitPick',i+':'+u.uid,who);
       else add(who,()=>{pi=i;uid=u.uid;show('unit')},t('戰力 ','Might ')+u.might+t('   傷害 ','   Damage ')+u.damage+(u.ready?t('   活躍','   Ready'):t('   休眠','   Exhausted')))
     }
     if(!entries.length)add(t('場上暫時沒有單位','No units in play'),null)
   }else if(view==='unit'||view==='unitRemove'){
     const u=player.units.find(q=>q.uid===uid);
     if(!u){head(t('單位已離場','Unit left play'),'');add(t('返回單位列表','Units'),()=>show('units'))}
     else{
       head(you(pi)+'  ·  '+unitName(u),t('戰力 ','Might ')+u.might+t('    傷害 ','    Damage ')+u.damage+t('    增益 +','    Buff +')+u.buffs);
       const unit=(name,kind,data={},detail='')=>add(name,()=>edit({kind,uid,...data}),detail);
       if(view==='unitRemove'){
         unit(t('消滅單位','Kill unit'),'kill',{},t('不會觸發亡語','Does not trigger Deathknell'));
         unit(t('收回手牌','Return to hand'),'bounce')
       }else{
         for(const [kind,n] of [['damage',t('傷害','Damage')],['buff',t('增益','Buff')]])for(const delta of [1,-1]){
           const value=(kind==='buff'?u.buffs:u.damage)+delta;
           if(value>=0&&value<=99)unit(n+(delta>0?' +1':' −1'),kind,{delta});
           else add(n+(delta>0?t('   ·   已達上限','   ·   Maximum'):t('   ·   已達下限','   ·   Minimum')),undefined)
         }
         if(u.damage>0)unit(t('清除傷害','Clear damage'),'damage',{delta:-99});
         unit(u.ready?t('改為休眠','Exhaust'):t('改為活躍','Ready'),'ready');
         unit(u.stunned?t('解除暈眩','Unstun'):t('加上暈眩','Stun'),'stun');
         for(const loc of ['base',...g.fields.keys()])unit(t('移到','Move to ')+corrLocName(loc),'move',{loc});
         add(t('移除單位…','Remove unit…'),()=>show('unitRemove'))
       }
     }
   }else if(view==='player'){
     const p=player,op=(name,kind,d={})=>add(name,()=>edit({kind,pi,...d}));
     head(you(pi)+'   ·   '+title('l-'+p.legend),t('只會修改目前選擇的一方。','Only the selected side will change.'));
     add(t('切換至','Switch to ')+you(1-pi),()=>{pi=1-pi;show('player')},'','deck');
     if(sub==='score'||sub==='costs'){
       for(const [kind,name] of sub==='score'?[['score',t('分數','Score')]]:[['energy',t('能量','Energy')],['xp',t('經驗','XP')],['gold',t('金幣','Gold')]])
         for(const delta of [1,-1]){
           const value=p[kind]+delta;
           if(value<0||value>(kind==='xp'?999:99))add(name+(value<0?t('   ·   已達下限','   ·   Minimum'):t('   ·   已達上限','   ·   Maximum')),undefined);
           else op(name+'    '+p[kind]+'    →    '+value,kind,{delta})
         }
     }
     if(sub==='cards'){
       op(t('抽 1 張牌','Draw 1 card'),'draw');
       if(!p.handCount)add(t('沒有手牌','No cards in hand'),undefined);else if(pi)op(t('隨機棄 1 張手牌','Discard 1 at random'),'discard');else add(t('選擇要棄的牌','Choose discard'),()=>show('hand'))
     }
     if(sub==='runes')for(const [k,n] of [['runeReady',t('活躍 1 枚符文','Ready one rune')],['runeExhaust',t('休眠 1 枚符文','Exhaust one rune')],['channel',t('導引符文','Channel a rune')],['recycleRune',t('回收符文','Recycle a rune')]]){
       const usable={runeReady:p.runes.some(r=>!r.ready),runeExhaust:p.runes.some(r=>r.ready),channel:p.runeDeck>0,recycleRune:p.runes.length>0};
       if(usable[k])op(n,k);else add(n+t('   ·   暫不可用','   ·   Unavailable'),undefined)
     }
     if(sub==='legend')op(p.legendReady?t('傳奇轉為休眠','Exhaust legend'):t('傳奇轉為活躍','Ready legend'),'legendReady');
     if(sub==='trash')add(t('檢視棄牌區','Browse trash')+'   ·   '+p.trash.length,()=>show('trash'))
   }else if(view==='hand'||view==='trash'){
     head(you(pi),view==='hand'?t('選擇一張手牌棄掉。','Select a card to discard.'):t('復活的單位會休眠進入基地。','Revived units enter base exhausted.'));
     if(view==='hand')player.hand.forEach((c,idx)=>add(title(c.id),()=>edit({kind:'discard',pi,idx})));
     else for(const cardId of new Set(player.trash)){
       const n=title(cardId)+' ×'+player.trash.filter(v=>v===cardId).length;
       if(CARDS[cardId]?.type==='unit')add(n,()=>edit({kind:'revive',pi,cardId,loc:'base',ready:false}),t('復活到基地','Revive to base'),'deck');
       add(n,()=>edit({kind:'trashToHand',pi,cardId}),t('取回手牌','Return to hand'))
     }
     if(!entries.length)add(t('沒有卡牌','No cards'),null)
   }else if(view==='changes'){
     head(t('已修改局面','Board changes'),t('提交報告時會附上以下修改。','These edits accompany your report.'));
     for(const msg of corr.edits)add(msg,null)
   }else if(view==='category'){
     head(t('判錯類別','Issue type'),t('選擇最接近的一項。再選一次可取消。','Choose one. Select again to clear.'));
     CORR_CATS.forEach(c=>select('cat',c,cat(c)))
   }else if(view==='logs'){
     head(t('選擇戰況紀錄','Select event'),t('最近 12 條紀錄，按時間由新至舊排列。','Up to 12 events, newest first.'));
     g.logs.slice(0,12).forEach(line=>select('logPick',line,line));
     if(!entries.length)add(t('暫時沒有紀錄','No events yet'),null)
   }else{
     const picked=g.players.flatMap((p,i)=>p.units.filter(u=>i+':'+u.uid===corr.unitPick).map(u=>you(i)+' · '+u.name))[0];
     head(t('回報判錯','Report a ruling'),can?t('選擇類別或填寫說明，不會修改局面。','Pick a category or describe the issue.'):t('目前只可回報問題，不能修改局面。','Read-only. You can still report an issue.'));
     add(t('問題類別','Issue type'),()=>show('category'),cat(corr.cat)||t('選擇問題類別','Choose category'),'deck');
     add(t('預期結果','Expected outcome'),()=>royalEdit({title:t('預期結果','Expected outcome'),multi:true,value:corr.note,max:500,apply:v=>{corr.note=v.slice(0,500);show('report')}}),corr.note||t('填寫你認為正確的結果','Describe what should happen'));
     add(t('戰況紀錄','Match event'),()=>show('logs'),corr.logPick||t('選填 · 最近 12 條紀錄','Optional · 12 recent events'));
     add(t('涉及單位','Unit involved'),()=>show('involved'),picked||corr.unitPick||t('選填 · 從場上選擇','Optional · Choose a unit'));
     if(corr.edits.length)add(t('已修改局面','Board changes')+' ×'+corr.edits.length,()=>show('changes'),corr.edits.at(-1));
     add(t('提交報告','Submit report'),()=>corrSubmit(),'','gold');
     add(t('我的報告','My reports')+'   ·   '+corrLoad().length,()=>corrReportsSheet());
     add(t('放棄草稿並返回戰場','Discard draft and close'),()=>{corr=null;closeSheet()})
   }
   return m
 }
 window.royalReview={open,model,act,current,feedback}
})();
