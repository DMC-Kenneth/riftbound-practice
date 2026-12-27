const assert=require('node:assert/strict'),fs=require('node:fs');
const js=fs.readFileSync('dist/godot-native.js','utf8');
const css=fs.readFileSync('dist/godot-native.css','utf8');
assert(css.includes('#sanctuary.native .ime-entry{display:none}'),'native hides ime-entry (precondition)');
assert(js.includes("if(m.screen==='editor')shell.classList.remove('native')"),'editor removes native so ime-entry is visible/tappable');
assert(js.includes("['mull','editor','viewer'].includes(model.screen)"),'handoff does not re-add native during editor');
console.log('PASS editor keyboard: native removed in editor, ime-entry visible');
