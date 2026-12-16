/* Three additional maps using the engine's existing tiles.
   1 wall, 2 forward gate, 9 enemy spawn. Coordinates are tile based. */
(function(){
  function mapFor(width,height,steps,ledges,spawns){
    const grid=Array.from({length:height},(_,y)=>
      Array.from({length:width},(_,x)=>
        x===0||x===width-1||y===0||y>=height-2?'1':'0'));
    const floor=height-2;
    steps.forEach(([x,w])=>{for(let i=x;i<x+w;i++) grid[floor-1][i]='1';});
    ledges.forEach(([x,y,w])=>{for(let i=x;i<x+w;i++) grid[y][i]='1';});
    spawns.forEach(x=>{grid[floor-1][x]='9';});
    grid[floor-1][width-2]='2';
    return grid.map(row=>row.join(''));
  }
  // Replace the old placeholder room with the expedition maps.
  data.levels.splice(1);
  const specs=[
    {name:'Bosque das Brasas',width:40,height:18,steps:[[9,2],[20,2],[30,2]],
      ledges:[[5,13,3],[15,12,3],[25,13,3]],spawns:[7,15,25,35],coins:12},
    {name:'Cavernas do Eclipse',width:48,height:20,steps:[[8,2],[15,2],[23,2],[32,2],[39,2]],
      ledges:[[5,14,3],[12,12,3],[20,13,3],[28,11,3],[36,13,3]],
      spawns:[5,12,19,28,36,44],coins:16},
    {name:'Fortaleza dos Prismas',width:56,height:22,steps:[[7,2],[13,2],[19,2],[26,2],[33,2],[40,2],[47,2]],
      ledges:[[4,15,3],[10,13,3],[17,14,3],[24,12,3],[31,14,3],[38,11,3],[45,13,3]],
      spawns:[5,11,17,23,30,37,44,51],coins:20}
  ];
  specs.forEach(s=>data.levels.push({name:s.name,cost:0,start:{x:2,y:s.height-3},
    end:{x:s.width-2,y:s.height-3},coins:s.coins,enemies:[9],
    map:mapFor(s.width,s.height,s.steps,s.ledges,s.spawns)}));
  data.levels[0].name='Ruínas do Mago';
})();

// Pixel-art scenery for the three expeditions. All shapes use integer pixels.
function draw_expedition_background(stage,offsetX){
  const palettes=[
    ['#332339','#583044','#78404b','#442b39','#a25b48'],
    ['#20223f','#38365c','#525077','#292841','#796da2'],
    ['#1b273b','#294660','#34647a','#243448','#55a2ac']
  ];
  const p=palettes[stage-2]||palettes[0], w=c.width,h=c.height;
  ctx.save();ctx.fillStyle=p[0];ctx.fillRect(0,0,w,h);
  for(let layer=0;layer<3;layer++){
    const step=160-layer*24, shift=Math.floor(offsetX*(layer+1)*0.07);
    const phase=((shift%step)+step)%step;
    ctx.fillStyle=p[layer===0?1:layer===1?2:3];
    for(let x=phase-step*2;x<w+step;x+=step){
      const y=Math.floor(h*(0.42+layer*0.12)/8)*8+
        (Math.abs(Math.floor((x-shift)/step)*37)%4)*8;
      ctx.fillRect(x,y,step,h-y);
      ctx.fillRect(x+16,y-16,step-32,16);
      ctx.fillRect(x+32,y-32,step-64,16);
      if(layer===2){
        ctx.fillStyle=p[4];
        ctx.fillRect(x+32,y-32,8,16);
        ctx.fillRect(x+40,y-40,8,8);
        ctx.fillStyle=p[3];
      }
    }
  }
  ctx.restore();
}
function draw_expedition_brick(x,y,exposed,seed){
  const palettes=[['#513447','#704353','#aa6150'],['#3c3857','#555075','#8274a0'],['#304658','#416477','#61a1a5']];
  const p=palettes[level-2]||palettes[0];
  ctx.fillStyle=p[0];ctx.fillRect(x,y,32,32);
  ctx.fillStyle=p[1];ctx.fillRect(x+2,y+5,18,7);ctx.fillRect(x+12,y+19,18,7);
  ctx.fillStyle=p[2];ctx.fillRect(x+4+(seed%3)*4,y+13,6,2);
  if(exposed){ctx.fillRect(x,y,32,3);ctx.fillRect(x+8,y+3,4,3);ctx.fillRect(x+24,y+3,3,4);}
}
function spawn_expedition_coins(count){
  const grid=map.data.background, positions=[];
  for(let y=1;y<grid.length-1;y++) for(let x=2;x<grid[0].length-2;x++){
    if(grid[y][x]==='0' && grid[y+1][x]==='1') positions.push([x,y]);
  }
  for(let n=0;n<count && positions.length;n++){
    const free=positions.filter(([x,y])=>!coins.some(c=>c.pos.x===x&&c.pos.y===y));
    if(!free.length) return;
    const [x,y]=free[(n*7+level*3+coins.length*11)%free.length];
    const coin=new Coin(x,y);
    coin.set_cycle(data.coin.idle,180);
    map.data.foreground[coin.id]=coin;coins.push(coin);
  }
}
function draw_expedition_gate(x,y){
  ctx.fillStyle='#272038';ctx.fillRect(x,y,32,32);
  ctx.fillStyle='#b77d44';ctx.fillRect(x+2,y+5,5,27);ctx.fillRect(x+25,y+5,5,27);
  ctx.fillRect(x+7,y+2,18,5);
  ctx.fillStyle='#f4ce72';ctx.fillRect(x+3,y+6,3,4);ctx.fillRect(x+26,y+6,3,4);
  ctx.fillRect(x+13,y+1,6,5);
  ctx.fillStyle='#58a7a7';ctx.fillRect(x+10,y+10,12,19);
  ctx.fillStyle='#a6e6cb';ctx.fillRect(x+13,y+12,3,12);ctx.fillRect(x+18,y+16,2,9);
}
