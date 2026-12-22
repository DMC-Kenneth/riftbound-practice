// Focused regression: spell damage marks damage but does not reduce Might.
// Enemy 4-Might + 7-Might, each marked 3; attacker 8-Might.
// Displayed defender total stays 11, but lethal needed is 1 + 4 = 5,
// so 8 combat damage kills both (excess 3).
const assert = require('node:assert');
const { run } = require('./runtime-fixture.cjs');

(async () => {
  const out = await run(`(async()=>{
    auditReset(false,false);
    const atk=spawnToken(0,'recruit',0,true); atk.tokenMight=8;
    const d1=spawnToken(1,'recruit',0,true); d1.tokenMight=4; d1.damage=3;
    const d2=spawnToken(1,'recruit',0,true); d2.tokenMight=7; d2.damage=3;
    const total=bfMight(0,1);
    const assign=await assignDamage(0,[d1,d2],8,'atk');
    return {total,assign,
      d1Lethal:Math.max(1,might(d1,'def')-d1.damage),
      d2Lethal:Math.max(1,might(d2,'def')-d2.damage),
      d1Dies:d1.damage+(assign[d1.uid]||0)>=might(d1,'def'),
      d2Dies:d2.damage+(assign[d2.uid]||0)>=might(d2,'def')};
  })()`);
  assert.equal(out.total, 11, 'marked damage must not reduce displayed total Might');
  assert.equal(out.d1Lethal, 1);
  assert.equal(out.d2Lethal, 4);
  assert.equal(out.d1Dies, true);
  assert.equal(out.d2Dies, true);
  console.log('PASS combat damage: total Might 11 with 3+3 marked; lethal 1+4, 8 kills both', out.assign);
})().catch(e => { console.error(e); process.exit(1); });
