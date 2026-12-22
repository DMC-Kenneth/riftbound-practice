const {run}=require('./runtime-fixture.cjs');
(async()=>{
 let results=[],cards=run('auditCards.map(c=>({id:c.id,code:c.code,zh:c.zh,type:c.type,set:c.set,fx:c.fx,text:c.text}))');
 console.log('Catalog',cards.reduce((a,c)=>(a[c.set]=(a[c.set]||0)+1,a),{}));
 for(const c of cards){
  for(const mode of ["populated","empty","noResources"]){
   try{
    const res=await run(`(async()=>{auditReset(${mode==="populated"});const p=P(0);if(${mode==="noResources"}){p.runes=[];p.energyPool=0;p.powerPool={}}else if(${mode==="empty"}){p.energyPool=18;p.powerPool={any:12}};p.hand.push("${c.id}");let ok=await playCardFromHand(0,"${c.id}",{loc:"base"});await flushPendingTriggers();await flushPendingConquers();return {ok,bad:auditState(),log:G.log.slice(0,4)}})()`);
    if(res.bad.length)results.push({...c,mode,error:res.bad.join('; '),log:res.log});
   }catch(e){results.push({...c,mode,error:e.stack.split('\n').slice(0,4).join('\n')});}
  }
 }
 console.log('Card play scenarios:',cards.length*3,'failures:',results.length);
 require('fs').writeFileSync('/tmp/rift-card-failures.json',JSON.stringify(results,null,2));
 for(const r of results)console.log(r.id,r.zh,r.mode,r.error.split('\n')[0]);
 if(results.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1})
