const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const sandbox={data:{levels:[{map:[]},{map:[]}]}};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('js/expedition-levels.js','utf8'),sandbox);
assert.equal(sandbox.data.levels.length,4);
for(const stage of sandbox.data.levels.slice(1)){
  const g=stage.map,w=g[0].length,h=g.length;
  assert(g.every(row=>row.length===w && /^[0129]+$/.test(row)));
  assert.equal(g[stage.start.y][stage.start.x],'0');
  assert.equal(g[stage.start.y+1][stage.start.x],'1');
  assert.equal(g[stage.end.y][stage.end.x],'2');
  assert.equal(g.join('').split('2').length-1,1);
  assert(g.join('').includes('9'));
  for(let y=0;y<h;y++){assert.equal(g[y][0],'1');assert.equal(g[y][w-1],'1');}
}
console.log('Mapas, entradas, saídas e geração verificados.');
