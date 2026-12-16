const assert=require('node:assert/strict');
const R=require('../js/game-rules.js'),P=require('../js/progress.js'),W=require('../js/world-save.js');
const store={raw:null,getItem(){return this.raw;},setItem(k,v){this.raw=v;}};
let s={...P.fresh(),coins:200,health:3,mana:2,
  world:{level:1,x:80,y:80,mirror:true,coins:[[2,2]],enemies:[{x:90,y:80,mirror:false,species:2}]}};
assert(P.write(store,s));
const stale=structuredClone(s);
let result=R.purchase(s,'health',3);
assert.equal(result.state.health,6);assert.equal(result.state.coins,170);
s=result.state;assert(P.write(store,s));
result=R.purchase(s,'mana',5);
assert.equal(result.state.mana,7);assert.equal(result.state.coins,165);
s=result.state;assert(P.write(store,s));
for(const item of ['vitality','energy','power']){
  result=R.purchase(s,item);
  assert(!result.error);s=result.state;assert(P.write(store,s));
}
assert.deepEqual(R.limits(s.upgrades),{health:10,mana:10,damage:2});
assert.equal(P.read(store).state.upgrades.power,1);
assert.equal(P.read(store).state.world.mirror,true);
assert.equal(P.write(store,stale),false); // stale tab / duplicate transaction
assert(R.purchase({...s,coins:0},'power').error);
assert(R.purchase(s,'health',5).error);
assert(R.purchase(s,'power',2).error);
assert(R.purchase(s,'__proto__').error);
let rich={...P.fresh(),coins:1000};
for(let i=0;i<3;i++)rich=R.purchase(rich,'power').state;
assert(R.purchase(rich,'power').error);
const old={version:1,current:2,completed:1,coins:14,health:6,mana:4,
  settings:{volume:20,reduceMotion:false}};
store.raw=JSON.stringify(old);
const migrated=P.read(store);
assert.equal(migrated.status,'migrated');assert.equal(migrated.state.current,2);
assert.deepEqual(migrated.state.upgrades,R.fresh());assert(P.write(store,migrated.state));
store.raw=JSON.stringify({...migrated.state,world:{level:2,x:-3}});
assert.equal(P.read(store).status,'recovered');
assert.equal(P.read(store).state.coins,14);
assert.equal(P.read(store).state.world,null);
assert(W.safePosition(['11111','10001','10001','11111'],48,48));
assert(!W.safePosition(['11111','10001','10001','11111'],16,48));
assert(!W.safePosition(['11111','10001','10001','11111'],160,48));
assert(!W.validate({level:1,x:48,y:48,mirror:false,coins:[[1,1],[1,1]],enemies:[]},1));
console.log('Compras, limites, revisões, migração e validação do mundo passaram.');
