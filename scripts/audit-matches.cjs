const {run}=require('./runtime-fixture.cjs');
const assert=require('node:assert/strict');
(async()=>{
 let fails=[],games=0,turns=0,finished=0;
 let pools=run('ENV_ORDER.map(e=>({env:e,decks:[...PRESETS,...META,...PRESETS3].filter(d=>deckInEnv(d,e)&&!validateDeck(d).length).map(d=>d.name)}))');
 console.log('Legal preset pools',pools.map(x=>[x.env,x.decks.length]));
 for(const {env,decks} of pools){
  for(let a=0;a<decks.length;a++)for(let b=0;b<decks.length;b++){
   if(a===b)continue;
   try{
    const res=await run(`(async()=>{formatEnv="${env}";difficulty="hard";const pool=[...PRESETS,...META,...PRESETS3].filter(d=>deckInEnv(d,formatEnv)&&!validateDeck(d).length);newGame(pool[${a}],pool[${b}],{first:${(a+b)%2}});G.players.forEach(p=>p.isAI=true);let n=0;while(!G.over&&n++<90){const pi=G.turn;await takeTurn(pi);const bad=auditState();if(bad.length)throw new Error(bad.join("; "));if(G.over)break;if(P(pi).extraTurns>0){P(pi).extraTurns--;continue}G.turn=opp(pi);if(G.turn===G.first)G.turnNo++}return {n,over:G.over,score:G.players.map(p=>p.score),last:G.log.slice(0,5)}})()`);
    games++;turns+=res.n;finished+=!!res.over;
    if(!res.over)fails.push({env,a:decks[a],b:decks[b],error:'90-turn limit',res});
   }catch(e){fails.push({env,a:decks[a],b:decks[b],error:e.stack.split('\n').slice(0,5).join('\n')})}
  }
  console.log(env,'progress',games,finished,turns,'failures',fails.length);
 }
 console.log('Matches',games,'completed',finished,'turns',turns,'failures',fails.length);
 require('fs').writeFileSync('/tmp/rift-match-failures.json',JSON.stringify(fails,null,2));for(const f of fails.slice(0,30))console.log(f.env,f.a,f.b,f.error.split('\n')[0]);
 if(fails.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1})
