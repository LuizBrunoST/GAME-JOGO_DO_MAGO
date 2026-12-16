/* Capture and reconstruct engine entities without replaying rewards. */
const WorldRuntime={
  capture(){
    const seen=new Set();
    const liveCoins=coins.filter(c=>{
      const key=c.pos.x+','+c.pos.y;
      if(seen.has(key)) return false;
      seen.add(key);return true;
    });
    return {level,x:mage.pos.x,y:mage.pos.y,mirror:!!mage.mirror,
      coins:liveCoins.map(c=>[c.pos.x,c.pos.y]),
      enemies:enemies.map(e=>({x:e.pos.x,y:e.pos.y,mirror:!!e.mirror,species:e.species}))};
  },
  restore(raw){
    const w=GameWorld.validate(raw,level),grid=map.data.background;
    if(!w||!GameWorld.safePosition(grid,w.x,w.y,mage.size)||
      w.coins.some(([x,y])=>y>=grid.length||x>=grid[0].length||
        map.data.solid_tiles.includes(Number(grid[y][x])))||
      w.enemies.some(e=>!GameWorld.inBounds(grid,e.x,e.y))) return false;
    delete_all_coins();delete_all_enemies();delete_all_bullets();
    for(const [x,y] of w.coins){
      const coin=new Coin(x,y);
      coin.set_cycle(data.coin.idle,180);
      map.data.foreground[coin.id]=coin;coins.push(coin);
    }
    for(const e of w.enemies){
      const enemy=new Enemy(Math.floor(e.x/map.tile_size),Math.floor(e.y/map.tile_size),e.species);
      enemy.pos.x=e.x;enemy.pos.y=e.y;enemy.mirror=e.mirror;
      enemies.push(enemy);
    }
    mage.pos.x=w.x;mage.pos.y=w.y;mage.mirror=w.mirror;
    mage.vel.x=mage.vel.y=0;mage.in_double=false;mage.at_wall=false;
    mage.on_ground=false;mage.in_air=true;mage.shot=false;
    handle_mage_at_screen_edges();
    if(minimap) minimap.reposition();
    return true;
  }
};
