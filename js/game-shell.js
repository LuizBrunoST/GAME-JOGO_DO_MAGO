/* Menu, checkpoints and progression. Engine functions remain in ScriptJavaScript.js. */
const GameShell=(function(){
  const P=GameProgress;
  let storage, loaded, checkpoint, screen='menu', active=false, audio;
  try {storage=window.localStorage;} catch(e){storage=null;}
  loaded=P.read(storage);
  checkpoint=loaded.state;
  let root;
  function persist(replace=false){
    const ok=P.write(storage,checkpoint,replace);
    if(ok) loaded={status:'valid',state:checkpoint};
    else if(loaded.status!=='future') loaded={status:'unavailable',state:checkpoint};
    return ok;
  }
  function releaseKeys(){
    left_key_down=right_key_down=up_key_down=space_key_down=false;
    if(joystick) joystick.left=joystick.right=joystick.jump=joystick.shoot=false;
  }
  function show(kind,html){
    screen=kind; paused=true; releaseKeys();
    document.body.classList.add('shell-open');
    document.body.classList.toggle('reduce-motion',checkpoint.settings.reduceMotion);
    root.hidden=false;root.innerHTML='<div class="shell-card">'+html+'</div>';
    const first=root.querySelector('button:not(:disabled)');
    if(first) first.focus();
  }
  const btn=(action,label,extra='')=>'<button type="button" data-action="'+action+'" '+extra+'>'+label+'</button>';
  function menu(){
    active=false;
    const notice=loaded.status==='future'?'Há um save de versão mais recente. Ele será preservado até você confirmar um novo jogo.':
      loaded.status==='invalid'?'O save encontrado é inválido. Você pode iniciar uma nova partida.':
      loaded.status==='unavailable'?'O armazenamento local está indisponível ou não pôde ser lido.':'';
    show('menu','<div class="shell-art" aria-hidden="true"><i></i></div><p class="shell-kicker">CRÔNICAS DE PIXEL</p><h1>Jogo do Mago</h1>'+
      (notice?'<p role="status">'+notice+'</p>':'')+
      '<div class="shell-actions">'+btn('new','Novo jogo')+
      btn('continue','Continuar',loaded.status==='valid'?'':'disabled')+
      btn('levels','Selecionar fase')+btn('settings','Configurações')+btn('credits','Créditos')+'</div>');
  }
  function confirmNew(){
    show('confirm','<h2>Iniciar novo jogo?</h2><p>O progresso salvo será substituído.</p>'+
      btn('reset','Confirmar novo jogo')+btn('menu','Cancelar'));
  }
  function start(id){
    const next=P.enter(checkpoint,id);
    if(!next) return;
    checkpoint=next; persist();
    applyCheckpoint();
  }
  function applyCheckpoint(){
    coin_counter=checkpoint.coins;health=checkpoint.health;mana=checkpoint.mana;
    coin_ref.text=coin_counter;
    load_level(checkpoint.current);
    mage.vel.x=mage.vel.y=0;mage.in_double=false;mage.at_wall=false;
    update_stats();
    active=true;screen='game';root.hidden=true;
    document.body.classList.remove('shell-open');paused=false;
    releaseKeys();
  }
  function levels(){
    let cards=data.levels.map((l,i)=>{
      const id=i+1, unlocked=P.canEnter(checkpoint,id);
      const status=id===checkpoint.current?'Atual':id<=checkpoint.completed?'Concluída':unlocked?'Desbloqueada':'Bloqueada';
      return '<article class="phase-card"><strong>'+id+' · '+l.name+'</strong><span>'+status+'</span>'+
        btn('phase-'+id,'Entrar',unlocked?'':'disabled')+'</article>';
    }).join('');
    show('levels','<h2>Selecionar fase</h2><div class="phase-grid">'+cards+'</div>'+btn('menu','Voltar'));
  }
  function settings(){
    show('settings','<h2>Configurações</h2><p>Setas esquerda e direita para mover, seta para cima para pular e espaço para atacar. No toque, use os botões na tela.</p>'+
      '<label>Volume dos efeitos <input id="shell-volume" type="range" min="0" max="100" value="'+checkpoint.settings.volume+'"></label>'+
      '<label><input id="shell-motion" type="checkbox" '+(checkpoint.settings.reduceMotion?'checked':'')+'> Reduzir animações da interface</label>'+
      btn('back','Voltar'));
    root.querySelector('#shell-volume').oninput=e=>{checkpoint.settings.volume=Number(e.target.value);persist();};
    root.querySelector('#shell-motion').onchange=e=>{checkpoint.settings.reduceMotion=e.target.checked;persist();};
  }
  function pauseMenu(){
    if(!active) return;
    show('pause','<h2>Partida pausada</h2>'+btn('resume','Continuar')+
      btn('restart','Reiniciar fase')+btn('menu','Menu principal'));
  }
  function advance(){
    if(!active || screen!=='game') return;
    const next=P.complete(checkpoint,level,{coins:coin_counter,health,mana});
    if(!next) return;
    checkpoint=next;persist();
    if(level===P.TOTAL){
      active=false;
      show('win','<h2>Expedição concluída</h2><p>Seu progresso foi registrado.</p>'+btn('menu','Menu principal'));
    } else applyCheckpoint();
  }
  function defeat(){
    if(!active) return;
    show('defeat','<h2>Fim de jogo</h2><p>Retome do início da fase com os recursos do último ponto seguro.</p>'+
      btn('restart','Reiniciar fase')+btn('menu','Menu principal'));
  }
  function sound(kind){
    if(!checkpoint.settings.volume) return;
    try{
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!AudioContext) return;
      audio=audio||new AudioContext();
      if(audio.state==='suspended') audio.resume().catch(()=>{});
      const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
      osc.type='square';osc.frequency.value=kind==='coin'?740:kind==='shoot'?360:220;
      gain.gain.setValueAtTime(checkpoint.settings.volume/100*0.035,t);
      gain.gain.exponentialRampToValueAtTime(0.001,t+0.09);
      osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+0.1);
    }catch(e){}
  }
  let settingsReturn='menu';
  function init(){
    root=document.createElement('div');root.id='game-shell';root.setAttribute('role','dialog');
    root.setAttribute('aria-modal','true');document.body.appendChild(root);
    root.addEventListener('click',e=>{
      const action=e.target.closest('[data-action]')?.dataset.action;
      if(!action) return;
      if(action==='menu') return menu();
      if(action==='new') return loaded.status==='valid'||loaded.status==='future'||loaded.status==='invalid'||loaded.status==='unavailable'?confirmNew():reset();
      if(action==='reset') return reset();
      if(action==='continue' && loaded.status==='valid') return applyCheckpoint();
      if(action==='levels') return levels();
      if(action.startsWith('phase-')) return start(Number(action.slice(6)));
      if(action==='settings'){settingsReturn=screen;return settings();}
      if(action==='back') return settingsReturn==='pause'?pauseMenu():menu();
      if(action==='credits') return show('credits','<h2>Créditos</h2><p>Jogo do Mago 2.0 · Luiz Bruno</p><p>Arte e programação do projeto.</p>'+btn('menu','Voltar'));
      if(action==='resume'){root.hidden=true;document.body.classList.remove('shell-open');screen='game';paused=false;releaseKeys();}
      if(action==='restart') applyCheckpoint();
    });
    document.getElementById('shell-pause').addEventListener('click',pauseMenu);
    window.addEventListener('keydown',e=>{
      if((e.key==='Escape'||e.key==='p'||e.key==='P') && screen==='game' && !paused){
        e.preventDefault();e.stopImmediatePropagation();pauseMenu();return;
      }
      if(screen!=='game'){
        if(e.key==='Escape' && screen==='pause'){
          e.preventDefault();root.querySelector('[data-action="resume"]').click();
        } else if(e.key==='Escape' && !['menu','defeat','win'].includes(screen)) menu();
        // Keep Tab and button activation available within the dialog.
        if(!['Tab','Enter',' '].includes(e.key)) e.stopImmediatePropagation();
      }
    },true);
    window.addEventListener('keyup',e=>{if(screen!=='game') e.stopImmediatePropagation();},true);
    menu();
  }
  function reset(){
    const settings=checkpoint.settings;
    checkpoint={...P.fresh(),settings};persist(true);applyCheckpoint();
  }
  return {init,advance,previous:()=>{if(level>1)start(level-1);},defeat,pauseMenu,sound,canEnter:id=>P.canEnter(checkpoint,id)};
})();
