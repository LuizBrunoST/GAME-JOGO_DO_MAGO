
const memory={value:null,getItem(){return this.value;},setItem(k,v){this.value=v;}};
const frame=document.querySelector('iframe'), status=document.querySelector('output');
let html;
async function boot(){
  if(!html){
    html=await (await fetch('../index.html')).text();
    const hook='<script>const readReal=GameProgress.read, writeReal=GameProgress.write;'+
      'GameProgress.read=()=>readReal(parent.testMemory);'+
      'GameProgress.write=(s,v,r)=>writeReal(parent.testMemory,v,r);</script>';
    html=html.replace('<head>','<head><base href="'+location.origin+'/">')
      .replace('<script src="js/progress.js"></script>','<script src="js/progress.js"></script>'+hook);
  }
  frame.srcdoc=html;
}
window.testMemory=memory;
const win=()=>frame.contentWindow;
document.querySelector('#start').onclick=()=>{
  const doc=win().document;
  const button=doc.querySelector('[data-action="continue"]:not(:disabled)')||
    doc.querySelector('[data-action="new"]');
  if(button)button.click();
};
document.querySelector('#gate').onclick=()=>{
  const w=win();
  if(w.paused){status.textContent='Inicie ou continue a partida.';return;}
  const grid=w.map.data.background;
  for(let y=1;y<grid.length-1;y++){
    const x=grid[y].indexOf('2');
    if(x>=0){
      w.mage.pos.x=x*w.map.tile_size-10;
      w.mage.pos.y=(y+0.5)*w.map.tile_size;
      w.mage.vel.x=w.mage.vel.y=0;
      w.handle_mage_collisions();
      status.textContent='Fase '+w.level;
      return;
    }
  }
};
document.querySelector('#reload').onclick=boot;
document.querySelector('#mini').onclick=()=>win().document.querySelector('.hud-map-toggle')?.click();
boot();
document.querySelector('#fund').onclick=()=>{
  const w=win();if(w.paused)return;
  w.coin_counter=200;w.coin_ref.text=200;w.health=4;w.mana=3;w.update_stats();
  w.GameShell.saveLive();status.textContent='Recursos de teste preparados.';
};
document.querySelector('#collect').onclick=()=>{
  const w=win();if(w.paused||!w.coins.length||!w.enemies.length)return;
  const coin=w.coins.find(c=>w.GameWorld.safePosition(w.map.data.background,c.coords.x,c.coords.y));
  if(coin){
    w.mage.pos.x=coin.coords.x;w.mage.pos.y=coin.coords.y;
    w.handle_mage_coins_collisions();
  }
  const e=w.enemies[0],bullet=new w.MageBullet(e.pos,false);
  w.mage_bullets.push(bullet);w.handle_bullet_collision();
  w.mage.vel.x=w.mage.vel.y=0;w.GameShell.saveLive();
  status.textContent='Coleta e combate processados.';
};
document.querySelector('#shop').onclick=()=>win().GameShell.shop();
document.querySelector('#save').onclick=()=>{
  win().GameShell.saveLive();
  const s=JSON.parse(memory.value||'null');
  status.textContent=s?'Fase '+s.current+' · posição '+Math.round(s.world?.x||0)+','+
    Math.round(s.world?.y||0)+' · moedas '+s.coins+' · melhorias '+JSON.stringify(s.upgrades)+
    ' · inimigos '+(s.world?.enemies.length||0):'Sem save';
};
