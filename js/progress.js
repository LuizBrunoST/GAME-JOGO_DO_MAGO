/* Versioned checkpoint storage. Only phase starts are restored. */
(function(root,factory){
  if(typeof module === 'object' && module.exports) module.exports=factory();
  else root.GameProgress=factory();
})(typeof globalThis !== 'undefined' ? globalThis : this,function(){
  const KEY='jogo-do-mago.progress', VERSION=1, TOTAL=4;
  const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  function fresh(){
    return {version:VERSION,current:1,completed:0,coins:0,health:8,mana:8,
      settings:{volume:0,reduceMotion:false}};
  }
  function validate(v){
    if(!v || v.version!==VERSION || !integer(v.completed,0,TOTAL) ||
      !integer(v.current,1,Math.min(TOTAL,v.completed+1)) ||
      !integer(v.coins,0,1000000) || !integer(v.health,1,8) ||
      !integer(v.mana,0,8) || !v.settings ||
      !integer(v.settings.volume,0,100) || typeof v.settings.reduceMotion!=='boolean') return null;
    return {version:VERSION,current:v.current,completed:v.completed,coins:v.coins,
      health:v.health,mana:v.mana,settings:{volume:v.settings.volume,reduceMotion:v.settings.reduceMotion}};
  }
  function read(storage){
    try {
      const raw=storage.getItem(KEY);
      if(raw===null) return {status:'empty',state:fresh()};
      let parsed;
      try {parsed=JSON.parse(raw);} catch(e){return {status:'invalid',state:fresh()};}
      const state=validate(parsed);
      if(parsed && Number.isInteger(parsed.version) && parsed.version>VERSION)
        return {status:'future',state:fresh()};
      return state?{status:'valid',state}:{status:'invalid',state:fresh()};
    } catch(e){return {status:'unavailable',state:fresh()};}
  }
  function write(storage,state,replace=false){
    const clean=validate(state);
    if(!clean) return false;
    try {
      if(!replace && read(storage).status==='future') return false;
      storage.setItem(KEY,JSON.stringify(clean));return true;
    } catch(e){return false;}
  }
  function canEnter(state,id){
    return !!validate(state)&&integer(id,1,Math.min(TOTAL,state.completed+1));
  }
  function enter(state,id){
    if(!canEnter(state,id)) return null;
    return {...validate(state),current:id};
  }
  function complete(state,id,resources){
    if(!canEnter(state,id) || id!==state.current) return null;
    const next={...validate(state),completed:Math.max(state.completed,id),
      current:Math.min(TOTAL,id+1),coins:resources.coins,
      health:Math.max(1,resources.health),mana:resources.mana};
    return validate(next);
  }
  return {KEY,VERSION,TOTAL,fresh,validate,read,write,canEnter,enter,complete};
});
