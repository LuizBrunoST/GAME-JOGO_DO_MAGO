const assert=require('node:assert/strict');
const manual=require('../js/player-manual.js'),rules=require('../js/game-rules.js');
assert.equal(manual.sections.length,7);
assert.equal(new Set(manual.sections.map(s=>s.id)).size,7);
for(const section of manual.sections){
  assert(manual.panel(section.id,[{name:'Fase de teste'}]).includes('<h3>'));
  assert(manual.markup([]).includes('data-manual-tab="'+section.id+'"'));
}
const shop=manual.panel('shop');
for(const item of Object.values(rules.upgrades)){
  assert(shop.includes(item.name));assert(shop.includes(item.prices.join(' / ')));
}
for(const item of Object.values(rules.consumables)) assert(shop.includes(item.price+' moeda(s) por ponto'));
assert(manual.panel('levels',[{name:'Ruínas do Mago'}]).includes('Ruínas do Mago'));
for(const name of ['Brasa','Morcego','Duende','Espectro']) assert(manual.panel('enemies').includes(name));
assert.equal(manual.panel('unknown'),'');
const tabs=manual.sections.map(s=>({
  dataset:{manualTab:s.id},selected:s.id==='play'?'true':'false',
  setAttribute(k,v){if(k==='aria-selected')this.selected=v;},
  getAttribute(){return this.selected;},focus(){this.focused=true;}
}));
const panel={setAttribute(k,v){this[k]=v;}};
const root={querySelectorAll(){return tabs;},querySelector(){return panel;}};
assert(manual.navigate(root,'ArrowRight',[]));
assert.equal(tabs[1].selected,'true');assert.equal(panel['aria-labelledby'],'manual-tab-hud');
assert(manual.navigate(root,'End',[]));assert.equal(tabs[6].selected,'true');
assert(manual.navigate(root,'Home',[]));assert.equal(tabs[0].selected,'true');
assert(manual.navigate(root,'ArrowLeft',[]));assert.equal(tabs[6].selected,'true');
assert.equal(manual.navigate(root,'Escape',[]),false);
console.log('Manual, conteúdo da loja e navegação por teclado passaram.');
