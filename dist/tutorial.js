/* Unified tutorial: old 7-chapter/21-lesson Yi course adapted into new UI.
   Catalog metadata mirrors dist/runtime/original.js TUT_CHAPTERS (engine owns setups/steps/progress). */
const TUT_CATALOG=[{"id": "ch1", "title": "第一章・踏入道場", "sub": "認識戰場、回合流程、符文", "story": "易大師在無極道場迎接你。蓋倫將擔任陪練，與你一起熟悉戰場。", "lessons": [{"id": "setup", "title": "開局與調度", "sub": "傳奇、指定英雄與起手調度", "objective": "完成調度 → 在基地打出單位 → 結束回合"}, {"id": "turnflow", "title": "回合流程", "sub": "起始階段、主階段與回合結束", "objective": "觀察回合開始時的變化 → 在基地打出發條管理員 → 結束回合"}, {"id": "runes", "title": "符文：能量與符能", "sub": "導引、休眠與回收符文", "objective": "支付 5 能量及 1 止靜符能 → 在基地打出易大師・沉靜冥思"}]}, {"id": "ch2", "title": "第二章・出牌、移動與得分", "sub": "休眠進場、征服、據守", "story": "易大師帶你來到戰場，示範如何部署、征服與據守。", "lessons": [{"id": "enter", "title": "打出單位與休眠進場", "sub": "休眠進場與下一回合的移動", "objective": "在基地打出堅毅普羅 → 結束回合 → 下一回合征服暗巷酒館"}, {"id": "playunit", "title": "活躍進場：迎敵之息", "sub": "先施放法術，再打出單位", "objective": "先施放迎敵之息 → 在基地打出堅毅普羅 → 征服暗巷酒館"}, {"id": "conquer", "title": "移動與征服", "sub": "移動、對決與取得控制權", "objective": "選取基地的堅毅普羅 → 征服暗巷酒館並獲得 1 分"}, {"id": "hold", "title": "據守得分", "sub": "據守與增援", "objective": "據守暗巷酒館獲得 1 分 → 將御水者打出至暗巷酒館"}]}, {"id": "ch3", "title": "第三章・戰鬥與傷害", "sub": "總戰力、同時傷害、防守撤退", "story": "蓋倫準備進攻。請先計算雙方的戰力，再決定如何分配傷害。", "lessons": [{"id": "combat", "title": "總戰力與同時傷害", "sub": "總戰力、坦克與致命傷害", "objective": "選取易大師及嬉鬧幽靈 → 一同進攻暗巷酒館 → 優先分配傷害給日輝守衛"}, {"id": "defend", "title": "防守、撤退與控制權", "sub": "防守戰力與控制權", "objective": "結束回合 → 分配傷害並守住暗巷酒館 → 等待下一回合據守得分"}, {"id": "buff", "title": "增益與戰力計算", "sub": "增益指示物與臨時戰力", "objective": "對御水者施放紀律 → 征服暗巷酒館"}]}, {"id": "ch4", "title": "第四章・法術對決", "sub": "焦點傳遞、行動反應、雙方傳遞先結算", "story": "本章由你決定何時出牌、何時傳遞焦點。", "lessons": [{"id": "focus", "title": "法術對決（一）：焦點傳遞", "sub": "焦點歸屬與連續傳遞", "objective": "派御水者進攻暗巷酒館 → 傳遞焦點 → 分配傷害並完成征服"}, {"id": "showdown", "title": "法術對決（二）：行動與反應牌", "sub": "行動牌與反應牌的使用時機", "objective": "派御水者進攻暗巷酒館 → 對御水者施放準備應戰 → 傳遞焦點並分配傷害"}, {"id": "bothpass", "title": "法術對決（三）：對手回應", "sub": "對手出牌後的焦點轉移", "objective": "派兩名單位一同進攻 → 傳遞焦點並等待對方出牌 → 對嬉鬧幽靈施放紀律並完成征服"}, {"id": "hiddenflip", "title": "法術對決（四）：翻開暗藏牌", "sub": "在對決中翻開暗藏牌", "objective": "結束回合 → 翻開格擋並選擇堅毅普羅 → 傳遞焦點並守住戰場"}]}, {"id": "ch5", "title": "第五章・法術、暗藏與反制", "sub": "反應窗口、反制、法術時機", "story": "易大師將示範如何把握時機，反制對方的法術。", "lessons": [{"id": "counter", "title": "暗藏與反制", "sub": "暗藏、反應窗口與反制", "objective": "在暗巷酒館暗藏格擋 → 結束回合 → 以抗爭反制袖劍"}, {"id": "timing", "title": "法術時機與抽牌", "sub": "在主階段使用反應牌", "objective": "施放冥想抽一張牌 → 在基地打出堅毅普羅"}]}, {"id": "ch6", "title": "第六章・關鍵字與裝備", "sub": "遊走、強攻、坦克、裝備費用", "story": "學習運用關鍵字和裝備，為單位創造進攻機會。", "lessons": [{"id": "keywords", "title": "關鍵字總覽：遊走", "sub": "遊走與戰場之間的移動", "objective": "選取易大師・精湛 → 直接移至班德爾樹 → 傳遞焦點並完成征服"}, {"id": "equip", "title": "裝備", "sub": "打出裝備與支付裝備費用", "objective": "打出兇殘之柄 → 將武器裝備於御水者 → 征服暗巷酒館"}]}, {"id": "ch7", "title": "第七章・最後一分與畢業", "sub": "最後一分、燃盡、完整練習賽", "story": "掌握最後一分的條件後，與蓋倫進行完整對局。", "lessons": [{"id": "finalpoint", "title": "最後一分", "sub": "征服與據守的獲勝條件", "objective": "派御水者征服暗巷酒館 → 確認改為抽一張牌 → 結束回合並據守獲勝"}, {"id": "burn", "title": "燃盡", "sub": "主牌堆耗盡與重新抽牌", "objective": "施放冥想 → 觀察棄牌回收及對手得分"}, {"id": "fullgame", "title": "完整練習賽・畢業戰", "sub": "使用易大師預組牌組完成對局", "objective": "完成起手調度 → 擊敗蓋倫並取得無極傳人稱號"}]}];
const TUT_RANKS_NEW=["入門弟子","練劍弟子","守陣弟子","悟劍弟子","破招弟子","鑄劍弟子","親傳弟子","無極傳人"];
const TUT_FLAT=[];TUT_CATALOG.forEach((ch,ci)=>ch.lessons.forEach((lv,li)=>TUT_FLAT.push({...lv,chapter:ci,lessonInChapter:li,flatIdx:TUT_FLAT.length})));
/* Progress: same keys as classic engine, incl. v1 ten-lesson migration (read-only here;
   engine writes v2 on completion). */
function tutProgressNew(){
 try{
  const raw=localStorage.getItem("fu-wen-zhan-chang-lian-xi:tutorial:v3");
  if(raw){const d=JSON.parse(raw);if(d&&Array.isArray(d.done))return[...new Set(d.done.filter(n=>Number.isInteger(n)&&n>=0&&n<TUT_FLAT.length))]}
 }catch(e){}
 return[]
}
const tutUnlockedNew=(i,done)=>i===0||done.includes(i-1)||done.includes(i);
function tutRankNew(done){const chDone=TUT_CATALOG.filter(ch=>ch.lessons.every(lv=>done.includes(TUT_FLAT.find(f=>f.id===lv.id).flatIdx))).length;return TUT_RANKS_NEW[Math.min(chDone,TUT_RANKS_NEW.length-1)]}
/* Guided proof lesson: 打出單位與休眠進場 (play -> end turn -> move -> conquer). */
const GUIDE_IDX=TUT_FLAT.find(l=>l.id==="enter").flatIdx;

/* Step -> exact target cards/units (audited vs engine setups + step text).
   Only these glow; other playable cards' generic glow is suppressed.
   Keys: lessonId:stepIndex. cards=hand card ids, units=own unit card ids,
   gear=own gear card ids. Steps not listed fall back to hl type
   (endturn button / destination spots / modal prompt). */
const GUIDE_TARGETS={
 "setup:1":{cards:["stalwart","clockwork"]},
 "turnflow:1":{cards:["clockwork"]},
 "runes:1":{cards:["ogs004"]},
 "enter:0":{cards:["stalwart"]},"enter:2":{units:["stalwart"]},
 "playunit:0":{cards:["confront"]},"playunit:1":{cards:["stalwart"]},"playunit:2":{units:["stalwart"]},
 "conquer:0":{units:["stalwart"]},
 "hold:1":{cards:["wielder"]},
 "combat:0":{units:["ogs009","playful"]},
 "buff:0":{cards:["discipline"]},"buff:1":{units:["wielder"]},
 "focus:0":{units:["wielder"]},
 "showdown:0":{units:["wielder"]},
 "bothpass:0":{units:["playful","clockwork"]},
 "counter:0":{cards:["block"]},
 "timing:0":{cards:["meditation"]},"timing:1":{cards:["stalwart"]},
 "keywords:0":{units:["ogs009"]},
 "equip:0":{cards:["sfd042"]},"equip:1":{gear:["sfd042"]},"equip:2":{units:["wielder"]},
 "finalpoint:0":{units:["wielder"]},
 "burn:0":{cards:["meditation"]}
};
// Use the same whitelist for the board, tap / drag and secondary action menus.
function guidedActions(g){
 const t=g?.tutorial,lesson=t&&TUT_FLAT[t.idx]?.id;
 if(!lesson||lesson==='fullgame')return null;
 const key=lesson+':'+t.step,rule=GUIDE_TARGETS[key]||{};
 const group=lesson==='combat'||lesson==='bothpass';
 const units=rule.units||((['combat','keywords','conquer'].includes(lesson)&&t.step===1)?GUIDE_TARGETS[lesson+':0'].units:null);
 const choice=lesson==='counter'?'hide:0':lesson==='hold'?'loc:0':
   ['confront','discipline','meditation','sfd042'].includes(rule.cards?.[0])?'play':'loc:base';
 const destination=lesson==='keywords'?1:0;
 const ready=units&&g.selection.length===(group?2:1);
 return {units,group,ready,destination,allow(name,a){
  if(name==='clear')return true;
  if(name==='play')return rule.cards?.includes(a.id)&&a.choice===choice;
  if(name==='end')return t.hl==='.endturn';
  if(name==='equip')return rule.gear?.includes(g.players[0].gear[a]?.cardId);
  if(name==='select')return units?.includes(g.players[0].units.find(u=>u.uid===a)?.cardId);
  return name==='move'&&ready&&a===destination
 }}
}
function guideChoices(g,card){
 const guard=guidedActions(g);
 return !card?[]:guard?card.choices.filter(o=>guard.allow('play',{id:card.id,choice:o.choice})):card.choices
}
let guideIdx=null,guideMini=false;
function resetTutorialProgress(){try{localStorage.removeItem("fu-wen-zhan-chang-lian-xi:tutorial:v3")}catch(e){}render()}
function guideToggleMini(){guideMini=!guideMini;guidePaint()}
function learnPage(){
 const done=tutProgressNew(),next=TUT_FLAT.findIndex((lv,i)=>!done.includes(i)&&tutUnlockedNew(i,done));
 return heading(tr('教學','Training'),'<small>'+done.length+'/'+TUT_FLAT.length+tr(' 課',' lessons')+'</small>')+
 `<div class="tut-hero"><img src="art/l-masteryi.webp" alt=""><div><b>${tr('易大師收徒','Master Yi\'s course')}</b><span>${tr('7 章 21 課，由淺入深；陪練蓋倫。稱號：','7 chapters, 21 lessons. Rank: ')}${tutRankNew(done)}</span>
 <div class="tut-prog"><i style="width:${Math.round(done.length/TUT_FLAT.length*100)}%"></i></div></div></div>
 <div class="stack">
 ${next>=0?btn((done.length?tr('繼續：','Continue: '):tr('開始教學：','Start: '))+TUT_FLAT[next].title,`startGuided(${next})`,'gold'):''}
 ${done.length?btn(tr('重置教學進度','Reset tutorial progress'),'resetTutorialProgress()'):''}
 </div>`+
 TUT_CATALOG.map((ch,ci)=>{
  const chDone=ch.lessons.filter(lv=>done.includes(TUT_FLAT.find(f=>f.id===lv.id).flatIdx)).length;
  return `<div class="tut-chapter"><div class="tut-chead"><b>${ch.title}</b><small>${chDone}/${ch.lessons.length}</small></div><p class="tut-story">${ch.story}</p><div class="stack">`+
  ch.lessons.map(lv=>{const f=TUT_FLAT.find(x=>x.id===lv.id),i=f.flatIdx,isDone=done.includes(i),un=tutUnlockedNew(i,done);
   return `<button class="item tut-row ${isDone?'done':''}" ${un?'':`disabled`} onclick="startGuided(${i})"><span class="tut-no">${isDone?'✓':un?lv.lessonInChapter+1||f.lessonInChapter+1:'🔒'}</span><span><b>${lv.title}</b><small>${lv.sub}・${tr('目標：','Goal: ')}${lv.objective}</small></span>${ico('right')}</button>`}).join('')+
  `</div></div>`}).join('')
}
function startGuided(idx,bypass=false){guideIdx=idx;guideMini=false;startBattle({tutorial:idx,bypass})}
function guideExit(){guideIdx=null;leave();go('learn')}
function guideReplay(){const i=guideIdx;if(i==null)return;startGuided(i,true)}
/* Map classic highlight selectors to new-shell DOM. Dynamic: once a card/unit is
   selected, the glowing destination spot becomes the target. */
function guideTargets(){
 if(guideIdx==null||!game||!game.tutorial)return[];
 const guard=guidedActions(game);
 if(!guard||!game.canAct)return [];
 const spots=[...battle.querySelectorAll('.spot')];
 if(spots.length)return spots;
 const t=game.tutorial,lv=TUT_FLAT[t.idx],spec=lv?GUIDE_TARGETS[lv.id+':'+t.step]:null;
 if(guard.units)return [...battle.querySelectorAll('.piece[data-owner="0"][data-uid]')].filter(n=>guard.units.includes(n.dataset.card)&&!game.selection.includes(+n.dataset.uid));
 if(spec){
  const out=[];
  if(spec.cards){const hand=game.players[0].hand;
   battle.querySelectorAll('.hand button[data-i]').forEach(b=>{const c=hand[+b.dataset.i];if(c&&spec.cards.includes(c.id))out.push(b)})}

  if(spec.gear)battle.querySelectorAll('.piece[data-owner="0"][data-gear]').forEach(n=>{if(spec.gear.includes(n.dataset.card))out.push(n)});
  if(out.length)return out;
 }
 const hl=t.hl||'';
 if(hl.includes('endturn')){const b=battle.querySelector('.action button.gold');return b?[b]:[]}
 /* No generic fallback glow: a step without a mapped target (info/modal
    steps) highlights nothing rather than the wrong card. */
 return[]
}
function guidePaint(){
 /* Runtime advances lessons internally （下一課/重玩）; keep host index in sync
    or coach replay/guard act on the previous lesson. */
 if(game&&game.tutorial){if(guideIdx!==game.tutorial.idx)guideMini=false;guideIdx=game.tutorial.idx;}
 battle.querySelectorAll('.guide-hl').forEach(n=>n.classList.remove('guide-hl'));
 let coach=battle.querySelector('.guide-coach');
 battle.classList.toggle('guide-on',!!guidedActions(game));
 if(guideIdx==null||!game||!game.tutorial){coach?.remove();return}
 /* Coach only in battle: never over lesson intro/dialogue or completion modal. */
 if(frame&&['intro','done'].includes(frame.dataset.promptKind)){coach?.remove();battle.querySelectorAll('.guide-hl').forEach(n=>n.classList.remove('guide-hl'));return}
 const t=game.tutorial,targets=guideTargets();
 targets.forEach(n=>n.classList.add('guide-hl'));
 if(!coach){coach=document.createElement('div');coach.className='guide-coach';battle.append(coach)}
 const dots=Array.from({length:t.steps},(_,i)=>`<i class="${i<t.step?'done':i===t.step?'on':''}"></i>`).join('');
 coach.classList.toggle('prompting',!!(frame&&frame.classList.contains('prompting')));
 coach.classList.toggle('mini',guideMini);
 /* Auto-place opposite the glowing target: target in lower half -> card on top. */
 const br=battle.getBoundingClientRect();
 let atTop=true;
 if(targets.length){const r=targets[0].getBoundingClientRect();atTop=(r.top+r.height/2-br.top)>br.height*0.42}
 coach.classList.toggle('at-top',atTop);coach.classList.toggle('at-bottom',!atTop);
 const step=Math.min(t.step+1,t.steps)+' / '+t.steps;
 const guard=guidedActions(game);
 const hint=targets.some(n=>n.classList.contains('spot'))?tr('請選擇發光的目的地。','Tap the highlighted destination.'):
  guard?.group&&game.selection.length===1?tr('請選取另一名發光的單位，兩者將一同進攻。','Select the other unit to attack together.'):t.text;
 const focus=game.focus?(t.chapterIdx<3?tr('本課會自動傳遞焦點。','Focus passes automatically.'):tr('你可以回應或傳遞焦點。','Respond or pass focus.')):'';
 const stamp=JSON.stringify([t.idx,step,hint,focus,guideMini]);
 if(coach.dataset.stamp===stamp)return;
 coach.dataset.stamp=stamp;
 coach.innerHTML=guideMini?`<button class="guide-mini-btn" onclick="guideToggleMini()">${tr('展開提示','Show tip')} · ${step}</button>`:
 `<div class="guide-main">
  <div class="guide-head"><img src="royal/yi.webp" alt=""><b>${escapeText(t.lesson)}</b><span>${step}</span></div>
  <div class="guide-step" aria-live="polite">${hint} ${focus}</div>
  <div class="guide-foot"><span class="guide-dots">${dots}</span>
   <button onclick="guideReplay()">${tr('重玩','Retry')}</button>
   <button onclick="guideExit()">${tr('離開','Exit')}</button>
   <button onclick="guideToggleMini()">${tr('收起','Hide')}</button></div></div>`;
}
/* Wrong-tap guard: during guided steps, taps outside target/coach/modal get a
   hint instead of messing up the scripted state. */
battle.addEventListener('pointerdown',e=>{
 if(guideIdx==null||!game||!game.tutorial||!modal.hidden)return;
 if(frame&&frame.classList.contains('prompting'))return;
 if(e.target.closest('.guide-coach'))return;
 const targets=guideTargets();if(!targets.length)return;
 if(targets.some(n=>n===e.target||n.contains(e.target)))return;
 /* Allow tapping the selected hand card again (inspect) and menu/log icons. */
 if(e.target.closest('.hand button.picked,.rail .icon')||((selected>=0||game.selection.length)&&e.target.closest('.action button.gold')))return;
 e.preventDefault();e.stopPropagation();
 notify(tr('請依照提示選擇發光的目標。','Follow the glowing target.'));
},true);
