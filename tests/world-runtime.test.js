const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const W=require('../js/world-save.js');
const grid=['11111','10001','10001','11111'];
const ctx={GameWorld:W,level:1,map:{tile_size:32,data:{background:grid,solid_tiles:[1],foreground:{}}},
  mage:{pos:{x:48,y:48},mirror:true,size:24,vel:{x:3,y:4}},
  coins:[{pos:{x:2,y:1}}],enemies:[{pos:{x:82,y:48},mirror:true,species:3}],
  mage_bullets:[{}],minimap:{reposition(){}},handle_mage_at_screen_edges(){},
  delete_all_coins(){ctx.coins=[];},delete_all_enemies(){ctx.enemies=[];},
  delete_all_bullets(){ctx.mage_bullets=[];},
  Coin:function(x,y){this.pos={x,y};this.set_cycle=()=>{};},
  Enemy:function(x,y,species){this.pos={x,y};this.species=species;},
  data:{coin:{idle:[1]}}};
let id=0;
ctx.Coin=function(x,y){this.id=++id;this.pos={x,y};this.set_cycle=()=>{};};
ctx.Enemy=function(x,y,species){this.id=++id;this.pos={x,y};this.species=species;ctx.map.data.foreground[this.id]=this;};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/world-runtime.js','utf8')+'\nthis.runtime=WorldRuntime;',ctx);
const snap=JSON.parse(JSON.stringify(ctx.runtime.capture()));
ctx.mage.pos.x=80;ctx.coins=[];ctx.enemies=[];
assert(ctx.runtime.restore(snap));
assert.equal(ctx.mage.pos.x,48);assert.equal(ctx.mage.mirror,true);
assert.equal(ctx.mage.vel.x,0);assert.equal(ctx.mage.vel.y,0);
assert.equal(ctx.coins.length,1);assert.equal(ctx.enemies.length,1);
assert.equal(ctx.enemies[0].species,3);assert.equal(ctx.enemies[0].pos.x,82);
assert.equal(ctx.mage_bullets.length,0);
assert.equal(ctx.runtime.restore({...snap,x:0}),false);
assert.equal(ctx.runtime.restore({...snap,coins:[[0,0]]}),false);
console.log('Restauração do mundo, posição e entidades passou.');
