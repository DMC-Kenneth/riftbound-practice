// Default player name is Player; a deliberately saved name (incl. Kenneth)
// persists via arcane-royal:profile:v1. Deck payload keeps deck name+list.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert');
const app = fs.readFileSync('dist/app.js', 'utf8');
assert(!app.includes("username='Kenneth'"), 'Kenneth must not be the default');
assert(app.includes("username='Player'"));
const head = app.slice(app.indexOf('let page='), app.indexOf('const tr='));
function loadProfile(store) {
  const ctx = { DECKS: [{id:'vex'}], localStorage: { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, v) }, console };
  vm.runInNewContext(head + ';globalThis.__u=username;globalThis.__p=persistProfile;globalThis.__set=(n,a)=>{username=n;avatar=a;persistProfile()}', ctx);
  return ctx;
}
let store = new Map();
assert.equal(loadProfile(store).__u, 'Player', 'fresh install shows Player');
let ctx = loadProfile(store); ctx.__set('Kenneth', 2);
ctx = loadProfile(store);
assert.equal(ctx.__u, 'Kenneth', 'deliberately saved Kenneth is preserved');
console.log('PASS profile: default Player, saved name persists');
