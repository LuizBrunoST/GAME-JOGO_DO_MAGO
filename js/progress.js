/* Versioned local saves with migration and revision checks across tabs. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory(require('./game-rules.js'),require('./world-save.js'));
  else root.GameProgress=factory(root.GameRules,root.GameWorld);
})(globalThis,function(R,W){
  const KEY='jogo-do-mago.progress',VERSION=2,TOTAL=4;
  const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  function fresh(){
    return {version:VERSION,rev:0,current:1,completed:0,coins:0,health:8,mana:8,
      upgrades:R.fresh(),world:null,settings:{volume:0,reduceMotion:false}};
  }
  function validate(v){
    if(!v||v.version!==VERSION||!integer(v.rev,0,Number.MAX_SAFE_INTEGER-1)||
      !integer(v.completed,0,TOTAL)||!integer(v.current,1,Math.min(TOTAL,v.completed+1))||
      !integer(v.coins,0,1000000)||!R.validUpgrades(v.upgrades)||!v.settings||
      !integer(v.settings.volume,0,100)||typeof v.settings.reduceMotion!=='boolean') return null;
    const max=R.limits(v.upgrades);
    if(!integer(v.health,1,max.health)||!integer(v.mana,0,max.mana)) return null;
    const world=v.world===null?null:W.validate(v.world,v.current);
    if(v.world!==null&&!world) return null;
    return {version:VERSION,rev:v.rev,current:v.current,completed:v.completed,coins:v.coins,
      health:v.health,mana:v.mana,upgrades:{...v.upgrades},world,
      settings:{volume:v.settings.volume,reduceMotion:v.settings.reduceMotion}};
  }
  function migrate(v){
    if(!v||v.version!==1||!integer(v.completed,0,TOTAL)||
      !integer(v.current,1,Math.min(TOTAL,v.completed+1))||!integer(v.coins,0,1000000)||
      !integer(v.health,1,8)||!integer(v.mana,0,8)||!v.settings||
      !integer(v.settings.volume,0,100)||typeof v.settings.reduceMotion!=='boolean') return null;
    return {...fresh(),current:v.current,completed:v.completed,coins:v.coins,
      health:v.health,mana:v.mana,settings:{...v.settings}};
  }
  function read(storage){
    try{
      const raw=storage.getItem(KEY);
      if(raw===null) return {status:'empty',state:fresh()};
      let v;
      try{v=JSON.parse(raw);}catch(e){return {status:'invalid',state:fresh()};}
      if(v&&Number.isInteger(v.version)&&v.version>VERSION) return {status:'future',state:fresh()};
      if(v?.version===1){
        const state=migrate(v);
        return state?{status:'migrated',state}:{status:'invalid',state:fresh()};
      }
      let state=validate(v);
      if(state) return {status:'valid',state};
      // Preserve the valid wallet and upgrades if only the world snapshot is corrupt.
      if(v?.version===VERSION && v.world!=null){
        state=validate({...v,world:null});
        if(state) return {status:'recovered',state};
      }
      return {status:'invalid',state:fresh()};
    }catch(e){return {status:'unavailable',state:fresh()};}
  }
  function write(storage,state,replace=false){
    const clean=validate(state);
    if(!clean) return false;
    try{
      const old=read(storage);
      if(!replace && (old.status==='future'||old.status==='unavailable'||
        (['valid','recovered','migrated'].includes(old.status)&&old.state.rev!==clean.rev))) return false;
      const rev=Math.max(clean.rev,old.state.rev)+1;
      if(!Number.isSafeInteger(rev)) return false;
      const next={...clean,rev};
      storage.setItem(KEY,JSON.stringify(next));
      state.rev=rev;
      return true;
    }catch(e){return false;}
  }
  function canEnter(state,id){
    return !!validate(state)&&integer(id,1,Math.min(TOTAL,state.completed+1));
  }
  function enter(state,id){
    return canEnter(state,id)?{...validate(state),current:id,world:null}:null;
  }
  function complete(state,id,resources){
    if(!canEnter(state,id)||id!==state.current) return null;
    return validate({...state,completed:Math.max(state.completed,id),current:Math.min(TOTAL,id+1),
      coins:resources.coins,health:Math.max(1,resources.health),mana:resources.mana,world:null});
  }
  return {KEY,VERSION,TOTAL,fresh,validate,migrate,read,write,canEnter,enter,complete};
});
