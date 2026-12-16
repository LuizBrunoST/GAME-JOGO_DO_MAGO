// Run with Chrome remote debugging and a local server.
// CHROME_URL=http://127.0.0.1:9227 GAME_URL=http://127.0.0.1:8771/ node tests/save-browser.cjs
const assert=require('node:assert/strict');
const base=process.env.CHROME_URL||'http://127.0.0.1:9227';
const game=process.env.GAME_URL||'http://127.0.0.1:8771/';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const target=await (await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let id=0;const pending=new Map(),errors=[];
  ws.onmessage=e=>{
    const msg=JSON.parse(e.data);
    if(msg.method==='Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.text);
    if(msg.id){const p=pending.get(msg.id);pending.delete(msg.id);msg.error?p.reject(msg.error):p.resolve(msg.result);}
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));
  });
  const evaluate=async expression=>{
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  };
  const wait=async expression=>{
    for(let i=0;i<100;i++){try{if(await evaluate(expression))return;}catch{}await delay(100);}
    throw Error('Timeout: '+expression);
  };
  const click=selector=>evaluate('document.querySelector('+JSON.stringify(selector)+').click()');
  try{
    await send('Runtime.enable');await send('Page.enable');await send('Page.navigate',{url:game});
    await wait("!!document.querySelector('[data-action=new]')");
    await evaluate('localStorage.removeItem(GameProgress.KEY)');
    await send('Page.reload');await wait("!!document.querySelector('[data-action=new]')");
    await click('[data-action=new]');
    await wait("typeof mage!=='undefined' && !paused");
    const startX=await evaluate('mage.pos.x');
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    await delay(250);
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    assert((await evaluate('mage.pos.x'))>startX,'Movimento pelo teclado');
    // Set up a deterministic test position and resources, then use real collision handlers.
    const before=await evaluate(`(()=>{
      coin_counter=200;coin_ref.text=200;health=4;mana=3;update_stats();
      const c=coins.find(c=>GameWorld.safePosition(map.data.background,c.coords.x,c.coords.y));
      if(!c||!enemies.length) throw Error('Fixture without entities');
      const enemyCount=enemies.length;
      mage.pos.x=c.coords.x;mage.pos.y=c.coords.y;handle_mage_coins_collisions();
      const e=enemies[0],b=new MageBullet(e.pos,false);mage_bullets.push(b);handle_bullet_collision();
      mage.vel.x=mage.vel.y=0;GameShell.pauseMenu();
      return {x:mage.pos.x,y:mage.pos.y,coins:coin_counter,count:coins.length,enemies:enemies.length,enemyCount};
    })()`);
    assert.equal(before.coins,201);assert.equal(before.enemies,before.enemyCount-1);
    await click('[data-action=resume]');await evaluate('GameShell.shop()');
    await click('[data-buy=health]');await wait("document.querySelector('.shop-message').textContent.includes('Compra')");
    await delay(750);await click('[data-buy=mana]');
    await delay(750);await click('[data-buy=vitality]');
    await delay(750);await click('[data-buy=energy]');
    await delay(750);await click('[data-buy=power]');
    if(process.env.SCREENSHOT){
      const shot=await send('Page.captureScreenshot',{format:'png'});
      require('node:fs').writeFileSync(process.env.SCREENSHOT,Buffer.from(shot.data,'base64'));
    }
    const saved=await evaluate('GameProgress.read(localStorage).state');
    assert.deepEqual(saved.upgrades,{vitality:1,energy:1,power:1});
    assert.equal(saved.coins,before.coins-10-1-20-15-25);
    assert.equal(saved.world.coins.length,before.count);
    assert.equal(saved.world.enemies.length,before.enemies);
    await evaluate("document.querySelector('[data-buy=power]').click();document.querySelector('[data-buy=power]').click()");
    assert.equal((await evaluate('GameProgress.read(localStorage).state')).upgrades.power,1);
    await send('Page.reload');
    await wait("!!document.querySelector('[data-action=continue]:not(:disabled)')");
    const restored=await evaluate(`(()=>{document.querySelector('[data-action=continue]').click();GameShell.pauseMenu();return GameProgress.read(localStorage).state})()`);
    assert.equal(restored.world.x,saved.world.x);assert.equal(restored.world.y,saved.world.y);
    assert.deepEqual(restored.upgrades,saved.upgrades);
    assert.equal(restored.coins,saved.coins);
    assert.equal(restored.world.coins.length,before.count);
    assert.equal(restored.world.enemies.length,before.enemies);
    await click('[data-action=resume]');
    assert.equal(await evaluate(`(()=>{
      document.querySelector('.hud-map-toggle').click();minimap.draw();
      return !!document.querySelector('.hud-map-panel');
    })()`),true);
    // Death preserves purchases and restarts with full capacities.
    await evaluate('GameShell.defeat()');
    await click('[data-action=restart]');
    const restarted=await evaluate('(()=>{GameShell.pauseMenu();return GameProgress.read(localStorage).state})()');
    assert.deepEqual(restarted.upgrades,saved.upgrades);
    assert.equal(restarted.health,10);assert.equal(restarted.mana,10);
    await click('[data-action=resume]');
    for(let level=1;level<=4;level++){
      const result=await evaluate(`(()=>{
        const grid=map.data.background;
        for(let y=1;y<grid.length-1;y++){
          const x=grid[y].indexOf('2');if(x<0)continue;
          mage.pos.x=x*map.tile_size-10;mage.pos.y=(y+0.5)*map.tile_size;
          mage.vel.x=mage.vel.y=0;handle_mage_collisions();return level;
        }return 0;
      })()`);
      assert.equal(result,Math.min(4,level+1));
    }
    await wait("!!document.querySelector('[data-action=menu]')");
    assert.equal((await evaluate('GameProgress.read(localStorage).state')).completed,4);
    await evaluate(`localStorage.setItem(GameProgress.KEY,JSON.stringify({
      version:1,current:2,completed:1,coins:14,health:6,mana:4,
      settings:{volume:0,reduceMotion:false}
    }))`);
    await send('Page.reload');
    await wait("typeof GameProgress!=='undefined' && GameProgress.read(localStorage).state.version===2 && !!document.querySelector('[data-action=continue]')");
    assert.equal((await evaluate('GameProgress.read(localStorage).state')).coins,14);
    await evaluate(`(()=>{
      const s=GameProgress.read(localStorage).state;
      s.world={level:2,x:-1,y:0,mirror:false,coins:[],enemies:[]};
      localStorage.setItem(GameProgress.KEY,JSON.stringify(s));
    })()`);
    await send('Page.reload');
    await wait("typeof GameProgress!=='undefined' && GameProgress.read(localStorage).status==='valid' && !!document.querySelector('[data-action=continue]')");
    assert.equal((await evaluate('GameProgress.read(localStorage).state')).coins,14);
    await evaluate(`(()=>{
      const s=GameProgress.read(localStorage).state;
      s.world={level:2,x:0,y:0,mirror:false,coins:[],enemies:[]};
      localStorage.setItem(GameProgress.KEY,JSON.stringify(s));
    })()`);
    await send('Page.reload');
    await wait("typeof GameProgress!=='undefined' && !!document.querySelector('[data-action=continue]') && GameProgress.read(localStorage).state.world?.x===0");
    const recovered=await evaluate(`(()=>{
      document.querySelector('[data-action=continue]').click();GameShell.pauseMenu();
      return GameProgress.read(localStorage).state;
    })()`);
    assert.equal(recovered.coins,14);assert(recovered.world.x>0);
    assert.deepEqual(errors,[]);
    console.log('Chrome: compras, cliques rápidos, recarga, posição, entidades e quatro fases passaram.');
  }finally{
    ws.close();await fetch(base+'/json/close/'+target.id).catch(()=>{});
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
