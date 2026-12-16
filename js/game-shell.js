/* Menu, live checkpoints, shop and progression. */
const GameShell=(function(){
  const P=GameProgress,R=GameRules;
  let storage,loaded,checkpoint,screen='menu',active=false,audio,root;
  let warning='',lastBuy=0,manualOrigin='menu';
  try{storage=window.localStorage;}catch(e){storage=null;}
  loaded=P.read(storage);checkpoint=loaded.state;
  function persist(state=checkpoint,replace=false){
    if(P.write(storage,state,replace)){
      checkpoint=state;loaded={status:'valid',state};warning='';return true;
    }
    const remote=P.read(storage);
    warning=['valid','recovered','migrated'].includes(remote.status)&&remote.state.rev!==state.rev
      ?'O progresso mudou em outra aba. Recarregue a página antes de salvar.'
      :'Não foi possível salvar no armazenamento local.';
    return false;
  }
  function limits(){return R.limits(checkpoint.upgrades);}
  function capture(){
    const world=WorldRuntime.capture(),grid=map.data.background;
    if(!GameWorld.safePosition(grid,world.x,world.y,mage.size)){
      const previous=checkpoint.world;
      const start=data.levels[level-1].start;
      const safe=previous&&GameWorld.safePosition(grid,previous.x,previous.y,mage.size)
        ?previous:{x:(start.x+0.5)*map.tile_size,y:(start.y+0.5)*map.tile_size,mirror:false};
      world.x=safe.x;world.y=safe.y;world.mirror=safe.mirror;world.relocated=true;
    }
    return {...checkpoint,current:level,coins:coin_counter,health:Math.max(1,health),
      mana,world};
  }
  function saveLive(){
    if(!active||health<=0) return false;
    const previousWarning=warning;
    const ok=persist(capture());
    if(!ok&&warning!==previousWarning&&typeof toast!=='undefined') toast.makeToast(warning,3000);
    return ok;
  }
  function releaseKeys(){
    left_key_down=right_key_down=up_key_down=space_key_down=false;
    if(joystick) joystick.left=joystick.right=joystick.jump=joystick.shoot=false;
  }
  function show(kind,html){
    screen=kind;paused=true;releaseKeys();
    document.body.dataset.stage=String(level);
    document.body.classList.add('shell-open');
    document.body.classList.toggle('reduce-motion',checkpoint.settings.reduceMotion);
    root.hidden=false;root.classList.toggle('shop-card',kind==='shop');
    root.classList.toggle('manual-card',kind==='manual');
    root.setAttribute('aria-label',kind==='manual'?'Manual do Jogador':kind==='shop'?'Loja do Mago':'Jogo do Mago');
    root.innerHTML='<div class="shell-card">'+html+'</div>';
    const first=root.querySelector('button:not(:disabled)');
    if(first) first.focus({preventScroll:true});
  }
  const btn=(action,label,extra='')=>'<button type="button" data-action="'+action+'" '+extra+'>'+label+'</button>';
  function menu(){
    if(active) saveLive();
    active=false;
    const notice=warning||(
      loaded.status==='future'?'Há um save de versão mais recente. Ele será preservado até confirmar um novo jogo.':
      loaded.status==='invalid'?'O save está inválido. Você pode iniciar uma nova partida.':
      loaded.status==='recovered'?'A posição salva estava inválida. O ponto seguro foi recuperado.':
      loaded.status==='unavailable'?'O armazenamento local está indisponível.':'');
    show('menu','<div class="shell-art" aria-hidden="true"><i></i></div><p class="shell-kicker">CRÔNICAS DE PIXEL</p><h1>Jogo do Mago</h1>'+
      (notice?'<p role="status">'+notice+'</p>':'')+
      '<div class="shell-actions">'+btn('new','Novo jogo')+
      btn('continue','Continuar',['valid','migrated','recovered'].includes(loaded.status)?'':'disabled')+
      btn('levels','Selecionar fase')+btn('manual','Manual')+btn('settings','Configurações')+btn('credits','Créditos')+'</div>');
  }
  function confirmNew(){
    show('confirm','<h2>Iniciar novo jogo?</h2><p>O progresso e as melhorias salvos serão substituídos.</p>'+
      btn('reset','Confirmar novo jogo')+btn('menu','Cancelar'));
  }
  function applyCheckpoint(restore=true){
    coin_counter=checkpoint.coins;health=checkpoint.health;mana=checkpoint.mana;
    coin_ref.text=coin_counter;
    load_level(checkpoint.current);
    mage.vel.x=mage.vel.y=0;mage.in_double=false;mage.at_wall=false;
    if(!restore) mage.mirror=false;
    let recovered=false;
    if(restore && checkpoint.world && !WorldRuntime.restore(checkpoint.world)) recovered=true;
    update_stats();
    active=true;screen='game';root.hidden=true;
    document.body.classList.remove('shell-open');paused=false;releaseKeys();
    if(recovered || loaded.status==='recovered'||checkpoint.world?.relocated){
      toast.makeToast('Posição inválida. Retomada no último ponto seguro.',2500);
      saveLive();
    }
    if(warning) toast.makeToast(warning,2500);
  }
  function start(id){
    if(!P.canEnter(checkpoint,id)) return;
    if(active && !saveLive()) return;
    const next=P.enter(checkpoint,id);
    checkpoint={...next,coins:active?coin_counter:checkpoint.coins};
    applyCheckpoint(false);saveLive();
  }
  function restart(){
    const max=limits();
    checkpoint={...checkpoint,coins:active?coin_counter:checkpoint.coins,
      health:max.health,mana:max.mana,world:null};
    applyCheckpoint(false);saveLive();
  }
  function reset(){
    checkpoint={...P.fresh(),rev:checkpoint.rev,settings:checkpoint.settings};
    // A confirmed new game is the only operation allowed to replace a newer save.
    persist(checkpoint,true);
    applyCheckpoint(false);saveLive();
  }
  function levels(){
    const cards=data.levels.map((l,i)=>{
      const id=i+1,unlocked=P.canEnter(checkpoint,id);
      const status=id===checkpoint.current?'Atual':id<=checkpoint.completed?'Concluída':unlocked?'Desbloqueada':'Bloqueada';
      return '<article class="phase-card"><strong>'+id+' · '+l.name+'</strong><span>'+status+'</span>'+
        btn('phase-'+id,'Entrar',unlocked?'':'disabled')+'</article>';
    }).join('');
    show('levels','<h2>Selecionar fase</h2><div class="phase-grid">'+cards+'</div>'+btn('menu','Voltar'));
  }
  function settings(){
    show('settings','<h2>Configurações</h2><p>Setas para mover e pular, espaço para atacar. No toque, use os botões na tela.</p>'+
      '<label>Volume dos efeitos <input id="shell-volume" type="range" min="0" max="100" value="'+checkpoint.settings.volume+'"></label>'+
      '<label><input id="shell-motion" type="checkbox" '+(checkpoint.settings.reduceMotion?'checked':'')+'> Reduzir animações da interface</label>'+btn('menu','Voltar'));
    root.querySelector('#shell-volume').onchange=e=>persist({...checkpoint,settings:{...checkpoint.settings,volume:Number(e.target.value)}});
    root.querySelector('#shell-motion').onchange=e=>persist({...checkpoint,settings:{...checkpoint.settings,reduceMotion:e.target.checked}});
  }
  function pauseMenu(){
    if(!active) return;
    saveLive();
    show('pause','<h2>Partida pausada</h2>'+btn('resume','Continuar')+
      btn('manual','Manual')+btn('restart','Reiniciar fase')+btn('menu','Menu principal'));
  }
  function openManual(){
    if(!['menu','pause','game'].includes(screen)) return;
    if(screen==='game'&&(!active||paused)) return;
    manualOrigin=screen;
    if(active) saveLive();
    show('manual',GameManual.markup(data.levels));
  }
  function closeManual(){
    if(manualOrigin==='game') {
      resumeGame();questionmark.div.focus({preventScroll:true});
    } else if(manualOrigin==='pause'){
      pauseMenu();root.querySelector('[data-action="manual"]')?.focus();
    } else {
      menu();root.querySelector('[data-action="manual"]')?.focus();
    }
  }
  function shop(){
    if(!active||screen!=='game'||paused) return;
    const saved=saveLive();renderShop(saved?'':warning);
  }
  function renderShop(message=''){
    const scroll=root.querySelector('.shop-grid')?.scrollTop||0;
    const selected=root.contains(document.activeElement)?document.activeElement.dataset.buy:null;
    show('shop',GameShopUI.render(active?capture():checkpoint,message));
    GameShopUI.bind(root);
    root.querySelector('.shop-grid').scrollTop=scroll;
    if(selected) root.querySelector('[data-buy="'+selected+'"]')?.focus({preventScroll:true});
  }
  function buy(id){
    if(screen!=='shop'||Date.now()-lastBuy<700) return;
    lastBuy=Date.now();
    const qty=Number(root.querySelector('[data-quantity="'+id+'"]')?.value||1);
    const result=R.purchase(capture(),id,qty);
    if(result.error) return renderShop(result.error);
    // Commit the complete purchase before changing the live wallet or stats.
    if(!persist(result.state)) return renderShop(warning);
    coin_counter=checkpoint.coins;health=checkpoint.health;mana=checkpoint.mana;
    coin_ref.text=coin_counter;update_stats();sound('coin');
    renderShop('Compra realizada.');
  }
  function resumeGame(){
    root.hidden=true;document.body.classList.remove('shell-open');
    screen='game';paused=false;releaseKeys();
  }
  function advance(){
    if(!active||screen!=='game') return;
    const next=P.complete(capture(),level,{coins:coin_counter,health,mana});
    if(!next) return;
    checkpoint=next;
    if(level===P.TOTAL){
      persist();active=false;
      show('win','<h2>Expedição concluída</h2><p>Seu progresso foi registrado.</p>'+btn('menu','Menu principal'));
    } else {applyCheckpoint(false);saveLive();}
  }
  function defeat(){
    if(!active) return;
    const max=limits();
    // Preserve purchases and wallet. Death restarts the phase with full resources.
    checkpoint={...checkpoint,coins:coin_counter,health:max.health,mana:max.mana,world:null};
    persist();active=false;
    show('defeat','<h2>Fim de jogo</h2><p>As melhorias e moedas foram preservadas.</p>'+
      btn('restart','Reiniciar fase')+btn('menu','Menu principal'));
  }
  function sound(kind){
    if(!checkpoint.settings.volume) return;
    try{
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!AudioContext) return;
      audio=audio||new AudioContext();
      if(audio.state==='suspended') audio.resume().catch(()=>{});
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
      osc.type='square';osc.frequency.value=kind==='coin'?740:kind==='shoot'?360:220;
      gain.gain.setValueAtTime(checkpoint.settings.volume/100*0.035,t);
      gain.gain.exponentialRampToValueAtTime(0.001,t+0.09);
      osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+0.1);
    }catch(e){}
  }
  function init(){
    root=document.createElement('div');root.id='game-shell';root.setAttribute('role','dialog');
    root.setAttribute('aria-modal','true');document.body.appendChild(root);
    if(['migrated','recovered'].includes(loaded.status)){
      const recovered=loaded.status==='recovered';
      persist();
      if(recovered) warning='Posição inválida recuperada. A fase será iniciada no ponto seguro.';
    }
    root.addEventListener('click',e=>{
      const tab=e.target.closest('[data-manual-tab]');
      if(tab&&screen==='manual'){GameManual.select(root,tab.dataset.manualTab,data.levels,true);return;}
      const item=e.target.closest('[data-buy]');
      if(item){buy(item.dataset.buy);return;}
      const action=e.target.closest('[data-action]')?.dataset.action;
      if(!action) return;
      if(action==='menu') return menu();
      if(action==='manual') return openManual();
      if(action==='manual-back') return closeManual();
      if(action==='new'){
        if(loaded.status==='empty'){
          const latest=P.read(storage);
          if(latest.status!=='empty'){loaded=latest;checkpoint=latest.state;}
        }
        return loaded.status==='empty'?reset():confirmNew();
      }
      if(action==='reset') return reset();
      if(action==='continue'&&['valid','migrated','recovered'].includes(loaded.status)) return applyCheckpoint();
      if(action==='levels') return levels();
      if(action.startsWith('phase-')) return start(Number(action.slice(6)));
      if(action==='settings') return settings();
      if(action==='credits') return show('credits','<h2>Créditos</h2><p>Jogo do Mago 2.0 · Luiz Bruno</p>'+btn('menu','Voltar'));
      if(action==='resume'||action==='shop-close') return resumeGame();
      if(action==='restart') return restart();
    });
    document.getElementById('shell-pause').addEventListener('click',pauseMenu);
    questionmark.div.tabIndex=0;
    questionmark.div.setAttribute('aria-label','Abrir Manual do Jogador');
    questionmark.div.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();openManual();}
    });
    window.addEventListener('keydown',e=>{
      if((e.key==='Escape'||e.key==='p'||e.key==='P')&&screen==='game'&&!paused){
        e.preventDefault();e.stopImmediatePropagation();pauseMenu();return;
      }
      if(screen!=='game'){
        if(screen==='manual'&&e.target.closest?.('[data-manual-tab]')&&GameManual.navigate(root,e.key,data.levels)){
          e.preventDefault();e.stopImmediatePropagation();return;
        }
        if(e.key==='Escape'&&screen==='manual'){e.preventDefault();closeManual();e.stopImmediatePropagation();return;}
        if(e.key==='Escape'&&screen==='pause') {e.preventDefault();resumeGame();}
        else if(e.key==='Escape'&&screen==='shop') {e.preventDefault();resumeGame();}
        else if(e.key==='Escape'&&!['menu','defeat','win'].includes(screen)) menu();
        if(!['Tab','Enter',' '].includes(e.key)) e.stopImmediatePropagation();
      }
    },true);
    window.addEventListener('keyup',e=>{if(screen!=='game') e.stopImmediatePropagation();},true);
    setInterval(()=>{if(active&&screen==='game'&&!paused) saveLive();},10000);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&active) saveLive();});
    window.addEventListener('pagehide',()=>{if(active) saveLive();});
    menu();
  }
  return {init,advance,previous:()=>{if(level>1) start(level-1);},defeat,pauseMenu,shop,openManual,
    sound,limits,saveLive,canEnter:id=>P.canEnter(checkpoint,id)};
})();

window.GameShell=GameShell;
