// Verify the common line model. Actual rendered geometry is checked by smoke.gd.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const src=fs.readFileSync('dist/godot-native.js','utf8');
const ruler={measureText:s=>({width:Array.from(s).reduce((w,c)=>w+(/[ -~]/.test(c)?7:14),0)})};
const flow=vm.runInNewContext(src.slice(src.indexOf(' function flowLines'),src.indexOf(' document.fonts?.load'))+';flowModel',{ruler});
const label='在回合開始時，請先確認場上所有單位的狀態。接著，請檢查可用的符文，選擇手牌中的「堅毅普羅」，再將該單位部署至基地。'.repeat(2);
for(const duelDialog of [true,false]){
 const row={kind:'textblock',label};
 flow({screen:'panel',entries:[row],duelDialog});
 assert(row.lines.length>=5);
 for(const lines of [row.lines,row.wideLines]){
  assert.equal(lines.join(''),label);assert(!lines.some(x=>/^\s|^[，。！？、」]|「$/.test(x)||!x))
 }
 assert(duelDialog?row.lines.length>row.wideLines.length:row.lines.length===row.wideLines.length)
}
const story={screen:'story',line:'觀察回合開始時的變化\n在基地打出發條管理員\n結束回合'};
flow(story);assert.equal(story.speechLines.join('\n'),story.line);
console.log('PASS Traditional Chinese long paragraphs, punctuation, wide mode and explicit mission steps');
