/* Player guide content and accessible category navigation. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory(require('./game-rules.js'));
  else root.GameManual=factory(root.GameRules);
})(globalThis,function(rules){
  const sections=[
    {id:'play',title:'Como jogar'},
    {id:'hud',title:'Interface'},
    {id:'levels',title:'Fases'},
    {id:'enemies',title:'Inimigos'},
    {id:'shop',title:'Loja'},
    {id:'save',title:'Salvamento'},
    {id:'tips',title:'Dicas'}
  ];
  const paragraph=text=>'<p>'+text+'</p>';
  const keys=(key,text)=>'<li><kbd>'+key+'</kbd> '+text+'</li>';
  function panel(id,levels=[]){
    switch(id){
      case 'play':return '<h3>Guie o mago até o portal</h3>'+
        paragraph('Explore a fase, recolha moedas e evite os inimigos. O portal de saída leva à próxima fase.')+
        '<h4>Teclado</h4><ul>'+keys('← / →','Mover para a esquerda ou direita.')+
        keys('↑','Pular. Encoste numa parede e pule para ganhar altura.')+
        keys('Espaço','Atirar na direção em que o mago está olhando. Cada disparo usa 1 de mana.')+
        keys('Esc / P','Pausar e abrir o menu de pausa.')+'</ul>'+
        '<h4>Celular e toque</h4>'+paragraph('Use as setas na parte inferior para andar. Toque na seta para cima para pular e no botão circular para atacar. Você pode segurar os controles.')+
        paragraph('Toque no botão II para pausar e abrir o menu.');
      case 'hud':return '<h3>Leia o HUD</h3><div class="manual-legend">'+
        '<div><b>❤️ Vida</b><span>Você perde vida ao receber dano. Se chegar a zero, pode reiniciar a fase.</span></div>'+
        '<div><b>💎 Magia</b><span>Mostra a mana disponível para disparos.</span></div>'+
        '<div><b>🪙 Moedas</b><span>Mostra o saldo. Selecione o contador para abrir a loja.</span></div>'+
        '<div><b>🗺️ Minimapa</b><span>Use o botão de mapa para abrir ou fechar a visão da fase. No toque, arraste para explorar e use dois dedos para ajustar o zoom.</span></div>'+
        '</div>'+paragraph('O botão de ajuda abre este manual. O botão II pausa a partida.');
      case 'levels':return '<h3>Quatro fases</h3>'+
        paragraph('Encontre o portal de saída para concluir a fase. As fases seguintes são desbloqueadas em sequência e podem ser acessadas em Selecionar fase no menu.')+
        '<ol>'+levels.map(l=>'<li>'+l.name+'</li>').join('')+'</ol>'+
        paragraph('Ao concluir a quarta fase, a expedição termina. Você pode revisitar fases desbloqueadas pelo menu.');
      case 'enemies':return '<h3>Conheça as criaturas</h3>'+
        '<div class="manual-creatures">'+[
          ['Brasa','Criatura vermelha com chamas na cabeça.'],
          ['Morcego','Criatura alada de cor violeta.'],
          ['Duende','Pequeno inimigo verde com orelhas pontudas.'],
          ['Espectro','Criatura azulada de aparência fantasmagórica.']
        ].map(([name,desc],i)=>'<div><span class="manual-creature" aria-hidden="true" style="--row:'+i+'"></span><p><b>'+name+'</b><br>'+desc+'</p></div>').join('')+'</div>'+
        paragraph('Os quatro tipos patrulham plataformas e causam dano por contato. Um disparo básico derrota um inimigo. A aparência varia, mas o comportamento de patrulha é o mesmo.');
      case 'shop':return '<h3>Compre com moedas</h3>'+
        paragraph('Durante a partida, selecione o contador de moedas. Escolha a quantidade do consumível ou pressione Melhorar. A compra é salva imediatamente.')+
        '<h4>Consumíveis</h4><ul>'+Object.values(rules.consumables).map(item=>
          '<li><b>'+item.name+'</b> · '+item.price+' moeda(s) por ponto.</li>').join('')+'</ul>'+
        paragraph('Escolha de 1 a 5 pontos. A compra exige saldo e não pode ultrapassar a capacidade máxima.')+
        '<h4>Melhorias permanentes</h4><ul>'+Object.entries(rules.upgrades).map(([key,item])=>
          '<li><b>'+item.name+'</b> · +'+item.step+(key==='power'?' de dano':' de capacidade')+
          ' por nível. Preços dos '+item.prices.length+' níveis · '+item.prices.join(' / ')+' moedas.</li>').join('')+'</ul>'+
        paragraph('Vitalidade e Energia Arcana aumentam também os pontos atuais. Poder Mágico permite que o dano restante do projétil atinja outros inimigos. As melhorias permanecem ao morrer ou continuar.');
      case 'save':return '<h3>Continue de onde parou</h3>'+
        paragraph('O jogo salva automaticamente a cada 10 segundos durante a partida e ao pausar, abrir a loja, voltar ao menu, ocultar ou fechar a página.')+
        paragraph('No menu inicial, selecione Continuar. A fase, a posição segura, a direção, os recursos, as moedas e os inimigos restantes são restaurados com as melhorias.')+
        paragraph('Se a posição estiver insegura, o jogo usa o último ponto seguro disponível ou a entrada da fase e avisa. A velocidade e os projéteis não são restaurados.')+
        paragraph('O save fica neste navegador. Novo jogo pede confirmação antes de substituir o progresso e zerar as melhorias. Limpar os dados do site apaga o save local.');
      case 'tips':return '<h3>Dicas de expedição</h3><ul>'+
        '<li>Observe a patrulha antes de atravessar uma plataforma. Pule ou ataque para abrir caminho.</li>'+
        '<li>Guarde mana para encontros difíceis. Recolha moedas e use o minimapa para localizar a saída.</li>'+
        '<li>Com pouca vida, abra a loja e confira o custo antes de comprar.</li>'+
        '<li>Priorize Vitalidade para resistir a mais dano, Energia Arcana para mais disparos ou Poder Mágico para atingir vários inimigos.</li>'+
        '<li>Pause para consultar o manual durante a partida.</li></ul>';
      default:return '';
    }
  }
  function markup(levels){
    return '<h2>Manual do Jogador</h2><div class="manual-layout">'+
      '<div class="manual-tabs" role="tablist" aria-label="Categorias do manual">'+sections.map((s,i)=>
        '<button type="button" role="tab" id="manual-tab-'+s.id+'" data-manual-tab="'+s.id+
        '" aria-controls="manual-panel" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'">'+s.title+'</button>').join('')+
      '</div><section id="manual-panel" class="manual-panel" role="tabpanel" tabindex="0" aria-labelledby="manual-tab-play">'+
      panel('play',levels)+'</section></div><button type="button" data-action="manual-back">Voltar</button>';
  }
  function select(root,id,levels,focus=false){
    if(!sections.some(s=>s.id===id)) return false;
    root.querySelectorAll('[data-manual-tab]').forEach(tab=>{
      const selected=tab.dataset.manualTab===id;
      tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
      if(selected&&focus) tab.focus();
    });
    const content=root.querySelector('#manual-panel');
    content.setAttribute('aria-labelledby','manual-tab-'+id);
    content.innerHTML=panel(id,levels);content.scrollTop=0;
    return true;
  }
  function navigate(root,key,levels){
    const tabs=[...root.querySelectorAll('[data-manual-tab]')];
    const index=tabs.findIndex(t=>t.getAttribute('aria-selected')==='true');
    let next;
    if(key==='ArrowRight'||key==='ArrowDown') next=(index+1)%tabs.length;
    else if(key==='ArrowLeft'||key==='ArrowUp') next=(index+tabs.length-1)%tabs.length;
    else if(key==='Home') next=0;
    else if(key==='End') next=tabs.length-1;
    else return false;
    return select(root,tabs[next].dataset.manualTab,levels,true);
  }
  return {sections,panel,markup,select,navigate};
});
