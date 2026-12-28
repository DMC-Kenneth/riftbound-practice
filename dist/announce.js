/* 更新公告：每次更新後玩家第一次開 game 彈出，睇完唔再彈；
   設定入面可以隨時再開嚟睇。新增更新時喺 CHANGELOG 最前加一項，
   id 用日期+序號，唔好重用舊 id。 */
const CHANGELOG=[
 {id:'2026-12-28-v2.0c',version:'v2.0c',date:'2026-12-28',items:[
  'AI 不再將增益法術用在對手單位身上；戰場上沒有自己的單位時，也不會亂打增益法術。',
  '「黑市掮客」效果修正：從正面朝下打出牌時會正確打出金幣衍生物，包括以暗藏牌反制時；有多隻掮客在場時，每隻都會各打出一枚金幣。'
 ],footer:'連線對戰時，請雙方使用 v2.0c。'},
 {id:'2026-12-28-v2.0b',version:'v2.0b',date:'2026-12-28',items:[
  '修正更改角色名稱及打字時鍵盤未能正常彈出的問題。',
  'AI 不再將「死亡之握」當作解場牌打出；需要使用時，只會犧牲最弱的友方單位。',
  '不同起點的單位可以一起標準移動：有【遊走】的戰場單位可連同基地單位一同進攻另一戰場。'
 ],footer:'連線對戰時，請雙方使用 v2.0b。'},
 {id:'2026-12-28-v2.0a',version:'v2.0a',date:'2026-12-28',items:[
  '全新 Godot 介面支援直向與橫向顯示，並更新主頁、組牌及對戰動畫。',
  '無極道場共設 21 課，改善進攻、焦點傳遞與暗藏牌的操作提示及過關判定。',
  '修正長段落換行和間距，遊戲提示改用繁體中文書面語。'
 ],footer:'連線對戰時，請雙方使用 v2.0a。'},
 {id:'2026-12-25-1',version:'v1.9n',date:'2026-12-25',items:[
  '對手施放指定目標的法術時，反應窗口會顯示目標單位的控制者、位置及戰力。',
  '即使資源不足，反應窗口仍會顯示無法打出的反制牌，並列明缺少的能量或符能。計算可用資源時，也會包括印記及傳奇提供的符能。'
 ],footer:'《符文戰場》繁體中文版於 12 月 25 日推出。'}
];
const ANNOUNCE_SEEN='arcane-royal:announce-seen';
function announceSeenId(){try{return localStorage.getItem(ANNOUNCE_SEEN)||''}catch(e){return ''}}
function markAnnounceSeen(){try{localStorage.setItem(ANNOUNCE_SEEN,CHANGELOG[0].id)}catch(e){}}
function showAnnouncement(){
 const a=CHANGELOG[0];if(!a)return;
 sheet(tr('更新公告','What\'s new'),
  `<p><b>${a.version}</b> · ${a.date}</p>`+
  a.items.map(x=>`<p>・${escapeText(x)}</p>`).join('')+
  (a.footer?`<p style="margin-top:14px;text-align:center"><b>${escapeText(a.footer)}</b></p>`:'')+
  btn(tr('我知道了','Got it'),'markAnnounceSeen();closeSheet()','gold'));
}
function maybeShowAnnouncement(){
 if(CHANGELOG.length&&announceSeenId()!==CHANGELOG[0].id)showAnnouncement();
}
setTimeout(maybeShowAnnouncement,600);
