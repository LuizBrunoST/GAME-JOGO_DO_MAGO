// Run against a local server and Chrome with remote debugging enabled.
// CHROME_URL=http://127.0.0.1:9227 GAME_URL=http://127.0.0.1:8771/ node tests/manual-browser.cjs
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
    const m=JSON.parse(e.data);
    if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
    if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}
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
  const click=s=>evaluate('document.querySelector('+JSON.stringify(s)+').click()');
  const key=async (key,code,n)=>{
    await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:n});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n});
  };
  try{
    await send('Runtime.enable');await send('Page.enable');await send('Page.navigate',{url:game});
    await wait("!!document.querySelector('[data-action=manual]')");
    await click('[data-action=manual]');
    assert.equal(await evaluate("document.querySelectorAll('[role=tab]').length"),7);
    for(const section of ['hud','levels','enemies','shop','save','tips']){
      await click('[data-manual-tab='+section+']');
      assert.equal(await evaluate("document.querySelector('#manual-panel').getAttribute('aria-labelledby')"),'manual-tab-'+section);
      assert(await evaluate("document.querySelector('#manual-panel h3').textContent.length>0"));
    }
    await key('Home','Home',36);
    assert.equal(await evaluate("document.querySelector('[role=tab][aria-selected=true]').dataset.manualTab"),'play');
    await key('ArrowRight','ArrowRight',39);
    assert.equal(await evaluate("document.querySelector('[role=tab][aria-selected=true]').dataset.manualTab"),'hud');
    await key('Escape','Escape',27);
    assert(await evaluate("!!document.querySelector('[data-action=new]')"));
    // Use an isolated test profile or confirm replacing an existing save.
    await click('[data-action=new]');
    if(await evaluate("!!document.querySelector('[data-action=reset]')")) await click('[data-action=reset]');
    await wait("typeof mage!=='undefined'&&!paused");
    await click('#shell-pause');await click('[data-action=manual]');
    const pos=await evaluate('({x:mage.pos.x,y:mage.pos.y,enemy:enemies[0].pos.x})');
    await delay(400);
    assert.deepEqual(await evaluate('({x:mage.pos.x,y:mage.pos.y,enemy:enemies[0].pos.x})'),pos);
    assert(await evaluate('paused'));
    await click('[data-action=manual-back]');
    assert(await evaluate("!!document.querySelector('[data-action=resume]') && paused"));
    await click('[data-action=resume]');
    await evaluate('questionmark.div.click()');
    assert(await evaluate("!!document.querySelector('#manual-panel') && paused"));
    await click('[data-action=manual-back]');assert.equal(await evaluate('paused'),false);
    await click('#shell-pause');await click('[data-action=manual]');
    await click('[data-manual-tab=shop]');
    if(process.env.SCREENSHOT_DESKTOP){
      const shot=await send('Page.captureScreenshot',{format:'png'});
      require('node:fs').writeFileSync(process.env.SCREENSHOT_DESKTOP,Buffer.from(shot.data,'base64'));
    }
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:740,deviceScaleFactor:1,mobile:true});
    await click('[data-manual-tab=enemies]');
    await delay(200);
    assert(await evaluate("document.querySelector('#manual-panel').scrollHeight>=document.querySelector('#manual-panel').clientHeight"));
    if(process.env.SCREENSHOT){
      const shot=await send('Page.captureScreenshot',{format:'png'});
      require('node:fs').writeFileSync(process.env.SCREENSHOT,Buffer.from(shot.data,'base64'));
    }
    await click('[data-action=manual-back]');
    assert(await evaluate("!!document.querySelector('[data-action=resume]')"));
    assert.deepEqual(errors,[]);
    console.log('Chrome: sete categorias, teclado, retorno aos três contextos, pausa e layout móvel passaram.');
  }finally{ws.close();await fetch(base+'/json/close/'+target.id).catch(()=>{});}
})().catch(e=>{console.error(e);process.exitCode=1;});
