/* Shop markup only. All prices and validation come from GameRules. */
const GameShopUI={
  render(state,message=''){
    const limits=GameRules.limits(state.upgrades);
    const consumables=Object.entries(GameRules.consumables).map(([id,item])=>
      '<article class="shop-item"><h3>'+item.name+'</h3><p>'+state[id]+' / '+limits[id]+' pontos</p>'+
      '<label>Quantidade <select data-quantity="'+id+'">'+
      [1,2,3,4,5].map(n=>'<option value="'+n+'">'+n+'</option>').join('')+
      '</select></label><p data-price="'+id+'">Recupera 1 ponto · '+item.price+' moedas</p>'+
      '<button type="button" data-buy="'+id+'">Comprar</button></article>').join('');
    const upgrades=Object.entries(GameRules.upgrades).map(([id,item])=>{
      const n=state.upgrades[id],done=n===item.prices.length;
      return '<article class="shop-item"><h3>'+item.name+'</h3><p>Nível '+n+' / '+item.prices.length+'</p>'+
        '<p>+'+item.step+(id==='power'?' de dano por nível':' de capacidade por nível')+'</p>'+
        '<p>'+(done?'Nível máximo':item.prices[n]+' moedas')+'</p>'+
        '<button type="button" data-buy="'+id+'" '+(done?'disabled':'')+'>Melhorar</button></article>';
    }).join('');
    return '<h2>Loja do Mago</h2><p class="shop-balance">Saldo · '+state.coins+' moedas</p>'+
      '<div class="shop-grid">'+consumables+upgrades+'</div><p class="shop-message" role="status">'+message+'</p>'+
      '<button type="button" data-action="shop-close">Voltar ao jogo</button>';
  },
  bind(root){
    root.querySelectorAll('[data-quantity]').forEach(select=>{
      select.onchange=()=>{
        const id=select.dataset.quantity;
        root.querySelector('[data-price="'+id+'"]').textContent=
          'Recupera '+select.value+' ponto(s) · '+Number(select.value)*GameRules.consumables[id].price+' moedas';
      };
    });
  }
};
