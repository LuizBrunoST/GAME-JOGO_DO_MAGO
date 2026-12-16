/* Central prices, capacities and atomic purchase rules. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.GameRules=factory();
})(globalThis,function(){
  const upgrades={
    vitality:{name:'Vitalidade',step:2,prices:[20,35,55]},
    energy:{name:'Energia Arcana',step:2,prices:[15,30,45]},
    power:{name:'Poder Mágico',step:1,prices:[25,45,70]}
  };
  const consumables={
    health:{name:'Recuperar vida',price:10},
    mana:{name:'Recuperar mana',price:1}
  };
  const fresh=()=>({vitality:0,energy:0,power:0});
  function validUpgrades(u){
    return !!u && Object.keys(upgrades).every(k=>Number.isInteger(u[k])&&u[k]>=0&&u[k]<=upgrades[k].prices.length);
  }
  function limits(u){
    return {health:8+u.vitality*upgrades.vitality.step,
      mana:8+u.energy*upgrades.energy.step,damage:1+u.power*upgrades.power.step};
  }
  function purchase(state,item,quantity=1){
    if(!state||!validUpgrades(state.upgrades)||!Number.isInteger(state.coins)||state.coins<0)
      return {error:'Estado inválido.'};
    if(!Number.isInteger(quantity)||quantity<1||quantity>5) return {error:'Quantidade inválida.'};
    const max=limits(state.upgrades);
    let cost;
    const next={...state,upgrades:{...state.upgrades}};
    if(Object.hasOwn(consumables,item)){
      if(!Number.isInteger(state[item])||state[item]<0||state[item]+quantity>max[item])
        return {error:'A quantidade excede a capacidade máxima.'};
      cost=consumables[item].price*quantity;
      next[item]+=quantity;
    } else if(Object.hasOwn(upgrades,item)){
      const level=state.upgrades[item];
      if(quantity!==1) return {error:'Compre uma melhoria por vez.'};
      if(level>=upgrades[item].prices.length) return {error:'Melhoria no nível máximo.'};
      cost=upgrades[item].prices[level];next.upgrades[item]++;
      const updated=limits(next.upgrades);
      if(item==='vitality') next.health+=updated.health-max.health;
      if(item==='energy') next.mana+=updated.mana-max.mana;
    } else return {error:'Item desconhecido.'};
    if(state.coins<cost) return {error:'Moedas insuficientes.'};
    next.coins-=cost;
    return {state:next,cost};
  }
  return {upgrades,consumables,fresh,validUpgrades,limits,purchase};
});
