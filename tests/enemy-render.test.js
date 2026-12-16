const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('js/ScriptJavaScript.js','utf8');
const section = source.slice(source.indexOf('// Original RGBA sheet.'), source.indexOf('Enemy.prototype ='));
const calls = [];
const context = {
  Image: function(){this.naturalWidth=128;this.naturalHeight=128;},
  ctx: {save(){},restore(){},translate(...v){calls.push(['translate',...v]);},
    scale(...v){calls.push(['scale',...v]);},drawImage(...v){calls.push(['draw',...v]);}},
  data: {enemy:[[1,2],[3,4],[5,6],[7,8]],tiles:Array.from({length:9},()=>[])},
  Sprite: function(){this.blit=()=>calls.push(['fallback']);this.set_cycle=()=>{};},
  map: {tile_size:32,data:{foreground:{}}}, get_id:()=>1,
  Interval: function(callback){this.callback=callback;},
  block_collisions:()=>({}), Math
};
vm.createContext(context);
vm.runInContext(section,context);
const enemy = new context.Enemy(2,3);
enemy.active_data=context.data.tiles[context.data.enemy[enemy.species][0]];
enemy.draw(40,50);
assert.equal(calls.at(-1)[0],'fallback');
context.enemyFantasyImage.onload();
calls.length=0;
enemy.mirror=true;
enemy.draw(40,50);
assert.deepEqual(calls[0],['translate',40,50]);
assert.deepEqual(calls[1],['scale',-1,1]);
assert.equal(calls[2][2],64);
assert.equal(calls[2][3],enemy.species*32);
enemy.active_data=context.data.tiles[context.data.enemy[enemy.species][1]];
enemy.draw(40,50);
assert.equal(calls.at(-1)[2],96);
context.enemyFantasyImage.onerror();
enemy.draw(40,50);
assert.equal(calls.at(-1)[0],'fallback');
const x=enemy.pos.x;
enemy.interval.callback();
assert.equal(enemy.pos.x,x-32/20);
assert.equal(enemy.size,24);
console.log('Enemy rendering, fallback and patrol checks passed.');

// Exercise the existing collision handlers with controlled tile positions.
const bulletHandler=source.slice(source.indexOf('var handle_bullet_collision ='),source.indexOf('/* </Projectile collision> */'));
const contactHandler=source.slice(source.indexOf('var handle_enemy_collision ='),source.indexOf('/* </Enemy collision> */'));
const combat={
  enemies:[{pos:{x:1,y:1},id:7,interval:{}}],
  mage_bullets:[{pos:{x:1,y:1},id:8,interval:{}}],
  coins:[], map:{data:{foreground:{7:{},8:{}},solid_tiles:[]},get_tile:()=>0},
  get_index:p=>[p.x,p.y], mage:{pos:{x:1,y:1},invincible:false},
  paused:false,health:3,toast:{makeToast(){}},update_stats(){},setTimeout(){}
};
vm.createContext(combat);
vm.runInContext(bulletHandler+'\n'+contactHandler,combat);
combat.handle_enemy_collision();
assert.equal(combat.health,2);
assert.equal(combat.mage.invincible,true);
combat.handle_enemy_collision();
assert.equal(combat.health,2);
combat.handle_bullet_collision();
assert.equal(combat.enemies.length,0);
assert.equal(combat.mage_bullets.length,0);
assert.equal(Object.keys(combat.map.data.foreground).length,0);
console.log('Existing contact damage and projectile defeat checks passed.');

combat.enemies.push(
  {pos:{x:1,y:1},id:10,interval:{}},
  {pos:{x:1,y:1},id:11,interval:{}}
);
combat.mage_bullets.push({pos:{x:1,y:1},id:12,damage:2,interval:{}});
combat.map.data.foreground={10:{},11:{},12:{}};
combat.handle_bullet_collision();
assert.equal(combat.enemies.length,1);
assert.equal(combat.mage_bullets[0].damage,1);
combat.handle_bullet_collision();
assert.equal(combat.enemies.length,0);
assert.equal(combat.mage_bullets.length,0);
console.log('Dano adicional de Poder Mágico verificado.');
