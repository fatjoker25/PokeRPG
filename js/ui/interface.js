/* ============================================================
   INTERFACE
   ============================================================ */
/* O vermelho do recolher: pinta só o alfa da imagem (a cor dela nunca
   entra) e desenha em volta uma linha de aura borrada. Filtro SVG no
   próprio documento, porque mask-image com arquivo local esbarra em
   CORS no file:// e o efeito sumiria calado. */
function garantirFiltroVermelho(){
  if (document.getElementById('fx-vermelho')) return;
  const caixa = document.createElement('div');
  caixa.setAttribute('aria-hidden', 'true');
  caixa.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  caixa.innerHTML =
    `<svg width="0" height="0"><filter id="fx-vermelho" x="-25%" y="-25%" width="150%" height="150%"
        color-interpolation-filters="sRGB">
      <feFlood flood-color="#e8242f" result="cor"/>
      <feComposite in="cor" in2="SourceAlpha" operator="in" result="corpo"/>
      <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="gordo"/>
      <feComposite in="gordo" in2="SourceAlpha" operator="out" result="contorno"/>
      <feFlood flood-color="#ff8a80" result="cor2"/>
      <feComposite in="cor2" in2="contorno" operator="in" result="linha"/>
      <feGaussianBlur in="linha" stdDeviation="4" result="aura"/>
      <feMerge><feMergeNode in="aura"/><feMergeNode in="aura"/><feMergeNode in="corpo"/><feMergeNode in="linha"/></feMerge>
    </filter></svg>`;
  document.body.appendChild(caixa);
}

/* Cor do Cartão de Treinador: o jogador escolhe. [clara, base, escura, nome] */
const CORES_CARTAO = {
  azul:    ['#5b96d6', '#2f6fb5', '#1d4373', 'Azul'],
  vermelho:['#e0675c', '#c0392b', '#7d2219', 'Vermelho'],
  verde:   ['#6cc08a', '#2e8b57', '#1b5435', 'Verde'],
  roxo:    ['#a487d6', '#6f4bb0', '#432b70', 'Roxo'],
  laranja: ['#f2a65a', '#d9752b', '#8a4517', 'Laranja'],
  rosa:    ['#f093b8', '#d0578a', '#843056', 'Rosa'],
  dourado: ['#e7cd6e', '#c49a2c', '#7a5c14', 'Dourado'],
  grafite: ['#7d8794', '#4a525d', '#262b31', 'Grafite']
};
function varsCartao(k){
  const c = CORES_CARTAO[k] || CORES_CARTAO.azul;
  return {'--cart-clara':c[0], '--cart':c[1], '--cart-esc':c[2]};
}
/* O rosto do jogador no cartão e na ficha: o uniforme da rede, quando
   veste um, ou a foto escolhida na inscrição, nas cores que você deu
   pra ela (FotoJogador). Sem nenhum, null. */
function retratoDoJogador(d){
  d = d || (typeof Estado !== 'undefined' ? Estado.dados : null);
  if (typeof Rede !== 'undefined' && Rede.dentro && d && Rede.dentro(d)){ const r = Rede.retrato(); if (r) return r; }
  const j = d && d.jogador;
  return j && j.retrato ? FotoJogador.doSave(j, d) : null;
}

/* Os seis status do treinador, na ordem da ficha, com o que cada um
   decide. A ficha e o fim de capítulo leem daqui; o tutorial conta o
   mesmo com mais detalhe. */
const STATUS_DO_TREINADOR = [
  ['forca',       'Força',       'Escapar de quem te encurralou · os testes de cena que pedem braço'],
  ['percepcao',   'Percepção',   'Vasculhar · observar · ler a natureza do seu time e, com 3, a de quem está do outro lado'],
  ['intelecto',   'Intelecto',   'A hora de pegar a estrada · andar pela cidade · com Percepção, ler o tipo de um desconhecido (os dois em 4)'],
  ['carisma',     'Carisma',     'Treinar · encarar um selvagem · ser obedecido com a moral baixa · o presente de quem conversa com você na cidade'],
  ['sorte',       'Sorte',       'O que o vasculho acha · pescaria · chance de brilhante'],
  ['resistencia', 'Resistência', 'HP máximo (+2 por ponto) · Vontade (2 + Resistência) · aguentar o golpe que sobra pra você']
];

/* Valor solto na tela começa com maiúscula, como começo de frase: o que
   o jogador escreveu na ficha ("teimosa, curiosa"), o estado de um
   lendário, o clima. Minúscula ali parece descuido. */
function maiuscula(s){
  const t = String(s == null ? '' : s);
  const i = t.search(/[A-Za-zÀ-ÿ]/);
  return i < 0 ? t : t.slice(0, i) + t.charAt(i).toUpperCase() + t.slice(i + 1);
}

/* cores de balão: distintas entre si e legíveis nos dois fundos */
const CORES_DE_FALA = ['#e0a33a', '#5aa9e6', '#e36f8f', '#b18cf0', '#4cc3c3', '#d6c341', '#c9d1dc', '#e86a4a'];   // sem verde: verde é o seu balão

/* ============================================================
   COR DO JOGO — preferência de quem joga, fora do save
   Cada cor pinta o fundo em degradê, o painel, a borda e o texto
   secundário. O padrão é o verde-mar da abertura (kanto); quem tinha
   escolhido o azul-noite de antes continua nele. "Do capítulo" deixa
   o tom de cada capítulo mandar no painel.
   ============================================================ */
const CORES_MOLDURA = [
  {id:'kanto', nome:'Verde-mar (padrão)', c1:'#33848e', c2:'#09262b', brilho:'rgba(38,166,154,.9)'},
  {id:'azul', nome:'Azul noite', c1:'#3d4f9a', c2:'#0b1030', brilho:'rgba(42,117,187,.9)'},
  {id:'vermelho', nome:'Vermelho', c1:'#94374f', c2:'#1f0a12', brilho:'rgba(205,64,82,.9)'},
  {id:'laranja', nome:'Laranja', c1:'#9c5e2d', c2:'#1f1309', brilho:'rgba(222,132,52,.9)'},
  {id:'amarelo', nome:'Amarelo', c1:'#8f7f2e', c2:'#1c1907', brilho:'rgba(218,186,48,.9)'},
  {id:'verde', nome:'Verde', c1:'#368c55', c2:'#081d11', brilho:'rgba(62,176,104,.9)'},
  {id:'roxo', nome:'Roxo', c1:'#6447a8', c2:'#140b28', brilho:'rgba(144,96,226,.9)'},
  {id:'rosa', nome:'Rosa', c1:'#984088', c2:'#200a1c', brilho:'rgba(224,84,166,.9)'},
  {id:'grafite', nome:'Grafite', c1:'#566072', c2:'#13161c', brilho:'rgba(150,160,182,.9)'},
  {id:'capitulo', nome:'Do capítulo', c1:'#3f7b93', c2:'#122a3a', brilho:'rgba(255,212,41,.7)'}
];
function molduraSalva(){
  try { const v = localStorage.getItem('jc-moldura'); return CORES_MOLDURA.some(c => c.id === v) ? v : 'kanto'; }
  catch (e) { return 'kanto'; }
}
function aplicarMoldura(id){
  /* "Do capítulo" é a ausência de cor própria: o tom do capítulo manda */
  const v = id && id !== 'capitulo' ? id : null;
  [document.documentElement, document.body].forEach(el => {
    if (!el || typeof el.setAttribute !== 'function') return;
    if (v) el.setAttribute('data-moldura', v); else el.removeAttribute('data-moldura');
  });
}
if (typeof document !== 'undefined' && document.addEventListener){
  if (document.body) aplicarMoldura(molduraSalva());
  else document.addEventListener('DOMContentLoaded', () => aplicarMoldura(molduraSalva()));
}

/* Os aparelhos moram no bolso de Itens-chave: tocar abre. `item` é o
   nome do ícone (ITEM_SPRITE) e, pro Mapa, o item da mochila. */
/* Quantos finais e epílogos existem, e onde. A folha de regras, o
   códice e a tela de final contam daqui, pra o número não envelhecer
   quando entra final novo (os dos caminhos entraram assim). A caverna
   do norte é o capítulo 28. */
function contarFinais(){
  const F = {total:0, caverna:0, historia:0, capsHistoria:0, caminhos:0,
             epilogos: typeof EPILOGOS !== 'undefined' ? EPILOGOS.length : 0};
  for (const c of (typeof CAPITULOS !== 'undefined' ? CAPITULOS : [])){
    const n = Object.values(c.cenas || {}).filter(x => x.final).length;
    if (!n) continue;
    F.total += n;
    if (c.caminho) F.caminhos += n;
    else if (c.num === 28) F.caverna += n;
    else { F.historia += n; F.capsHistoria++; }
  }
  F.antes = F.total - F.caverna;
  return F;
}
/* o códice separa final de epílogo; "a jornada continua" não é final
   (é o fim do que está escrito) e save antigo pode ter guardado */
function ehEpilogo(f){ return String(f.id || '').indexOf('ep_') === 0 || /^Epílogo/.test(f.titulo); }
function ehFinalDeVerdade(f){ return !ehEpilogo(f) && f.id !== 'fim'; }

/* O desenho do título de cada janela (o mesmo de icones.js, na cor
   dele) e as janelas de ler, que ganham a folha do HUD: seção com
   losango, a conta em linhas agrupadas, o exemplo num cartão. */
const ICONE_DA_JANELA = {bolas:'bola', regras:'dado', tutorial:'pergunta', ajustes:'engrenagem', rota:'mapa',
  diario:'diario', finais:'liga', credencial:'credenciais', centro:'centro', time:'bola',
  salvar:'salvar', carregar:'carregar', missoes:'missoes'};
const JANELAS_DE_LER = new Set(['regras', 'tutorial', 'ajustes', 'rota', 'diario', 'finais', 'credencial', 'missoes']);

const APARELHOS = [
  {id:'pokedex', nome:'Pokédex', item:'Pokédex', abrir:'UI.modalPokedex()',
   tem:() => !!Estado.dados.flags.tem_pokedex,
   ficha:() => { const c = Estado.contagemDex(); return `${c.catalogados} catalogados · ${c.vistos} vistos`; }},
  {id:'nav', nome:'PokéNav', item:'PokéNav', abrir:'UI.modalNav()',
   tem:() => Estado.temPokenav(),
   ficha:() => { const n = Estado.contatosNaAgenda().length; return `${n} ${n === 1 ? 'contato' : 'contatos'} na agenda`; },
   novos:() => Estado.numerosDisponiveis().length || ''},
  {id:'cartao', nome:'Cartão de Treinador', item:'Cartão de Treinador', abrir:'UI.modalCartao()',
   tem:() => !!(Estado.dados.flags.tem_cartao && Estado.dados.flags.tem_pokedex),
   ficha:() => { const n = Estado.dados.insignias.filter(i => i !== 'Título de Campeão' && i !== 'Campeão de Kanto').length; return `${Estado.j.nome} · ${n} de 8 insígnias`; }},
  {id:'mapa', nome:'Mapa de Kanto', item:'Mapa de Kanto', abrir:"Exploracao.mapa('mochila')",
   tem:() => Estado.contaItem('Mapa de Kanto') > 0,
   ficha:() => 'As cidades que você já pisou e o caminho entre elas'}
];

const UI = {
  app:null, dadosRecentes:[],

  init(){ this.app = document.getElementById('app'); },

  /* ---------- helpers ---------- */
  /* Todo texto passa por aqui antes da tela, e é aqui que {o|a} vira a
     forma do gênero de quem joga (ver concordaJogador, em motor.js). */
  esc(s){ return concordaJogador(String(s==null?'':s)).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); },
  el(html){ const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; },
  /* Marca de brilhante. Fica do lado do nome, nunca dentro dele. */
  /* Depois do nome: o sexo e, se for o caso, o brilho. */
  shi(p){ return this.sexo(p) + ((p && p.shiny) ? '<span class="shiny-marca" title="Brilhante">✦</span>' : ''); },
  sexo(p){
    if (!p || !p.uid) return '';
    const g = generoDe(p);
    return g ? `<span class="sexo-marca sexo-${g}" title="${g === 'm' ? 'Macho' : 'Fêmea'}">${g === 'm' ? '♂' : '♀'}</span>` : '';
  },
  /* Tela nova é conversa nova: o dono das falas da última cena não
     passa pra tela seguinte (o Ezra saía com o balão do Brock). */
  limpar(){
    this.app.innerHTML = '';
    document.body.classList.remove('na-abertura', 'na-criacao', 'na-titulo');
    this.npcDaCena = null; this.npcEhProprio = false; this.falanteDaCena = null;
    this.vozesDaCena = null; this.minhasFalasDaCena = null;
  },
  add(html){ const e = this.el(html); if (e) this.app.appendChild(e); return e; },
  tom(t){ document.body.setAttribute('data-tom', t || 'leve'); },
  rolarTopo(){ window.scrollTo({top:0, behavior:'smooth'}); },

  /* Na luta a bandeja mostra só o turno que passou: Jogo.acaoBatalha
     marca o turno novo, e a primeira rolagem dele tira as do anterior.
     Turno que não rola nada (Pokédex, troca recusada) deixa a bandeja
     como estava. */
  novaRodadaDeDados(){ this._rodadaNova = true; },
  mostrarDado(reg){
    if (this._rodadaNova){ this.dadosRecentes = []; this._rodadaNova = false; }
    this.dadosRecentes.push(reg);
    if (this.dadosRecentes.length > 16) this.dadosRecentes.shift();
  },
  limparDados(){ this.dadosRecentes = []; this._rodadaNova = false; },
  /* os cinco atributos do Pokérole numa linha */
  linhaAtrib(p){
    return ATRIBUTOS.map(k => `${SIGLA_ATRIB[k]} ${p.stats[k]}`).join(' · ');
  },
  /* ---------- DADOS: eles giram na tela e você pode girar de novo ---------- */
  htmlDados(){
    if (!this.dadosRecentes.length) return this.htmlBandeja();
    const soltos = this.dadosRecentes.filter(d => !d.pool);
    const paradas = this.dadosRecentes.filter(d => d.pool);
    const dados = soltos.map((d,k) => {
      const cls = d.valor === d.faces ? ' max' : (d.valor === 1 ? ' min' : '');
      return `<button class="dado d${d.faces}${cls}" data-v="${d.valor}" data-faces="${d.faces}"
        title="${this.esc(d.motivo||d.dado)} — clique para girar de novo"
        onclick="UI.girarDado(this)" style="animation-delay:${k*70}ms">
        <span class="face">${d.valor}</span>
        <span class="rot">d${d.faces}</span>
      </button>`;
    }).join('');
    const motivos = soltos.map(d =>
      `<span class="dado-legenda"><b>d${d.faces}</b> ${this.esc(d.motivo||'')} <b class="v">${d.valor}</b></span>`).join('');
    /* Pokérole: a parada de d6 aparece inteira, com cada face; o que é
       sucesso (4+, ou 6 no dado de chance) acende */
    const htmlParadas = paradas.map((d, k) => {
      const alvo = d.chance ? 6 : 4;
      const faces = d.pool.length
        ? d.pool.map((v, i) => `<i class="f${v >= alvo ? ' s' : ''}" style="animation-delay:${k*60 + i*25}ms">${v}</i>`).join('')
        : '<span class="p-vazia">nenhum dado</span>';
      const res = d.chance ? (d.valor ? 'pegou' : 'não pegou')
                           : `${d.valor} sucesso${d.valor === 1 ? '' : 's'}`;
      return `<div class="parada${d.valor ? ' deu' : ''}" title="${this.esc(d.motivo || '')}">
        <span class="p-mot">${this.esc(d.motivo || '')} <b class="mono">${d.pool.length}d6</b></span>
        <span class="p-res">${res}</span>
        <span class="p-faces">${faces}</span></div>`;
    }).join('');
    return `<div class="dados-area">
      ${soltos.length ? `<div class="dados-linha">${dados}</div>
      <div class="dados-legendas">${motivos}</div>` : ''}
      ${paradas.length ? `<div class="paradas">${htmlParadas}</div>` : ''}
    </div>` + this.htmlBandeja();
  },

  /* bandeja livre: rolar por rolar, sem efeito nenhum no jogo. Só d6,
     o dado do Pokérole: d20, d10 e d4 aqui eram resto do sistema antigo
     e diziam o contrário da folha de regras. */
  htmlBandeja(){
    const d = [6,6,6].map(f =>
      `<button class="dado d${f} livre" data-faces="${f}" data-v="?"
        title="Girar um d${f}" onclick="UI.girarLivre(this)">
        <span class="face">?</span><span class="rot">d${f}</span>
      </button>`).join('');
    return `<div class="bandeja">
      <span class="bandeja-rot">bandeja</span>
      <div class="dados-linha">${d}</div>
    </div>`;
  },

  girarDado(el){
    const faces = parseInt(el.dataset.faces, 10) || 20;
    const alvo  = parseInt(el.dataset.v, 10);
    this._tumbar(el, faces, alvo);
  },
  girarLivre(el){
    const faces = parseInt(el.dataset.faces, 10) || 6;
    const v = Math.floor(Math.random() * faces) + 1;
    el.dataset.v = v;
    el.classList.toggle('max', v === faces);
    el.classList.toggle('min', v === 1);
    this._tumbar(el, faces, v);
  },
  _tumbar(el, faces, alvo){
    if (el._girando) return;
    el._girando = true;
    const face = el.querySelector('.face');
    el.classList.remove('parou');
    el.classList.add('girando');
    const t0 = Date.now(), dur = 620;
    const it = setInterval(() => {
      face.textContent = Math.floor(Math.random() * faces) + 1;
      if (Date.now() - t0 >= dur){
        clearInterval(it);
        face.textContent = alvo;
        el.classList.remove('girando');
        el.classList.add('parou');
        el._girando = false;
        setTimeout(() => el.classList.remove('parou'), 700);
      }
    }, 55);
  },
  /* faz girar tudo o que acabou de entrar na tela */
  girarNovos(){
    document.querySelectorAll('.dados-linha .dado:not(.livre)').forEach(el => this.girarDado(el));
  },

  tipoTag(t){ return `<span class="tipo-tag" style="background:${COR_TIPO[t]||'#888'}">${t}</span>`; },

  /* experiência até o próximo nível: barra fina, azul, como nos jogos */
  barraExp(p){
    if (!p || p.morto || !p.expProx || p.nivel >= 100) return '';
    const pct = Math.max(0, Math.min(100, Math.round(p.exp / p.expProx * 100)));
    return `<div class="barra-exp" title="${p.exp} / ${p.expProx} de experiência"><i style="width:${pct}%"></i></div>`;
  },
  /* Vontade do seu Pokémon na luta: um ponto por bolinha, e o gasto
     que está armado pro turno que vem */
  linhaVontade(p){
    const v = vontadeDe(p), max = vontadeMaxDe(p);
    const pips = Array.from({length:max}, (_, i) => `<i class="${i < v ? 'cheio' : ''}"></i>`).join('');
    const armada = (Batalha.ativo && Batalha.aliado === p && Batalha.vontadeArmadaAgora) ? Batalha.vontadeArmadaAgora() : null;
    return `<div class="vontade-linha" title="Vontade ${v}/${max}"><span class="k">Vontade</span><span class="pips">${pips}</span>
      <span class="mono">${v}/${max}</span>${armada ? `<span class="vontade-armada">${this.esc(USOS_DE_VONTADE[armada])}</span>` : ''}</div>`;
  },

  /* exp: true põe a barra de experiência colada embaixo da de HP;
     'vaga' guarda o mesmo espaço sem barra, pra que as duas fichas da
     luta tenham a barra de HP na mesma altura e do mesmo tamanho */
  barraHP(p, exp){
    const pct = Math.max(0, (p.hp / p.hpMax) * 100);
    const cls = pct > 50 ? '' : (pct > 22 ? 'medio' : 'baixo');
    const xp = exp === 'vaga' ? '<div class="barra-exp vaga" aria-hidden="true"></div>'
             : exp ? (this.barraExp(p) || '<div class="barra-exp vaga" aria-hidden="true"></div>') : '';
    return `<div class="barra ${cls}"><i style="width:${pct}%"></i></div>${xp}
            <div class="hp-num">${p.hp} / ${p.hpMax} HP</div>`;
  },

  /* o relógio do topo anda sem redesenhar a tela, e a placa do lugar
     anda junto: ela ficava na hora em que a tela abriu (07:04 na placa,
     07:25 no topo) */
  pintarRelogio(){
    document.querySelectorAll('.topo .relogio').forEach(e => { e.textContent = maiuscula(Relogio.texto()); });
    document.querySelectorAll('[data-relogio="placa"]').forEach(e => { e.textContent = Relogio.cabecalho(); });
  },

  /* ---------- barra superior ---------- */
  /* o lugar onde você está, atrás de tudo */
  pintarCenario(){
    const url = (typeof Arenas !== 'undefined' && Arenas.cenarioDaTela) ? Arenas.cenarioDaTela() : null;
    const b = document.body;
    if (url){ b.style.setProperty('--cenario-lugar', `url("${url}")`); b.classList.add('com-cenario'); }
    else { b.style.removeProperty('--cenario-lugar'); b.classList.remove('com-cenario'); }
    /* o panorama da cidade tem o marco no meio: a placa desce até ele */
    const foco = url && Arenas.focoDe ? Arenas.focoDe(url) : null;
    if (foco) b.style.setProperty('--cenario-foco', foco); else b.style.removeProperty('--cenario-foco');
    if (typeof Luz !== 'undefined') Luz.aplicar();
  },

  topo(){
    const d = Estado.dados;
    this.pintarCenario();
    /* a trilha segue a tela: luta, rota, cidade, caverna */
    if (typeof Som !== 'undefined') setTimeout(() => Som.aplicarMusica(), 0);
    if (!d) return '';
    const rep = Estado.nomeRep();
    /* O alto da tela é o HUD dos jogos de hoje: quem você é (rosto,
       nome, título), o que você carrega (lugar, hora, HP, Vontade,
       dinheiro, Ração) e os seis botões de menu, cada um com o seu
       desenho. No celular os botões ficam só com o desenho. */
    const rosto = typeof retratoDoJogador === 'function' ? retratoDoJogador(d) : null;
    const hp = d.jogador.hp, hpMax = Estado.hpMaxJogador();
    const pctHP = Math.max(0, Math.min(100, Math.round(hp / hpMax * 100)));
    const corHP = pctHP > 50 ? '' : (pctHP > 22 ? ' medio' : ' baixo');
    const chip = (cls, icone, conteudo, titulo) =>
      `<span class="topo-chip ${cls}"${titulo ? ` title="${this.esc(titulo)}"` : ''}>${svgIcone(icone, 'topo-ic')}${conteudo}</span>`;
    const botao = (icone, rot, attrs, extra) =>
      `<button class="btn mini topo-bt${extra || ''}" ${attrs} aria-label="${rot}">${svgIcone(icone, 'topo-ic')}<span class="topo-rot">${rot}</span>`;
    const numeros = Estado.temPokenav() ? Estado.numerosDisponiveis().length : 0;
    /* as missões que só falta entregar ou contar: a conta no canto do botão */
    const prontas = typeof Missoes !== 'undefined' ? Missoes.prontas(d) : 0;
    return `<div class="topo">
      <div class="topo-quem">
        <span class="topo-rosto${rosto ? '' : ' vazio'}" aria-hidden="true">${rosto
          ? `<img src="${rosto}" alt="" onerror="this.parentNode.classList.add('vazio');this.remove()">` : ''}<b>${this.esc((d.jogador.nome || '?').slice(0, 1).toUpperCase())}</b></span>
        <div class="topo-id">
          <h1><span class="topo-nome">${this.esc(d.jogador.nome)}</span><span class="topo-traco"> — </span><span class="topo-rep">${this.esc(rep)}</span></h1>
        </div>
      </div>
      <div class="topo-info">
        ${chip('lugar', 'alfinete', d.local && LOCAIS[d.local] ? this.esc(LOCAIS[d.local].nome) : 'Kanto')}
        ${chip('hora', 'relogio', `<span class="relogio">${this.esc(maiuscula(Relogio.texto()))}</span>`)}
        ${chip('hp' + corHP, 'doar', `HP ${hp}/${hpMax}<i class="topo-barra" aria-hidden="true"><b style="width:${pctHP}%"></b></i>`, 'Sua vida')}
        ${chip('vontade', 'chama', `Vontade ${Estado.vontadeJogador()}/${Estado.vontadeMaxJogador()}`, 'Sua Vontade')}
        ${chip('grana', 'moeda', `${fmtDin(d.jogador.dinheiro)} ₽`, 'Dinheiro')}
        ${this.racaoNoTopo()}
      </div>
      <div class="topo-acoes">
        <!-- na luta, time e mochila são da barra de ações: aqui em cima ficam trancados -->
        ${botao('bola', 'Time', emLuta() ? 'disabled title="Na luta, o time é pela barra de ações"' : 'title="Time" onclick="UI.modalTime()"')}</button>
        ${botao('itens', 'Mochila', emLuta() ? 'disabled title="Na luta, a mochila é pela barra de ações"' : 'title="Mochila" onclick="UI.modalItens()"', numeros ? ' pisca' : '')}${
          numeros ? '<b class="topo-conta">' + numeros + '</b>' : ''}</button>
        ${botao('cartao', 'Ficha', 'title="Ficha" onclick="UI.modalFicha()"')}</button>
        ${botao('missoes', 'Missões', `title="Missões${prontas ? `: ${prontas} pronta${prontas === 1 ? '' : 's'} pra entregar` : ''}" onclick="UI.modalMissoes()"`)}${
          prontas ? '<b class="topo-conta pronta">' + prontas + '</b>' : ''}</button>
        ${botao('diario', 'Diário', 'title="Diário" onclick="UI.modalDiario()"')}</button>
        <!-- Salvar e Ajustes vão só com o desenho: com as Missões, sete
             pílulas com nome não cabem na linha do nome -->
        ${botao('salvar', 'Salvar', 'title="Salvar: baixa o save num arquivo .json" onclick="UI.modalSalvar()"', ' so-icone')}</button>
        ${botao('engrenagem', 'Ajustes', 'title="Ajustes" onclick="UI.modalAjustes()"', ' so-icone')}</button>
      </div>
      ${typeof Fome !== 'undefined' ? Fome.tirarAvisos().map(a => `<div class="topo-aviso">${this.esc(a)}</div>`).join('') : ''}
    </div>`;
  },

  /* quanta Ração tem na mochila e, se o time está com fome, o quanto */
  racaoNoTopo(){
    const n = Estado.contaItem('Ração');
    const fome = typeof Fome !== 'undefined' ? Fome.doTime() : null;
    return `<span class="topo-chip racao" title="Ração na mochila">${svgIcone('tigela', 'topo-ic')}${n} ${n === 1 ? 'Ração' : 'Rações'}${fome
      ? ` <span class="time-fome${fome === 'faminto' ? ' grave' : ''}">Time ${fome}</span>` : ''}</span>`;
  },

  /* ========================================================
     TELA INICIAL — a abertura
     Kanto na hora de quem joga (o relógio do computador: madrugada,
     manhã, dia, tarde ou noite), em pixel art: a paisagem é um canvas
     em baixa resolução (PaisagemPixel, js/ui/paisagem.js) com o céu em
     faixas, o sol ou a lua, as nuvens, a serra, a vila, a mata, o morro
     com a estrada, a placa e o capim. No alto o logo, na letra de pixel
     de 8 bits; no meio a vitrine ("Quem é esse Pokémon?": a silhueta,
     depois quem é, no sprite animado de Black/White), o cartão da
     jornada salva e o menu; embaixo, no capim, o seu time — ou, sem
     jornada, os de sempre. O .json do Salvar pode ser solto em
     qualquer lugar dela.
     ======================================================== */
  telaInicial(){
    this.tom('leve'); this.limpar();
    document.body.classList.add('na-abertura', 'na-titulo');
    const {jornada, menu, desfile} = this.partesDaAbertura(true);

    this.add(`<div class="tela-titulo" data-periodo="${this.periodoDaAbertura()}" ondragover="event.preventDefault()" ondrop="UI.soltarSave(event)">
      <div class="tt-paisagem" aria-hidden="true"><canvas class="tt-pixel"></canvas></div>
      <header class="tt-topo">
        <h1 class="tt-logo" aria-label="PokéRPG">
          <span class="tt-poke" data-t="Poké">Poké</span><span class="tt-rpg" data-t="RPG">RPG</span>
        </h1>
        <div class="tt-sub">Uma jornada por Kanto</div>
      </header>
      <main class="tt-corpo">
        ${this.vitrineDaAbertura()}
        ${jornada}
        <nav class="tt-menu tt-e" style="--i:2" aria-label="Opções">${menu}</nav>
      </main>
      <div class="tt-desfile" aria-hidden="true">${desfile}</div>
      <footer class="tt-pe">Jogo de fã · regras do Pokérole 3.0 · arte da PokeAPI e do Pokémon Showdown</footer>
    </div>`);
    const tela = document.querySelector('.tela-titulo');
    if (typeof PaisagemPixel !== 'undefined') PaisagemPixel.montar(tela, () => {
      this.zoomNoDesfile();
      const a = tela.querySelector('.tt-vit-arte');
      if (a && a.naturalWidth) this.zoomNaLente(a);
    });
    this.girarVitrine();
  },

  /* a hora do computador, em cinco: a abertura é a Kanto dessa hora */
  periodoDaAbertura(h = new Date().getHours()){
    return h < 5 ? 'madrugada' : h < 8 ? 'manha' : h < 17 ? 'dia' : h < 19 ? 'tarde' : 'noite';
  },

  /* a arte de quem aparece na abertura: o sprite animado de Black/White.
     O artefato publicado não leva as GIFs do jogo, e as da abertura vão
     nele à parte (abertura/ani/, pelo build.py, das listas de
     js/data/abertura.js); no arquivo único e na pasta é a GIF de
     sempre; sem nenhuma das duas, a arte parada */
  arteDaAbertura(dex){
    const ani = SPRITES_EMBUTIDOS[`${SPRITES_BASE}abertura/ani/${dex}.gif`] || caminhoSpriteAni(dex, 'frente');
    return ani || caminhoSprite(dex, 'frente');
  },
  /* pixel art só se amplia por inteiro: cada ponto do sprite vira um
     quadrado de 2, 3, 4… pontos da tela (na conta da densidade da tela,
     senão um celular de 3x faria quadrados tortos). Cabe na caixa, até
     o teto */
  zoomPixel(img, caixa, teto){
    const w = img.naturalWidth, h = img.naturalHeight;
    if (!w || !h) return 0;
    const dpr = window.devicePixelRatio || 1;
    const z = Math.max(1 / dpr, Math.min(teto || 4, Math.floor(caixa / Math.max(w, h) * dpr) / dpr));
    img.style.width = w * z + 'px'; img.style.height = h * z + 'px';
    return z;
  },

  /* a vitrine: um Pokémon de Kanto por vez (VITRINE_DA_ABERTURA),
     primeiro em silhueta e depois quem é */
  vitrineDaAbertura(){
    return `<div class="tt-vitrine silhueta tt-e" style="--i:0" aria-hidden="true">
      <div class="tt-palco"><span class="tt-raios"></span>
        <div class="tt-lente"><img class="tt-vit-arte" alt="" onload="UI.zoomNaLente(this)" onerror="this.closest('.tt-vitrine').classList.add('sem-arte')"><span class="tt-flash"></span></div>
      </div>
      <div class="tt-placa"><b class="tt-placa-num">Nº ???</b><span class="tt-placa-nome">Quem é esse Pokémon?</span></div>
    </div>`;
  },
  zoomNaLente(img){
    const l = img.closest('.tt-lente');
    this.zoomPixel(img, (l ? l.clientWidth : 200) * .66, 5);
  },
  /* a volta da vitrine: silhueta, revela, some, o próximo. Um relógio
     só (UI._vitrine), que para sozinho quando a abertura sai da tela */
  girarVitrine(){
    clearTimeout(this._vitrine);
    const v = document.querySelector('.tt-vitrine');
    if (!v) return;
    const img = v.querySelector('img'), num = v.querySelector('.tt-placa-num'), nome = v.querySelector('.tt-placa-nome');
    const fila = _embaralhar(VITRINE_DA_ABERTURA.filter(d => DEX[d]));
    const quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0;
    const depois = (ms, f) => { this._vitrine = setTimeout(() => { if (v.isConnected) f(); }, ms); };
    const mostrar = () => {
      const dex = fila[i++ % fila.length], src = this.arteDaAbertura(dex);
      const prox = new Image(); prox.src = this.arteDaAbertura(fila[i % fila.length]);
      if (quieto){
        img.src = src; v.classList.remove('silhueta');
        num.textContent = 'Nº ' + String(dex).padStart(3, '0'); nome.textContent = DEX[dex].nome;
        return depois(9000, mostrar);
      }
      /* a silhueta antes da arte nova: a troca é sempre no escuro */
      v.classList.add('silhueta', 'entra'); v.classList.remove('revela', 'sai');
      img.src = src;
      num.textContent = 'Nº ???'; nome.textContent = 'Quem é esse Pokémon?';
      requestAnimationFrame(() => requestAnimationFrame(() => v.classList.remove('entra')));
      depois(2600, () => {
        v.classList.remove('silhueta'); v.classList.add('revela');
        num.textContent = 'Nº ' + String(dex).padStart(3, '0'); nome.textContent = DEX[dex].nome;
        depois(3900, () => { v.classList.add('sai'); depois(480, mostrar); });
      });
    };
    mostrar();
  },

  /* o desfile de quem ainda não tem jornada: todos no mesmo zoom
     inteiro, o maior que cabe na largura (e no máximo 3x) */
  zoomNoDesfile(){
    const d = document.querySelector('.tt-desfile');
    if (!d) return;
    const imgs = [...d.querySelectorAll('img.tt-pk-px')];
    if (!imgs.length || imgs.some(i => !i.complete || !i.naturalWidth)) return;
    const soma = imgs.reduce((a, i) => a + i.naturalWidth, 0);
    const vao = parseFloat(getComputedStyle(d).columnGap) || 0;
    const largura = d.clientWidth - vao * (imgs.length - 1);
    for (const i of imgs) this.zoomPixel(i, Math.max(i.naturalWidth, i.naturalHeight) * largura / soma, 3);
  },

  /* tocar noutra jornada troca só o cartão, o menu e o chão: o céu, a
     vitrine e a paisagem continuam onde estavam */
  escolherJornada(n){
    Estado.usarJornada(n);
    const t = document.querySelector('.tela-titulo');
    const j = t && t.querySelector('.tt-jornada'), m = t && t.querySelector('.tt-menu'), d = t && t.querySelector('.tt-desfile');
    if (!j || !m || !d) return this.telaInicial();
    const p = this.partesDaAbertura(false);
    t.classList.add('trocou');
    j.outerHTML = p.jornada; m.innerHTML = p.menu; d.innerHTML = p.desfile;
    const aba = t.querySelector(`.tt-slot[data-n="${Estado.jornada}"]`);
    if (aba) aba.focus();
  },

  /* o cartão da jornada escolhida (com as abas das três), o menu e quem
     fica no chão. O save é lido cru, sem converter, e tudo vai pelo esc
     (pode ter vindo de arquivo de outra pessoa) */
  partesDaAbertura(animar){
    const temSave = Estado.existeSave('auto');
    const save = temSave ? Estado.saveCru('auto') : null;
    const e = x => this.esc(String(x == null ? '' : x));
    const entra = animar ? ' tt-e' : '';

    /* as três jornadas deste navegador, uma aba cada */
    const abas = Array.from({length:JORNADAS_NO_NAVEGADOR}, (_, i) => {
      const n = i + 1, s = Estado.saveCru(n), tem = !!s || Estado.existeSave(n), sel = n === Estado.jornada;
      const quem = s ? (s.jogador.nome || 'Sem nome') : tem ? 'Salva' : 'Vazia';
      const onde = s ? this.capituloDoSave(s, true) : tem ? '' : 'começar aqui';
      return `<button type="button" class="tt-slot${sel ? ' sel' : ''}${tem ? '' : ' vazia'}" role="tab" aria-selected="${sel}"
          data-n="${n}" onclick="UI.escolherJornada(${n})"><small>Jornada ${n}</small><b>${e(quem)}</b>${onde ? `<span>${e(onde)}</span>` : ''}</button>`;
    }).join('');
    const slots = `<div class="tt-slots" role="tablist" aria-label="Jornadas neste navegador">${abas}</div>`;

    /* quem fica no chão: o seu time, vivo, ou os de sempre */
    const time = save && Array.isArray(save.time)
      ? save.time.filter(p => p && DEX[p.dex] && !p.morto).slice(0, 6).map(p => ({dex:+p.dex, shiny:!!p.shiny, nome:DEX[p.dex].nome}))
      : [];
    const desfile = time.length
      ? time.map((p, i) => `<span class="tt-pk" style="--i:${i}">${imgSprite(p, 'frente', {classe:'tt-pk-arte'})}</span>`).join('')
      : DESFILE_DA_ABERTURA.map((dex, i) => `<span class="tt-pk" style="--i:${i}"><img class="tt-pk-px" alt="" src="${this.arteDaAbertura(dex)}" onload="UI.zoomNoDesfile()" onerror="this.remove()"></span>`).join('');

    /* o cartão da jornada */
    let jornada;
    if (temSave){
      const j = (save && save.jogador) || {};
      const nIns = save && Array.isArray(save.insignias) ? save.insignias.filter(i => i !== 'Título de Campeão' && i !== 'Campeão de Kanto') : [];
      const dias = save ? Math.max(1, Math.floor(+(save.relogio || {}).dia || 1)) : 0;
      const lugar = save && save.local && LOCAIS[save.local] ? LOCAIS[save.local].nome : '';
      const rosto = FotoJogador.doSave(j, save);
      const cap = save && !save.depoisDoFim ? Historia.capitulo(save.capitulo) : save ? this.capDoPosJogoNoSave(save) : null;
      const posFim = save && save.depoisDoFim && save.depoisDoFim.titulo ? String(save.depoisDoFim.titulo) : '';
      const caixa = GINASIOS.map(g => {
        const tem = nIns.includes(g.insignia), src = caminhoInsignia(g.id);
        return `<span class="tt-casa${tem ? ' tem' : ''}">${tem && src ? `<img src="${src}" alt="${e(g.insignia)}">` : ''}</span>`;
      }).join('');
      const fatos = [[lugar, 'alfinete'], [dias ? `${dias} ${dias === 1 ? 'dia' : 'dias'} de estrada` : '', 'relogio']].filter(f => f[0]);
      /* três números da jornada, em quadros */
      const conta = o => o && typeof o === 'object' ? Object.keys(o).length : 0;
      const dex = save && save.pokedex ? conta(save.pokedex.catalogados) : 0;
      const din = save ? Math.max(0, Math.floor(+j.dinheiro || 0)) : 0;
      const numeros = [[dex, dex === 1 ? 'catalogado' : 'catalogados', 'pokedex'],
        [time.length, 'no time', 'bola'],
        ['₽ ' + din.toLocaleString('pt-BR'), 'na carteira', 'moeda']]
        .map(([v, k, ic]) => `<span class="tt-num">${svgIcone(ic)}<b>${e(v)}</b><small>${e(k)}</small></span>`).join('');
      jornada = save ? `<section class="tt-jornada${entra}" style="--i:1" aria-label="Jornada ${Estado.jornada}, salva">
          ${slots}
          <div class="tt-j-topo">
            <span class="tt-j-rosto${rosto ? '' : ' vazio'}" aria-hidden="true">${rosto ? `<img src="${e(rosto)}" alt="" onerror="this.parentNode.classList.add('vazio');this.remove()">` : ''}<b>${e((j.nome || '?').slice(0, 1).toUpperCase())}</b></span>
            <span class="tt-j-quem">
              <b>${e(j.nome || 'Sem nome')}</b>
              <span>${e(this.capituloDoSave(save, true))}${cap && cap.titulo ? ` · ${e(cap.titulo)}` : posFim ? ` · ${e(posFim)}` : ''}</span>
            </span>
          </div>
          ${fatos.length ? `<div class="tt-j-fatos">${fatos.map(([t, ic]) => `<span>${svgIcone(ic)}${e(t)}</span>`).join('')}</div>` : ''}
          <div class="tt-j-caixa" aria-label="${nIns.length} de 8 insígnias">${caixa}</div>
          <div class="tt-j-num">${numeros}</div>
          <button class="tt-btn tt-principal" onclick="Jogo.continuar()">Continuar</button>
        </section>`
        : `<section class="tt-jornada${entra}" style="--i:1" aria-label="Jornada ${Estado.jornada}, salva">
          ${slots}
          <div class="tt-j-novo"><b>Uma jornada neste lugar</b><span>O save não abriu aqui na abertura, mas pode abrir no jogo.</span></div>
          <button class="tt-btn tt-principal" onclick="Jogo.continuar()">Continuar</button>
        </section>`;
    } else {
      /* sem jornada: o que espera, em três linhas (contado do jogo, não escrito à mão) */
      /* o pós-jogo conta à parte (as Ilhas Sevii não são Kanto), e os
         capítulos de caminho são a outra face dos mesmos pontos da
         jornada: cada um vê três deles, então não entram na conta */
      const nCaps = CAPITULOS.filter(c => !c.caminho && !c.posJogo).length;
      const nIlhas = CAPITULOS.filter(c => c.posJogo).length;
      const sobre = [
        ['mapa', `${nCaps} capítulos por Kanto e ${nIlhas} nas Ilhas Sevii, e ${contarFinais().total} finais`],
        ['pokedex', `${DEX_KANTO_IDS.length + 1} Pokémon pra encontrar, cada um com o seu jeito`],
        ['dado', 'Batalha no dado, nas regras do Pokérole 3.0']
      ].map(([ic, t]) => `<li>${svgIcone(ic)}<span>${e(t)}</span></li>`).join('');
      jornada = `<section class="tt-jornada nova${entra}" style="--i:1" aria-label="Jornada ${Estado.jornada}, vazia">
          ${slots}
          <div class="tt-j-novo"><b>Kanto, ano 2000</b><span>Você tem quinze anos, uma mochila nas costas e a estrada que sai da sua cidade.</span></div>
          <ul class="tt-j-sobre">${sobre}</ul>
          <button class="tt-btn tt-principal" onclick="Jogo.novo()">Começar</button>
        </section>`;
    }

    /* o menu: cada coisa com o desenho e uma linha do que ela é */
    const fins = Estado.finaisDescobertos().filter(ehFinalDeVerdade).length, totalFins = contarFinais().total;
    const op = (ic, rot, nota, acao) => `<button class="tt-op" onclick="${acao}">${svgIcone(ic, 'tt-op-ic')}<span class="tt-op-txt"><b>${rot}</b><small>${nota}</small></span></button>`;
    const menu = [
      temSave ? op('bandeira', 'Nova jornada', `no lugar da Jornada ${Estado.jornada}, que sai`, 'Jogo.novo()') : '',
      op('carregar', 'Carregar jogo', 'um arquivo .json do Salvar', 'UI.modalCarregar(true)'),
      op('pergunta', 'Tutorial', 'a primeira hora, passo a passo', 'UI.modalTutorial()'),
      op('dado', 'Regras', 'todas as contas do jogo', 'UI.modalRegras()'),
      op('liga', 'Códice de finais', `${fins} de ${totalFins} descobertos`, 'UI.modalFinais()'),
      op('engrenagem', 'Ajustes', 'som, cor, letra e velocidade da luta', 'UI.modalAjustes()')
    ].filter(Boolean).join('');
    return {jornada, menu, desfile};
  },

  /* ========================================================
     CRIAÇÃO DE PERSONAGEM — a ficha de inscrição da Liga
     Seis passos no idioma da abertura: quem você é, o seu jeito, o
     que você quer, a aparência, quem fica em casa e a conferência.
     O que pesa no jogo é escolha (js/data/inscricao.js), e a aparência
     também: a foto, com a cor de cada parte dela (FotoJogador), de
     onde sai a descrição que os outros fazem de você. Ao lado, o
     cartão de inscrição vai se preenchendo; no celular ele aparece
     na conferência. O estado mora em UI._cr até "Sair de casa".
     ======================================================== */
  PASSOS_CRIACAO: [['voce', 'Você'], ['jeito', 'Seu jeito'], ['rumo', 'O que você quer'],
                   ['visual', 'Aparência'], ['casa', 'Casa e começo'], ['conferir', 'Conferir']],

  telaCriacao(){
    this.tom('leve'); this.limpar();
    document.body.classList.add('na-criacao');
    this._cr = {
      passo:0, alcancado:0, nome:'', genero:'Homem',
      nasc:{dia:Dados.entre(1, 28), mes:Dados.entre(1, 12)},
      cidade:'Pallet', tracos:[], tracoLivre:'', forte:null,
      meta:null, frase:'', fraseMexida:false,
      gostos:{lugares:[], tipos:[], dex:[]}, desgostos:{lugares:[], tipos:[], dex:[]},
      cores:{cabelo:null, olhos:null, pele:null, camisa:null, calca:null, sapatos:null, detalhes:null}, aba:'cabelo',
      mochila:null, retrato:null, retratoEscolhido:false, maisRostos:false, corCartao:'azul',
      casaNome:'', casaQuem:'', inicial:'classico', ritmo:'fiel', dificuldade:'normal'
    };
    const estrelas = Array.from({length:22}, () =>
      `<i class="tt-estrela" style="--x:${(Math.random()*100).toFixed(1)}%;--y:${(Math.random()*100).toFixed(1)}%;--t:${(1.6+Math.random()*2.8).toFixed(2)}s;--a:${(Math.random()*3).toFixed(2)}s;--s:${Math.random() < .25 ? 3 : 2}px"></i>`).join('');
    const raiz = this.add(`<div class="criacao" id="criacao">
      <div class="cr-ceu" aria-hidden="true">${estrelas}</div>
      <svg class="cr-pokebola" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="5"/>
        <path d="M4 50h30M66 50h30" stroke="currentColor" stroke-width="5"/>
        <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" stroke-width="5"/>
      </svg>
      <header class="cr-topo">
        <div class="cr-sigla">Liga Pokémon de Kanto</div>
        <h1 class="cr-titulo">Inscrição de treinador</h1>
        <ol class="cr-passos" id="cr-passos"></ol>
      </header>
      <div class="cr-corpo">
        <div class="cr-form" id="cr-form">${this.PASSOS_CRIACAO.map(([k], i) =>
          `<section class="cr-sec" id="cr-sec-${k}" data-passo="${i}"${i ? ' hidden' : ''}></section>`).join('')}</div>
        <aside class="cr-previa" id="cr-previa" aria-label="O cartão de inscrição"></aside>
      </div>
      <div class="cr-erro" id="f-erro" role="alert"></div>
      <footer class="cr-pe">
        <button class="tt-btn cr-voltar" id="cr-voltar" data-acao="voltar"></button>
        <button class="tt-btn cr-sortear" id="cr-sortear" data-acao="sortear" title="Preenche o que ainda está em branco e vai pra conferência">
          ${svgIcone('dado')}<span>Sortear o resto</span></button>
        <button class="tt-btn tt-principal" id="cr-proximo" data-acao="proximo"></button>
      </footer>
    </div>`);
    raiz.addEventListener('click', ev => {
      const b = ev.target.closest('[data-acao]');
      if (b && raiz.contains(b) && !b.disabled) this.crAcao(b.dataset.acao, b.dataset, b);
    });
    raiz.addEventListener('input', ev => this.crCampo(ev.target));
    raiz.addEventListener('change', ev => this.crCampo(ev.target, true));
    raiz.addEventListener('keydown', ev => {
      /* as abas da customização andam com as setas, como abas */
      if (ev.target.classList && ev.target.classList.contains('cr-aba') && /^(ArrowLeft|ArrowRight|Home|End)$/.test(ev.key)){
        ev.preventDefault();
        const abas = PARTES_DA_FOTO.map(([p]) => p), i = abas.indexOf(ev.target.dataset.v);
        const j = ev.key === 'Home' ? 0 : ev.key === 'End' ? abas.length - 1 : (i + (ev.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length;
        this._cr.aba = abas[j]; this.crRefazProvador();
        const b = document.getElementById('cr-aba-' + abas[j]); if (b) b.focus({preventScroll:true});
        return;
      }
      if (ev.key === 'Enter' && ev.target.id === 'f-objetivo'){ ev.preventDefault(); return; }
      if (ev.key === 'Enter' && ev.target.tagName === 'INPUT' && ev.target.dataset.campo !== 'especie'){
        ev.preventDefault(); this.crAcao('proximo', {});
      }
    });
    this.PASSOS_CRIACAO.forEach((_, i) => this.crSecao(i));
    this.crMostrar();
  },

  /* o passo na tela: barra de passos, seção visível, botões e o cartão */
  crMostrar(){
    const c = this._cr, n = this.PASSOS_CRIACAO.length;
    document.getElementById('cr-passos').innerHTML = this.PASSOS_CRIACAO.map(([k, nome], i) => {
      const estado = i === c.passo ? 'atual' : i < c.passo || i <= c.alcancado ? 'feito' : '';
      return `<li class="cr-passo ${estado}">
        <button data-acao="passo" data-v="${i}" ${i > c.alcancado ? 'disabled' : ''} ${i === c.passo ? 'aria-current="step"' : ''}>
          <span class="cr-num">${i + 1}</span><span class="cr-pnome">${this.esc(nome)}</span></button></li>`;
    }).join('');
    document.querySelectorAll('#cr-form .cr-sec').forEach(s => { s.hidden = +s.dataset.passo !== c.passo; });
    const raiz = document.getElementById('criacao');
    raiz.dataset.passo = this.PASSOS_CRIACAO[c.passo][0];
    const voltar = document.getElementById('cr-voltar');
    voltar.textContent = c.passo ? '‹ Voltar' : '‹ Abertura';
    document.getElementById('cr-proximo').textContent = c.passo === n - 1 ? 'Sair de casa' : 'Próximo ›';
    document.getElementById('cr-sortear').hidden = c.passo === n - 1;
    document.getElementById('f-erro').textContent = '';
    if (c.passo === n - 1) this.crSecao(n - 1);
    this.crPrevia();
  },

  /* uma seção redesenhada, com o foco onde estava */
  crSecao(i){
    const k = this.PASSOS_CRIACAO[i][0];
    const sec = document.getElementById('cr-sec-' + k);
    if (!sec) return;
    const ativo = document.activeElement;
    const chave = ativo && sec.contains(ativo) ? ativo.dataset.foco : null;
    sec.innerHTML = this['crSec_' + k](this._cr);
    if (chave){ const de = sec.querySelector(`[data-foco="${CSS.escape(chave)}"]`); if (de) de.focus({preventScroll:true}); }
  },

  /* o que falta pra sair do passo, ou '' */
  crFalta(i){
    const c = this._cr;
    const k = this.PASSOS_CRIACAO[i][0];
    if (k === 'voce' && !c.nome.trim()) return 'Seu personagem precisa de um nome.';
    if (k === 'jeito' && c.tracos.length < TRACOS_MIN) return `Escolha pelo menos ${porExtenso(TRACOS_MIN)} traços do seu jeito.`;
    if (k === 'jeito' && !c.forte) return 'Escolha no que você é bom.';
    if (k === 'rumo' && !c.meta) return 'Escolha o que você quer: o objetivo aparece na história.';
    return '';
  },

  crAcao(acao, ds, botao){
    const c = this._cr, n = this.PASSOS_CRIACAO.length;
    const erro = document.getElementById('f-erro');
    const toggle = (lista, v, max) => {
      const i = lista.indexOf(v);
      if (i >= 0) lista.splice(i, 1); else if (lista.length < max) lista.push(v);
    };
    const refaz = (...secs) => { secs.forEach(s => this.crSecao(this.PASSOS_CRIACAO.findIndex(p => p[0] === s))); this.crPrevia(); };
    switch (acao){
      case 'passo': {
        const i = +ds.v;
        if (i <= c.alcancado){ c.passo = i; this.crMostrar(); this.crRolar(); }
        return;
      }
      case 'voltar':
        if (!c.passo){ document.body.classList.remove('na-criacao'); return this.telaInicial(); }
        c.passo--; this.crMostrar(); this.crRolar(); return;
      case 'proximo': {
        const falta = this.crFalta(c.passo);
        if (falta){ erro.textContent = falta; return; }
        if (c.passo === n - 1) return Jogo.criar();
        if (this.PASSOS_CRIACAO[c.passo][0] === 'rumo' && !c.frase.trim()) this.crFraseDoRumo();
        c.passo++; c.alcancado = Math.max(c.alcancado, c.passo);
        this.crMostrar(); this.crRolar(); return;
      }
      case 'sortear':
        this.crSortearResto();
        c.alcancado = c.passo = n - 1;
        this.PASSOS_CRIACAO.forEach((_, i) => this.crSecao(i));
        this.crMostrar(); this.crRolar(); return;
      case 'genero': {
        if (c.genero === ds.v) return;
        c.genero = ds.v;
        /* cada gênero tem a sua lista de fotos: a do outro sai, escolhida
           ou sorteada, e o próximo sorteio é do gênero novo */
        if (c.retrato && !RETRATOS_DA_FICHA[c.genero].includes(c.retrato)){ c.retrato = null; c.retratoEscolhido = false; }
        if (!c.fraseMexida && c.meta) this.crFraseDoRumo();
        return refaz('voce', 'jeito', 'rumo', 'visual', 'casa');
      }
      case 'cidade': c.cidade = ds.v; return refaz('voce', 'casa');
      case 'traco': toggle(c.tracos, ds.v, TRACOS_MAX); return refaz('jeito');
      case 'forte': c.forte = c.forte === ds.v ? null : ds.v; return refaz('jeito');
      case 'meta': c.meta = ds.v; if (!c.fraseMexida) this.crFraseDoRumo(); return refaz('rumo');
      case 'gosto': {
        const alvo = c[ds.lista], outra = c[ds.lista === 'gostos' ? 'desgostos' : 'gostos'];
        const max = ds.lista === 'gostos' ? GOSTOS_MAX : DESGOSTOS_MAX;
        const v = ds.cat === 'dex' ? +ds.v : ds.v;
        /* a mesma coisa não fica nas duas listas: o que está marcado numa
           fica trancado na outra até sair de lá */
        if (!alvo[ds.cat].includes(v) && (outra[ds.cat].includes(v) || this.crContaGosto(alvo) >= max)) return;
        toggle(alvo[ds.cat], v, 99);
        c.avisoGosto = null;
        return refaz('rumo');
      }
      case 'mochila': c.mochila = c.mochila === ds.v ? null : ds.v; return refaz('visual');
      case 'retrato': c.retrato = ds.v || null; c.retratoEscolhido = !!c.retrato; return refaz('visual');
      /* a cor e a aba mexem só na foto grande e no cartão: a grade fica */
      case 'cor': if (ds.parte in c.cores){ c.cores[ds.parte] = ds.v || null; } return this.crRefazProvador();
      case 'aba': if (PARTES_DA_FOTO.some(([p]) => p === ds.v)) c.aba = ds.v; return this.crRefazProvador();
      case 'maisRostos': c.maisRostos = !c.maisRostos; return refaz('visual');
      case 'cartao': c.corCartao = ds.v; return refaz('visual');
      case 'casaQuem': c.casaQuem = c.casaQuem === ds.v ? '' : ds.v; return refaz('casa');
      case 'inicial': c.inicial = ds.v; return refaz('casa');
      case 'ritmo': c.ritmo = ds.v; return refaz('casa');
      case 'dificuldade': if (DIFICULDADES[ds.v]) c.dificuldade = ds.v; return refaz('casa');
      case 'dado': this.crDado(ds.v);
        if (ds.v === 'cores') return this.crRefazProvador();
        return refaz(...{nome:['voce'], casaNome:['casa'], tracos:['jeito']}[ds.v] || []);
      case 'editar': c.passo = +ds.v; this.crMostrar(); this.crRolar(); return;
    }
  },

  crRolar(){ const r = document.getElementById('criacao'); if (r) r.scrollIntoView({block:'start', behavior:'smooth'}); },

  /* o que se escreve: guarda no estado e repinta só o cartão */
  crCampo(el, mudou){
    const c = this._cr; if (!c || !el || !el.dataset) return;
    const k = el.dataset.campo; if (!k) return;
    const v = el.value;
    if (k === 'nome') c.nome = v;
    else if (k === 'dia') c.nasc.dia = +v;
    else if (k === 'mes'){ c.nasc.mes = +v; this.crSecao(0); }
    else if (k === 'tracoLivre') c.tracoLivre = v;
    else if (k === 'frase'){
      /* é uma frase dita: sem quebra de linha */
      if (/\n/.test(v)){ el.value = v.replace(/\s*\n+\s*/g, ' '); }
      c.frase = el.value; c.fraseMexida = true;
    }
    else if (k === 'casaNome') c.casaNome = v;
    else if (k === 'especie' && mudou){
      /* o nome escrito vira espécie da Pokédex de Kanto, se for uma */
      const alvo = c[el.dataset.lista], nome = _norm(v);
      const dex = DEX_KANTO_IDS.find(id => _norm(DEX[id].nome) === nome);
      const max = el.dataset.lista === 'gostos' ? GOSTOS_MAX : DESGOSTOS_MAX;
      const outra = c[el.dataset.lista === 'gostos' ? 'desgostos' : 'gostos'];
      c.avisoGosto = null;
      if (dex && outra.dex.includes(dex))
        c.avisoGosto = {lista: el.dataset.lista, texto: `${DEX[dex].nome} já está na lista do que você ${el.dataset.lista === 'gostos' ? 'não gosta' : 'gosta'}.`};
      else if (dex && !alvo.dex.includes(dex) && this.crContaGosto(alvo) < max) alvo.dex.push(dex);
      el.value = '';
      this.crSecao(2);
    }
    this.crPrevia();
  },

  crContaGosto(g){ return g.lugares.length + g.tipos.length + g.dex.length; },
  crFraseDoRumo(){
    const c = this._cr;
    c.frase = c.meta ? generoDaFicha(OBJETIVOS_DA_FICHA[c.meta].frase, c.genero) : '';
    c.fraseMexida = false;
  },
  crPar(palavra){ return parDoTraco(palavra) || [palavra, palavra]; },

  /* um campo sorteado (o dado do lado dele) */
  crDado(campo){
    const c = this._cr;
    const outro = (lista, atual) => { const l = lista.filter(x => x !== atual); return Dados.escolher(l.length ? l : lista); };
    /* nome de gente da história não vira o seu: duas Eldas confundem */
    if (campo === 'nome') c.nome = outro((c.genero === 'Mulher' ? NOMES_F : NOMES_M)
      .filter(n => typeof NOMES_DA_HISTORIA === 'undefined' || !NOMES_DA_HISTORIA.has(n)), c.nome);
    /* o dado das cores sorteia tudo o que a foto tem; a pele fica como você deixou */
    if (campo === 'cores'){
      const f = c.retrato && FOTOS_DO_JOGADOR[c.retrato];
      for (const [parte] of PARTES_DA_FOTO)
        if (parte !== 'pele' && (!f || f[parte])) c.cores[parte] = outro(coresDaParte(parte).map(k => k.id), c.cores[parte]);
    }
    if (campo === 'casaNome'){
      const mulher = c.casaQuem ? parentescoEhMulher(c.casaQuem) : Math.random() < .5;
      c.casaNome = outro(mulher ? NOMES_DE_CASA_F : NOMES_DE_CASA_M, c.casaNome);
    }
    if (campo === 'tracos'){
      const grupos = TRACOS_DA_FICHA.map(g => g.tracos).sort(() => Math.random() - .5);
      c.tracos = grupos.slice(0, TRACOS_MIN).map(g => Dados.escolher(g)[0]);
    }
  },

  /* "Sortear o resto": o que está em branco ganha uma escolha que combina */
  crSortearResto(){
    const c = this._cr;
    if (!c.nome.trim()) this.crDado('nome');
    if (c.tracos.length < TRACOS_MIN) this.crDado('tracos');
    if (!c.forte) c.forte = Dados.escolher(STATUS_DO_TREINADOR)[0];
    if (!c.meta){ c.meta = Dados.escolher(Object.keys(OBJETIVOS_DA_FICHA)); this.crFraseDoRumo(); }
    if (!c.frase.trim()) this.crFraseDoRumo();
    if (!this.crContaGosto(c.gostos) && !this.crContaGosto(c.desgostos)){
      const lugares = LUGARES_DA_FICHA.map(l => l[0]).sort(() => Math.random() - .5);
      c.gostos.lugares.push(lugares[0]);
      c.gostos.tipos.push(Dados.escolher(TIPOS_KANTO));
      c.desgostos.lugares.push(lugares[1]);
    }
    if (!c.mochila) c.mochila = Dados.escolher(MOCHILAS_DA_FICHA);
    if (!c.retrato) c.retrato = Dados.escolher(RETRATOS_DA_FICHA[c.genero]);
  },

  /* ---------- as seções ---------- */
  crCabeca(titulo, sub){
    return `<h2 class="cr-h">${this.esc(titulo)}</h2>${sub ? `<p class="cr-sub">${sub}</p>` : ''}`;
  },
  crDadoBtn(campo, rotulo){
    return `<button type="button" class="cr-dado" data-acao="dado" data-v="${campo}" data-foco="dado-${campo}"
      title="${this.esc(rotulo)}" aria-label="${this.esc(rotulo)}">${svgIcone('dado')}</button>`;
  },
  /* as cores da foto escolhida, com a da mochila: a mochila que a foto
     carrega (mochileira, viajante) sai na cor da mochila da inscrição */
  crCoresDaFoto(c){ return Object.assign({}, c.cores, {mochila: c.mochila}); },
  /* a foto, nas cores escolhidas quando vêm (cores), ou como o desenho tem */
  crRetratoImg(arq, cls, cores){
    return `<img class="${cls || 'cr-sprite'}" src="${cores ? FotoJogador.url(arq, cores) : FotoJogador.original(arq)}" alt="" onerror="this.remove()">`;
  },

  crSec_voce(c){
    const e = s => this.esc(s);
    const generos = [['Homem', '♂', RETRATOS_DA_FICHA.Homem[0]], ['Mulher', '♀', RETRATOS_DA_FICHA.Mulher[0]]].map(([g, s, arq]) =>
      `<button type="button" class="cr-op cr-genero${c.genero === g ? ' sel' : ''}" data-acao="genero" data-v="${g}" data-foco="genero-${g}" aria-pressed="${c.genero === g}">
        ${this.crRetratoImg(arq)}<span class="cr-op-nome">${s} ${g}</span></button>`).join('');
    /* o mesmo calendário do Jogo.criar: fevereiro tem 28 */
    const ult = [31,28,31,30,31,30,31,31,30,31,30,31][c.nasc.mes - 1];
    if (c.nasc.dia > ult) c.nasc.dia = ult;
    const cidades = CIDADES.map(cid => `<button type="button" class="cr-op cr-cidade${c.cidade === cid ? ' sel' : ''}" data-acao="cidade" data-v="${cid}" data-foco="cidade-${cid}" aria-pressed="${c.cidade === cid}">
        <span class="cr-op-nome">${e(cid)}</span><span class="cr-op-nota">${e(CIDADES_DA_FICHA[cid] || '')}</span></button>`).join('');
    const natal = c.cidade === 'Pallet'
      ? 'Em Pallet, quem entrega o primeiro Pokémon é o Professor, na rua, na manhã em que você sai. A Pokédex sai da mão dele; o cartão de treinador, só no Centro de Viridian.'
      : `Fora de Pallet, a perua do laboratório passa uma vez por mês com a caixa térmica. A Pokédex e o cartão saem do Centro Pokémon de ${c.cidade}.${c.cidade !== 'Viridian' ? ' E da rodoviária sai o ônibus pra Viridian, uma vez, se você quiser.' : ''}`;
    return this.crCabeca('Quem é você', 'Como te chamam, como você nasceu e de onde vem.') + `
      <div class="cr-campo"><label class="cr-rot" for="f-nome">Nome</label>
        <div class="cr-linha">
          <input id="f-nome" data-campo="nome" data-foco="nome" maxlength="24" autocomplete="off" placeholder="Como te chamam?" value="${e(c.nome)}">
          ${this.crDadoBtn('nome', 'Sortear um nome')}
        </div></div>
      <div class="cr-campo"><span class="cr-rot">Gênero</span>
        <div class="cr-grade cr-g2" id="f-genero" role="group" aria-label="Gênero">${generos}</div></div>
      <div class="cr-campo"><span class="cr-rot">Aniversário</span>
        <div class="cr-linha cr-nasc">
          <select id="f-nasc-dia" data-campo="dia" data-foco="dia" aria-label="Dia">${Array.from({length:ult}, (_, i) =>
            `<option value="${i + 1}"${c.nasc.dia === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>
          <span class="cr-de">de</span>
          <select id="f-nasc-mes" data-campo="mes" data-foco="mes" aria-label="Mês">${MESES_DO_ANO.map((m, i) =>
            `<option value="${i + 1}"${c.nasc.mes === i + 1 ? ' selected' : ''}>${m}</option>`).join('')}</select>
        </div>
        <p class="cr-nota">Todo mundo sai de casa com quinze anos. Se o aniversário cair durante a jornada, você faz dezesseis na estrada.</p></div>
      <div class="cr-campo"><span class="cr-rot">Cidade natal</span>
        <div class="cr-grade cr-cidades" id="f-cidade" role="group" aria-label="Cidade natal">${cidades}</div>
        <p class="cr-nota">${e(natal)}</p></div>`;
  },

  crSec_jeito(c){
    const e = s => this.esc(s);
    const cheio = c.tracos.length >= TRACOS_MAX;
    const grupos = TRACOS_DA_FICHA.map(g => `<div class="cr-grupo"><span class="cr-grupo-nome">${e(g.grupo)}</span>
      <div class="cr-chips">${g.tracos.map(par => {
        const sel = c.tracos.includes(par[0]);
        return `<button type="button" class="cr-chip${sel ? ' sel' : ''}" data-acao="traco" data-v="${e(par[0])}" data-foco="traco-${e(par[0])}"
          aria-pressed="${sel}" ${!sel && cheio ? 'disabled' : ''}>${e(maiuscula(tracoNoGenero(par, c.genero)))}</button>`;
      }).join('')}</div></div>`).join('');
    const fortes = STATUS_DO_TREINADOR.map(([k, nome, faz]) => `<button type="button" class="cr-op cr-forte${c.forte === k ? ' sel' : ''}"
        data-acao="forte" data-v="${k}" data-foco="forte-${k}" aria-pressed="${c.forte === k}">
        <span class="cr-op-nome">${e(nome)} <b class="cr-valor">${c.forte === k ? 2 : 1}</b></span><span class="cr-op-nota">${e(faz)}</span></button>`).join('');
    return this.crCabeca('O seu jeito', 'O seu jeito é lido pelo jeito de cada Pokémon: tem quem se entenda com você sem esforço, e tem quem não.') + `
      <div class="cr-campo"><span class="cr-rot">Personalidade <span class="cr-conta">${c.tracos.length} de ${TRACOS_MAX}</span>
          ${this.crDadoBtn('tracos', 'Sortear dois traços')}</span>
        ${grupos}
        <label class="cr-rot cr-rot-menor" for="f-traco-livre">Mais uma palavra sua (opcional)</label>
        <input id="f-traco-livre" data-campo="tracoLivre" data-foco="tracoLivre" maxlength="30" placeholder="esquentad${c.genero === 'Mulher' ? 'a' : 'o'}, ${c.genero === 'Mulher' ? 'mandona' : 'mandão'}…" value="${e(c.tracoLivre)}">
      </div>
      <div class="cr-campo"><span class="cr-rot">No que você é bom</span>
        <p class="cr-nota cr-nota-cima">Os seis status começam em 1. O que você escolher começa em 2, e cada capítulo fechado dá mais um ponto.</p>
        <div class="cr-grade cr-g3" role="group" aria-label="No que você é bom">${fortes}</div></div>`;
  },

  crSec_rumo(c){
    const e = s => this.esc(s);
    const metas = METAS.map(m => {
      const o = OBJETIVOS_DA_FICHA[m.id] || {};
      return `<button type="button" class="cr-op cr-meta${c.meta === m.id ? ' sel' : ''}" data-acao="meta" data-v="${m.id}" data-foco="meta-${m.id}" aria-pressed="${c.meta === m.id}">
        <span class="cr-op-nome">${e(maiuscula(generoDaFicha(m.nome, c.genero)))}</span><span class="cr-op-nota">${e(o.nota || '')}</span></button>`;
    }).join('');
    const lista = (qual, rotulo, max, nota) => {
      const g = c[qual], cheio = this.crContaGosto(g) >= max;
      /* o que está marcado na outra lista fica trancado nesta */
      const o = c[qual === 'gostos' ? 'desgostos' : 'gostos'];
      const naOutra = `Já está na lista do que você ${qual === 'gostos' ? 'não gosta' : 'gosta'}`;
      const chip = (cat, v, texto, estilo) => {
        const sel = g[cat].includes(v), outra = !sel && o[cat].includes(v);
        return `<button type="button" class="cr-chip${cat === 'tipos' ? ' cr-tipo' : ''}${sel ? ' sel' : ''}${outra ? ' na-outra' : ''}" ${estilo || ''}
          data-acao="gosto" data-lista="${qual}" data-cat="${cat}" data-v="${e(String(v))}" data-foco="${qual}-${cat}-${e(String(v))}"
          aria-pressed="${sel}" ${outra ? `disabled title="${naOutra}"` : !sel && cheio ? 'disabled' : ''}>${e(texto)}</button>`;
      };
      const aviso = c.avisoGosto && c.avisoGosto.lista === qual ? `<p class="cr-nota cr-aviso" role="status">${e(c.avisoGosto.texto)}</p>` : '';
      const especies = DEX_KANTO_IDS.filter(id => !g.dex.includes(id) && !o.dex.includes(id));
      return `<div class="cr-campo cr-gosto-${qual}"><span class="cr-rot">${e(rotulo)} <span class="cr-conta">${this.crContaGosto(g)} de ${max}</span></span>
        <p class="cr-nota cr-nota-cima">${e(nota)}</p>
        <div class="cr-grupo"><span class="cr-grupo-nome">Lugares</span>
          <div class="cr-chips">${LUGARES_DA_FICHA.map(([k, n]) => chip('lugares', k, n)).join('')}</div></div>
        <div class="cr-grupo"><span class="cr-grupo-nome">Tipos de Pokémon</span>
          <div class="cr-chips">${TIPOS_KANTO.map(t => chip('tipos', t, t, `style="--tc:${COR_TIPO[t] || '#888'}"`)).join('')}</div></div>
        <div class="cr-grupo"><span class="cr-grupo-nome">Um Pokémon em especial</span>
          <div class="cr-chips">${g.dex.map(n => chip('dex', n, DEX[n].nome)).join('')}
            <input class="cr-especie" data-campo="especie" data-lista="${qual}" data-foco="especie-${qual}" list="cr-especies-${qual}"
              maxlength="14" placeholder="${cheio ? 'Lista cheia' : 'Escreva o nome…'}" ${cheio ? 'disabled' : ''} aria-label="Um Pokémon em especial"></div>${aviso}
          <datalist id="cr-especies-${qual}">${especies.map(id => `<option value="${e(DEX[id].nome)}">`).join('')}</datalist></div>
      </div>`;
    };
    return this.crCabeca('O que você quer', 'O que te tira de casa, e o que você leva no peito pela estrada.') + `
      <div class="cr-campo"><span class="cr-rot">Objetivo</span>
        <div class="cr-grade cr-g2 cr-metas" role="group" aria-label="Objetivo">${metas}</div>
        <label class="cr-rot cr-rot-menor" for="f-objetivo">Nas suas palavras</label>
        <textarea id="f-objetivo" data-campo="frase" data-foco="frase" rows="2" maxlength="120" placeholder="Escolha um objetivo, ou escreva o seu.">${e(c.frase)}</textarea>
        <p class="cr-nota">É a frase que sai da sua boca quando alguém pergunta por que você vai.</p></div>
      ${lista('gostos', 'Do que você gosta', GOSTOS_MAX, 'O que te alegra: lugar de que você gosta te deixa mais à vontade, e Pokémon de que você gosta chega com mais vontade de ficar e te dá ânimo quando aparece.')}
      ${lista('desgostos', 'Do que você não gosta', DESGOSTOS_MAX, 'O que te dá medo: lugar e Pokémon que te deixam com o pé atrás.')}`;
  },

  crSec_visual(c){
    const e = s => this.esc(s);
    /* só as fotos do gênero da ficha: as primeiras de cara, as outras no
       "Mais rostos", que já vem aberto se a foto escolhida é de lá. Todas
       como o desenho tem: a customização é da foto escolhida, e só ela
       (a grande, ao lado das abas) muda de cor */
    const foto = arq => `<button type="button" class="cr-op cr-retrato${c.retrato === arq ? ' sel' : ''}"
        data-acao="retrato" data-v="${arq}" data-foco="retrato-${arq}" aria-pressed="${c.retrato === arq}"
        aria-label="Foto: ${e(ROTULO_DO_RETRATO[arq] || arq)}" title="${e(maiuscula(ROTULO_DO_RETRATO[arq] || arq))}">
        ${this.crRetratoImg(arq)}</button>`;
    const doGenero = RETRATOS_DA_FICHA[c.genero];
    const aVista = doGenero.slice(0, RETRATOS_A_VISTA), outras = doGenero.slice(RETRATOS_A_VISTA);
    const abertos = c.maisRostos || outras.includes(c.retrato);
    const retratos = aVista.map(foto).join('') + (abertos ? outras.map(foto).join('') : '')
      + `<button type="button" class="cr-op cr-retrato cr-sem${!c.retrato ? ' sel' : ''}" data-acao="retrato" data-v="" data-foco="retrato-sem" aria-pressed="${!c.retrato}">
        <span class="cr-monograma">${e((c.nome.trim() || '?').charAt(0).toUpperCase())}</span><span class="cr-op-nota">Sem foto</span></button>`;
    const mais = outras.length ? `<button type="button" class="cr-mais" data-acao="maisRostos" data-foco="mais-rostos" aria-expanded="${abertos}">
        ${abertos ? 'Menos rostos' : `Mais rostos (${outras.length})`}</button>` : '';
    const mochilas = MOCHILAS_DA_FICHA.map(k => `<button type="button" class="cr-cor${c.mochila === k ? ' sel' : ''}" data-acao="mochila" data-v="${k}" data-foco="mochila-${k}"
        aria-pressed="${c.mochila === k}" title="${e(maiuscula(k))}"><i style="background:${CORES_MOCHILA[k]}"></i><span>${e(maiuscula(k))}</span></button>`).join('');
    const cartoes = Object.entries(CORES_CARTAO).map(([k, cor]) => `<button type="button" class="cartao-cor${c.corCartao === k ? ' sel' : ''}"
        style="background:${cor[1]}" data-acao="cartao" data-v="${k}" data-foco="cartao-${k}" title="${e(cor[3])}" aria-label="${e(cor[3])}" aria-pressed="${c.corCartao === k}"></button>`).join('');
    return this.crCabeca('Como você é', 'O que os outros veem quando você chega, e o que eles vão contar de você depois.') + `
      <div class="cr-campo"><span class="cr-rot">Foto do cartão</span>
        <div class="cr-grade cr-retratos" role="group" aria-label="Foto do cartão">${retratos}</div>${mais}</div>
      ${this.crProvador(c)}
      <div class="cr-campo"><span class="cr-rot">Cor da mochila</span>
        <div class="cr-cores" role="group" aria-label="Cor da mochila">${mochilas}</div>
        <p class="cr-nota">É a cor da mochila na tela e a da mochila da foto, se ela carrega uma, até você comprar outra bolsa.</p></div>
      <div class="cr-campo"><span class="cr-rot">Cor do cartão</span>
        <div class="cartao-cores cr-cartoes" role="group" aria-label="Cor do cartão">${cartoes}</div></div>`;
  },

  /* A customização da foto escolhida: a foto grande e, do lado, uma aba
     por parte — cabelo, olhos, pele, camisa, calça, sapatos e detalhes.
     A primeira cor de cada aba é a Padrão, a que o desenho tem; a parte
     que a foto não tem diz por quê (os óculos escondem os olhos,
     descalço). Embaixo, o que os outros vão dizer de você, que é tudo o
     que a foto mostra menos a pele. Sem foto, nada aqui. */
  crProvador(c){
    const arq = c.retrato, f = arq && FOTOS_DO_JOGADOR[arq];
    if (!f) return '';
    const e = s => this.esc(s);
    const desc = descricaoDaFoto(arq, c.cores);
    const pecas = PECAS_DO_RETRATO[arq] || {}, sem = SEM_PARTE_DO_RETRATO[arq] || {};
    const aba = PARTES_DA_FOTO.some(([p]) => p === c.aba) ? c.aba : 'cabelo';
    const forma = parte => parte === 'olhos' ? 'mp' : parte === 'pele' ? 'f' : pecas[parte] ? pecas[parte][1] : 'm';
    const nome = (parte, id) => nomeDaCorDaFoto(parte, id, forma(parte));
    const atual = parte => f[parte] && c.cores[parte] && corDaFoto(parte, c.cores[parte]) ? c.cores[parte] : null;
    const abas = PARTES_DA_FOTO.map(([parte, rot]) => {
      const tem = !!f[parte], sel = parte === aba, a = atual(parte);
      const ponto = tem ? `<i style="background:${a ? FotoJogador.amostra(corDaFoto(parte, a)) : f[parte].de}"></i>` : '';
      return `<button type="button" role="tab" class="cr-aba${sel ? ' sel' : ''}${tem ? '' : ' sem'}" id="cr-aba-${parte}"
        data-acao="aba" data-v="${parte}" data-foco="aba-${parte}" aria-selected="${sel}" aria-controls="cr-painel-cor"
        tabindex="${sel ? 0 : -1}"${tem ? '' : ` title="${e(sem[parte] || 'Esta foto não mostra essa parte.')}"`}>${ponto}<span>${rot}</span></button>`;
    }).join('');
    const rotulo = PARTES_DA_FOTO.find(([p]) => p === aba)[1];
    let painel;
    if (!f[aba]){
      painel = `<p class="cr-parte-sem">${e(sem[aba] || 'Esta foto não mostra essa parte.')}</p>`;
    } else {
      const a = atual(aba), padrao = f[aba].cor;
      /* a peça como ela se chama, sem o lugar da cor: "faixa na cintura" */
      const peca = pecas[aba] ? pecas[aba][0].replace(/ ?\{cor\}/, '') : rotulo;
      const tinta = (id, rot, fundo, cls) => `<button type="button" class="cr-tinta${cls || ''}${a === id ? ' sel' : ''}"
          data-acao="cor" data-parte="${aba}" data-v="${id || ''}" data-foco="cor-${aba}-${id || 'padrao'}"
          aria-pressed="${a === id}" title="${e(maiuscula(rot))}" aria-label="${e(peca)}: ${e(rot)}"><i style="background:${fundo}"></i>${cls ? '<span>Padrão</span>' : ''}</button>`;
      const tintas = [tinta(null, `padrão (${nome(aba, padrao)})`, f[aba].de, ' padrao')]
        .concat(coresDaParte(aba).map(k => tinta(k.id, nome(aba, k.id), FotoJogador.amostra(k))));
      painel = `<div class="cr-parte-rot"><b>${e(maiuscula(peca))}</b><span>${e(maiuscula(nome(aba, a || padrao)))}${a ? '' : ' · padrão'}</span></div>
        <div class="cr-tintas" role="group" aria-label="Cor: ${e(peca)}">${tintas.join('')}</div>`;
    }
    const falado = faladoDaFoto(desc, c.mochila ? bolsaPorExtenso('Mochila', c.mochila) : '');
    return `<div class="cr-campo cr-provador"><span class="cr-rot">Customização ${this.crDadoBtn('cores', 'Sortear as cores')}</span>
      <div class="cr-prov">
        <div class="cr-prov-foto">${this.crRetratoImg(arq, 'cr-prov-sprite', this.crCoresDaFoto(c))}</div>
        <div class="cr-partes">
          <div class="cr-abas" role="tablist" aria-label="Parte da foto">${abas}</div>
          <div class="cr-painel" id="cr-painel-cor" role="tabpanel" aria-labelledby="cr-aba-${aba}">${painel}</div>
          ${falado ? `<p class="cr-nota">Quem precisar te descrever vai dizer: <b>${e(falado)}</b>.</p>` : ''}</div>
      </div></div>`;
  },
  /* a customização redesenhada sozinha (a grade de fotos fica como
     está), com o foco onde estava, e o cartão junto */
  crRefazProvador(){
    const velho = document.querySelector('#cr-sec-visual .cr-provador');
    if (!velho){ this.crSecao(this.PASSOS_CRIACAO.findIndex(p => p[0] === 'visual')); this.crPrevia(); return; }
    const ativo = document.activeElement, chave = ativo && velho.contains(ativo) ? ativo.dataset.foco : null;
    const tmp = document.createElement('div');
    tmp.innerHTML = this.crProvador(this._cr);
    const novo = tmp.firstElementChild;
    if (novo) velho.replaceWith(novo); else velho.remove();
    if (chave && novo){ const de = novo.querySelector(`[data-foco="${CSS.escape(chave)}"]`); if (de) de.focus({preventScroll:true}); }
    this.crPrevia();
  },

  crSec_casa(c){
    const e = s => this.esc(s);
    const parentes = PARENTESCOS_F.map((f, i) => [f, PARENTESCOS_M[i]]).flat().map(q =>
      `<button type="button" class="cr-chip${c.casaQuem === q ? ' sel' : ''}" data-acao="casaQuem" data-v="${e(q)}" data-foco="casa-${e(q)}" aria-pressed="${c.casaQuem === q}">${e(maiuscula(q))}</button>`).join('');
    const quemTraz = c.cidade === 'Pallet' ? 'o Professor traz a bandeja até a rua' : 'a perua do laboratório traz a caixa térmica';
    const inicial = [
      ['classico', 'Um dos três clássicos', `Bulbasaur, Charmander ou Squirtle, escolhido na hora: ${quemTraz}, com os três fora da Pokébola.`,
        `<span class="cr-iniciais">${INICIAIS_CLASSICOS.map(d => `<img src="${caminhoSprite(d, 'icone')}" alt="" onerror="this.remove()">`).join('')}</span>`],
      ['rand', 'O que já estava em casa', 'Um Pokémon que já morava com você, sorteado pela tabela da casa: o que vive na sua cidade ou o que combina com o seu jeito. Vínculo máximo desde o primeiro dia.',
        `<span class="cr-iniciais"><svg class="cr-bola" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 12h7M15 12h7" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg></span>`]
    ].map(([k, nome, nota, arte]) => `<button type="button" class="cr-op cr-inicial${c.inicial === k ? ' sel' : ''}" data-acao="inicial" data-v="${k}" data-foco="inicial-${k}" aria-pressed="${c.inicial === k}">
        ${arte}<span class="cr-op-nome">${e(nome)}</span><span class="cr-op-nota">${e(nota)}</span></button>`).join('');
    const ritmo = [['fiel', 'Pokérole, do livro', 'Parada de d6 e o HP do livro. Cada golpe pesa.'],
                   ['longo', 'Combate prolongado', 'O mesmo dado, com o HP de cada espécie em dobro. As lutas duram mais turnos.']]
      .map(([k, nome, nota]) => `<button type="button" class="cr-op${c.ritmo === k ? ' sel' : ''}" data-acao="ritmo" data-v="${k}" data-foco="ritmo-${k}" aria-pressed="${c.ritmo === k}">
        <span class="cr-op-nome">${e(nome)}</span><span class="cr-op-nota">${e(nota)}</span></button>`).join('');
    const dificuldade = ORDEM_DAS_DIFICULDADES.map(k => `<button type="button" class="cr-op${c.dificuldade === k ? ' sel' : ''}" data-acao="dificuldade" data-v="${k}" data-foco="dif-${k}" aria-pressed="${c.dificuldade === k}">
        <span class="cr-op-nome">${e(DIFICULDADES[k].nome)}</span><span class="cr-op-nota">${e(DIFICULDADES[k].curta)}</span></button>`).join('');
    return this.crCabeca('Quem fica em casa', 'É essa pessoa que te acorda, te empurra pela porta e fica esperando notícia. Você sabe de quem é a voz.') + `
      <div class="cr-campo"><label class="cr-rot" for="f-casa-nome">Nome</label>
        <div class="cr-linha">
          <input id="f-casa-nome" data-campo="casaNome" data-foco="casaNome" maxlength="24" autocomplete="off" placeholder="Em branco, a casa escolhe" value="${e(c.casaNome)}">
          ${this.crDadoBtn('casaNome', 'Sortear um nome')}
        </div></div>
      <div class="cr-campo"><span class="cr-rot">É ${c.casaQuem ? artigoDe(c.casaQuem) : 'sua ou seu'}</span>
        <div class="cr-chips" role="group" aria-label="Parentesco">${parentes}</div>
        <p class="cr-nota">${c.casaQuem ? `${parentescoEhMulher(c.casaQuem) ? 'Ela' : 'Ele'} assina a sua licença, porque você sai com quinze.` : 'Sem escolher, o parentesco sai do nome, e o que faltar é sorteado.'}</p></div>
      ${this.crCabeca('Como começa', '')}
      <div class="cr-campo"><span class="cr-rot">Pokémon inicial</span>
        <div class="cr-grade cr-g2" role="group" aria-label="Pokémon inicial">${inicial}</div></div>
      <div class="cr-campo"><span class="cr-rot">Ritmo do combate</span>
        <div class="cr-grade cr-g2" role="group" aria-label="Ritmo do combate">${ritmo}</div></div>
      <div class="cr-campo"><span class="cr-rot">Dificuldade</span>
        <div class="cr-grade cr-g3 cr-dif" role="group" aria-label="Dificuldade">${dificuldade}</div>
        <p class="cr-nota">Dá pra trocar depois, nos Ajustes.</p></div>`;
  },

  crSec_conferir(c){
    const e = s => this.esc(s);
    const editar = (i, rot) => `<button type="button" class="cr-editar" data-acao="editar" data-v="${i}">${e(rot)}</button>`;
    return this.crCabeca('Confira a sua ficha', 'É isso que vai na sua inscrição. Depois de sair de casa, não tem volta.') + `
      <div class="cr-conferir">${this.crCartao(c, true)}</div>
      <div class="cr-editar-linha">${this.PASSOS_CRIACAO.slice(0, -1).map(([, nome], i) => editar(i, nome)).join('')}</div>`;
  },

  /* o cartão de inscrição: ao lado no computador, inteiro na conferência */
  crPrevia(){
    const el = document.getElementById('cr-previa');
    if (el) el.innerHTML = this.crCartao(this._cr, false);
  },
  crCartao(c, inteiro){
    const e = s => this.esc(s);
    const g = c.genero;
    const nome = c.nome.trim();
    const tracos = c.tracos.map(p => tracoNoGenero(this.crPar(p), g)).concat(c.tracoLivre.trim() ? [c.tracoLivre.trim()] : []);
    const forte = STATUS_DO_TREINADOR.find(s => s[0] === c.forte);
    const meta = METAS.find(m => m.id === c.meta);
    const gostos = gostoDaFicha(c.gostos).texto, desgostos = gostoDaFicha(c.desgostos).texto;
    const casa = c.casaNome.trim() || c.casaQuem
      ? `${e(c.casaNome.trim() || 'Nome sorteado')}${c.casaQuem ? `, ${artigoDe(c.casaQuem)} ${e(c.casaQuem)}` : ''}` : '<span class="crc-vago">Sorteado na saída</span>';
    const vago = t => `<span class="crc-vago">${e(t)}</span>`;
    const linha = (k, v) => `<dt>${e(k)}</dt><dd>${v}</dd>`;
    const vars = varsCartao(c.corCartao);
    const estilo = Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';');
    const retrato = c.retrato ? this.crRetratoImg(c.retrato, 'crc-sprite', this.crCoresDaFoto(c))
      : `<span class="crc-monograma">${e((nome || '?').charAt(0).toUpperCase())}</span>`;
    const desc = c.retrato ? descricaoDaFoto(c.retrato, c.cores) : {aparencia:'', vestimenta:''};
    return `<div class="crc${inteiro ? ' inteiro' : ''}" style="${estilo}">
      <div class="crc-topo"><span>Inscrição de treinador</span><span>Liga de Kanto</span></div>
      <div class="crc-corpo">
        <div class="crc-retrato">${retrato}</div>
        <div class="crc-quem">
          <div class="crc-nome">${nome ? e(nome) : vago('Seu nome')}</div>
          <div class="crc-sub">${g === 'Mulher' ? 'Treinadora' : 'Treinador'} · ${IDADE_SAIDA} anos · ${e(c.cidade)}</div>
          <div class="crc-chips">${tracos.length ? tracos.map(t => `<span>${e(maiuscula(t))}</span>`).join('') : vago('O seu jeito')}</div>
        </div>
      </div>
      <dl class="crc-dl">
        ${linha('Aniversário', e(`${c.nasc.dia} de ${MESES_DO_ANO[c.nasc.mes - 1]}`))}
        ${linha('No que é bom', forte ? `${e(forte[1])} <b class="mono">2</b>` : vago('—'))}
        ${linha('Quer', meta ? `${e(maiuscula(generoDaFicha(meta.nome, g)))}${c.frase.trim() ? `<q>${e(c.frase.trim())}</q>` : ''}` : vago('—'))}
        ${inteiro || gostos ? linha('Gosta de', gostos ? e(gostos) : vago('Nada em especial')) : ''}
        ${inteiro || desgostos ? linha('Não gosta de', desgostos ? e(desgostos) : vago('Nada em especial')) : ''}
        ${inteiro ? linha('Aparência', desc.aparencia ? e(maiuscula(desc.aparencia)) : vago('Nada que chame atenção')) : ''}
        ${inteiro ? linha('Roupa', desc.vestimenta ? e(maiuscula(desc.vestimenta)) : vago('Roupa comum e um casaco')) : ''}
        ${c.mochila ? linha('Mochila', `<i class="crc-cor" style="background:${CORES_MOCHILA[c.mochila]}"></i>${e(maiuscula(c.mochila))}`) : ''}
        ${linha('Em casa', casa)}
        ${linha('Começa com', c.inicial === 'rand' ? 'O que já estava em casa' : 'Um dos três clássicos')}
        ${inteiro ? linha('Combate', c.ritmo === 'longo' ? 'Prolongado' : 'Pokérole, do livro') : ''}
        ${linha('Dificuldade', e(Dificuldade.nome(c.dificuldade)))}
      </dl>
      <div class="crc-pe"><span>Responsável</span><span class="crc-assina">${c.casaNome.trim() ? e(c.casaNome.trim()) : '&nbsp;'}</span></div>
    </div>`;
  },

  /* o que a ficha manda pro Jogo.criar */
  lerCriacao(){
    const c = this._cr;
    const tracos = c.tracos.map(p => tracoNoGenero(this.crPar(p), c.genero));
    const livre = c.tracoLivre.trim();
    const gostos = gostoDaFicha(c.gostos), desgostos = gostoDaFicha(c.desgostos);
    /* a aparência é a foto: a descrição sai dela, e as cores vão junto */
    const desc = c.retrato ? descricaoDaFoto(c.retrato, c.cores) : {aparencia:'', vestimenta:''};
    const cores = c.retrato ? coresDaFotoValidas(c.retrato, c.cores) : {};
    return {
      nome:c.nome.trim(), genero:c.genero, aparencia:desc.aparencia, vestimenta:desc.vestimenta,
      personalidade:juntarComE(tracos.concat(livre ? [livre] : [])),
      cidade:c.cidade, objetivo:c.frase.trim(), meta:c.meta,
      gosta:gostos.texto, naoGosta:desgostos.texto, gostos, desgostos,
      inicial:c.inicial, ritmo:c.ritmo, dificuldade:c.dificuldade,
      nascimento:{dia:c.nasc.dia, mes:c.nasc.mes},
      casaNome:c.casaNome.trim(), casaQuem:c.casaQuem,
      forte:c.forte, retrato:c.retrato ? PASTA_DOS_RETRATOS + c.retrato : null,
      retratoCores:Object.keys(cores).length ? cores : null,
      corMochila:c.mochila, corCartao:c.corCartao
    };
  },

  /* ========================================================
     NARRAR — texto puro vira parágrafo; fala com dono vira balão
     com o nome de quem falou em cima. Assim dá pra saber quem
     está falando com você sem ter que deduzir pelo contexto.
     ======================================================== */
  /* ------------------------------------------------------------
     DE QUEM É A CENA
     A história registra quem você conheceu: `ef:{npc:{nome:'...'}}`.
     Esse nome é autoral e não erra. A partir dele, a conversa se
     espalha pelas cenas seguintes — uma conversa é um punhado de
     cenas ligadas, e quem estava falando continua falando.
     ------------------------------------------------------------ */
  donosDoCapitulo(cap){
    if (!cap || !cap.cenas) return {};
    this._donos = this._donos || {};
    if (this._donos[cap.num]) return this._donos[cap.num];

    const nomeDoEf = ef => {
      if (!ef) return null;
      const n = ef.npc;
      if (!n || typeof n === 'function') return null;
      if (Array.isArray(n)) return n.length === 1 && n[0] && n[0].nome ? n[0].nome : null;
      return n.nome || null;
    };

    const dono = {}, proprio = {};
    /* semente forte: a própria cena registra de quem é */
    for (const id in cap.cenas){
      const n = nomeDoEf(cap.cenas[id].ef);
      if (n){ dono[id] = n; proprio[id] = true; }
    }

    /* espalha: uma conversa é um punhado de cenas ligadas, e quem
       estava falando continua falando na cena seguinte. Vale pros
       dois lados — a cena em que a pessoa aparece costuma vir antes
       da cena em que a história registra o nome dela. */
    const ehDono = id => Object.prototype.hasOwnProperty.call(dono, id);
    for (let passo = 0; passo < 4; passo++){
      const novos = {};
      for (const id in cap.cenas){
        const c = cap.cenas[id];
        for (const e of (c.escolhas || [])){
          const alvo = e && e.vai;
          if (!alvo || !cap.cenas[alvo]) continue;
          /* pra frente */
          if (ehDono(id) && !ehDono(alvo) && !novos[alvo] && !nomeDoEf(cap.cenas[alvo].ef))
            novos[alvo] = dono[id];
          /* pra trás: só quando não há dúvida — TODA saída da cena leva
             à mesma pessoa. Uma opção "contar pra Misty" no meio de uma
             conversa com o motorista não faz da cena uma cena da Misty. */
          if (!ehDono(id) && !nomeDoEf(c.ef) && novos[id] === undefined){
            const saidas = (c.escolhas || []).map(x => x && x.vai).filter(v => v && cap.cenas[v]);
            const quem = saidas.length && saidas.every(v => ehDono(v) && dono[v] === dono[saidas[0]]) ? dono[saidas[0]] : null;
            if (quem) novos[id] = quem;
          }
        }
      }
      let mudou = false;
      for (const k in novos){ if (!ehDono(k) && novos[k]){ dono[k] = novos[k]; mudou = true; } }
      if (!mudou) break;
    }

    /* semente fraca, só pro que sobrou: a narração cita um nome
       conhecido, e só um. Vale menos porque a cena pode estar
       falando SOBRE a pessoa em vez de falar COM ela — por isso
       vem depois de tudo. */
    const nomes = this.registroDeNomes();
    for (const id in cap.cenas){
      if (ehDono(id)) continue;
      const achados = new Set();
      for (const linha of (cap.cenas[id].texto || [])){
        if (typeof linha === 'function') continue;
        const t = (linha && linha.diz != null) ? String(linha.quem || '') : String(linha || '');
        for (const nome of nomes) if (nome && t.indexOf(nome) !== -1) achados.add(nome);
      }
      if (achados.size === 1) dono[id] = achados.values().next().value;
    }

    /* o que VOCÊ disse: quando a opção escolhida era uma frase entre
       aspas, a cena de destino repete essa frase. Ela é sua, e isso
       vale mesmo depois de fechar o jogo e voltar. */
    const minhas = {};
    for (const id in cap.cenas){
      for (const e of (cap.cenas[id].escolhas || [])){
        if (!e || !e.vai || typeof e.texto !== 'string') continue;
        const reg = minhas[e.vai] = minhas[e.vai] || {quotes:[], acoes:[]};
        const m = /[\u201C\"]([^\u201C\u201D\"]+)[\u201D\"]/.exec(e.texto);
        if (m) reg.quotes.push(m[1].trim());
        else reg.acoes.push(e.texto);
      }
    }

    this._donos[cap.num] = {dono, minhas, proprio};
    return this._donos[cap.num];
  },

  /* Todo nome próprio que o jogo conhece. Serve pra descobrir quem
     está falando quando a linha é só uma frase entre aspas. */
  registroDeNomes(){
    if (this._nomes) return this._nomes;
    const n = new Set();
    const por = arr => (arr||[]).forEach(x => { const v = x && (x.nome || x.lider); if (v) n.add(v); });
    if (typeof CONTATOS !== 'undefined') por(CONTATOS);
    if (typeof GINASIOS !== 'undefined') por(GINASIOS);
    if (typeof ELITE4  !== 'undefined') por(ELITE4);
    if (typeof TITULARES !== 'undefined') por(Object.values(TITULARES));
    if (typeof CAMPEAO !== 'undefined' && CAMPEAO && CAMPEAO.nome) n.add(CAMPEAO.nome);
    if (typeof RIVAIS_EXTRA !== 'undefined') por(RIVAIS_EXTRA);
    ['Ezra','Oak','Professor Oak','Bill','Dr. Fuji','Lance','Agatha','Bruno','Lorelei',
     'Blue','Red','Fabre','Nadia','Vernon','Aldous'].forEach(x => n.add(x));
    /* e todo nome que a história registra como gente que você conheceu */
    if (typeof CAPITULOS !== 'undefined')
      for (const cap of CAPITULOS)
        for (const id in (cap.cenas || {})){
          const ef = cap.cenas[id].ef;
          if (!ef || !ef.npc || typeof ef.npc === 'function') continue;
          const lista = Array.isArray(ef.npc) ? ef.npc : [ef.npc];
          lista.forEach(x => { if (x && x.nome) n.add(x.nome); });
        }
    this._nomes = n;
    return n;
  },

  /* Uma linha que é só uma frase entre aspas é fala de alguém. Quem,
     a gente tenta descobrir pela linha de narração logo antes: se ela
     cita um nome só, é dele. Se cita dois, ou nenhum, o balão fica sem
     nome — melhor sem nome do que com o nome errado. */
  quemFalouAntes(narracao){
    if (!narracao) return null;
    const achados = new Set();
    const nomes = this.registroDeNomes();
    if (Estado.dados && Estado.j){
      if (Estado.j.nome) nomes.add(Estado.j.nome);
      if (typeof nomeCasa === 'function'){ const c = nomeCasa(); if (c) nomes.add(c); }
    }
    for (const nome of nomes){
      if (!nome) continue;
      if (narracao.indexOf(nome) !== -1) achados.add(nome);
    }
    /* 'Blue' dentro de 'Bluezinho' não vale, mas 'Brock' dentro de
       'Brock e Ezra' vale pros dois — e aí são dois, e some o nome. */
    if (achados.size !== 1) return null;
    return achados.values().next().value;
  },


  /* Quebra uma linha em pedaços de narração e de fala. Devolve null
     quando não há fala nenhuma, pra linha seguir sendo parágrafo. */
  partirFalas(texto){
    /* aspas dentro de aspas: “achado atípico” dentro de "..." vira
       ‘achado atípico’, senão a curva fecha a fala no meio da frase */
    if (texto.indexOf('"') !== -1)
      texto = texto.replace(/"([^"]*)"/g, (m, d) => '"' + d.replace(/“/g, '‘').replace(/”/g, '’') + '"');
    const re =/[\u201C\"]([^\u201C\u201D\"]+)[\u201D\"]/g;
    /* quantas aspas dessa linha terminam em pontuação: se pelo menos
       uma termina, a linha é diálogo e as outras também são fala */
    const pontuadas = (texto.match(/[\u201C\"][^\u201C\u201D\"]+[.?!\u2026\u2014,:;)][\u201D\"]/g) || []).length;
    const pedacos = []; let fim = 0, m, achouFala = false;
    while ((m = re.exec(texto))){
      const dentro = m[1].trim();
      /* fala de verdade termina em pontuação; o resto é aspas de ironia,
         a não ser que a linha já seja diálogo e o trecho tenha fôlego */
      const pontuada = /[.?!\u2026\u2014,:;)]$/.test(dentro);
      if (dentro.length < 2) continue;
      if (!pontuada && !(pontuadas > 0 && dentro.indexOf(' ') !== -1)) continue;
      const antes = texto.slice(fim, m.index).trim();
      if (antes) pedacos.push({tipo:'narracao', texto:antes});
      pedacos.push({tipo:'fala', texto:dentro});
      fim = m.index + m[0].length;
      achouFala = true;
    }
    if (!achouFala) return null;
    const resto = texto.slice(fim).trim();
    if (resto) pedacos.push({tipo:'narracao', texto:resto});
    return pedacos;
  },

  /* Quem fala a próxima frase entre aspas. Uma conversa é uma troca:
     alterna entre você e a outra pessoa, e a narração no meio corrige
     o rumo quando diz de quem é a vez. */
  ladoDaFala(narracao, anterior, npc){
    if (!narracao) return anterior === 'npc' ? 'voce' : 'npc';
    const n = narracao.trim();
    /* "Você diz", "Você pergunta", "Você responde" — é sua vez */
    /* Quem é o sujeito da frase manda. "Ele desliga a televisão quando
       você pergunta" é dele, não seu — por isso o sujeito vem primeiro
       e o "você <verbo>" solto vem por último.
       (E nada de \b depois de "Você": o ê não é caractere de palavra
       em JS e a borda simplesmente não existe ali.) */
    /* Narração que termina em dois-pontos anuncia a fala que vem: quem
       fala é o sujeito da última oração ("...e ela responde:"). Sem os
       dois-pontos, vale o primeiro sujeito da frase. */
    const doisPontos = /:$/.test(n);
    const todos = [];
    const re = /(^|[^a-zà-ÿ])(ele|ela|eles|elas|você|voce)([^a-zà-ÿ]|$)/gi;
    let m; while ((m = re.exec(n))) todos.push({i:m.index, lado: /^(você|voce)$/i.test(m[2]) ? 'voce' : 'npc'});
    /* o nome da pessoa vale tanto quanto o pronome dela: "Ezra olha
       pro Pidgey e depois pra você" é fala do Ezra, não sua */
    if (npc){
      const curto = npc.split(' ').filter(x => x.length > 2).pop() || npc;
      let i = n.indexOf(curto);
      while (i !== -1){ todos.push({i, lado:'npc'}); i = n.indexOf(curto, i + 1); }
      todos.sort((a, b) => a.i - b.i);
    }
    if (todos.length) return doisPontos ? todos[todos.length-1].lado : todos[0].lado;
    if (/^(O |A |Os |As |Um |Uma )/.test(n)) return 'npc';
    /* narração que não diz de quem é ("Uma pausa.", "Rápido demais.")
       não troca a vez: quem estava falando continua */
    return anterior || 'npc';
  },

  /* A primeira fala da cena é a mais difícil: ninguém falou antes dela.
     A pista está na opção que trouxe você até aqui. */
  _normaliza(t){
    return String(t||'').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  },
  primeiraEhSua(fala, suas, comecaNaFala){
    const f = this._normaliza(fala);
    for (const q of (suas && suas.quotes || [])){
      const n = this._normaliza(q);
      if (n === f) return true;
      if (n.slice(0,20) && f.slice(0,20) && n.slice(0,20) === f.slice(0,20)) return true;
    }
    /* Sem casar com nenhuma opção: a cena que abre na boca do jogador
       quase sempre abre com uma pergunta. Resposta é do outro lado. */
    if (!comecaNaFala) return false;
    return /\?$/.test(String(fala||'').trim());
  },

  /* Alguém novo entra em cena ("sai um rapaz de uns dezoito anos") e é
     ELE quem fala, não quem estava conversando com você antes. Nesses
     casos o balão fica sem nome: melhor sem nome do que com o errado. */
  /* comparação não é gente entrando: "ele parece um cara que calculou",
     "como uma criança", "feito um velho" */
  _ALGUEM_NOVO: /(?<!\b(?:parece|parecia|parecem|pareceu|como|feito|tipo|nem|igual\s+a|que\s+nem)\s)\b(um|uma)\s+(rapaz|mo[çc]o|mo[çc]a|senhor|senhora|garoto|garota|menino|menina|homem|mulher|cara|sujeito|velho|velha|guarda|policial|atendente|funcion[áa]ri[oa]|vendedor|vendedora|enfermeir[oa]|m[ée]dic[oa]|motorista|pescador|treinador|treinadora|crian[çc]a|adolescente|estudante|senhorinha|sujeita)\b/i,

  /* A cena apresenta alguém ("sai um rapaz de uns dezoito anos")? Então
     é ELE quem fala, e o nome dele é a descrição que a própria cena deu. */
  quemAcabouDeEntrar(linhas){
    const ARTIGO = {um:'o', uma:'a', Um:'o', Uma:'a'};
    for (const linha of (linhas || [])){
      if (typeof linha === 'function') continue;
      const t = (linha && linha.diz != null) ? '' : String(linha || '');
      const m = this._ALGUEM_NOVO.exec(t);
      this._ALGUEM_NOVO.lastIndex = 0;
      if (m) return (ARTIGO[m[1]] || 'o') + ' ' + m[2].toLowerCase();
    }
    return null;
  },

  nomeConfiavel(npc, linhas, proprio){
    if (proprio && npc) return npc;
    const novo = this.quemAcabouDeEntrar(linhas);
    if (novo) return novo;                                  // quem entrou agora é quem fala
    if (!npc) return null;
    const curto = npc.split(' ').filter(x => x.length > 3).pop() || npc;
    /* "Homem das tigelas": rótulo de cargo não é nome, e "tigelas" numa
       fala não quer dizer que estão falando dele */
    if (!/^[A-ZÀ-Ú]/.test(curto)) return npc;
    for (const linha of (linhas || [])){
      if (typeof linha === 'function') continue;
      const t = (linha && linha.diz != null) ? String(linha.diz) : String(linha || '');
      const q = /[\u201C\"]([^\u201C\u201D\"]+)[\u201D\"]/g; let m;
      while ((m = q.exec(t))) if (m[1].indexOf(curto) !== -1) return null;  // falam DELE
    }
    return npc;
  },

  /* só o que de fato carrega texto escrito — nada de "carimbo" ou
     "crachá", que aparecem em cena de conversa e roubavam a fala */
  /* "ele diz.", "ela pergunta", "diz ele." — e nada mais */
  _SO_ATRIBUICAO: /^(?:(?:ele|ela|eles|elas|você)\s+)?(?:diz|disse|fala|falou|responde|respondeu|pergunta|perguntou|completa|continua|repete|emenda|acrescenta|explica|insiste|corrige|murmura|sussurra)(?:\s+(?:ele|ela))?\.?$/i,
  _ESCRITO: /\b(placa|cartaz|letreiro|plaquinha|pichação|manchete|mural|painel|outdoor|banner|escrito à mão|escrita a caneta|está escrito|escrito assim|escreve no seu caderno|letra de (criança|imprensa|fôrma|forma))\b/i,
  /* Papel também se reconhece pela descrição logo depois: "…" — com
     uma foto colada, "…" — letra de imprensa. O travessão ali descreve
     o papel, não quem falou. */
  pareceEscrito(fala, depois){
    return /^\s*[\u2014\u2013]\s*(com uma foto|sem foto|letra d|escrit|a caneta|a lápis|assinad|datilograf|impress)/i.test(depois || '');
  },

  /* Quem fala sozinho numa tela sem cena (o rival na estrada): toda
     aspa é dele, e nenhuma vira fala sua por alternância. */
  narrarMonologo(linhas, quem){
    this.monologoDe = quem;
    try { return this.narrar(linhas); } finally { this.monologoDe = null; }
  },

  narrar(linhas, dono, minhas){
    const bruto = dono || this.npcDaCena || null;
    /* `falante` na cena manda em tudo: é o autor dizendo quem fala. */
    const npc = this.monologoDe || this.falanteDaCena || this.nomeConfiavel(bruto, linhas, this.npcEhProprio);
    const suas = minhas || this.minhasFalasDaCena || null;
    const meuNome = (Estado.dados && Estado.j) ? Estado.j.nome : null;
    /* `pendente` é a narração que veio IMEDIATAMENTE antes da próxima
       fala. Duas falas coladas, sem narração no meio, são uma troca:
       a vez passa pro outro. */
    let pendente = null, primeira = true, lado = null, ultimaBoca = null;
    /* cor por pessoa: sai do nome, e se outra pessoa da mesma tela já
       usa aquela cor, pega a próxima livre */
    const coresUsadas = new Map();
    const corDe = (quem) => {
      if (!quem || quem === meuNome) return '';
      if (coresUsadas.has(quem)) return coresUsadas.get(quem);
      const usadas = new Set(coresUsadas.values());
      let h = 0; for (const ch of String(quem)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      let k = h % CORES_DE_FALA.length, n = 0;
      while (usadas.has(CORES_DE_FALA[k]) && n++ < CORES_DE_FALA.length) k = (k + 1) % CORES_DE_FALA.length;
      coresUsadas.set(quem, CORES_DE_FALA[k]);
      return CORES_DE_FALA[k];
    };
    const estiloCor = (quem) => { const c = corDe(quem); return c ? ` style="--fala-cor:${c}"` : ''; };
    /* `vozes` na cena: o autor diz, aspa por aspa, quem fala — 'P' é
       você, 'N' é o falante da cena, qualquer outro texto é o nome de
       uma terceira pessoa. Manda mais que qualquer adivinhação. */
    const vozes = this.monologoDe ? null : this.vozesDaCena;
    let voz = 0;

    return (linhas||[]).map(bruto => {
      const f = (typeof falaDe === 'function') ? falaDe(bruto) : null;
      if (f){
        const tom = f.tom ? ' ' + f.tom : '';
        /* A sua própria fala encosta no outro lado, pra conversa ler como
           conversa e não como uma pessoa só falando sete vezes. */
        const meu = (meuNome && f.quem === meuNome) ? ' voce' : '';
        lado = meu ? 'voce' : 'npc';
        /* balão sem nome parece conversa sem ninguém: toda fala leva o
           nome, mesmo a segunda seguida da mesma boca (só o retrato some) */
        const repete = (ultimaBoca === f.quem);
        ultimaBoca = f.quem;
        /* o rosto mora à esquerda do balão, como na caixa de diálogo dos
           jogos; quem repete a vez guarda o lugar dele vazio, pro texto
           alinhar com o balão de cima */
        const rosto = meu ? '' : this.retratoFala(f.quem, f.rotulo, f.casa);
        const lugar = rosto ? (repete ? '<span class="fala-retrato vazio" aria-hidden="true"></span>' : rosto) : '';
        return `<div class="fala${tom}${meu}${repete ? ' segue' : ''}${lugar ? ' com-rosto' : ''}" data-voz="fala" data-quem="${this.esc(f.quem)}"${meu ? '' : estiloCor(f.quem)}>
          ${lugar}<div class="fala-quem">${this.esc(meu ? f.quem : rotuloNoBalao(f.quem))}</div>
          <p class="fala-diz">${this.esc(f.diz)}</p>
          ${f.nota ? `<div class="fala-nota">${this.esc(f.nota)}</div>` : ''}
        </div>`;
      }
      const t = txt(bruto);
      /* fala sem texto (objetivo em branco, ramo que não devolveu nada) não vira balão nem derruba a cena */
      if (!t || typeof t !== 'string') return '';

      /* **PLACA, BILHETE, CABEÇALHO**: linha inteira em negrito é coisa
         escrita. Aspas dentro dela são do papel, não de alguém falando. */
      const bloco = /^\s*\*\*([\s\S]*?)\*\*\s*$/.exec(t);
      if (bloco && !/\*\*/.test(bloco[1])){
        const dentro = bloco[1].trim().replace(/^["\u201C]([\s\S]*)["\u201D]$/, '\u201C$1\u201D');
        pendente = t; ultimaBoca = null;
        return `<p class="escrito">${this.esc(dentro)}</p>`;
      }

      /* Trecho entre aspas é fala. Aspas curtas sem pontuação final
         são aspas de ironia ("análise jurídica") e ficam na narração. */
      const pedacos = this.partirFalas(t);
      if (!pedacos){
        pendente = t; ultimaBoca = null; return `<p>${this.esc(t)}</p>`;
      }
      /* Papel no meio da frase ("letra de criança escrevendo coisas como
         "AQUI TEM VULCÃO" e "PERIGO???" em lugares aleatórios"): a frase
         continua depois das aspas, então o escrito fica dentro dela, em
         vez de partir a frase em cinco blocos. Com `vozes` não: lá cada
         aspa conta na ordem. */
      const ultimo = pedacos[pedacos.length - 1];
      if (!vozes && pedacos[0].tipo === 'narracao' && this._ESCRITO.test(pedacos[0].texto)
          && ultimo.tipo === 'narracao' && /^[a-zà-ú]/.test(ultimo.texto)){
        pendente = t; ultimaBoca = null;
        return `<p>${pedacos.map(pe => pe.tipo === 'fala'
          ? `<span class="escrito-inline">${this.esc('“' + pe.texto + '”')}</span>` : this.esc(pe.texto)).join(' ')}</p>`;
      }

      let html = '';
      let papelNaLinha = false;
      for (let k = 0; k < pedacos.length; k++){
        const pe = pedacos[k];
        if (pe.tipo === 'narracao'){
          /* ", diz a atendente" é atribuição da fala anterior, não
             parágrafo novo: tira a vírgula que ficou órfã na frente. */
          const limpo = html ? pe.texto.replace(/^[,;]\s*/, '') : pe.texto;
          /* "Parabéns," ele diz. "Sério…": a atribuição curta, sozinha,
             já está no nome em cima do balão, e solta ela lia como frase
             começando em minúscula. Sai da tela, mas continua valendo pra
             saber quem fala (o pendente). A atribuição que diz mais
             alguma coisa fica, com maiúscula. */
          if (html && this._SO_ATRIBUICAO.test(limpo.trim())){ pendente = pe.texto; continue; }
          html += html ? `<p class="entre-falas">${this.esc(maiuscula(limpo))}</p>`
                       : `<p>${this.esc(limpo)}</p>`;
          pendente = pe.texto; ultimaBoca = null;
          continue;
        }
        /* o que está escrito numa placa não é alguém falando com você */
        const depois = pedacos[k + 1] && pedacos[k + 1].tipo === 'narracao' ? pedacos[k + 1].texto : '';
        /* "AQUI TEM VULCÃO" e "PERIGO???": a segunda vem do mesmo papel
           quando o que separa as duas é um "e" */
        const mesmoPapel = papelNaLinha && (pendente || '').split(/\s+/).length <= 3;
        /* com `vozes`, o autor já disse o que cada aspa é: 'E' é papel */
        const vozAqui = (vozes && voz < vozes.length) ? vozes[voz] : null;
        if (vozAqui === 'E' || (!vozAqui && (this._ESCRITO.test(pendente || '') || mesmoPapel || this.pareceEscrito(pe.texto, depois)))){
          if (vozAqui === 'E') voz++;
          papelNaLinha = true;
          html += `<p class="escrito" data-voz="${vozAqui === 'E' ? 'vozes' : 'papel'}">${this.esc('“' + pe.texto + '”')}</p>`;
          continue;
        }
        let outro = null;
        /* de onde saiu o dono desta aspa (vai no data-voz do balão, pras
           ferramentas que leem o roteiro: 'adivinhada' é a que o autor
           não escreveu e o motor deduziu) */
        let fonte = 'adivinhada';
        /* a frase que você acabou de escolher é sua, sem discussão */
        if (vozes && voz < vozes.length){
          const v = vozes[voz++];
          lado = v === 'P' ? 'voce' : 'npc';
          if (v !== 'P' && v !== 'N') outro = v;
          fonte = 'vozes';
        }
        else if (this.monologoDe){ lado = 'npc'; fonte = 'monologo'; }
        else if (this.falaDoJogador && pe.texto === this.falaDoJogador){ lado = 'voce'; fonte = 'escolhida'; }
        else if (primeira){
          const sua = this.primeiraEhSua(pe.texto, suas, pendente === null);
          lado = sua ? 'voce' : this.ladoDaFala(pendente, null, npc);
          if (sua) fonte = 'escolhida';
        }
        else if (pendente !== null) lado = this.ladoDaFala(pendente, lado, npc);
        else lado = (lado === 'voce') ? 'npc' : 'voce';
        /* '"Eu sei", ele diz.' — a atribuição vem depois da aspa e manda
           mais que a alternância: "ele diz" nunca é você falando */
        if (!outro && !(vozes && voz <= vozes.length && voz > 0) && !this.monologoDe && !(this.falaDoJogador && pe.texto === this.falaDoJogador)){
          const verbo = '(diz|disse|repete|concorda|pergunta|responde|fala|completa|continua|murmura|insiste|corrige|acrescenta|emenda)';
          if (new RegExp('^[,;]?\\s*(ele|ela)\\s+' + verbo + '\\b', 'i').test(depois)){ lado = 'npc'; fonte = 'atribuida'; }
          else if (new RegExp('^[,;]?\\s*você\\s+' + verbo + '\\b', 'i').test(depois)){ lado = 'voce'; fonte = 'atribuida'; }
        }
        primeira = false; pendente = null;

        /* quem já disse o nome (ou teve o nome perguntado) aparece com ele,
           mesmo quando o balão veio do `falante` da cena */
        const rotulo = outro || npc;
        const quem = lado === 'voce' ? meuNome
                   : (rotulo && typeof Nomes !== 'undefined' ? Nomes.comoChamar(rotulo) : rotulo);
        const meu = lado === 'voce' ? ' voce' : '';
        const repete = quem && ultimaBoca === quem;
        ultimaBoca = quem || null;
        const rosto = quem && lado !== 'voce' ? this.retratoFala(quem, rotulo) : '';
        const lugar = rosto ? (repete ? '<span class="fala-retrato vazio" aria-hidden="true"></span>' : rosto) : '';
        /* '"Regra é regra," ele reclama.' — no balão a fala fecha com ponto;
           a vírgula era da frase de fora, que continua embaixo, miúda. Com
           a vírgula do lado de fora ('"Foi sorte", ele diz.') a fala chega
           sem pontuação nenhuma, e o ponto entra do mesmo jeito. */
        const atribuida = /^[,;]?\s*[a-zà-ú]/.test(depois);
        const diz = (/,$/.test(pe.texto) && atribuida) ? pe.texto.replace(/,$/, '.')
                  : (/^[,;]/.test(depois) && atribuida && !/[.!?…—–:"”)]$/.test(pe.texto)) ? pe.texto + '.'
                  : pe.texto;
        html += `<div class="fala${quem ? '' : ' anonima'}${meu}${repete ? ' segue' : ''}${lugar ? ' com-rosto' : ''}" data-voz="${fonte}"${quem ? ` data-quem="${this.esc(quem)}"` : ''}${meu ? '' : estiloCor(quem)}>`
              + lugar + (quem ? `<div class="fala-quem">${this.esc(meu ? quem : rotuloNoBalao(quem))}</div>` : '')
              + `<p class="fala-diz">${this.esc(diz)}</p></div>`;
      }
      return html;
    }).filter(Boolean).join('')
      /* **trecho** no meio da frase: o crachá, o número do processo */
      .replace(/\*\*([^*<>]+?)\*\*/g, '<strong>$1</strong>');
  },

  /* ========================================================
     CENA NARRATIVA
     ======================================================== */
  telaCena(cena, avisos){
    Estado.dados.modo = 'cena';
    const cap = Historia.capAtual;
    this.tom(cap.tom); this.limpar(); this.limparDados();
    this.add(this.topo());

    /* de quem é essa conversa: a história registra o nome, e ele
       vale pra cena inteira e pras cenas em que a conversa continua */
    const mapa = this.donosDoCapitulo(cap);
    this.npcDaCena = mapa.dono[Estado.dados.cena] || null;
    this.npcEhProprio = !!mapa.proprio[Estado.dados.cena];
    this.falanteDaCena = cena.falante || null;
    this.vozesDaCena = cena.vozes || null;
    this.minhasFalasDaCena = (mapa.minhas[Estado.dados.cena]) || null;
    /* quem já te conhece te reconhece antes da primeira fala */
    const paras = this.narrar(typeof Reencontros !== 'undefined'
      ? Reencontros.prefaciar(cena.texto, Estado.dados.capitulo + ':' + Estado.dados.cena) : cena.texto);
    /* quem fala aqui vale só pro texto da própria cena: a ligação que toca
       por cima (tocarAdiada), o PokéNav e as mensagens não herdam o dono
       da conversa de baixo — senão a aspa sem dono delas saía com o nome
       de quem estava na cena (a Sra. Perla, no capítulo 1 inteiro) */
    this.vozesDaCena = null; this.npcDaCena = null; this.npcEhProprio = false;
    this.falanteDaCena = null; this.minhasFalasDaCena = null;
    if (typeof Jogo !== 'undefined' && Jogo.tocarAdiada) Jogo.tocarAdiada();

    const html = `<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">${this.esc(typeof numeroDoCapitulo === 'function' ? numeroDoCapitulo(cap) : 'Capítulo ' + cap.num)}</div>
        <div class="tit">${this.esc(cap.titulo)}</div>
        <div class="loc">${this.esc(txt(cap.local))}</div>
      </div>
      <div class="narrativa">${paras}</div>
      <div id="avisos" class="avisos"></div>
      <div id="escolhas" class="escolhas"></div>
    </div>`;
    this.add(html);

    if (avisos && avisos.length) this.avisos(avisos);
    this.montarAcoes(cena);
    this.rolarTopo();
    this.talvezApelido();
  },

  /* chegou alguém novo enquanto a tela era outra: pergunta o nome agora */
  talvezApelido(){
    const d = Estado.dados;
    if (!d || !(d.apelidar || []).length || document.getElementById('modal')) return;
    setTimeout(() => { if (!document.getElementById('modal')) Jogo.resolverApelidos(() => {}); }, 60);
  },

  avisos(lista, alvo){
    const c = document.getElementById(alvo || 'avisos');
    if (!c) return;
    lista.forEach(a => {
      /* Um aviso pode carregar uma fala com dono (conversa de cidade, por
         exemplo). Nesse caso ele vira balão, não tarja. */
      const f = (typeof falaDe === 'function') ? falaDe(a.texto) : null;
      if (f){
        c.appendChild(this.el(`<div class="narrativa aviso-fala">${this.narrar([a.texto])}</div>`));
        return;
      }
      if (a.tipo === 'eco'){
        c.appendChild(this.el(`<div class="eco">${this.esc(txt(a.texto))}</div>`));
        return;
      }
      /* o momento do começo do capítulo (rumo.js): uma cena pequena, não alerta */
      if (a.tipo === 'momento'){
        c.appendChild(this.el(`<div class="momento">${svgIcone('brilho', 'momento-ic')}<span>${this.esc(txt(a.texto))}</span></div>`));
        return;
      }
      const t = String(txt(a.texto) ?? '');
      /* o que sai do bolso ou da moral lê como perda; a moral é o coração */
      const perde = /^[−-]\s?[\d.]+\s?₽|^Perdeu\s|te olha diferente/.test(t);
      const moral = /confia mais em você|te olha diferente/.test(t);
      c.appendChild(this.el(`<div class="aviso ${this.esc(a.tipo||'info')}${perde ? ' perde' : ''}${moral ? ' moral' : ''}"><span class="av-ic">${this.iconeDoAviso(a, t)}</span><span class="av-txt">${this.esc(t)}</span></div>`));
    });
  },

  /* O desenho de cada aviso, como a caixa de "você recebeu" dos jogos:
     a moeda no dinheiro, o próprio item no que você ganhou ou perdeu, o
     coração na moral, e um desenho por tipo no resto. */
  iconeDoAviso(a, t){
    if (/₽/.test(t)) return svgIcone('moeda');
    const m = /^(?:Recebeu|Perdeu)\s+\d+×\s+(.+?)\.?$/.exec(t);
    if (m && typeof caminhoItem === 'function' && caminhoItem(m[1])) return imgItem(m[1]);
    if (/confia mais em você|te olha diferente/.test(t)) return svgIcone('doar');
    const POR_TIPO = {intuicao:'lua', item:'itens', rep:'liga', cura:'cura', dano:'alerta', perigo:'alerta', gameover:'alerta',
      morte:'luto', pokemon:'bola', insignia:'ginasio', mundo:'mundo', liga:'liga', lei:'patrulha', natureza:'olho',
      pokedex:'pokedex', evolucao:'brilho', rival:'lutar', nav:'telefone', tarefa:'exclama', titulo:'cartao', moral:'doar'};
    return svgIcone(POR_TIPO[a.tipo] || 'info');
  },

  montarAcoes(cena){
    const c = document.getElementById('escolhas');
    if (!c) return;

    if (cena.batalha){ c.appendChild(this.el(`<button class="escolha luta com-icone" onclick="Jogo.iniciarBatalhaDaCena()">${svgIcone('lutar')}<span class="esc-rot">Encarar.</span></button>`)); return; }
    if (cena.teste){
      const t = cena.teste;
      const nDados = Estado.j.status[t.status] + Dados.PERICIA_BASE, pede = Dados.sucessosPedidos(t.dificuldade);
      c.appendChild(this.el(`<button class="escolha teste com-icone" onclick="Jogo.rolarTeste()">${svgIcone('dado')}<span class="esc-rot">Rolar ${this.esc(t.nomeStatus||t.status)}<small class="esc-det">${nDados}d6, pede ${pede} sucesso${pede === 1 ? '' : 's'} (4+)</small></span></button>`));
      /* Forçar o destino, do lado do treinador: 1 de Vontade, um sucesso a mais */
      if (Estado.vontadeJogador() > 0)
        c.appendChild(this.el(`<button class="escolha vontade com-icone" onclick="Jogo.rolarTeste(true)">${svgIcone('chama')}<span class="esc-rot">Rolar gastando 1 de Vontade<small class="esc-det">${nDados}d6 e um sucesso garantido</small></span></button>`));
      return;
    }
    if (cena.sacrificio){
      const vivos = Estado.timeVivo();
      c.appendChild(this.el(`<div class="sussurro">${this.esc(cena.sacrificio.pergunta)} — essa escolha é permanente.</div>`));
      if (!vivos.length){
        c.appendChild(this.el(`<button class="escolha" onclick="Jogo.irPara('${cena.sacrificio.vai}')">Você não tem ninguém. Vai sozinh{o|a}.</button>`));
      } else {
        vivos.forEach(p => {
          c.appendChild(this.el(`<button class="escolha perigo" onclick="Jogo.sacrificar('${p.uid}')">
            ${this.esc(nomeExib(p))} — Nv ${p.nivel}${p.naturezaVista ? ', ' + this.esc(p.natureza) : ''}, moral ${typeof Mewtwo !== 'undefined' && Mewtwo.escondeMoral(p) ? '?' : p.moral}</button>`));
        });
      }
      return;
    }
    if (cena.final){ c.appendChild(this.el(`<button class="escolha fim" onclick="Jogo.mostrarFinal()">…</button>`)); return; }
    if (cena.fim){ c.appendChild(this.el(`<button class="escolha fim com-icone" onclick="Jogo.fecharCapitulo()">${svgIcone('diario')}<span class="esc-rot">Encerrar o capítulo.</span></button>`)); return; }

    /* Primeiro com o filtro de "já fiz isso e não deu nada"; se isso
       apagar a cena inteira, mostra tudo — ninguém fica preso. */
    const id = cena.id || Estado.dados.cena;
    let visiveis = (cena.escolhas||[]).map((e,i)=>({e,i}))
      .filter(x => Historia.disponivel(x.e, id, x.i));
    if (!visiveis.length)
      visiveis = (cena.escolhas||[]).map((e,i)=>({e,i})).filter(x => Historia.disponivel(x.e));
    /* nem assim: toda escolha da cena pede alguma coisa que você não
       tem. É erro de texto (a lista de pendências de Celadon prendeu
       quem chegava sem nenhuma), e o console diz qual; quem joga volta
       pra cena de onde veio, ou pro começo do capítulo */
    if (!visiveis.length){
      console.error('Cena sem saída:', Estado.dados.capitulo + ':' + id);
      const cap = Historia.capAtual, antes = Estado.dados.cenaDeAntes;
      const entrada = cap ? (typeof cap.inicio === 'function' ? cap.inicio(Estado.dados) : cap.inicio) : null;
      const volta = (antes && antes !== id && cap && cap.cenas[antes]) ? antes : (entrada !== id ? entrada : null);
      if (volta) c.appendChild(this.el(`<button class="escolha" onclick="Jogo.irPara('${volta}')">Voltar.</button>`));
    }
    visiveis.forEach(({e, i}) => {
      const t = txt(e.texto);
      /* opção que é uma fala sua ("Treina comigo. Agora.") lê como fala */
      c.appendChild(this.el(`<button class="escolha${/^["“]/.test(t) ? ' diz' : ''}" onclick="Jogo.escolher(${i})">${this.esc(t)}</button>`));
    });
    /* O capítulo acontece numa cidade com Centro: dá pra passar lá sem
       largar a história — cura, PC, mapa — e voltar pro mesmo ponto. */
    const aqui = Mundo.atual();
    if (Estado.dados.capitulo > 1 && aqui && aqui.tipo === 'cidade' && (aqui.lugares || []).includes('centro'))
      c.appendChild(this.el(`<button class="escolha utilitaria com-icone" onclick="Cidade.centro()">${svgIcone('centro')}<span class="esc-rot">Ir ao balcão do Centro Pokémon e voltar</span></button>`));

    /* Parar e olhar vale uma vez por cena: a segunda olhada nunca
       mostrou nada e virava um botão que convidava a clicar à toa. */
    if (visiveis.length && visiveis.length < 4 && !Historia.jaOlhou(id)){
      c.appendChild(this.el(`<button class="escolha olhar com-icone" onclick="Jogo.observarCena()">
        ${svgIcone('olho')}<span class="esc-rot">Parar e olhar mais um pouco antes de decidir.</span></button>`));
    }

    /* Quase todo mundo neste jogo é chamado pela função. Quando tem
       alguém assim falando na cena, dá pra desfazer isso. */
    if (visiveis.length && typeof Jogo !== 'undefined' && Jogo.anonimosDaCena){
      const anon = Jogo.anonimosDaCena();
      if (anon.length){
        const quem = anon[0];
        const ela = /^(a|as|uma)\s/i.test(quem);
        c.appendChild(this.el(`<button class="escolha discreta com-icone" onclick="Jogo.perguntarNome(${JSON.stringify(quem).replace(/"/g,'&quot;')})">
          ${svgIcone('pergunta')}<span class="esc-rot">Perguntar como ${ela ? 'ela' : 'ele'} se chama.</span></button>`));
      }
    }

    if (visiveis.length) c.appendChild(this.campoLivre());
  },

  /* O campo onde o jogador escreve o que faz */
  campoLivre(){
    const caixa = this.el(`<div class="acao-livre">
      <label for="acao-livre">Ou faça outra coisa — escreva:</label>
      <div class="linha-acao">
        <input id="acao-livre" type="text" maxlength="160" autocomplete="off"
               placeholder="ex.: chego devagar e estendo a mão · qual é o seu nome?">
        <button class="btn destaque" onclick="Jogo.acaoLivre()">Fazer</button>
      </div>

    </div>`);
    setTimeout(() => {
      const i = document.getElementById('acao-livre');
      if (i) i.addEventListener('keydown', ev => { if (ev.key === 'Enter') Jogo.acaoLivre(); });
    }, 0);
    return caixa;
  },

  /* ========================================================
     COMBATE
     ======================================================== */
  telaBatalha(introLinhas){
    this.modoBatalha = 'menu';
    this.limpar();
    this.add(this.topo());
    /* Tudo numa tela só: a introdução entra no topo do log (em vez de
       um painel a mais em cima da arena), e no computador o log ocupa a
       coluna da esquerda, com as ações e a bandeja de dados na direita. */
    const intro = (introLinhas || []).map(t => `<div class="l intro">${this.esc(txt(t))}</div>`).join('');
    this.add(`<div class="painel painel-batalha">
      <div class="arena" id="arena"></div>
      <div class="combate-baixo">
        <div class="combate-registro">
          <div class="log-combate" id="log">${intro}</div>
          <div id="dados"></div>
        </div>
        <div class="acoes-combate" id="acoes"></div>
      </div>
    </div>`);
    this._arenaUltima = null;
    this.atualizarArena({entrando:true});
    this.escreverLog(Batalha.eventos);
    this.acoesCombate();
    this.rolarTopo();
    /* o outro lado aparece, depois a sua bola; o menu espera os dois,
       e na primeira luta o tutorial espera o menu */
    if (typeof Efeitos !== 'undefined'){
      const ab = Efeitos.abertura();
      if (typeof TutorialLuta !== 'undefined' && ab && ab.then) ab.then(() => TutorialLuta.talvez(), () => {});
    }
  },

  /* Cor da moldura: tocar na bolinha mostra na hora; só fica com o
     Salvar. Fechar sem salvar volta pra cor que estava. */
  provarMoldura(id){
    this._molduraProva = id;
    aplicarMoldura(id);
    document.querySelectorAll('.ajuste-moldura .bolinha').forEach(b => {
      const s = b.dataset.cor === id; b.classList.toggle('sel', s); b.setAttribute('aria-checked', s);
    });
    const c = CORES_MOLDURA.find(x => x.id === id);
    const n = document.getElementById('moldura-nome'); if (n) n.textContent = c ? c.nome : '';
    const bt = document.getElementById('moldura-salvar'); if (bt){ bt.disabled = id === molduraSalva(); bt.textContent = 'Salvar'; }
  },
  salvarMoldura(){
    const id = this._molduraProva || molduraSalva();
    try { localStorage.setItem('jc-moldura', id); } catch (e) {}
    this._molduraProva = null;
    aplicarMoldura(id);
    const bt = document.getElementById('moldura-salvar'); if (bt){ bt.disabled = true; bt.textContent = 'Salvo'; }
  },

  /* Desistir pede confirmação: é derrota, e custa */
  confirmarForfeit(){
    if (!Batalha.ativo || Batalha.tipo !== 'treinador') return;
    this.modal('Desistir', `<p>Desistir desta luta? Conta como derrota.</p>
      <button class="escolha" onclick="UI.fecharModal(true);Jogo.acaoBatalha({tipo:'desistir'})">Desistir</button>
      <button class="escolha" onclick="UI.fecharModal(true)">Continuar lutando</button>`, true);
  },

  /* Som: quatro barras, o mudo e o tema da trilha */
  ajustesDeSom(){
    if (typeof Som === 'undefined') return '';
    const p = Som.pref();
    /* a régua enche até o valor (--v), como a barra de volume dos jogos */
    const barra = (k, nome) => { const v = Math.round(p[k] * 100); return `<label class="som-linha" for="som-${k}"><span>${nome}</span>
        <input type="range" id="som-${k}" min="0" max="100" step="5" value="${v}" style="--v:${v}%"
          oninput="Som.ajustar('${k}', this.value / 100);this.style.setProperty('--v', this.value + '%');this.nextElementSibling.textContent=this.value+'%'">
        <span class="som-pct">${v}%</span></label>`; };
    return `<h3>Som</h3>
      <div class="ajuste-som">
      <label class="som-mudo" for="som-mudo"><span>Mudo</span><input type="checkbox" role="switch" id="som-mudo" ${p.mudo ? 'checked' : ''}
        onchange="Som.ajustar('mudo', this.checked)"><span class="chave" aria-hidden="true"></span></label>
      ${barra('geral', 'Geral')}${barra('musica', 'Música')}${barra('efeitos', 'Sons da interface')}${barra('gritos', 'Sons dos Pokémon')}
      <label class="som-linha" for="som-tema"><span>Trilha</span>
        <select id="som-tema" onchange="Som.ajustar('tema', this.value)">
          ${TEMAS_DE_MUSICA.map(t => `<option value="${t.id}"${t.id === p.tema ? ' selected' : ''}>${this.esc(t.nome)}</option>`).join('')}
        </select></label>
      <p class="sussurro">Na luta, cada tema toca as faixas de batalha dele (selvagem, treinador, rival, líder, Elite). Rota, cidade e caverna tocam o arquivo que estiver em sons/musica/&lt;tema&gt;/ (rota, cidade, caverna; .ogg, .mp3 ou .m4a), ou a sintetizada.</p>
      <div class="som-testes">
        <button class="btn mini" data-sem-toque onclick="Som.efeito('pokedex')">Testar interface</button>
        <button class="btn mini" data-sem-toque onclick="tocarGrito(25)">Testar Pokémon</button>
      </div>
    </div>`;
  },

  alternarSom(bt){
    const liga = !somLigado();
    try { localStorage.setItem('jc-som', liga ? '1' : '0'); } catch (e) {}
    if (bt){ bt.textContent = liga ? 'Som' : 'Mudo'; bt.classList.toggle('mudo', !liga); bt.setAttribute('aria-pressed', liga ? 'false' : 'true'); }
  },

  /* rosto de quem fala, quando o jogo tem um (js/data/treinadores.js) */
  /* `rotulo` é o que a cena escreveu ("a atendente"); `quem` é o que o
     balão mostra, que vira o nome depois de perguntado. O rosto é o
     mesmo antes e depois: nome sorteado não tem rosto próprio, então o
     rótulo segura o retrato. */
  retratoFala(quem, rotulo, casa){
    /* Com rótulo, o rosto sai dele. O nome só manda quando é o nome fixo
       daquela pessoa (NOMES_FIXOS): nome sorteado que coincide com o de
       outra pessoa ("Gina", "Tito") trazia o rosto dela pro balão. E quem
       ficou em casa (falaCasa) tem o rosto do parentesco, seja qual for o
       nome que a ficha deu. */
    const fixo = rotulo && typeof NOMES_FIXOS !== 'undefined' && NOMES_FIXOS[rotulo] === quem;
    const r = casa && typeof retratoDaCasa === 'function' ? retratoDaCasa()
      : rotulo && rotulo !== quem
      ? (retratoDe(rotulo) || (fixo ? retratoDe(quem) : null) || rostoGenerico(rotulo))
      : (retratoDe(quem) || rostoGenerico(quem));
    return r ? `<img class="fala-retrato" src="${r}" alt="" onerror="this.remove()">` : '';
  },

  /* As Pokébolas do time, como nos jogos: cheia quem está de pé,
     apagada quem caiu. Do seu lado, o seu time; do outro, o time do
     treinador (selvagem não tem). */
  bolasDoLado(meu){
    let bolas = [];
    if (meu){
      bolas = (Estado.dados.time || []).map(x => estaVivo(x) ? 'vivo' : 'caido');
    } else {
      if (Batalha.tipo !== 'treinador') return '';
      const total = Batalha.totalInimigo || 1;
      const resta = (Batalha.timeInimigo ? Batalha.timeInimigo.length : 0) + (Batalha.inimigo && estaVivo(Batalha.inimigo) ? 1 : 0);
      for (let k = 0; k < total; k++) bolas.push(k < resta ? 'vivo' : 'caido');
    }
    if (!bolas.length) return '';
    const vivos = bolas.filter(b => b === 'vivo').length;
    return `<div class="bolas-time" role="img" aria-label="${vivos} de ${bolas.length} de pé">${
      bolas.map(b => `<i class="pb ${b}"></i>`).join('')}</div>`;
  },

  marcasHTML(lista){
    return (lista || []).map(m => `<span class="marca-luta ${this.esc(m.c)}">${this.esc(m.t)}</span>`).join('');
  },

  /* A parte de conferir da ficha da luta (natureza, atributos, item)
     abre num toque, e continua aberta quando a arena se redesenha no
     turno seguinte e na luta seguinte. */
  alternarFicha(lado){
    this._fichaAberta = this._fichaAberta || {};
    const aberta = !this._fichaAberta[lado];
    this._fichaAberta[lado] = aberta;
    const f = document.querySelector(`#arena .lutador.${lado} .ficha`);
    if (!f) return;
    f.classList.toggle('aberta', aberta);
    const b = f.querySelector('.ficha-abre');
    if (b){ b.setAttribute('aria-expanded', aberta ? 'true' : 'false'); b.title = aberta ? 'Guardar' : 'Ver natureza, atributos e item'; }
  },

  /* PAR, BRN, PSN… a etiqueta dos jogos, com a palavra no título */
  etiquetaStatus(st, p){
    const r = ROTULO_STATUS[st] || [String(st).slice(0, 3).toUpperCase(), st];
    return `<span class="status-tag st-${this.esc(st)}" data-st="${this.esc(st)}" title="${this.esc(concordar(r[1], p || null))}">${r[0]}</span>`;
  },

  /* A sua vida, quando não sobrou ninguém entre você e o selvagem */
  vidaJogadorHTML(){
    const hp = Math.max(0, Estado.j.hp), max = Estado.hpMaxJogador();
    const pct = Math.max(0, hp / max * 100);
    const cls = pct > 50 ? '' : (pct > 22 ? 'medio' : 'baixo');
    return `<div class="vida-jogador" role="group" aria-label="Sua vida">
      <div class="vj-nome"><span>${this.esc(Estado.j.nome || 'Você')}</span><span class="nv">treinador</span></div>
      <div class="barra ${cls}"><i style="width:${pct}%"></i></div>
      <div class="hp-num">${hp} / ${max} HP</div>
    </div>`;
  },
  pintarVidaJogador(hp, suave){
    const v = document.querySelector('#arena .vida-jogador');
    if (!v){ if (Batalha.fase === 'ameaca') this.atualizarArena(); return; }
    const max = Estado.hpMaxJogador(), pct = Math.max(0, hp / max * 100);
    const barra = v.querySelector('.barra'), i = barra.querySelector('i');
    if (!suave) i.style.transition = 'none';
    i.style.width = pct + '%';
    barra.classList.toggle('medio', pct <= 50 && pct > 22);
    barra.classList.toggle('baixo', pct <= 22);
    v.querySelector('.hp-num').textContent = `${Math.max(0, hp)} / ${max} HP`;
  },

  atualizarArena(op){
    const a = Batalha.aliado, i = Batalha.inimigo;
    op = op || {};
    /* Mesmo lutador de antes: a arte não entra de novo a cada turno.
       Só quem acabou de chegar ganha a animação de surgir. */
    const chave = p => p ? `${p.uid}:${p.dex}:${p.shiny ? 1 : 0}` : '';
    const ult = this._arenaUltima || {};
    const kA = chave(a), kI = chave(i);
    const trocouA = !!ult.A && ult.A !== kA, trocouI = !!ult.I && ult.I !== kI;
    const rosto = (Batalha.tipo === 'treinador' && typeof retratoDe === 'function') ? retratoDe(Batalha.treinador) : null;
    /* O fundo e as duas bases saem do lugar onde a briga acontece. */
    const cen = (typeof Arenas !== 'undefined') ? Arenas.atual() : null;
    const card = (p, cls, meu) => {
      /* A Pokédex abre a ficha inteira. Um bom Intelecto abre só o
         tipo: você já viu um parecido, não leu o registro dele. */
      const catalogado = meu || Estado.conheceu(p.dex);
      const leuTipo = catalogado || (!meu && !!Batalha.leituraIntelecto);
      const tipos = leuTipo
        ? p.tipos.map(t=>this.tipoTag(t)).join('')
        : '<span class="tipo-tag desconhecido">tipo ?</span>';
      const nat = p.naturezaVista
        ? `${this.esc(p.natureza)}${(NATUREZAS[p.natureza]||{}).agressiva?' · agressivo':''}`
        : 'natureza ?';
      const ficha = catalogado
        ? `<span class="mono">${this.linhaAtrib(p)}</span>`
        : (leuTipo ? '<span class="mono">tipo lido de olho · ficha não catalogada</span>'
                   : '<span class="mono">ficha não catalogada</span>');
      const seg = p.segurando ? `<div class="segurado-tag" title="${this.esc(fichaItem(p.segurando))}">segura ${this.esc(p.segurando)}</div>` : '';
      /* O seu aparece de costas, como em qualquer combate; o do outro
         lado, de frente. Espécie não catalogada sai em silhueta. */
      /* Transform: a arte vira a do outro enquanto durar a luta */
      const visto = p.transformadoEm ? Object.assign({}, p, {dex:p.transformadoEm}) : p;
      const arte = imgSprite(visto, meu ? 'costas' : 'frente', {oculto: !catalogado});
      /* A arte fica fora da ficha de propósito: é ela que deixa o
         cenário aparecer atrás do lutador, com a base sob os pés. */
      const fixo = (meu ? ult.A === kA : ult.I === kI) ? ' fixo' : '';
      const entrando = op.entrando && (meu || rosto) ? ' por-entrar' : '';
      /* quem te desafia fica atrás do próprio Pokémon a luta inteira */
      const fundo = (!meu && rosto) ? `<img class="treinador-fundo" src="${rosto}" alt="${this.esc(Batalha.treinador)}" onerror="this.remove()">` : '';
      const vida = (meu && Batalha.fase === 'ameaca') ? this.vidaJogadorHTML() : '';
      const caido = p.hp <= 0 ? ' caido' : '';
      /* o capturado está na bola: a ficha fica, o corpo não volta */
      const preso = (!meu && p.capturadoEm) ? ' capturado' : '';
      /* A ficha flutua sobre o cenário, como nos jogos: o que se lê de
         relance (nome, nível, condição, tipo, HP, Vontade) fica à vista;
         o que se confere (natureza, atributos, item) abre num toque,
         senão as duas fichas tapam os dois Pokémon. */
      const pct = Math.max(0, p.hp / p.hpMax * 100);
      const corHP = pct > 50 ? '' : (pct > 22 ? 'medio' : 'baixo');
      const aberta = this._fichaAberta && this._fichaAberta[cls];
      return `<div class="lutador ${cls}${fixo}${entrando}${caido}${preso}">
        <div class="arte">${fundo}${arte}</div>
        <div class="ficha${aberta ? ' aberta' : ''}">
          ${vida}
          <div class="ficha-hud">
            <div class="nome"><span class="nm">${this.esc(nomeVisivel(p))}${this.shi(p)}</span><span class="nv">Nv <b>${p.nivel}</b></span></div>
            ${this.bolasDoLado(meu)}
            <div class="linha-tipos">${tipos}${p.status ? this.etiquetaStatus(p.status, meu ? p : null) : ''}</div>
            <div class="marcas-luta">${this.marcasHTML(Batalha.marcas ? Batalha.marcas(meu ? 'aliado' : 'inimigo') : [])}</div>
            <div class="hp-linha"><span class="hp-rot" aria-hidden="true">HP</span><div class="barra ${corHP}"><i style="width:${pct}%"></i></div></div>
            ${meu ? this.barraExp(p) : ''}
            ${(meu || Batalha.vontadeIA) ? this.linhaVontade(p) : ''}
            <div class="hp-num">${p.hp} / ${p.hpMax} HP</div>
          </div>
          <div class="ficha-mais" id="ficha-mais-${cls}">
            <div class="meta">${nat}</div>
            <div class="meta">${ficha}</div>
            ${seg}
          </div>
          <button class="ficha-abre" aria-expanded="${aberta ? 'true' : 'false'}" aria-controls="ficha-mais-${cls}"
            title="${aberta ? 'Guardar' : 'Ver natureza, atributos e item'}" onclick="UI.alternarFicha('${cls}')"><span aria-hidden="true"></span></button>
        </div>
      </div>`;
    };
    const el = document.getElementById('arena');
    /* a tela já mudou (a luta acabou no meio da encenação): nada a pintar */
    if (!el) return null;
    /* o clima cobre o cenário inteiro, por cima dos dois e por baixo das fichas */
    const clima = Batalha.clima ? `<div class="clima-camada clima-${Batalha.clima.tipo}" aria-hidden="true"></div>` : '';
    el.innerHTML = card(a,'aliado',true) + card(i,'inimigo',false) + clima + Velocidade.botao();
    this._arenaUltima = {A:kA, I:kI};
    /* arte nova: quem está de pé volta a respirar */
    if (typeof AnimadorSprite !== 'undefined') AnimadorSprite.montar();
    if (typeof Efeitos !== 'undefined'){
      const foto = p => p ? {uid:p.uid, hp:Math.max(0, p.hp), hpMax:p.hpMax, status:p.status || null} : null;
      Efeitos.foto = {A:foto(a), I:foto(i), J:Estado.j ? Estado.j.hp : undefined};
    }
    if (cen){
      el.className = 'arena arena-' + cen.arena;
      el.dataset.ambiente = cen.ambiente;
      el.title = `Arena: ${cen.nome}`;
      /* Com a imagem, o fundo é cenário; sem ela (pasta ausente), a
         arena fica no gradiente da paleta e nada quebra. */
      if (cen.fundo){
        el.style.setProperty('--ar-fundo', `url("${cen.fundo}")`);
        el.classList.add('com-cenario');
      } else {
        el.style.removeProperty('--ar-fundo');
      }
    }
    return {trocouA, trocouI};
  },

  /* ========================================================
     ARREMESSO — a bola faz o que o dado decidiu

     Máquina de estados (a mesma dos jogos de DS):

       1 ARCO      a bola girando numa parábola de Bézier, do
                   treinador até um ponto no alto, sobre a cabeça
       2 CAPTURA   abre lá em cima; um raio vermelho liga a bola ao
                   Pokémon, ele fica vermelho com uma linha de aura
                   em volta (o recolher do anime) e encolhe pra dentro
                   junto com o raio; a bola fecha e cai até a base
       3 CHACOALHO 15° pra esquerda, centro, 15° pra direita, centro;
                   0,5 s de pausa entre uma validação e a outra
       4 FINAL     captura: bola quieta no chão e brilho em cima
                   fuga: abre, feixe de luz, e o sprite de frente volta

     Lê Captura.ultimo: {bola, desfecho, sacudidas}. Nada é inventado
     aqui — duas chacoalhadas no dado são duas na tela. Os três
     desfechos que só lendário tem continuam: recusou (bate e cai
     aberta), quebrou (racha no ar), rompeu (sai antes de chacoalhar).

     Bola aberta e brilho não têm arquivo: os endereços de ball_open e
     de sparkle não existem na origem, e tilt_left/tilt_right são o
     mesmo byte a byte da bola fechada. Então a aberta é a fechada
     cortada ao meio, a inclinação é rotação e o brilho é desenhado.

     O sprite do alvo NUNCA recebe filter — o filter dele carrega a
     silhueta. A máscara é um clone à parte. A branca começa com
     brightness(0), e a vermelha é um filtro SVG que só lê o alfa da
     imagem (feFlood dentro de SourceAlpha): nas duas a cor morre
     antes, então nem espécie não catalogada vaza a cor por ela.
     ======================================================== */
  animarArremesso(anim){
    const arena = document.getElementById('arena');
    const alvo = arena && arena.querySelector('.lutador.inimigo .arte .sprite');
    if (!arena || !anim) return Promise.resolve();
    const src = spriteDaBola(anim.bola);
    const reduzido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    const A = arena.getBoundingClientRect();
    const T = alvo ? alvo.getBoundingClientRect()
                   : {left:A.right-160, top:A.top+40, width:100, height:100, bottom:A.top+140};
    const artAli = arena.querySelector('.lutador.aliado .arte');
    const S = artAli ? artAli.getBoundingClientRect()
                     : {left:A.left+40, top:A.bottom-150, width:120, height:120};
    const TAM = 30;               // bola de 24 px a 1,25×: a escala da arena
    const GIRO = 720;             // volta inteira: pousa de pé
    const x0 = S.left - A.left + S.width * 0.62 - TAM/2;
    const y0 = S.top  - A.top  + S.height * 0.30 - TAM/2;
    const xt = T.left - A.left + T.width/2 - TAM/2;
    /* a arte ocupa ~23%..76% do quadro: a cabeça fica perto de 23% */
    const yAlto = T.top - A.top + T.height * 0.08 - TAM/2;   // sobre a cabeça
    const yPeito = T.top - A.top + T.height * 0.42 - TAM/2;  // onde a bola bate
    const yChao = T.top - A.top + T.height * 0.76 - TAM + 4; // pé do bicho

    const camada = document.createElement('div');
    camada.className = 'arremesso';
    camada.innerHTML =
      `<div class="bola-voo" style="width:${TAM}px;height:${TAM}px">
         <div class="gira">
           <img class="meia baixo" src="${src}" alt="">
           <span class="fenda"></span>
           <img class="meia cima"  src="${src}" alt="">
         </div>
       </div>
       <div class="feixe"></div>
       <div class="raio"></div>`;
    garantirFiltroVermelho();
    arena.appendChild(camada);
    const bola  = camada.querySelector('.bola-voo');
    const gira  = camada.querySelector('.gira');
    const cima  = camada.querySelector('.meia.cima');
    const baixo = camada.querySelector('.meia.baixo');
    const feixe = camada.querySelector('.feixe');
    const raio  = camada.querySelector('.raio');
    const acoes = document.getElementById('acoes');
    if (acoes){ acoes.setAttribute('aria-busy', 'true'); acoes.classList.add('esperando'); }

    /* a máscara branca: clone do sprite, sem classe de sprite */
    let mascara = null;
    if (alvo){
      mascara = document.createElement('img');
      mascara.className = 'mascara-branca';
      mascara.src = alvo.currentSrc || alvo.src;
      mascara.alt = '';
      Object.assign(mascara.style, {
        left:(T.left - A.left) + 'px', top:(T.top - A.top) + 'px',
        width:T.width + 'px', height:T.height + 'px',
        transformOrigin:`${xt + TAM/2 - (T.left - A.left)}px ${yAlto + TAM/2 - (T.top - A.top)}px`
      });
      camada.insertBefore(mascara, bola);
    }

    const pos = (x, y, g) => `translate(${x}px, ${y}px) rotate(${g || 0}deg)`;
    /* na velocidade da luta escolhida (Velocidade) */
    const tocar = (el, quadros, ms, extra) =>
      Velocidade.acelerar(el.animate(quadros, Object.assign({duration:ms, fill:'forwards', easing:'ease-in-out'}, extra || {}))).finished;
    const esperar = ms => new Promise(r => setTimeout(r, Velocidade.ms(ms)));
    /* Abre no meio, como nos jogos de DS: a metade de cima sobe e
       tomba pra trás, a de baixo desce um pouco, e a luz sai da fenda. */
    const fenda = camada.querySelector('.fenda');
    const abrir  = () => { if (typeof Som !== 'undefined') Som.efeito('abrir'); return abrirBola(cima, baixo, fenda, 160); };
    const fechar = () => fecharBola(cima, baixo, fenda, 130);
    const luz = (x, y) => {
      feixe.style.left = (x + TAM/2) + 'px'; feixe.style.top = (y + TAM/2) + 'px';
      return tocar(feixe, [{opacity:0, transform:'translate(-50%,-50%) scale(.2)'},
                           {opacity:1, transform:'translate(-50%,-50%) scale(1)', offset:.35},
                           {opacity:0, transform:'translate(-50%,-50%) scale(1.4)'}], 420);
    };
    /* visibility, e não opacity: o sprite entra com a animação
       surgeSprite (fill both), e animação CSS ganha de estilo inline —
       opacity 0 aqui era ignorado e o Pokémon ficava de pé ao lado da
       bola que devia estar com ele dentro. visibility ela não toca. */
    const lutAlvo = alvo && alvo.closest('.lutador');
    const esconderAlvo = () => { if (alvo) alvo.style.visibility = 'hidden'; if (lutAlvo) lutAlvo.classList.add('sem-sombra'); };

    /* 2 — o raio sai da bola aberta e pega o Pokémon pelo meio */
    const bx = xt + TAM/2, by = yAlto + TAM/2;
    const mx = T.left - A.left + T.width/2, my = T.top - A.top + T.height * 0.5;
    const ang = Math.atan2(my - by, mx - bx) * 180 / Math.PI;
    Object.assign(raio.style, {left:bx + 'px', top:(by - 3) + 'px',
                               width:Math.hypot(mx - bx, my - by) + 'px'});
    const esticar = (de, ate, ms) => tocar(raio,
      [{opacity:1, transform:`rotate(${ang}deg) scaleX(${de})`},
       {opacity:ate ? 1 : .6, transform:`rotate(${ang}deg) scaleX(${ate})`}], ms, {easing:'ease-out'});
    /* 2 — fica vermelho, com a linha de aura, e encolhe até a bola */
    const sugar = async () => {
      if (!mascara) return;
      mascara.classList.add('vermelha');
      await esticar(0, 1, 170);
      await tocar(mascara, [{opacity:0}, {opacity:1}], 240);
      esconderAlvo();
      await tocar(mascara, [{transform:'scale(1)'}, {transform:'scale(1.07)'}], 120);
      await Promise.all([
        tocar(mascara, [{transform:'scale(1.07)', opacity:1},
                        {transform:'scale(.05)', opacity:.15}], 400, {easing:'ease-in'}),
        esticar(1, 0, 400).then(() => tocar(raio, [{opacity:.6}, {opacity:0}], 60))
      ]);
    };
    /* 4 fuga — o inverso: sai branco da bola e revela o sprite de frente */
    const soltar = async () => {
      if (!mascara || !alvo) return;
      mascara.classList.remove('vermelha');
      await tocar(mascara, [{transform:'scale(.05)', opacity:0},
                            {transform:'scale(1)', opacity:1}], 320, {easing:'ease-out'});
      alvo.style.visibility = '';
      if (lutAlvo) lutAlvo.classList.remove('sem-sombra');
      await tocar(mascara, [{opacity:1}, {opacity:0}], 220);
    };
    /* 1 — parábola de Bézier quadrática, amostrada em quadros */
    const arco = (x1, y1, ate) => {
      const cx = (x0 + x1)/2, cy = Math.min(y0, y1) - 95;
      const N = 16, quadros = [];
      const corte = ate === 'meio' ? 0.55 : 1;
      for (let i = 0; i <= N; i++){
        const t = (i / N) * corte, u = 1 - t;
        const x = u*u*x0 + 2*u*t*cx + t*t*x1;
        const y = u*u*y0 + 2*u*t*cy + t*t*y1;
        quadros.push({transform: pos(x, y, GIRO * t), offset: i / N});
      }
      return tocar(bola, quadros, ate === 'meio' ? 360 : 620, {easing:'linear'})
        .then(() => quadros[quadros.length - 1]);
    };
    /* 3 — cai na vertical até a base, com um quique */
    const cair = (deY) => tocar(bola, [
      {transform: pos(xt, deY, GIRO)},
      {transform: pos(xt, yChao, GIRO), offset:.72},
      {transform: pos(xt, yChao - 9, GIRO), offset:.86},
      {transform: pos(xt, yChao, GIRO)}], 400, {easing:'ease-in'});
    /* 3 — esquerda, centro, direita, centro: pivô no pé da bola */
    const chacoalhar = () => tocar(gira, [
      {transform:'rotate(0deg)'},  {transform:'rotate(-15deg)', offset:.25},
      {transform:'rotate(0deg)', offset:.5}, {transform:'rotate(15deg)', offset:.75},
      {transform:'rotate(0deg)'}], 560);
    /* 4 captura — brilho: estrelinhas saindo em volta da bola */
    const brilhar = () => {
      const cx = xt + TAM/2, cy = yChao + TAM*0.3;
      /* duas levas de estrelas, como nos jogos: a primeira abre em
         leque por cima da bola, a segunda fecha o círculo por baixo.
         Com 10 px e uma leva só ninguém percebia que tinha brilho. */
      const leva = (giros, atraso) => giros.map((g, i) => {
        const e = document.createElement('span');
        e.className = 'brilho';
        e.style.left = cx + 'px'; e.style.top = cy + 'px';
        camada.appendChild(e);
        const r = g * Math.PI / 180, d = 34 + (i % 2) * 10;
        return tocar(e, [
          {transform:'translate(-50%,-50%) scale(.3) rotate(0deg)', opacity:0},
          {transform:`translate(calc(-50% + ${Math.cos(r)*d*.55}px), calc(-50% + ${Math.sin(r)*d*.55}px)) scale(1.25) rotate(45deg)`, opacity:1, offset:.35},
          {transform:`translate(calc(-50% + ${Math.cos(r)*d}px), calc(-50% + ${Math.sin(r)*d}px)) scale(.5) rotate(90deg)`, opacity:0}
        ], 820, {easing:'ease-out', delay:atraso + i * 45});
      });
      return Promise.all([
        ...leva([-90, -45, -135, -20, -160], 0),
        ...leva([0, 180, 30, 150, 90], 260)
      ]);
    };
    const fim = () => {
      if (acoes){ acoes.removeAttribute('aria-busy'); acoes.classList.remove('esperando'); }
      camada.remove();
    };

    /* Sem movimento: um quadro parado da bola, e segue. */
    if (reduzido){
      bola.style.transform = pos(xt, anim.desfecho === 'captura' ? yChao : yAlto, GIRO);
      return esperar(450).then(fim);
    }

    if (typeof Som !== 'undefined') Som.efeito('arremesso');
    const sequencia = async () => {
      /* quebrou — racha no alto do arco, antes de chegar */
      if (anim.desfecho === 'quebrou'){
        const q = await arco(xt, yAlto, 'meio');
        const [, mx, my] = q.transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\)/) || [0, xt, yAlto];
        camada.classList.add('rachou');
        await Promise.all([
          luz(+mx, +my),
          tocar(cima,  [{transform:'translate(0,0) rotate(0)'},
                        {transform:'translate(-18px,40px) rotate(-120deg)', opacity:0}], 520),
          tocar(baixo, [{transform:'translate(0,0) rotate(0)'},
                        {transform:'translate(20px,60px) rotate(140deg)', opacity:0}], 520)
        ]);
        return;
      }

      /* recusou — bate no peito e cai aberta, sem sugar nada */
      if (anim.desfecho === 'recusou'){
        await arco(xt, yPeito);
        await tocar(bola, [{transform: pos(xt, yPeito, GIRO)},
                           {transform: pos(xt - 34, yPeito - 26, GIRO + 70), offset:.35},
                           {transform: pos(xt - 50, yChao, GIRO + 160)}], 480, {easing:'ease-in'});
        await abrir();
        await esperar(420);
        return;
      }

      /* 1 arco até o alto, sobre a cabeça */
      await arco(xt, yAlto);
      /* 2 abre lá em cima, suga, fecha, cai na vertical */
      await abrir();
      await Promise.all([luz(xt, yAlto), sugar()]);
      await fechar();
      await cair(yAlto);

      /* rompeu — o lendário sai antes da primeira chacoalhada */
      if (anim.desfecho === 'rompeu'){
        await esperar(160);
        await abrir();
        await Promise.all([luz(xt, yChao), soltar()]);
        return;
      }

      /* 3 as chacoalhadas que o dado deu, com 0,5 s entre cada uma */
      for (let i = 0; i < anim.sacudidas; i++){
        await esperar(500);
        await chacoalhar();
      }

      /* 4 */
      if (anim.desfecho === 'captura'){
        /* fica dentro: a ficha do lado de lá não volta a mostrar ele */
        if (lutAlvo) lutAlvo.classList.add('capturado');
        if (typeof Som !== 'undefined') Som.efeito('clique');
        await esperar(260);
        await brilhar();
        /* a bola pisca três vezes e some, como quem vai pro bolso */
        /* o degrau vai em cada quadro, nunca no tempo inteiro */
        const D = 'steps(1, end)';
        await tocar(bola, [{opacity:1, easing:D}, {opacity:.25, offset:.17, easing:D}, {opacity:1, offset:.33, easing:D},
                           {opacity:.25, offset:.5, easing:D}, {opacity:1, offset:.67, easing:D}, {opacity:.25, offset:.83, easing:D},
                           {opacity:1}], 720, {easing:'linear', fill:'none'});
        await tocar(bola, [{opacity:1, filter:'brightness(1)'}, {opacity:0, filter:'brightness(2.2)'}], 380, {easing:'ease-in'});
        return;
      }
      await esperar(300);
      await abrir();
      await Promise.all([luz(xt, yChao), soltar()]);
    };

    return sequencia().catch(() => {}).then(fim);
  },

  /* ========================================================
     GOLPE NOVO QUE NÃO COUBE — como nos jogos
     Mostra o golpe novo e os quatro que ele sabe; o jogador clica no
     que quer esquecer, ou desiste. Na batalha a pergunta ocupa o menu
     de combate (a luta espera); fora dela, abre um modal que não fecha
     sem resposta. Quem chama decide o que acontece depois.
     ======================================================== */
  /* A ficha do golpe no Pokérole, curta: poder e de onde sai a precisão */
  resumoGolpe(nome){
    const g = GOLPES[nome] || {}, pr = (typeof PR_GOLPE !== 'undefined' && PR_GOLPE[nome]) || {};
    const sig = k => k === 'soc' ? 'Social' : k === 'von' ? 'Vontade' : SIGLA_ATRIB[k];
    const partes = [];
    if (g.c !== 'status'){
      if (pr.fixo) partes.push(`dano fixo ${pr.fixo}`);
      else if (pr.ohko) partes.push('nocaute');
      else if (pr.posto) partes.push('dados pelo posto');
      else if (pr.metade) partes.push('metade do HP dele');
      else partes.push(`poder ${pr.p || Math.max(1, Math.round((g.p || 40) / 25))}`);
    }
    const aPrec = (pr.a || []).map(sig).join('/');
    if (pr.nunca || g.a >= 999) partes.push(g.c === 'status' && !pr.a ? 'em si' : 'não erra');
    else if (aPrec) partes.push(aPrec + (pr.h ? ' + ' + pr.h : ''));
    if (pr.r) partes.push(`−${pr.r}`);
    return partes.join(' · ');
  },

  cartaoGolpe(nome){
    const g = GOLPES[nome] || {};
    const cat = {fis:'Físico', esp:'Especial', status:'Status'}[g.c] || '—';
    return `<span class="golpe-cartao">
      <span class="gc-topo"><span class="gc-nome">${this.esc(nome)}</span>${g.t ? this.tipoTag(g.t) : ''}</span>
      <span class="gc-num">${cat} · ${this.esc(this.resumoGolpe(nome))}</span>
    </span>`;
  },

  perguntarGolpe(p, nome, onde, aoResponder){
    this._respostaGolpe = {aoResponder, onde};
    const quem = this.esc(nomeExib(p));
    const html = `<div class="aprender">
      <p class="aprender-pergunta"><b>${quem}</b> quer aprender <b>${this.esc(nome)}</b>.</p>
      <p class="sussurro">Mas ${quem} já sabe quatro golpes. Esquecer um pra aprender ${this.esc(nome)}?</p>
      <div class="aprender-novo"><span class="aprender-rot">novo</span>${this.cartaoGolpe(nome)}</div>
      <div class="aprender-lista">${p.golpes.map((g, i) =>
        `<button class="aprender-op" onclick="UI.responderGolpe(${i})">
           ${this.cartaoGolpe(g.nome)}
           <span class="aprender-acao">esquecer</span></button>`).join('')}</div>
      <button class="btn aprender-nao" onclick="UI.responderGolpe(-1)">Não aprender ${this.esc(nome)}</button>
    </div>`;
    if (onde === 'batalha'){
      const c = document.getElementById('acoes');
      if (c){ c.className = 'acoes-combate livre'; c.innerHTML = html; return; }
    }
    this.modal('Golpe novo', html, true, 'aprender-modal');
  },

  responderGolpe(i){
    const r = this._respostaGolpe;
    this._respostaGolpe = null;
    if (!r) return;
    if (r.onde !== 'batalha') this.fecharModal(true);
    r.aoResponder(i);
  },

  /* Fim de batalha: o menu vira um botão só. A tela não fecha sozinha. */
  mostrarContinuar(fn){
    this._aoContinuar = fn;
    const c = document.getElementById('acoes');
    if (!c) return fn();
    c.className = 'acoes-combate livre';
    c.innerHTML = `<button class="mb-btn continuar-batalha" onclick="UI.continuarBatalha()">
      <span class="rot">Continuar</span></button>`;
    setTimeout(() => { const b = c.querySelector('button'); if (b) b.focus(); }, 0);
  },
  continuarBatalha(){
    const fn = this._aoContinuar;
    this._aoContinuar = null;
    if (fn) return fn();
    /* o Continuar já foi apertado, e o que vinha depois dele (a evolução,
       o golpe novo, o apelido) fechou sem chegar ao fim: o resultado
       ainda espera (Jogo.fimPendente) e o botão ficava morto na tela,
       com a luta só voltando num recarregar. Dois robôs da quarta rodada
       pararam assim. Agora ele retoma de onde parou; com janela aberta é
       o segundo toque do mesmo Continuar, e não faz nada */
    const fim = typeof Jogo !== 'undefined' && Jogo.fimPendente;
    if (!fim || document.getElementById('modal') || (typeof Batalha !== 'undefined' && Batalha.ativo)) return;
    console.error('Continuar retomado: ' + [fim.resultado, Estado.dados.capitulo + ':' + Estado.dados.cena,
      (Estado.dados.time || []).filter(p => p.evoPendente).map(p => p.nome + '→' + p.evoPendente).join(',') || 'sem evolução',
      (Estado.dados.apelidar || []).length + ' apelido(s)'].join(' · '));
    Jogo.seguirDoFim(fim);
  },

  /* Recado curto que some sozinho: o que aconteceu fora da batalha
     (golpe aprendido no treino, por exemplo). */
  avisar(linhas){
    let caixa = document.getElementById('recados');
    if (!caixa){
      caixa = this.el('<div id="recados" class="recados" aria-live="polite"></div>');
      document.body.appendChild(caixa);
    }
    (linhas || []).forEach(l => {
      const el = this.el(`<div class="recado ${this.esc(l.tipo || '')}">${this.esc(l.texto)}</div>`);
      caixa.appendChild(el);
      /* dura: recado que precisa ficar mais tempo na tela */
      const dura = l.dura || 3400;
      setTimeout(() => el.classList.add('saindo'), dura);
      setTimeout(() => el.remove(), dura + 500);
    });
  },

  /* ========================================================
     EVOLUÇÃO — a tela inteira, com a aura azul do anime
     O palco toma a tela, na cor dos tipos de quem está evoluindo (e
     passa pra cor da forma nova no fim). O Pokémon vira um vulto
     azul-claro, pisca entre a forma velha e a nova cada vez mais
     rápido, clarão, e a forma nova aparece grande. A frase sai na
     caixa de diálogo, embaixo, como nos jogos. Dá pra parar no meio
     — o botão B —, e aí ele tenta de novo no próximo nível. Os vultos
     são clones sem a classe .sprite: o filter deles é o do vulto,
     não o estado de silhueta da Pokédex.
     ======================================================== */
  telaEvolucao(p, destino, aoFim){
    const antigo = nomeExib(p);
    const novoNome = DEX[destino].nome;
    const srcVelho = caminhoSprite(p.dex, 'frente', p.shiny);
    const srcNovo  = caminhoSprite(destino, 'frente', p.shiny);
    const bolhas = Array.from({length:24}, (_, i) =>
      `<span class="evo-bolha" style="left:${(i*37)%100}%;animation-delay:${(i*0.23).toFixed(2)}s;animation-duration:${(2.4+(i%5)*0.4).toFixed(2)}s"></span>`).join('');
    /* o fundo na cor dos tipos: o da forma velha, e o da nova por cima, apagado até o fim */
    const cores = dex => { const t = (DEX[dex] || {}).tipos || []; const a = COR_TIPO[t[0]] || '#6890f0'; return `--t1:${a};--t2:${COR_TIPO[t[1]] || a}`; };
    this.modal('', `<div class="evo">
      <div class="evo-palco">
        <div class="evo-fundo velho" style="${cores(p.dex)}"></div>
        <div class="evo-fundo novo" style="${cores(destino)}"></div>
        <div class="evo-aura"></div>
        <div class="evo-bolhas">${bolhas}</div>
        <div class="evo-chao"></div>
        <img class="evo-cor velho" src="${srcVelho}" alt="">
        <img class="evo-cor novo"  src="${srcNovo}"  alt="">
        <img class="evo-vulto velho" src="${srcVelho}" alt="">
        <img class="evo-vulto novo"  src="${srcNovo}"  alt="">
        <div class="evo-clarao"></div>
      </div>
      <div class="evo-caixa">
        <p class="evo-texto">O quê? <b>${this.esc(antigo)}</b> está evoluindo!</p>
        <div class="evo-botoes">
          <button class="evo-btn b" id="evo-parar"><span class="evo-tecla">B</span>Parar</button>
          <button class="evo-btn a" id="evo-seguir" hidden><span class="evo-tecla">A</span>Continuar</button>
        </div>
      </div>
    </div>`, true, 'evolucao');

    const M = document.querySelector('.modal.evolucao') || document;
    const $ = sel => M.querySelector(sel);
    const cV = $('.evo-cor.velho'), cN = $('.evo-cor.novo');
    const vV = $('.evo-vulto.velho'), vN = $('.evo-vulto.novo');
    const aura = $('.evo-aura'), clarao = $('.evo-clarao'), texto = $('.evo-texto');
    const parar = $('#evo-parar'), seguir = $('#evo-seguir');
    const reduzido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let parou = false, evoluiu = false;
    parar.onclick = () => { parou = true; };
    /* o B do controle: B ou Esc param, enquanto dá pra parar */
    const tecla = ev => {
      if (!document.body.contains(M)) return document.removeEventListener('keydown', tecla);
      if (/^(b|B|Escape)$/.test(ev.key) && !parar.hidden){ ev.preventDefault(); parou = true; }
    };
    document.addEventListener('keydown', tecla);
    /* A animação grava o quadro final no style e se desfaz. Com fill
       'forwards' ela ficava segurando a opacidade, e o mostrar() de
       depois não escondia mais nada: o vulto velho nunca saía da tela
       e terminava por cima da forma nova, que aparecia esbranquiçada. */
    const tocar = (el, q, ms, ex) => {
      const a = el.animate(q, Object.assign({duration:ms, fill:'forwards', easing:'ease-in-out'}, ex||{}));
      return a.finished.then(() => { try { a.commitStyles(); } catch(e){} a.cancel(); });
    };
    const esperar = ms => new Promise(r => setTimeout(r, ms));
    const mostrar = (el, on) => { el.style.opacity = on ? '1' : '0'; };

    const terminar = (ok) => {
      evoluiu = ok;
      parar.hidden = true;
      seguir.hidden = false;
      seguir.focus();
      seguir.onclick = () => { document.removeEventListener('keydown', tecla); this.fecharModal(true); aoFim(evoluiu); };
    };
    const desistir = async () => {
      mostrar(vN, false);
      await tocar(vV, [{opacity:1}, {opacity:0}], 380);
      mostrar(cV, true);
      tocar(aura, [{opacity:getComputedStyle(aura).opacity}, {opacity:0}], 500);
      M.querySelector('.evo').classList.remove('evoluindo');
      texto.innerHTML = `Hm? <b>${this.esc(antigo)}</b> parou de evoluir.`;
      terminar(false);
    };

    if (reduzido){
      mostrar(cV, false); mostrar(cN, true);
      M.querySelector('.evo').classList.add('pronto');
      texto.innerHTML = `Parabéns! <b>${this.esc(antigo)}</b> evoluiu para <b>${this.esc(novoNome)}</b>!`;
      terminar(true);
      return;
    }

    (async () => {
      M.querySelector('.evo').classList.add('evoluindo');
      await tocar(aura, [{opacity:0, transform:'scale(.7)'}, {opacity:.75, transform:'scale(1)'}], 800);
      if (parou) return desistir();
      /* vira vulto azul */
      mostrar(vV, true);
      await tocar(vV, [{opacity:0}, {opacity:1}], 520);
      mostrar(cV, false);
      /* pisca entre a forma velha e a nova, cada vez mais rápido */
      let ms = 520, lado = false;
      while (ms > 55){
        if (parou) return desistir();
        lado = !lado;
        mostrar(vV, !lado); mostrar(vN, lado);
        await esperar(ms);
        ms = Math.round(ms * 0.84);
      }
      if (parou) return desistir();
      /* clarão, e a forma nova */
      parar.hidden = true;
      await tocar(clarao, [{opacity:0}, {opacity:1}], 260);
      mostrar(vV, false); mostrar(vN, false); mostrar(cN, true);
      tocar(aura, [{opacity:.75, transform:'scale(1)'}, {opacity:0, transform:'scale(1.35)'}], 900);
      await tocar(clarao, [{opacity:1}, {opacity:0}], 700);
      M.querySelector('.evo').classList.remove('evoluindo');
      M.querySelector('.evo').classList.add('pronto');
      texto.innerHTML = `Parabéns! <b>${this.esc(antigo)}</b> evoluiu para <b>${this.esc(novoNome)}</b>!`;
      terminar(true);
    })();
  },

  escreverLog(eventos){
    const log = document.getElementById('log');
    if (!log) return;
    (eventos||[]).forEach(e => log.appendChild(this.el(`<div class="l ${this.esc(e.tipo)}">${this.esc(e.texto)}</div>`)));
    log.scrollTop = log.scrollHeight;
    const dd = document.getElementById('dados');
    if (dd){ dd.innerHTML = this.htmlDados(); this.girarNovos(); }
  },

  /* O menu de combate tem dois andares: o principal (Lutar, Mochila,
     Time, Fugir, com a Pokédex sozinha embaixo) e a lista de golpes,
     que só abre quando você escolhe Lutar. */
  modoBatalha: 'menu',

  acoesCombate(extra){
    const c = document.getElementById('acoes');
    if (!c) return;
    c.innerHTML = '';
    c.className = 'acoes-combate';
    if (extra){ c.classList.add('livre'); extra.forEach(h => c.appendChild(this.el(h))); return; }

    if (Batalha.fase === 'ameaca'){
      c.classList.add('livre');
      c.appendChild(this.el(`<button class="golpe-btn perigo" onclick="Jogo.acaoBatalha({tipo:'fugirAmeaca'})">
        <span>Correr</span><span class="pd">Força + 2 dados, 2 sucessos</span></button>`));
      c.appendChild(this.el(`<button class="golpe-btn" onclick="Jogo.acaoBatalha({tipo:'encarar'})">
        <span>Encarar</span><span class="pd">Carisma + 2 dados</span></button>`));
      c.appendChild(this.el(`<button class="golpe-btn" onclick="UI.menuItens()">
        <span>Usar item</span><span class="pd">Potion, Revive…</span></button>`));
      if (Batalha.tipo !== 'treinador')
        c.appendChild(this.el(`<button class="golpe-btn" onclick="UI.menuBolas()">
          <span>Jogar Pokébola</span><span class="pd">Capturar agora</span></button>`));
      return;
    }

    if (this.modoBatalha === 'golpes') this.painelGolpes(c);
    else this.painelPrincipal(c);
  },

  abrirGolpes(){ this.modoBatalha = 'golpes'; this.acoesCombate(); },
  voltarAoMenu(){ this.modoBatalha = 'menu'; this.acoesCombate(); },

  painelPrincipal(c){
    const d = Estado.dados;
    const a = Batalha.aliado;
    const vivos = d.time.filter(p => estaVivo(p) && p.uid !== a.uid).length;

    /* Os comandos dos jogos de hoje: quatro grandes, cada um na sua
       cor e com o seu desenho, e os dois do Pokérole menores embaixo.
       O botão é o nome do que ele faz, sem legenda. */
    const bt = (cls, icone, rot, acao, off) =>
      `<button class="mb-btn ${cls}" ${off ? 'disabled' : ''} ${off ? '' : 'onclick="' + acao + '"'}>
        ${svgIcone(icone, 'mb-icone')}<span class="rot">${rot}</span></button>`;

    c.appendChild(this.el(`<div class="menu-batalha">
      <div class="mb-grade">
        ${bt('lutar', 'lutar', 'Lutar', 'UI.abrirGolpes()')}
        ${bt('bag', 'itens', 'Mochila', 'UI.menuBag()', !Object.values(d.itens).some(q => q > 0))}
        ${bt('time', 'bola', 'Time', 'UI.menuTroca()', !vivos)}
        ${Batalha.tipo === 'treinador'
          ? bt('desistir', 'bandeira', 'Desistir', 'UI.confirmarForfeit()')
          : bt('fugir', 'correr', 'Fugir', "Jogo.acaoBatalha({tipo:'fugir'})", !Batalha.fuga)}
      </div>
      <div class="mb-extra">
        ${bt('vontade', 'chama', 'Vontade', 'UI.menuVontade()', vontadeDe(a) <= 0)}
        ${d.flags.tem_pokedex ? bt('dex', 'pokedex', 'Pokédex', "Jogo.acaoBatalha({tipo:'pokedex'})") : ''}
      </div>
    </div>`));
  },

  /* Os gastos de Vontade do livro. O nome é o botão; o que cada um faz
     está na folha de regras. */
  menuVontade(){
    const a = Batalha.aliado;
    if (!a) return;
    const op = uso => `<button class="escolha" ${Batalha.podeGastarVontade(uso) ? '' : 'disabled'}
      onclick="UI.gastarVontade('${uso}')">${this.esc(USOS_DE_VONTADE[uso])} <span class="pd">1 ponto</span></button>`;
    this.modal(`Vontade de ${nomeExib(a)}`, `${this.linhaVontade(a)}
      <div class="escolhas" style="margin-top:10px">${['destino', 'chances', 'esquiva', 'dor'].map(op).join('')}</div>`);
  },
  gastarVontade(uso){
    const txt = Batalha.gastarVontade(uso);
    this.fecharModal(true);
    if (!txt) return;
    const log = document.getElementById('log');
    if (log){ log.appendChild(this.el(`<div class="l status">${this.esc(txt)}</div>`)); log.scrollTop = log.scrollHeight; }
    /* a ficha mostra os pontos e o gasto armado */
    const v = document.querySelector('#arena .lutador.aliado .vontade-linha');
    if (v) v.outerHTML = this.linhaVontade(Batalha.aliado);
    this.acoesCombate();
    Estado.salvar('auto');
  },

  painelGolpes(c){
    const a = Batalha.aliado;
    const conhecido = Estado.conheceu(Batalha.inimigo.dex) || !!Batalha.leituraIntelecto;
    const grade = this.el('<div class="grade-golpes"></div>');
    a.golpes.forEach((g, i) => {
      const G = GOLPES[g.nome];
      // a dica de eficácia só existe se você souber contra o que está lutando
      const ef = conhecido ? eficacia(G.t, Batalha.inimigo.tipos) : 1;
      /* o aviso dos jogos de hoje, no canto do botão */
      const marca = !conhecido ? '' : ef === 0 ? '<span class="g-ef nada">sem efeito</span>'
        : ef >= 2 ? '<span class="g-ef super">super eficaz</span>' : ef <= 0.5 ? '<span class="g-ef pouco">pouco eficaz</span>' : '';
      const travado = Batalha.estAliado && Batalha.estAliado.desabilitado && Batalha.estAliado.desabilitado.nome === g.nome;
      /* o golpe na cor do tipo, como nos jogos de hoje */
      grade.appendChild(this.el(`<button class="golpe-btn${travado ? ' travado' : ''}" style="--tc:${COR_TIPO[G.t] || '#8a8f99'}" ${travado ?'disabled':''} title="${travado ? 'Desabilitado' : ''}" onclick="UI.modoBatalha='menu';Jogo.acaoBatalha({tipo:'golpe',indice:${i}})">
        <span class="g-tipo">${this.esc(G.t)}</span><span class="g-nome">${this.esc(g.nome)}</span>${marca}<span class="pd">${G.c==='status'?'status · ':''}${this.esc(this.resumoGolpe(g.nome))}</span></button>`));
    });
    c.appendChild(grade);
    c.appendChild(this.el(`<div class="mb-linha centro">
      <button class="mb-btn voltar" onclick="UI.voltarAoMenu()">
        <span class="rot">Voltar</span><span class="nota">sem gastar o turno</span></button></div>`));
  },

  /* Na luta, a mochila é a mesma de fora (cor, cabeçalho, categorias),
     com os bolsos que servem na luta. O que não serve aqui continua lá, apagado:
     ferramenta, papel, TM — e a Pokébola contra Pokémon de treinador. */
  menuBag(){
    this.modalItens('luta');
  },

  /* Apelido: o campo vem vazio; deixar vazio é ficar com o nome da espécie. */
  modalApelido(p){
    this.modal('', `<div class="apelido">
        <div class="apelido-arte">${imgSprite(p, 'frente')}</div>
        <label for="campo-apelido">Quer dar um apelido a ${this.esc(p.nome)}?</label>
        <input id="campo-apelido" maxlength="12" autocomplete="off" placeholder="${this.esc(p.nome)}"
          onkeydown="if(event.key==='Enter')Jogo.darApelido('${p.uid}', this.value)">
        <div class="apelido-botoes">
          <button class="btn destaque" onclick="Jogo.darApelido('${p.uid}', document.getElementById('campo-apelido').value)">Dar o apelido</button>
          <button class="btn" onclick="Jogo.darApelido('${p.uid}', '')">Não</button>
        </div>
      </div>`, true);
    setTimeout(() => { const c = document.getElementById('campo-apelido'); if (c) c.focus(); }, 50);
  },

  /* Lista do time pra escolher quem recebe: ícone, nome e HP. */
  escolherDoTime(acao, filtro){
    const d = Estado.dados;
    const alvos = d.time.filter(p => !p.morto && (!filtro || filtro(p)));
    return alvos.map(p => {
      const pct = p.hpMax ? Math.max(0, Math.round(p.hp / p.hpMax * 100)) : 0;
      const faixa = pct > 50 ? '' : (pct > 22 ? 'medio' : 'baixo');
      return `<button class="time-linha${p.hp <= 0 ? ' caido' : ''}" onclick="${acao(p)}">
        <span class="time-icone">${imgSprite(p, 'icone')}</span>
        <span class="time-nome">${this.esc(nomeExib(p))}${this.shi(p)}${p.status ? ' ' + this.etiquetaStatus(p.status, p) : ''}</span>
        <span class="time-hp"><span class="barra ${faixa}"><i style="width:${pct}%"></i></span><span class="hp-num">${p.hp}/${p.hpMax}</span></span>
      </button>`;
    }).join('');
  },

  /* Mochila na batalha: escolhe o item, depois quem recebe */
  bagEmQuem(n){
    const lista = this.escolherDoTime(p =>
      `UI.fecharModal();UI.modoBatalha='menu';Jogo.acaoBatalha({tipo:'item',nome:'${n.replace(/'/g, "\\'")}',alvoUid:'${p.uid}'})`);
    this.modal(n, `<div class="time-lista">${lista}</div>
      <div style="margin-top:12px"><button class="btn" onclick="UI.menuBag()">Voltar</button></div>`, true);
  },

  /* ========================================================
     ESCANEAMENTO — a Pokédex leva três segundos e apita
     ======================================================== */
  escaneamento(){
    const alvo = Batalha.inimigo;
    if (Jogo.encenando || Jogo.animandoBola) return;
    if (typeof Som !== 'undefined') Som.efeito('scan');
    const jaTinha = Estado.conheceu(alvo.dex);
    const r = Batalha.acao({tipo:'pokedex'});
    const erro = (r.eventos || []).find(e => e.tipo === 'erro');
    if (erro){ this.escreverLog(r.eventos); this.acoesCombate(); return; }

    const esp = DEX[alvo.dex];
    const num = String(alvo.dex).padStart(3, '0');
    /* Espécie já catalogada não se cadastra de novo — mas a Pokédex
       ainda é apontada e ainda lê: lente acesa, a arte já em cor, duas
       linhas e a ficha. Sem isso, contra treinador (onde quase tudo já
       foi visto) o botão parecia travado. */

    this.modal('', `<div class="pokedex-topo">
        <span class="pokedex-lente lendo"></span>
        <span class="pokedex-luzes lendo"><i></i><i></i><i></i></span>
      </div>
      <div class="dex-scan" id="dex-scan">
        <div class="alvo">
          <span class="${jaTinha ? 'conhecido' : 'silhueta'}${alvo.shiny ? ' brilho' : ''}">${imgSprite(alvo, 'frente', {oculto:!jaTinha, classe:'scan-arte'})}</span>
          <span class="varredura"></span>
        </div>
        <div class="linhas mono" id="dex-scan-linhas"></div>
        <div class="dex-barra lendo"><i id="dex-scan-barra" style="width:0%"></i></div>
      </div>`, true, 'pokedex');

    const passos = jaTinha ? [
      `registro #${num} encontrado`,
      'lendo este exemplar…'
    ] : [
      'travando alvo…',
      `silhueta #${num}`,
      'lendo estrutura de tipo…',
      'medindo atributos…',
      alvo.shiny ? 'ANOMALIA CROMÁTICA' : 'comparando com a base da espécie…'
    ];
    const cxLinhas = document.getElementById('dex-scan-linhas');
    const barra = document.getElementById('dex-scan-barra');
    let i = 0;
    this._scanTimer = setInterval(() => {
      if (!cxLinhas || !document.getElementById('dex-scan')) return clearInterval(this._scanTimer);
      if (i < passos.length){
        const l = this.el(`<div class="lin${alvo.shiny && i === passos.length-1 ? ' alerta' : ''}">${this.esc(passos[i])}</div>`);
        cxLinhas.appendChild(l);
        if (barra) barra.style.width = Math.round(((i+1)/passos.length)*100) + '%';
        i++;
      } else {
        clearInterval(this._scanTimer);
        this.fichaEscaneada(alvo, esp, r.eventos);
      }
    }, Velocidade.ms(290));
  },

  fichaEscaneada(p, esp, eventos){
    const num = String(p.dex).padStart(3, '0');
    const nat = NATUREZAS[p.natureza] || {};
    /* a barra é o atributo contra o teto da espécie (de 1 a 10 no livro) */
    const pr = PR_ESPECIE[p.dex] || [0,1,1,1,1,1,1,1,1,1,1];
    const par = (k, i) => `<div class="base-linha dupla">
      <span class="k">${NOME_ATRIB[k]}</span>
      <span class="barrinha"><i style="width:${Math.min(100, Math.round(p.stats[k] / 10 * 100))}%"></i></span>
      <span class="v mono">${p.stats[k]}</span>
      <span class="ind mono">máx ${pr[6 + i]}</span></div>`;

    this.modal('', `<div class="pokedex-topo">
        <span class="pokedex-lente"></span>
        <span class="pokedex-luzes"><i></i><i></i><i></i></span>
      </div>
      <div class="dex-ficha">
        <div class="cab"><span class="num">#${num}</span>
          <span class="nomeg">${this.esc(esp.nome)}${this.shi(p)}</span>
          <span style="margin-left:auto">${esp.tipos.map(t=>this.tipoTag(t)).join('')}</span></div>
        <div class="dex-arte">${imgSprite(p, 'frente')}</div>
        <div class="nota">Nível ${p.nivel} · ${{m:'macho', f:'fêmea'}[generoDe(p)] || 'sem sexo'}${p.naturezaVista ? ' · ' + this.esc(p.natureza) : ''}</div>
        ${p.shiny ? '<div class="nota brilho-v">✦ Anomalia cromática. A ficha é a mesma; a cor não.</div>' : ''}
        ${nat.agressiva && p.naturezaVista ? `<div class="nota alerta">Temperamento agressivo: se o seu time cair, ${pron(p).ele} não recua.</div>` : ''}

        <h3 class="cat-item">Atributos <span class="fraco">· este exemplar, posto ${nomePosto(p.nivel)}</span></h3>
        ${ATRIBUTOS.map(par).join('')}
        <div class="nota mono">HP ${p.hpMax} = base ${p.hpMax - p.stats.vit} + Vitalidade ${p.stats.vit}</div>

        <h3 class="cat-item">Contra o seu time</h3>
        <div class="linha"><span class="k">Fraco contra</span><span class="v">${this.esc(this.fraquezas(esp.tipos).join(', ') || '—')}</span></div>
        <div class="linha"><span class="k">Resiste a</span><span class="v">${this.esc(this.resistencias(esp.tipos).join(', ') || '—')}</span></div>
        <div class="linha"><span class="k">Captura</span><span class="v">pede ${SUCESSOS_DO_POSTO[esp.lendario ? Math.max(POSTO_MINIMO_LENDARIO, postoDoNivel(p.nivel)) : postoDoNivel(p.nivel)]} sucessos</span></div>
      </div>
      <div style="margin-top:12px"><button class="btn destaque" onclick="UI.fecharEscaneamento()">Fechar a Pokédex</button></div>`,
      true, 'pokedex');
    this._eventosScan = eventos;
  },

  fecharEscaneamento(){
    this.fecharModal(true);
    if (this._eventosScan){ this.escreverLog(this._eventosScan); this._eventosScan = null; }
    this.atualizarArena();
    this.acoesCombate();
    Estado.salvar('auto');
  },

  /* ========================================================
     PC — o cinto cabe seis, o resto fica no sistema
     ======================================================== */
  /* ========================================================
     EVENTO DE CIDADE — uma situação acontecendo enquanto você passa
     ======================================================== */
  telaEvento(ev){
    this.limpar();
    this.add(this.topo());
    const opcoes = (ev.escolhas || []).map((o, i) => ({o, i}))
      .filter(({o}) => { try { return !o.cond || o.cond(Estado.dados); } catch(e){ return false; } });
    this.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">${this.esc((LOCAIS[Mundo.id()]||{}).nome || 'Kanto')}</div>
        <div class="tit">${this.esc(txt(ev.titulo))}</div>
        <div class="loc">acontecendo agora</div>
      </div>
      <div class="narrativa">${this.narrar(typeof Reencontros !== 'undefined' ? Reencontros.prefaciar(ev.texto, 'ev:' + ev.id) : ev.texto)}</div>
      <div id="avisos" class="avisos"></div>
      <div id="escolhas" class="escolhas">
        ${opcoes.map(({o, i}) => `<button class="escolha" onclick="Jogo.resolverEvento('${ev.id}',${i})">
          ${this.esc(txt(o.texto))}</button>`).join('')}
      </div>
    </div>`);
    this.rolarTopo();
  },

  telaResultadoEvento(r){
    this.limpar();
    this.add(this.topo());
    this.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">${this.esc((LOCAIS[Mundo.id()]||{}).nome || 'Kanto')}</div>
        <div class="tit">${this.esc(txt(r.ev.titulo))}</div>
        <div class="loc">${this.esc(txt(r.esc.texto)).slice(0, 80)}</div>
      </div>
      ${r.rolagem ? `<div class="teste-linha">
        <span class="k">${this.esc(r.rolagem.nomeStatus || 'teste')}</span>
        <span class="v mono">${this.esc(Dados.contaDoTeste(r.rolagem))}</span>
        <span class="grau ${this.esc(r.rolagem.grau)}">${this.esc(r.rolagem.texto)}</span>
      </div>` : ''}
      <div class="narrativa">${this.narrar(r.resultado || r.esc.resultado || [])}</div>
      <div id="avisos" class="avisos"></div>
      <div id="escolhas" class="escolhas" style="margin-top:16px">
        ${r.continua
          ? `<button class="escolha" onclick="UI.telaEvento(Eventos.porId('${r.ev.id}'))">Voltar à pergunta.</button>`
          : r.segue
            ? `<button class="escolha" onclick="UI.telaEvento(Eventos.porId('${r.segue}'))">Ouvir.</button>`
            : '<button class="escolha" onclick="Exploracao.tela()">Seguir.</button>'}
      </div>
    </div>`);
    if (r.avisos && r.avisos.length) this.avisos(r.avisos);
    this.rolarTopo();
  },

  /* Toda comunicação acontece dentro do PokéNav, por cima do que
     estava na tela: a tela de baixo não muda, e desligar devolve pra
     ela. `navTela` é a moldura da ligação: o aparelho em linha (a
     agenda sai de cena e a conversa toma a tela), quem está do outro
     lado em cima, a conversa no meio e as respostas presas embaixo,
     como num aplicativo de mensagem. */
  navTela(contato, nome, papel, corpo, chamando, selo, rotulo){
    this.modalNav(contato && Estado.temNumero(contato.id) ? contato.id : undefined);
    const m = document.getElementById('modal');
    const ficha = m && m.querySelector('#nav-ficha');
    if (!ficha) return null;
    const caixa = m.querySelector('.modal');
    caixa.classList.add('em-linha');
    caixa.classList.remove('vendo-ficha');
    const estado = /mensage/.test(papel) ? 'mensagens' : chamando ? 'tocando' : /não atendida/.test(papel) ? 'perdida' : 'linha';
    if (chamando) caixa.classList.add('chamando');
    caixa.classList.toggle('tocando', estado === 'tocando');
    const marca = caixa.querySelector('.nav-marca');
    if (marca) marca.textContent = {mensagens:'Mensagens', tocando:'Chamada', perdida:'Chamada perdida', linha:'Em linha'}[estado];
    /* quem liga de fora da agenda (cena de linha) tem o mesmo rosto do
       balão, pelo rótulo; o selo é o desenho de quem não é gente (as
       mensagens do aniversário) */
    let rosto;
    if (contato) rosto = this.navRosto(contato, true);
    else {
      const chave = rotulo || nome;
      const r = !selo && chave && typeof retratoDe === 'function'
        ? (retratoDe(chave) || (typeof rostoGenerico === 'function' ? rostoGenerico(chave) : null)) : null;
      rosto = r ? `<span class="nav-inicial grande figura com-rosto"><img src="${r}" alt="" onerror="this.parentNode.classList.remove('com-rosto');this.remove()"></span>`
                : `<span class="nav-inicial grande figura">${selo || this.esc((this.navChave(nome).charAt(0) || '?').toUpperCase())}</span>`;
    }
    ficha.innerHTML = `
      <div class="nav-ligacao-cab">
        ${rosto}
        <span class="nav-ligacao-quem">
          <span class="nav-ligacao-nome">${this.esc(nome)}</span>
          <span class="nav-ligacao-estado ${estado}">${this.esc(papel)}</span>
        </span>
      </div>${corpo}`;
    ficha.scrollTop = 0;
    return ficha;
  },

  /* resposta de ligação: linha de menu do aparelho. A fala sua (entre
     aspas) sai em itálico, como no menu da história. */
  navResposta(texto, acao, cls){
    const t = String(texto || '');
    const diz = /^["“]/.test(t) ? ' diz' : '';
    const ic = cls === 'recusar' ? 'telefone' : diz ? 'conversar' : 'seta';
    return `<button class="nav-acao${diz}${cls ? ' ' + cls : ''}" onclick="${acao}">${svgIcone(ic, '', cls === 'recusar' ? '--ac:#d9413a' : '')}<span class="na-rot">${this.esc(t)}</span></button>`;
  },
  /* o fim da ligação: desligar (volta pra ficha de quem é) ou guardar o aparelho */
  navFim(rotulo, acao, desligar){
    return `<button class="nav-fim${desligar ? ' desligar' : ''}" onclick="${acao}">${svgIcone(desligar ? 'telefone' : 'pokenav')}<span>${this.esc(rotulo)}</span></button>`;
  },
  /* atendeu: o aparelho para de tocar e a ligação fica em linha */
  navEmLinha(){
    const caixa = document.querySelector('#modal .modal.nav');
    if (!caixa) return;
    caixa.classList.remove('chamando', 'tocando');
    const est = caixa.querySelector('.nav-ligacao-estado');
    if (est && !est.classList.contains('mensagens')){ est.className = 'nav-ligacao-estado linha'; est.textContent = 'em linha'; }
    const marca = caixa.querySelector('.nav-marca');
    if (marca) marca.textContent = 'Em linha';
  },
  /* rola a conversa até o que acabou de chegar, sem mexer na página */
  navRolarPara(conv, el){
    if (!conv || !el) return;
    try { conv.scrollTo({top:Math.max(0, el.offsetTop - 8), behavior:'smooth'}); } catch(e){ conv.scrollTop = el.offsetTop; }
  },

  /* O telefone tocando: você atende ou não, e não atender custa. A
     ligação de volta (o retorno da chamada perdida, recados.js) já está
     em linha: quem ligou foi você, e não tem o que recusar. */
  telaChamada(c, o){
    /* toca no meio da luta: espera ela acabar e toca depois */
    if (emLuta()){ Jogo.chamadaAdiada = c; return; }
    const retorno = !!(o && o.retorno);
    const contato = contatoPorId(c.de);
    const falas = (typeof c.falas === 'function' ? c.falas(Estado.dados) : c.falas) || [];
    const opcoes = (c.escolhas || []).map((o, i) => ({o, i}))
      .filter(({o}) => { try { return !o.cond || o.cond(Estado.dados); } catch(e){ return false; } });
    const nome = contato ? textoContato(contato,'nome') : 'Número desconhecido';
    const ficha = this.navTela(contato, nome, retorno ? 'em linha' : 'chamada recebida', `
      <div class="nav-conversa narrativa">${this.narrar(falas, contato ? nome : null)}</div>
      <div id="avisos-nav" class="avisos"></div>
      <div class="nav-respostas">
        ${opcoes.map(({o, i}) => this.navResposta(txt(o.texto), `Jogo.responderChamada('${c.id}',${i})`)).join('')}
        ${retorno ? (opcoes.length ? '' : this.navFim('Desligar', 'Jogo.voltarDaLigacao()', true))
          : this.navResposta('Não atender.', `Jogo.recusarChamada('${c.id}')`, 'recusar')}
      </div>`, !retorno);
    if (ficha) ficha.dataset.chamada = c.id;
  },

  telaResultadoChamada(r){
    const contato = contatoPorId(r.chamada.de);
    const nome = contato ? textoContato(contato,'nome') : '';
    const fim = `<div class="nav-respostas">${this.navFim('Guardar o aparelho', 'Jogo.voltarDaLigacao()')}</div>`;
    /* atendeu, e a chamada ainda está aberta: a conversa continua na
       mesma tela, com a sua resposta e o que veio depois embaixo do que
       já tinha sido dito. Não atender apaga a conversa: ela não aconteceu. */
    const m = document.getElementById('modal');
    const ficha = m && m.querySelector('#nav-ficha');
    const conv = !r.recusou && ficha && ficha.dataset.chamada === r.chamada.id && ficha.querySelector('.nav-conversa');
    if (conv){
      this.navEmLinha();
      conv.insertAdjacentHTML('beforeend', `<p class="nav-resposta">${this.esc(txt(r.esc.texto))}</p>`
        + this.narrar(r.esc.resultado || [], contato ? nome : null));
      const resp = ficha.querySelector('.nav-respostas');
      if (resp) resp.outerHTML = fim;
      this.navRolarPara(conv, conv.querySelector('.nav-resposta:last-of-type'));
    } else {
      this.navTela(contato, nome, r.recusou ? 'não atendida' : 'em linha', `
        <div class="nav-conversa narrativa">${r.recusou
          ? this.narrar(['O aparelho toca oito vezes e para.',
              'Você olha o nome na tela o tempo inteiro e não atende, o que é diferente de não ouvir.',
              'Não vai ligar de novo hoje.'])
          : `<p class="nav-resposta">${this.esc(txt(r.esc.texto))}</p>` + this.narrar(r.esc.resultado || [], contato ? nome : null)}</div>
        <div id="avisos-nav" class="avisos"></div>
        ${fim}`);
    }
    if (r.avisos && r.avisos.length) this.avisos(r.avisos, 'avisos-nav');
  },

  /* mensagens que chegam juntas (o aniversário): uma conversa só, no aparelho */
  navMensagens(titulo, falas, avisos){
    if (!Estado.temPokenav()) return;
    if (emLuta()) return;
    this.navTela(null, titulo, 'mensagens', `
      <div class="nav-conversa narrativa">${this.narrar(falas)}</div>
      <div id="avisos-nav" class="avisos"></div>
      <div class="nav-respostas">${this.navFim('Guardar o aparelho', 'Jogo.voltarDaLigacao()')}</div>`, true, svgIcone('convite'));
    if (avisos && avisos.length) this.avisos(avisos, 'avisos-nav');
  },

  /* recado de quem separou alguma coisa pra você (recados.js): chega no
     aparelho como mensagem, com o rosto de quem mandou e o lugar onde
     a pessoa vai estar */
  telaRecado(c){
    if (!c || !Estado.temPokenav()) return;
    /* chega no meio da luta: o aparelho espera ela acabar, como a chamada */
    if (emLuta()){ Jogo.chamadaAdiada = {recados:'recado', de:c.id}; return; }
    this.telaMensagem(c, Recados.textoDoRecado(c));
  },
  /* mensagem de alguém da agenda, no aparelho (o recado, o pedido que venceu) */
  telaMensagem(c, falas){
    if (!c || !Estado.temPokenav()) return;
    const nome = textoContato(c, 'nome');
    this.navTela(c, nome, 'mensagem', `
      <div class="nav-conversa narrativa">${this.narrar(falas || [], nome)}</div>
      <div id="avisos-nav" class="avisos"></div>
      <div class="nav-respostas">${this.navFim('Guardar o aparelho', 'Jogo.voltarDaLigacao()')}</div>`);
  },

  /* só o alto da tela: dinheiro, HP e relógio depois de uma ligação */
  atualizarTopo(){
    const t = document.querySelector('.topo');
    if (!t) return;
    const novo = this.el(this.topo());
    if (novo) t.replaceWith(novo);
  },

  /* Ligação que você faz: a conversa acontece dentro do próprio PokéNav,
     por cima do que estava na tela, e desligar volta pra ficha do
     contato. Nada do texto que você estava lendo se perde. */
  telaLigacao(c, falas, avisos){
    if (!c) return;
    const nome = textoContato(c,'nome');
    this.navTela(c, nome, 'em linha', `
      <div class="nav-conversa narrativa">${this.narrarMonologo(falas || [], nome)}</div>
      <div id="avisos-nav" class="avisos"></div>
      <div class="nav-respostas">${this.navFim('Desligar', `UI.modalNav('${c.id}')`, true)}</div>`);
    if (avisos && avisos.length) this.avisos(avisos, 'avisos-nav');
  },

  /* ========================================================
     POKÉNAV — a agenda de quem te atende
     Aparelho azul de tampa, tela de cristal. A agenda em ordem de
     nome, como a de um telefone (a casa fica em cima), com busca
     quando passa de oito; a ficha de quem você selecionou do lado,
     com uma linha por serviço: revanche, favor, missão, dar notícia.
     No celular é uma tela de cada vez: a agenda, e a ficha por cima
     dela com o caminho de volta (`vendo-ficha`).
     ======================================================== */
  navSel: null,
  navNovosAberto: false,

  /* a chave de ordem e de busca: sem artigo na frente e sem acento */
  navChave(t){
    return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/^(o|a|os|as|um|uma)\s+/i, '').toLowerCase();
  },

  modalNav(sel){
    if (!Estado.temPokenav()) return;
    if (typeof Recados !== 'undefined') Recados.conferirPerdidas();
    const escolheu = sel !== undefined;
    if (escolheu) this.navSel = sel;
    const nomeDe = c => textoContato(c, 'nome') || '';
    const agenda = Estado.contatosNaAgenda().slice().sort((a, b) =>
      a.id === 'casa' ? -1 : b.id === 'casa' ? 1 : this.navChave(nomeDe(a)).localeCompare(this.navChave(nomeDe(b)), 'pt-BR'));
    const novos = Estado.numerosDisponiveis();
    if (this.navSel && !agenda.some(c=>c.id===this.navSel)) this.navSel = null;
    if (!this.navSel && agenda.length) this.navSel = agenda[0].id;
    const muitos = agenda.length > 8;

    const linha = c => {
      const nome = nomeDe(c);
      const sub = [textoContato(c,'papel'), textoContato(c,'cidade')].filter(Boolean).join(' · ');
      /* missão ou pedido cumprido e ainda não contado: um ponto, como mensagem não lida */
      const pronta = (c.missao && Estado.faseDaMissao(c.id) === 'entregar') || (typeof Pedidos !== 'undefined' && Pedidos.temPronto(c.id));
      /* quem ligou e você não falou, e a mensagem por ler (recados.js) */
      const perdida = typeof Recados !== 'undefined' && Recados.temPerdida(c.id);
      const msg = typeof Recados !== 'undefined' && Recados.temMensagem(c.id);
      return `<button class="nav-contato${c.id===this.navSel?' sel':''}" data-busca="${this.esc(this.navChave(nome + ' ' + (textoContato(c,'cidade') || '')))}" onclick="UI.modalNav('${c.id}')">
        ${this.navRosto(c)}
        <span class="nav-linha-txt">
          <span class="nav-nome">${this.esc(nome)}</span>
          ${sub ? `<span class="nav-papel">${this.esc(sub)}</span>` : ''}
        </span>
        ${perdida ? `<span class="nav-marca-linha perdida" title="Chamada perdida">${svgIcone('telefone')}</span>` : ''}
        ${msg ? `<span class="nav-marca-linha msg" title="Mensagem nova">${svgIcone('convite')}</span>` : ''}
        ${pronta ? '<span class="nav-ponto" title="Tem o que contar"></span>' : ''}
      </button>`;
    };
    let lista = '', letra = null;
    for (const c of agenda){
      if (muitos){
        const l = c.id === 'casa' ? 'Casa' : (this.navChave(nomeDe(c)).charAt(0) || '#').toUpperCase();
        if (l !== letra){ letra = l; lista += `<div class="nav-letra">${this.esc(l)}</div>`; }
      }
      lista += linha(c);
    }

    /* número que te deram e você não gravou: um só vem pronto pra gravar;
       vários ficam numa faixa que abre */
    const novo = c => `<div class="nav-novo">
        ${this.navRosto(c)}
        <span class="nav-linha-txt">
          <span class="nav-nome">${this.esc(nomeDe(c))}</span>
          ${textoContato(c,'cidade') ? `<span class="nav-papel">${this.esc(textoContato(c,'cidade'))}</span>` : ''}
        </span>
        <button class="nav-gravar" onclick="UI.navGravar('${c.id}')">Gravar</button>
      </div>`;
    const pendentes = !novos.length ? '' : novos.length === 1 ? `
      <div class="nav-novos um">
        <div class="nav-novos-cab"><span class="nav-novos-conta">1</span>número que te deram e você não gravou</div>
        ${novo(novos[0])}
      </div>` : `
      <details class="nav-novos"${this.navNovosAberto ? ' open' : ''} ontoggle="UI.navNovosAberto = this.open">
        <summary class="nav-novos-cab"><span class="nav-novos-conta">${novos.length}</span>números que te deram e você não gravou<span class="nav-novos-ver" aria-hidden="true"></span></summary>
        <div class="nav-novos-lista">
          ${novos.map(novo).join('')}
          <button class="nav-gravar-todos" onclick="UI.navGravarTodos()">Gravar os ${novos.length}</button>
        </div>
      </details>`;

    this.modal('', this.abasMochila('nav') + `<div class="nav-tela">
      <div class="nav-topo">
        <span class="nav-antena"></span>
        <span class="nav-marca">Agenda</span>
        ${this.navBotaoSilencio()}
        <span class="nav-sinal">${agenda.length} contato${agenda.length===1?'':'s'}</span>
      </div>
      ${pendentes}
      <div class="nav-colunas">
        <div class="nav-lista">
          ${muitos ? `<label class="nav-busca">${svgIcone('vasculhar')}<input id="nav-busca" type="search" placeholder="Procurar na agenda" autocomplete="off" aria-label="Procurar na agenda" oninput="UI.navFiltrar(this.value)"></label>
          <p class="nav-busca-vazia" hidden>Ninguém com esse nome na agenda.</p>` : ''}
          ${agenda.length ? lista : '<div class="nav-vazio">Nenhum número ainda.</div>'}
        </div>
        <div class="nav-ficha" id="nav-ficha">${this.navFicha()}</div>
      </div>
    </div>`, false, 'nav');
    const caixa = document.querySelector('#modal .modal.nav');
    if (caixa && escolheu) caixa.classList.add('vendo-ficha');
  },

  /* a busca da agenda filtra na tela, sem redesenhar */
  navFiltrar(q){
    const caixa = document.querySelector('#modal .modal.nav');
    if (!caixa) return;
    const t = this.navChave(q).trim();
    const lista = caixa.querySelector('.nav-lista');
    lista.querySelectorAll('.nav-contato').forEach(b => { b.hidden = !!t && !b.dataset.busca.includes(t); });
    let cab = null, algum = false;
    const fecha = () => { if (cab) cab.hidden = !algum; };
    for (const el of lista.children){
      if (el.classList.contains('nav-letra')){ fecha(); cab = el; algum = false; }
      else if (el.classList.contains('nav-contato') && !el.hidden) algum = true;
    }
    fecha();
    const vazia = lista.querySelector('.nav-busca-vazia');
    if (vazia) vazia.hidden = !!lista.querySelector('.nav-contato:not([hidden])');
  },
  /* no celular, a ficha volta pra agenda */
  navVoltarLista(){
    const caixa = document.querySelector('#modal .modal.nav');
    if (caixa) caixa.classList.remove('vendo-ficha');
  },

  /* o número do capítulo como o jogador lê: "capítulo 8", ou o do caminho */
  navCapitulo(n){
    if (n == null) return '';
    const cap = (typeof CAPITULOS !== 'undefined') ? CAPITULOS.find(c => c.num === n) : null;
    /* as ilhas contam do 1 (numeroDoPosJogo) */
    const k = typeof numeroDoPosJogo === 'function' ? numeroDoPosJogo(cap) : 0;
    if (k > 0) return `capítulo ${k} das Ilhas Sevii`;
    if (Number.isInteger(n)) return `capítulo ${n}`;
    return cap && typeof numeroDoCapitulo === 'function' ? numeroDoCapitulo(cap) : `capítulo ${Math.floor(n)}`;
  },

  navFicha(){
    const c = this.navSel ? contatoPorId(this.navSel) : null;
    if (!c) return `<div class="nav-vazio">Selecione um contato.</div>`;
    const reg = Estado.nav().contatos[c.id] || {usos:{}};

    const ROTULO = {
      revanche:'Chamar para uma revanche',
      favor:(c.favor && (typeof c.favor.rotulo === 'function' ? c.favor.rotulo(Estado.dados) : c.favor.rotulo)) || 'Pedir um favor',
      missao:(() => {
        const f = Estado.faseDaMissao(c.id);
        if (f === 'entregar') return (c.missao && c.missao.rotuloEntrega) || 'Ligar e dizer que está feito';
        if (f === 'fazendo')  return (c.missao && c.missao.rotulo) || 'Perguntar se precisa de alguma coisa';
        if (f === 'feita')    return 'Já resolvido';
        return (c.missao && c.missao.rotulo) || 'Perguntar se precisa de alguma coisa';
      })(),
      prova:(c.prova && c.prova.rotulo) || 'Dar notícia'
    };
    /* o desenho de cada serviço, na pastilha da cor dele */
    const ICONE = {revanche:['revanche'], favor:['doar'], missao:['bandeira', '--ac:#4fc3f7'], prova:['conversar']};
    const acoes = (c.oferece||[]).map(serv => {
      const r = emLuta() ? {ok:false, motivo:'No meio da luta não dá pra ligar.'} : Estado.podeLigar(c.id, serv);
      const [ic, est] = ICONE[serv] || ['telefone'];
      const pronta = r.ok && serv === 'missao' && r.fase === 'entregar';
      return `<button class="nav-acao${pronta ? ' pronta' : ''}" ${r.ok ? `onclick="UI.navLigar('${c.id}','${serv}')"` : 'disabled'}>
        ${svgIcone(ic, '', est)}
        <span class="na-rot">${this.esc(ROTULO[serv]||serv)}${r.ok ? '' : `<small class="na-trava">${this.esc(r.motivo)}</small>`}</span>
      </button>`;
    }).join('') + (typeof Pedidos !== 'undefined' ? Pedidos.linhasDaFicha(c) : []).map(l =>
      /* o pedido que a pessoa fez quando ligou (pedidos.js): contar, e largar */
      `<button class="nav-acao${l.pronta ? ' pronta' : ''}" ${l.ok ? `onclick="UI.navLigarPedido('${c.id}','${l.acao}')"` : 'disabled'}>
        ${l.acao === 'contar' ? svgIcone('bandeira', '', '--ac:#4fc3f7') : svgIcone('alerta', '', '--ac:#e57373')}
        <span class="na-rot">${this.esc(l.rot)}${l.ok || !l.motivo ? '' : `<small class="na-trava">${this.esc(l.motivo)}</small>`}</span>
      </button>`).join('');

    /* a mensagem por ler e a chamada perdida (recados.js), em cima de tudo */
    const recados = (typeof Recados !== 'undefined' ? Recados.linhasDaFicha(c) : []).map(l =>
      `<button class="nav-acao${l.acao === 'retornar' ? ' retornar' : ' ler'}" ${l.ok ? `onclick="UI.navRecado('${c.id}','${l.acao}')"` : 'disabled'}>
        ${l.acao === 'retornar' ? svgIcone('telefone', '', '--ac:#e57373') : svgIcone('convite', '', '--ac:#4fc3f7')}
        <span class="na-rot">${this.esc(l.rot)}<small class="na-nota">${this.esc(l.ok || !l.motivo ? l.nota : l.motivo)}</small></span>
      </button>`).join('');
    /* a ligação que você faz à toa (recados.js), embaixo de tudo */
    const lc = typeof Recados !== 'undefined' ? Recados.linhaDeConversa(c) : null;
    const conversa = lc ? `<button class="nav-acao conversar" ${lc.ok ? `onclick="UI.navConversar('${c.id}')"` : 'disabled'}>
        ${svgIcone('conversar', '', '--ac:#81c784')}
        <span class="na-rot">${this.esc(lc.rot)}${lc.ok ? '' : `<small class="na-trava">${this.esc(lc.motivo)}</small>`}</span>
      </button>` : '';
    const SERVICO = {revanche:'revanche', favor:'favor', missao:'missão', prova:'notícia', pedido:'pedido', retorno:'retorno', conversa:'conversa'};
    const hist = (Estado.nav().ligacoes||[]).filter(l => l.id === c.id).slice(-3).reverse();
    const papel = textoContato(c,'papel');
    const meta = [textoContato(c,'cidade'), reg.desdeCap >= 1 ? `na agenda desde o ${this.navCapitulo(reg.desdeCap)}` : ''].filter(Boolean);

    return `
      <button class="nav-volta" onclick="UI.navVoltarLista()">Agenda</button>
      <div class="nav-ficha-cab">
        ${this.navRosto(c, true)}
        <span>
          <span class="nav-ficha-nome">${this.esc(textoContato(c,'nome'))}</span>
          ${papel ? `<span class="nav-ficha-papel">${this.esc(papel)}</span>` : ''}
          ${meta.length ? `<span class="nav-ficha-meta">${this.esc(meta.join(' · '))}</span>` : ''}
        </span>
      </div>
      <div class="nav-titulo">Ligar</div>
      <div class="nav-acoes">${recados + acoes + conversa || '<span class="nav-nota">Nada a pedir agora.</span>'}</div>
      ${hist.length ? `<div class="nav-titulo">Últimas ligações</div>
      <div class="nav-hist">${hist.map(l =>
        `<span>${this.esc(this.navCapitulo(l.cap))} · ${this.esc(SERVICO[l.servico] || l.servico)}</span>`).join('')}</div>` : ''}`;
  },

  /* o rosto de quem está na agenda, quando o jogo tem um; sem rosto,
     a inicial do nome na bolinha colorida */
  navRosto(c, grande){
    const nome = textoContato(c, 'nome') || '?';
    /* a casa pelo parentesco, como no balão: nunca o rosto de quem tem o mesmo nome */
    const r = c.id === 'casa' && typeof retratoDaCasa === 'function' ? retratoDaCasa()
      : (typeof retratoDe === 'function') ? (retratoDe(nome) || retratoDe(c.nome && typeof c.nome === 'string' ? c.nome : '')
        /* e pelo rótulo com que a pessoa fala, como o balão (a secretaria do Planalto) */
        || (c.falaComo ? retratoDe(c.falaComo) : null)) : null;
    const cls = `nav-inicial${grande ? ' grande' : ''} ${c.tipo === 'treinador' ? 'treinador' : 'figura'}`;
    /* a inicial é a do nome, não a do artigo: "O menino do balde" é M */
    const ini = this.esc((this.navChave(nome).charAt(0) || '?').toUpperCase());
    return r
      ? `<span class="${cls} com-rosto"><img src="${r}" alt="" onerror="this.parentNode.classList.remove('com-rosto');this.replaceWith(document.createTextNode('${ini}'))"></span>`
      : `<span class="${cls}">${ini}</span>`;
  },

  /* gravar um número: a agenda continua na tela, com a faixa como estava */
  navGravar(id){
    Estado.registrarNumero(id);
    Estado.salvar('auto');
    this.modalNav(id);
    this.navVoltarLista();
  },
  navGravarTodos(){
    Estado.numerosDisponiveis().forEach(c => Estado.registrarNumero(c.id));
    Estado.salvar('auto');
    this.navNovosAberto = false;
    this.modalNav();
  },
  navLigar(id, servico){
    this.fecharModal(true);
    Jogo.ligarPara(id, servico);
  },
  navLigarPedido(id, acao){
    this.fecharModal(true);
    Pedidos.ligar(id, acao);
  },
  /* ligar só pra conversar (recados.js) */
  navConversar(id){
    this.fecharModal(true);
    Recados.conversar(id);
  },
  /* ler a mensagem que chegou no silencioso, retornar a chamada perdida */
  navRecado(id, acao){
    this.fecharModal(true);
    if (acao === 'ler') Recados.ler(id);
    else Recados.retornar(id);
  },
  /* o silencioso: o sino na barra da agenda, que muda no lugar */
  navBotaoSilencio(){
    const on = typeof Recados !== 'undefined' && Recados.silencioso();
    return `<button class="nav-silencio${on ? ' on' : ''}" aria-pressed="${on}" onclick="UI.navSilencio()" title="${on ? 'O aparelho não toca' : 'O aparelho toca'}">${
      svgIcone(on ? 'sino_mudo' : 'sino')}<span>${on ? 'Silencioso' : 'Som'}</span></button>`;
  },
  navSilencio(){
    if (typeof Recados === 'undefined') return;
    Recados.alternarSilencio();
    const b = document.querySelector('#modal .nav-silencio');
    if (b) b.outerHTML = this.navBotaoSilencio();
    Recados.pintarNotificacao();
  },

  /* ========================================================
     PC — o terminal do Centro Pokémon
     Carcaça bege, tela verde de fósforo. Cinto de seis à
     esquerda, caixa à direita, ficha do selecionado embaixo.
     ======================================================== */
  pcSel: null,

  modalPC(sel){
    /* ligar o PC: o bipe só na entrada, não a cada clique dentro dele */
    if (sel === undefined && typeof Som !== 'undefined') Som.efeito('pc');
    const d = Estado.dados;
    if (sel !== undefined) this.pcSel = sel;
    /* o selecionado pode ter mudado de lado ou saído do jogo */
    const existe = u => d.time.some(p=>p.uid===u) || d.pc.some(p=>p.uid===u);
    if (this.pcSel && !existe(this.pcSel)) this.pcSel = null;
    if (!this.pcSel) this.pcSel = (d.time[0] && d.time[0].uid) || (d.pc[0] && d.pc[0].uid) || null;

    const slot = (p, onde) => {
      if (!p) return `<div class="pc-slot vazio" aria-hidden="true"><span class="pc-vazio">—</span></div>`;
      const selecionado = p.uid === this.pcSel ? ' sel' : '';
      const ruim = p.morto ? ' morto' : (p.hp <= 0 ? ' caido' : '');
      const pct = p.hpMax ? Math.max(0, Math.round(p.hp / p.hpMax * 100)) : 0;
      return `<button class="pc-slot${selecionado}${ruim}" onclick="UI.modalPC('${p.uid}')" title="${this.esc(nomeExib(p))}"${selecionado ? ' aria-current="true"' : ''}>
        <span class="pc-icone">${imgSprite(p, 'icone')}</span>
        <span class="pc-nome">${this.esc(nomeExib(p))}${this.shi(p)}</span>
        <span class="pc-nv">Nv ${p.nivel}</span>
        <span class="pc-barra"><i style="width:${pct}%"></i></span>
      </button>`;
    };

    const cinto = Array.from({length:6}, (_, i) => slot(d.time[i], 'time')).join('');
    const caixa = d.pc.length
      ? d.pc.map(p => slot(p, 'pc')).join('')
      : `<div class="pc-caixa-vazia">A caixa está vazia.<br><span>Tudo o que passar de seis aparece aqui.</span></div>`;

    /* o PC é do saguão do Centro: o topo é o caminho de volta pro balcão */
    const temCentro = typeof Exploracao !== 'undefined' && Exploracao.temCentro(Mundo.atual());
    const corpo = this.barraDoCentro('PC do saguão', 'pc', temCentro) + `
      <div class="pc-tela">
        <div class="pc-topo">
          <span class="pc-led"></span>
          <span class="pc-marca">SISTEMA DE ARMAZENAMENTO</span>
          <span class="pc-versao">v3.1</span>
        </div>
        <div class="pc-colunas">
          <div class="pc-lado">
            <div class="pc-titulo">Cinto <span>${d.time.length}/6</span></div>
            <div class="pc-grade cinto">${cinto}</div>
          </div>
          <div class="pc-lado">
            <div class="pc-titulo">Caixa <span>${d.pc.length} guardado${d.pc.length===1?'':'s'}</span></div>
            <div class="pc-grade caixa">${caixa}</div>
          </div>
        </div>
        <div class="pc-ficha" id="pc-ficha">${this.pcFicha()}</div>
      </div>`;

    /* Dentro do PC (tocar num, guardar, levar) só a tela se redesenha:
       a janela não entra de novo, e a rolagem dela e a da caixa ficam
       onde estavam. No celular a ficha mora embaixo das duas listas,
       então o toque rola só o que falta pra ela aparecer inteira. */
    const aberto = sel !== undefined && document.querySelector('#modal .modal.pc');
    if (!aberto) return this.modal('', corpo, false, 'pc');
    const foco = document.activeElement;
    const doBotao = !!(foco && foco.classList && foco.classList.contains('pc-bt'));
    const caixaAntes = aberto.querySelector('.pc-grade.caixa');
    const rolagemDaCaixa = caixaAntes ? caixaAntes.scrollTop : 0;
    aberto.querySelector('.modal-corpo').innerHTML = corpo;
    const caixaAgora = aberto.querySelector('.pc-grade.caixa');
    if (caixaAgora) caixaAgora.scrollTop = rolagemDaCaixa;
    /* o foco volta pra onde a mão estava: o botão, ou o selecionado */
    const alvo = doBotao ? aberto.querySelector('.pc-bt.principal:not(:disabled)') || aberto.querySelector('.pc-bt:not(.principal)')
      : aberto.querySelector('.pc-slot.sel');
    if (alvo) alvo.focus({preventScroll:true});
    const ficha = document.getElementById('pc-ficha');
    const falta = ficha.getBoundingClientRect().bottom - Math.min(aberto.getBoundingClientRect().bottom, innerHeight);
    if (falta > 0) aberto.scrollBy({top:falta + 10, behavior:Efeitos.reduzido() ? 'auto' : 'smooth'});
  },

  /* PC e mapa da parede moram no Centro: aberto um deles, o topo é o
     caminho de volta pro balcão, como a mochila nos aparelhos. Sem
     Centro no lugar, a barra só diz o que está aberto. */
  barraDoCentro(nome, icone, volta){
    return `<nav class="volta-mochila volta-centro" aria-label="${this.esc(nome)}">
      ${volta ? `<button class="aba-volta" onclick="Cidade.centro()">${svgIcone('centro')}<span>Centro</span></button>` : ''}
      <span class="aparelho-aberto">${svgIcone(icone)}<span>${this.esc(nome)}</span></span>
    </nav>`;
  },

  pcFicha(){
    const d = Estado.dados;
    const p = d.time.find(x => x.uid === this.pcSel) || d.pc.find(x => x.uid === this.pcSel);
    if (!p) return `<div class="pc-nada">Nenhum Pokémon no sistema. Nem no cinto, nem na caixa.</div>`;
    const noTime = d.time.some(x => x.uid === p.uid);
    const esp = DEX[p.dex] || {};
    const pct = p.hpMax ? Math.max(0, Math.round(p.hp / p.hpMax * 100)) : 0;
    const moral = Math.max(0, Math.min(100, p.moral == null ? 50 : p.moral));
    /* a moral do Mewtwo que não te aceitou não aparece (js/story/mewtwo.js) */
    const moralOculta = typeof Mewtwo !== 'undefined' && Mewtwo.escondeMoral(p);

    /* o botão diz por que não dá, quando não dá */
    let acao, rotulo, icone, trava = null;
    if (noTime){
      acao = `UI.pcGuardar('${p.uid}')`; rotulo = 'Guardar na caixa'; icone = 'pc';
      if (!p.morto && d.time.filter(x=>!x.morto).length <= 1)
        trava = 'É o único que você tem em pé. Ninguém anda por Kanto de cinto vazio.';
    } else {
      acao = `UI.pcTirar('${p.uid}')`; rotulo = 'Levar no cinto'; icone = 'bola';
      if (d.time.length >= 6) trava = 'O cinto já tem seis. Guarde um antes de tirar outro.';
    }

    const tipos = (esp.tipos||[]).map(t =>
      `<span class="tipo-tag" style="background:${COR_TIPO[t]||'#555'}">${this.esc(t)}</span>`).join('');
    /* cada golpe com a faixa da cor do tipo, como o botão de golpe da luta */
    const golpes = (p.golpes || []).map(g => {
      const G = GOLPES[g.nome] || {};
      return `<span class="pc-golpe" style="--tc:${COR_TIPO[G.t] || '#8a8f99'}">${this.esc(g.nome)}</span>`;
    }).join('') || '<span class="pc-golpe">—</span>';

    return `
      <div class="pc-arte">${imgSprite(p, 'frente')}</div>
      <div class="pc-dados">
        <div class="pc-cab">
          <span class="pc-ficha-nome">${this.esc(nomeExib(p))}${this.shi(p)}</span>
          <span class="pc-ficha-nv">Nv ${p.nivel}</span>
          ${p.morto ? '<span class="pc-tag morto">morto</span>' :
            p.hp <= 0 ? `<span class="pc-tag caido">desmaiad${pron(p).o}</span>` : ''}
        </div>
        <div class="pc-tipos">${tipos}${p.naturezaVista ? `<span class="pc-nat">${this.esc(p.natureza)}</span>` : '<span class="pc-nat fraca">temperamento ainda não lido</span>'}</div>
        <div class="pc-medida"><span class="rot">HP</span>
          <span class="pc-barra grossa"><i style="width:${pct}%"></i></span>
          <span class="num mono">${p.hp}/${p.hpMax}</span></div>
        <div class="pc-medida"><span class="rot">Moral</span>
          <span class="pc-barra grossa moral"><i style="width:${moralOculta ? 0 : moral}%"></i></span>
          <span class="num mono">${moralOculta ? '?' : moral}</span></div>
        <div class="pc-sec">Golpes</div>
        <div class="pc-golpes">${golpes}</div>
        ${(() => { const l = (typeof linhaDeAfinidade === 'function') ? linhaDeAfinidade(p) : null;
            return l ? `<div class="pc-afinidade">${this.esc(l)}</div>` : ''; })()}
        ${p.historia ? `<div class="pc-historia">${this.esc(p.historia)}</div>` : ''}
      </div>
      <div class="pc-acao">
        <button class="pc-bt principal" ${trava ? 'disabled' : `onclick="${acao}"`}>${svgIcone(icone)}<span>${rotulo}</span></button>
        <button class="pc-bt" onclick="UI.pcVerFicha('${p.uid}')">${svgIcone('olho')}<span>Ver ficha</span></button>
        ${trava ? `<span class="pc-trava">${this.esc(trava)}</span>` : ''}
      </div>`;
  },

  /* a ficha inteira (Sumário), e o Voltar dela volta pro PC */
  pcVerFicha(uid){ this.sumario(uid, undefined, 'pc'); },

  pcGuardar(uid){
    const r = Estado.depositar(uid);
    if (!r.ok) return this.pcAviso(r.motivo);
    Estado.salvar('auto');
    this.modalPC(uid);
  },
  pcTirar(uid){
    const r = Estado.retirar(uid);
    if (!r.ok) return this.pcAviso(r.motivo);
    Estado.salvar('auto');
    this.modalPC(uid);
  },
  pcAviso(motivo){
    const f = document.getElementById('pc-ficha');
    if (!f) return;
    const velho = f.querySelector('.pc-erro');
    if (velho) velho.remove();
    f.appendChild(this.el(`<div class="pc-erro">${this.esc(motivo)}</div>`));
  },

  /* Qual Pokébola: um cartão por bola, a bola da arena em tamanho
     grande, quantas você tem e o selo dela em dados (a Master fecha sem
     rolar). O selo é da bola, não do alvo: a conta com o Pokémon do
     outro lado só sai no log, depois do arremesso. */
  menuBolas(){
    if (Batalha.ativo && Batalha.tipo === 'treinador')
      return this.modal('Pokébolas', '<p class="nada">Não se joga Pokébola no Pokémon de outro treinador.</p>');
    const ORDEM = ['Poké Ball', 'Great Ball', 'Ultra Ball', 'Master Ball'];
    const pos = n => { const i = ORDEM.indexOf(n); return i < 0 ? 99 : i; };
    const bolas = Object.keys(Estado.dados.itens)
      .filter(n => (ITENS_INFO[n]||{}).tipo === 'bola' && Estado.contaItem(n) > 0)
      .sort((x, y) => pos(x) - pos(y));
    if (!bolas.length) return this.modal('Mochila', '<p class="nada">Você não tem nenhuma Pokébola.</p>');
    const COR = {'Poké Ball':'#e5484d', 'Great Ball':'#3b82f6', 'Ultra Ball':'#e8b923', 'Master Ball':'#9b59d0', 'Safari Ball':'#5aa35a'};
    this.modal('Qual Pokébola?', `<div class="bolas-menu">${bolas.map(n => {
      const selo = n === 'Master Ball' ? 0 : (SELO_DA_BOLA[n] || SELO_DA_BOLA['Poké Ball']);
      const dados = selo
        ? `<span class="bola-dados" aria-hidden="true">${'<i></i>'.repeat(selo)}</span><b>${selo}d6</b>`
        : `<span class="bola-sem">${svgIcone('brilho')}</span><b>fecha sem rolar</b>`;
      const nm = n.replace(/'/g, "\\'");
      return `<button class="bola-cartao" style="--bola:${COR[n] || '#e5484d'}" onclick="UI.fecharModal();Jogo.acaoBatalha({tipo:'bola',nome:'${nm}'})">
        <span class="bola-arte"><img src="${spriteDaBola(n)}" alt=""></span>
        <span class="bola-info">
          <span class="bola-nome">${this.esc(n)}</span>
          <span class="bola-selo">${dados}</span>
        </span>
        <span class="bola-qtd">×${Estado.contaItem(n)}</span>
      </button>`;
    }).join('')}</div>`, false, 'bolas');
  },

  menuItens(){
    const itens = Object.keys(Estado.dados.itens).filter(n => usavelEmBatalha(n));
    if (!itens.length) return this.modal('Mochila', '<p class="nada">Mochila vazia.</p>');
    this.modal('Usar em quem?', itens.map(n => {
      const info = ITENS_INFO[n];
      if (info.tipo === 'curaJogador')
        return `<button class="escolha com-item" onclick="UI.fecharModal();Jogo.acaoBatalha({tipo:'item',nome:'${n}'})">${imgItem(n)}${this.esc(n)} ×${Estado.contaItem(n)} — em você</button>`;
      return Estado.dados.time.filter(p=>!p.morto).map(p =>
        `<button class="escolha com-item" onclick="UI.fecharModal();Jogo.acaoBatalha({tipo:'item',nome:'${n}',alvoUid:'${p.uid}'})">
          ${imgItem(n)}${this.esc(n)} ×${Estado.contaItem(n)} → ${this.esc(nomeExib(p))} (${p.hp}/${p.hpMax})</button>`).join('');
    }).join(''));
  },

  /* Na luta, o time é o mesmo da tela do time, na mesma ordem: quem está
     brigando aparece marcado, quem caiu aparece caído, e tocar em quem
     está em pé é trocar. */
  listaDeTroca(podem){
    const d = Estado.dados;
    const atual = Batalha.aliado ? Batalha.aliado.uid : null;
    return `<div class="time-lista">${d.time.map(p => {
      const naLuta = p.uid === atual && estaVivo(p);
      const pode = podem.includes(p.uid);
      return this.linhaTime(p, `UI.fecharModal();Jogo.acaoBatalha({tipo:'trocar',uid:'${p.uid}'})`,
        naLuta ? 'na luta' : '', !pode);
    }).join('')}</div>`;
  },
  menuTroca(){
    const outros = Estado.dados.time.filter(p => estaVivo(p) && p.uid !== Batalha.aliado.uid);
    this.modal('Seu time', this.listaDeTroca(outros.map(p => p.uid)) +
      (outros.length ? '' : '<p class="nada">Não tem mais ninguém em pé.</p>'));
  },

  trocaObrigatoria(uids){
    this.modal('Quem entra agora?', this.listaDeTroca(uids), true);
  },

  /* ========================================================
     FIM DE CAPÍTULO — distribuição de pontos
     ======================================================== */
  telaFimCapitulo(avisosMundo){
    this.limpar();
    this.add(this.topo());
    const cap = Historia.capAtual;
    const j = Estado.j;
    const linhas = STATUS_DO_TREINADOR.map(([k]) => this.statusDoTreinador(k, true)).join('');

    this.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">Encerramento</div>
        <div class="tit">${this.esc(cap.titulo)}</div>
        <div class="loc">${this.esc(txt(cap.cenas[Estado.dados.cena].resumo) || '')}</div>
      </div>
      <div id="avisos" class="avisos"></div>
      <h3>Pontos de progressão</h3>
      <p class="sussurro">Você tem <b id="pts">${j.pontos}</b> <span id="pts-p">${j.pontos === 1 ? 'ponto' : 'pontos'}</span>. Máximo de +1 por status neste capítulo.</p>
      <div id="status-lista" class="fs-tabela">${linhas}</div>
      <div id="escolhas" class="escolhas" style="margin-top:22px">
        <button class="escolha" id="btn-seguir" onclick="Jogo.voltarAoMundo()">Voltar para a estrada</button>
      </div>
    </div>`);
    if (avisosMundo && avisosMundo.length) this.avisos(avisosMundo.map(t => ({tipo:'mundo', texto:t})));
    this.atualizarPontos();
    this.rolarTopo();
  },

  atualizarPontos(){
    const j = Estado.j;
    const p = document.getElementById('pts');
    if (p) p.textContent = j.pontos;
    const pp = document.getElementById('pts-p');
    if (pp) pp.textContent = j.pontos === 1 ? 'ponto' : 'pontos';
    Object.keys(j.status).forEach(k => {
      const b = document.getElementById('up-'+k);
      if (b) b.disabled = j.pontos <= 0 || j.status[k] >= 10 || (Jogo.subidosNoCap||[]).includes(k);
    });
  },

  /* ========================================================
     VIAGEM — a estrada entre um capítulo e o outro
     ======================================================== */
  /* ========================================================
     GINÁSIOS
     ======================================================== */
  telaResultadoGinasio(g, venceu, avisos){
    this.limpar();
    this.add(this.topo());
    let falas = (venceu ? g.vitoria : g.derrota)(Estado.dados).filter(Boolean);
    /* a primeira fala já saiu no log da batalha, como frase de derrota */
    if (Jogo.citacaoMostrada){ falas = falas.slice(1); Jogo.citacaoMostrada = false; }
    this.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">Ginásio de ${this.esc(g.cidade)}</div>
        <div class="tit">${venceu ? this.esc(g.insignia) : 'Derrota'}</div>
        <div class="loc">Líder ${this.esc(g.lider)} · tipo ${this.esc(g.tipo)}</div>
      </div>
      <div class="narrativa">${this.narrarMonologo(falas, g.lider)}</div>
      <div id="avisos" class="avisos"></div>
      <div id="escolhas" class="escolhas" style="margin-top:20px">
        ${!venceu && Exploracao.temCentro(Mundo.atual()) ? `<button class="escolha" onclick="Jogo.hubCentro()">Passar no Centro e tentar de novo</button>` : ''}
        <button class="escolha" onclick="Jogo.voltarDosGinasios()">Continuar a jornada</button>
      </div>
    </div>`);
    if (avisos && avisos.length) this.avisos(avisos);
    this.rolarTopo();
  },

  /* ========================================================
     O RIVAL
     ======================================================== */
  telaRival(avisos){
    const enc = Jogo.encontroRival || {tipo:'teo'};
    if (enc.tipo === 'extra') return this.telaRivalExtra(enc.id, avisos);

    this.limpar();
    this.add(this.topo());
    const r = rival();
    const arco = arcoRival();
    const cor = {parceiro:'var(--bom)', rival:'var(--destaque)', ressentido:'var(--ruim)',
                 perseguidor:'var(--perigo)', quebrado:'var(--texto-fraco)'}[arco];

    this.add(`<div class="painel">
      <div class="cap-cabecalho" style="border-left-color:${cor}">
        <div class="num">Na estrada</div>
        <div class="tit">${this.esc(r.nome)}</div>
        <div class="loc">${this.esc((LOCAIS[Mundo.id()] || {}).nome || 'Kanto')}</div>
      </div>
      <div class="narrativa">${this.narrarMonologo(falaRival(), r.nome)}</div>
      <div id="avisos" class="avisos"></div>
      <div id="escolhas" class="escolhas" style="margin-top:20px">
        <button class="escolha" onclick="Jogo.lutarRival()">Lutar.</button>
        <button class="escolha" onclick="Jogo.evitarRival()">Passar por ele sem parar.</button>
        ${Exploracao.temCentro(Mundo.atual()) ? `<button class="escolha" onclick="Jogo.hubCentro('rival')">Passar no Centro antes.</button>` : ''}
      </div>
    </div>`);
    if (avisos && avisos.length) this.avisos(avisos);
    this.rolarTopo();
  },

  /* Os rivais que você conquistou pelo caminho */
  telaRivalExtra(id, avisos){
    this.limpar();
    this.add(this.topo());
    const R = defRival(id);
    const cor = R.cor || 'var(--destaque)';

    this.add(`<div class="painel">
      <div class="cap-cabecalho" style="border-left-color:${cor}">
        <div class="num">Na estrada</div>
        <div class="tit">${this.esc(R.nome)}</div>
        <div class="loc">${this.esc((LOCAIS[Mundo.id()] || {}).nome || 'Kanto')}</div>
      </div>
      <div class="narrativa">${this.narrarMonologo(falaRivalExtra(R), R.nome)}</div>
      <div id="avisos" class="avisos"></div>
      <div id="escolhas" class="escolhas" style="margin-top:20px">
        <button class="escolha" onclick="Jogo.lutarRival()">Lutar.</button>
        <button class="escolha" onclick="Jogo.evitarRival()">Passar por ${proRival(R)} sem parar.</button>
        ${Exploracao.temCentro(Mundo.atual()) ? `<button class="escolha" onclick="Jogo.hubCentro('rival')">Passar no Centro antes.</button>` : ''}
      </div>
    </div>`);
    if (avisos && avisos.length) this.avisos(avisos);
    this.rolarTopo();
  },

  telaResultadoRival(venceu, avisos, idExtra, falasProntas){
    this.limpar();
    this.add(this.topo());
    const extra = idExtra ? defRival(idExtra) : null;
    const nome = extra ? extra.nome : rival().nome;
    /* quem chama calcula as falas antes do placar mudar */
    const falas = falasProntas || (extra
      ? (venceu ? falaVitoriaRivalExtra(extra) : falaDerrotaRivalExtra(extra))
      : (venceu ? falaVitoriaRival() : falaDerrotaRival()));
    this.add(`<div class="painel">
      <div class="cap-cabecalho"${extra ? ` style="border-left-color:${extra.cor || 'var(--destaque)'}"` : ''}>
        <div class="num">${venceu ? 'Você venceu' : (extra && extra.f ? 'Ela venceu' : 'Ele venceu')}</div>
        <div class="tit">${this.esc(nome)}</div>
        <div class="loc">${this.esc((LOCAIS[Mundo.id()] || {}).nome || 'Kanto')}</div>
      </div>
      <div class="narrativa">${this.narrarMonologo(falas, nome)}</div>
      <div id="avisos" class="avisos"></div>
      <div id="escolhas" class="escolhas" style="margin-top:20px">
        <button class="escolha" onclick="Jogo.seguirDepoisDoRival()">Seguir viagem.</button>
      </div>
    </div>`);
    if (avisos && avisos.length) this.avisos(avisos);
    this.rolarTopo();
  },

  /* ========================================================
     LIGA — Elite 4, Campeão e Torneio
     ======================================================== */
  telaLiga(){
    this.limpar();
    this.add(this.topo());
    const d = Estado.dados;
    const e4 = statusElite4(), tor = statusTorneio();
    const campeao = !!d.flags.campeao_de_kanto;
    /* Quem são os quatro é coisa que você descobre chegando lá, ou
       ouvindo da Conselheira no capítulo 21. Com o cinto vazio, o
       Planalto Indigo é só um nome e quatro portas. */
    const nInsig = d.insignias.filter(i => i !== 'Título de Campeão').length;
    const sabeQuemSao = !!d.flags.sabe_da_elite || nInsig >= 8 || campeao;
    const din = v => `${v.toLocaleString('pt-BR')} ₽`;

    /* As quatro portas do corredor, cada uma com a placa de bronze do
       nome que está nela desde sempre. Quem senta atrás só aparece pra
       quem já sabe; a porta que você já atravessou ganha o carimbo.
       Titular que a visita trouxe de volta senta na própria porta
       (Titulares.membro) e ganha a etiqueta de quem voltou. */
    /* a sua porta (defesa.js): a placa com o seu nome, e quem senta é você */
    const minha = typeof Defesa !== 'undefined' ? Defesa.minhaPorta(d) : null;
    const portas = ELITE4.map((_, i) => Titulares.membro(i)).map((m, i) => {
      if (i === minha){
        const euNaPorta = retratoDoJogador(d);
        return `<div class="liga-porta sua">
          <span class="lp-ordem">${i + 1}ª porta</span>
          <span class="lp-placa">${this.esc(String(d.jogador.nome || 'Você').toUpperCase())}</span>
          <span class="lp-rosto">${euNaPorta ? `<img src="${euNaPorta}" alt="" onerror="this.remove()">` : '<b aria-hidden="true">★</b>'}</span>
          <span class="lp-quem">Você</span>
          <span class="lp-cadeira">a sua porta</span>
        </div>`;
      }
      const passou = campeao || !!d.flags['elite_passou_' + m.id];
      const rosto = sabeQuemSao && typeof retratoDe === 'function' ? retratoDe(m.nome) : null;
      const outro = m.titular && m.titular !== m.nome;
      const voltou = !!TITULARES[m.id];
      const tipo = m.tipo === 'variado' ? '<span class="tipo-tag lp-variado">variado</span>' : this.tipoTag(m.tipo);
      return `<div class="liga-porta${passou ? ' passou' : ''}${sabeQuemSao ? '' : ' fechada'}">
        <span class="lp-ordem">${m.ordem}ª porta</span>
        <span class="lp-placa">${this.esc(String(m.titular || m.nome).toUpperCase())}</span>
        <span class="lp-rosto">${rosto ? `<img src="${rosto}" alt="" onerror="this.remove()">` : '<b aria-hidden="true">?</b>'}</span>
        ${sabeQuemSao ? `<span class="lp-quem">${this.esc(m.nome)}</span>
          <span class="lp-info">${tipo}<span class="lp-nv">Nv ${Dificuldade.nivel(m.nivelBase)}–${Dificuldade.nivel(m.nivelBase + m.especies.length + 1)}</span></span>
          ${outro ? `<span class="lp-cadeira">na cadeira de ${this.esc(m.titular)}</span>` : voltou ? '<span class="lp-cadeira">de volta à porta</span>' : ''}`
          : '<span class="lp-quem lp-fraco">Quem senta aqui?</span>'}
        ${passou ? `<span class="lp-selo">${campeao ? 'Vencida' : 'Você já passou'}</span>` : ''}
      </div>`;
    }).join('');
    const eu = campeao ? retratoDoJogador(d) : null;
    const salao = `<div class="liga-salao${campeao ? ' seu' : ''}">
      <span class="ls-rosto">${eu ? `<img src="${eu}" alt="" onerror="this.remove()">` : `<b aria-hidden="true">${campeao ? '★' : '?'}</b>`}</span>
      <span class="ls-corpo">
        <span class="ls-placa">Salão do Campeão</span>
        <span class="ls-quem">${campeao ? this.esc('{Campeão|Campeã} de Kanto: você') : 'A cadeira está vaga'}</span>
      </span>
      ${campeao ? svgIcone('liga', 'ls-estrela') : ''}
    </div>`;

    /* os prêmios, um por etiqueta */
    const premios = (lista, extra) => `<div class="liga-premios">${lista.map(r =>
      `<span class="lpr"><small>${this.esc(r.rodada)}</small><b>${din(r.dinheiro)}</b></span>`).join('')}${extra || ''}</div>`;
    const torneio = `<div class="liga-evento torneio">
        <p class="sussurro">Dezesseis inscritos, sorteados na hora, todo dia à uma da tarde: oitavas, quartas, semifinal e final. Qualquer um entra: gente de Kanto inteira, e quem já cruzou com você na estrada.</p>
        ${premios(PREMIO_TORNEIO, `<span class="lpr"><small>Adversários</small><b>Nv ${Dificuldade.nivel(nivelDoTorneio(0))}–${Dificuldade.nivel(nivelDoTorneio(PREMIO_TORNEIO.length - 1))}</b></span>`)}
        ${d.torneiosVencidos ? `<span class="liga-titulos">${svgIcone('torneio')}${this.esc(d.torneiosVencidos + '× {campeão|campeã}')}</span>` : ''}
      </div>`;
    const co = campeao ? statusConferencia() : null;
    const conferencia = campeao ? `<h3 class="sec sec-conf">Conferência do Planalto Indigo</h3>
      <div class="liga-evento conf">
        <p class="sussurro">Aos sábados, à uma da tarde. Dezesseis na chave, times inteiros, e ninguém do outro lado com menos estrada que você.</p>
        ${premios(PREMIO_CONFERENCIA)}
        ${d.conferenciasVencidas ? `<span class="liga-titulos">${svgIcone('liga')}${this.esc(d.conferenciasVencidas + '× {campeão|campeã}')}</span>` : ''}
      </div>` : '';

    /* o que dá pra fazer aqui, no menu de sempre: a porta fechada
       aparece e diz o que falta, como no resto do mapa */
    const fechada = (ic, rot, motivo) => `<button class="escolha menu com-icone" disabled>${svgIcone(ic)}<span class="esc-rot">${rot}<span class="esc-trava">${this.esc(motivo)}</span></span></button>`;
    /* o desafio marcado na sua porta (defesa.js) */
    const naPorta = minha != null ? Defesa.estado('elite', d) : null;
    const acoes = [
      naPorta && naPorta.desafio
        ? `<button class="escolha chamado com-icone" onclick="Defesa.lutar('elite')">${svgIcone('lutar')}<span class="esc-rot"><small>A sua porta</small>Defender a porta — ${this.esc(naPorta.desafio.curto)}</span></button>` : '',
      e4.estado === 'disponivel'
        ? `<button class="escolha chamado com-icone" onclick="Jogo.iniciarElite4()">${svgIcone('liga')}<span class="esc-rot"><small>Elite dos Quatro</small>Entrar na ala</span></button>`
        : e4.estado === 'trancado' ? fechada('trancado', 'Entrar na ala da Elite', e4.texto) : '',
      tor.estado === 'disponivel'
        ? `<button class="escolha menu com-icone" style="--ac:${corDoIcone('torneio')}" onclick="Jogo.iniciarTorneio()">${svgIcone('torneio')}<span class="esc-rot">Inscrever-se no Torneio Aberto</span><span class="esc-custo">${din(INSCRICAO_TORNEIO)}</span></button>`
        : fechada('torneio', 'Inscrever-se no Torneio Aberto', tor.texto),
      co ? (co.estado === 'disponivel'
        ? `<button class="escolha menu com-icone" style="--ac:#7fb2ff" onclick="Conferencia.iniciar()">${svgIcone('liga')}<span class="esc-rot">Inscrever-se na Conferência</span><span class="esc-custo">${d.flags.conferencia_paga ? 'paga' : din(INSCRICAO_CONFERENCIA)}</span></button>`
        : fechada('liga', 'Inscrever-se na Conferência', co.texto)) : '',
      Exploracao.temCentro(Mundo.atual()) ? `<button class="escolha utilitaria com-icone" onclick="Jogo.hubCentro()">${svgIcone('centro')}<span class="esc-rot">Passar no Centro</span></button>` : '',
      `<button class="escolha utilitaria com-icone" onclick="Jogo.voltarDosGinasios()">${svgIcone('seta', null, 'rotate:180deg')}<span class="esc-rot">Voltar</span></button>`
    ].join('');

    this.add(`<div class="painel liga">
      <div class="cap-cabecalho">
        <div class="num">Planalto Indigo</div>
        <div class="tit">Liga Pokémon</div>
        <div class="loc">${nInsig} de 8 insígnias${campeao ? ' · ' + this.esc('{Campeão|Campeã} de Kanto') : ''}</div>
      </div>

      <h3 class="sec sec-elite">A ala da Elite</h3>
      <p class="sussurro">Quatro salas seguidas, sem Centro Pokémon entre elas. O que estiver na sua mochila é tudo o que você tem.</p>
      <div class="liga-portas">${portas}</div>
      ${sabeQuemSao ? '' : '<p class="sussurro">Os quatro nomes estão nas portas desde sempre. Quem senta atrás de cada uma hoje é outra conversa, e não é conversa que se tenha daqui.</p>'}
      ${salao}

      <h3 class="sec sec-torneio">Torneio Aberto</h3>
      ${torneio}
      ${conferencia}

      <div id="escolhas" class="escolhas">${acoes}</div>
    </div>`);
    this.rolarTopo();
  },

  /* os três botões de quem está no meio do chaveamento */
  acoesDoChaveamento(nome, lutar, curar, desistir, rotDesistir, extra){
    return `<div id="escolhas" class="escolhas">
        <button class="escolha luta com-icone" onclick="${lutar}">${svgIcone('lutar')}<span class="esc-rot">Entrar na arena — ${this.esc(nome)}</span></button>
        <button class="escolha menu com-icone" style="--ac:#43b581" onclick="${curar}">${svgIcone('cura', '', '--ac:#43b581')}<span class="esc-rot">Usar os vinte minutos para curar o time</span></button>
        ${extra || ''}
        <button class="escolha utilitaria com-icone" onclick="${desistir}">${svgIcone('bandeira')}<span class="esc-rot">${this.esc(rotDesistir)}</span></button>
      </div>`;
  },

  /* A chave de dezesseis do Torneio Aberto, no jeito da tabela de copa:
     duas metades que se encontram na final, no meio. Cada confronto é
     um quadro com os dois nomes; quem passou acende, quem caiu apaga, e
     o confronto que ainda não tem gente espera tracejado. A sua vaga
     leva a sua foto, e o seu confronto de agora acende na cor do
     torneio. Placar não aparece: a chave só diz quem passou. No
     celular as duas metades descem uma depois da outra, e a final
     fecha embaixo. */
  chaveDoTorneio(t){
    const RODADAS = rodadasDaChave(t), R = RODADAS.length, vivo = t.chave || [];
    const meu = Estado.dados ? retratoDoJogador(Estado.dados) : null;
    /* sem foto na ficha, a sua vaga leva a inicial, como no alto da tela */
    const inicial = this.esc(((Estado.j && Estado.j.nome) || '?').trim().charAt(0).toUpperCase() || '?');
    const acabou = vivo[R] != null;
    const quem = (vaga, passou) => {
      if (vaga == null) return '<div class="c16-quem vaga"><span class="c16-rosto"></span><span class="c16-nome">a definir</span></div>';
      const x = t.inscritos[vaga] || {};
      const est = passou == null ? '' : passou === vaga ? ' passou' : ' caiu';
      const rosto = x.voce ? meu : (typeof retratoDe === 'function' ? retratoDe(x.nome) : null);
      const nome = x.voce ? 'Você' : (x.curto || x.nome || '');
      const titulo = x.voce ? 'Você' : [x.nome, x.de].filter(Boolean).join(', ');
      return `<div class="c16-quem${est}${x.voce ? ' voce' : ''}" title="${this.esc(titulo)}">
        <span class="c16-rosto${x.voce && !rosto ? ' sem-foto' : ''}">${rosto ? `<img src="${rosto}" alt="" onerror="this.parentNode.classList.add('sem-foto');this.remove()">` : ''}${x.voce ? `<b>${inicial}</b>` : ''}</span>
        <span class="c16-nome">${this.esc(nome)}</span></div>`;
    };
    /* o confronto m da rodada k */
    const jogo = (k, m, antes = '', depois = '') => {
      const vivos = vivo[k];
      const a = vivos ? vivos[2 * m] : null, b = vivos ? vivos[2 * m + 1] : null;
      const passou = vivo[k + 1] ? vivo[k + 1][m] : null;
      const agora = !acabou && vivos && k === t.rodada && passou == null && (a === t.eu || b === t.eu);
      const cls = 'c16-jogo' + (passou != null ? ' feito' : '') + (agora ? ' agora' : '') + (vivos ? '' : ' espera');
      return `<div class="c16-casa">${antes}<div class="${cls}">${quem(a, passou)}${quem(b, passou)}</div>${depois}</div>`;
    };
    const pares = l => { let h = ''; for (let i = 0; i < l.length; i += 2) h += `<div class="c16-par">${l[i]}${l[i + 1]}</div>`; return h; };
    /* uma metade: oitavas, quartas e semifinal, da borda pro meio */
    const metade = h => `<div class="c16-lado ${h ? 'b' : 'a'}">${[0, 1, 2].map(k => {
      const n = (VAGAS_TORNEIO >> (k + 1)) / 2;            // confrontos dessa metade: 4, 2, 1
      const jogos = Array.from({length:n}, (_, i) => jogo(k, h * n + i));
      return `<div class="c16-col" data-rodada="${k}">
        <div class="c16-cab${k === t.rodada && !acabou ? ' agora' : ''}">${this.esc(RODADAS[k].rodada)}</div>
        <div class="c16-jogos">${n > 1 ? pares(jogos) : jogos.join('')}</div></div>`;
    }).join('')}</div>`;
    /* o título embaixo da final, e o fantasma dele em cima, do mesmo
       tamanho, que deixa a final na altura das duas semifinais */
    const campeao = acabou ? t.inscritos[vivo[R][0]] : null;
    const titulo = fantasma => `<div class="c16-titulo${campeao ? ' tem' : ''}${fantasma ? ' fantasma' : ''}"${fantasma ? ' aria-hidden="true"' : ''}>
      <small>Título</small><b>${this.esc(campeao ? (campeao.voce ? 'Você' : (campeao.curto || campeao.nome)) : 'em jogo')}</b></div>`;
    const final = `<div class="c16-final">
      <div class="c16-cab${t.rodada === R - 1 && !acabou ? ' agora' : ''}">${svgIcone('torneio')}${this.esc(RODADAS[R - 1].rodada)}</div>
      <div class="c16-jogos">${jogo(R - 1, 0, titulo(true), titulo(false))}</div>
    </div>`;
    return `<div class="chave16${t.qual === 'conferencia' ? ' conf' : t.qual === 'sevii' ? ' ilhas' : ''}" role="group" aria-label="${this.esc('Chaveamento: ' + chaveDe(t).nome)}">${metade(0)}${final}${metade(1)}</div>`;
  },

  /* A tela de quem está na chave: a sua luta (rosto, de onde vem, as
     bolas fechadas e o prêmio), a chave inteira e a escada dos prêmios.
     O Torneio Aberto diz o nível de cada um no quadro de anúncios; na
     Conferência ninguém mostra nada antes da arena, e quem você nunca
     viu chega sem lugar. */
  telaDaChave(t, o){
    this.limpar();
    this.add(this.topo());
    const adv = t.adv || (t.adv = adversarioDaVez(t));
    const RODADAS = rodadasDaChave(t), pr = RODADAS[t.rodada];
    const rosto = typeof retratoDe === 'function' ? (retratoDe(adv.nome) || retratoDe(adv.curto)) : null;
    const bolas = adv.time.map(() => '<span class="chave-pk fechado"></span>').join('');
    const itens = Object.entries(pr.itens || {}).map(([n, q]) =>
      `<span class="chave-item" title="${this.esc(n)}">${imgItem(n)}<b>${q}×</b></span>`).join('');
    /* a escada dos prêmios: a rodada de agora acesa, as de antes feitas */
    const escada = RODADAS.map((r, i) =>
      `<span class="tv-degrau${i < t.rodada ? ' feito' : i === t.rodada ? ' agora' : ''}"><small>${this.esc(r.rodada)}</small><b>${fmtDin(r.dinheiro)} ₽</b></span>`).join('');
    this.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">${this.esc(o.num)}</div>
        <div class="tit">${this.esc(pr.rodada)}</div>
        <div class="loc">${this.esc(o.loc || 'Arena do Planalto Indigo')}</div>
      </div>
      <div class="torneio-vez${t.qual === 'conferencia' ? ' conf' : t.qual === 'sevii' ? ' ilhas' : ''}">
        <div class="chave-rosto">${rosto ? `<img src="${rosto}" alt="" onerror="this.remove()">` : ''}</div>
        <div class="tv-corpo">
          <div class="chave-cab"><span class="chave-nome-rodada">Sua luta · ${this.esc(pr.rodada)}</span><span class="chave-selo">Agora</span></div>
          <div class="chave-quem">${this.esc(adv.nome)}</div>
          <div class="chave-sub">${this.esc(o.sub(adv))}</div>
          <div class="chave-time" role="img" aria-label="${adv.time.length} Pokémon, que só aparecem na arena">${bolas}</div>
        </div>
        <div class="chave-premio"><span class="chave-din">${svgIcone('moeda')}${fmtDin(pr.dinheiro)} ₽</span>${itens}</div>
      </div>
      ${o.extra || ''}
      ${this.chaveDoTorneio(t)}
      <div class="tv-escada${t.qual === 'conferencia' ? ' conf' : t.qual === 'sevii' ? ' ilhas' : ''}" aria-label="Prêmio de cada rodada">${escada}</div>
      ${this.acoesDoChaveamento(adv.nome, o.lutar, o.curar, o.desistir, o.rotDesistir, o.acaoExtra)}
    </div>`);
    this.rolarTopo();
  },

  telaTorneio(){
    const t = Jogo.torneioAtual;
    if (!t) return this.telaLiga();
    this.telaDaChave(t, {num:'Torneio Aberto',
      sub: adv => {
        const nv = adv.time.map(p => Dificuldade.nivelDe(p)), a = Math.min(...nv), b = Math.max(...nv);
        return [adv.classe, adv.de, a === b ? `Nv ${a}` : `Nv ${a}–${b}`].filter(Boolean).join(' · ');
      },
      lutar:'Jogo.lutarRodadaTorneio()', curar:'Jogo.curarNoTorneio()', desistir:'Jogo.desistirTorneio()', rotDesistir:'Desistir do torneio'});
  },

  telaConferencia(){
    const c = Jogo.conferenciaAtual;
    if (!c) return this.telaLiga();
    this.telaDaChave(c, {num:'Conferência do Planalto Indigo',
      sub: adv => [adv.classe, Veteranos.registro(adv.id).conheceu ? adv.de : 'nunca se viram'].filter(Boolean).join(' · '),
      lutar:'Conferencia.lutar()', curar:'Conferencia.curar()', desistir:'Conferencia.desistir()', rotDesistir:'Desistir da Conferência'});
  },

  /* Conversa fora de capítulo (veterano, convite): falas, avisos e botões.
     `botoes` leva {texto, acao} com a chamada já montada. */
  telaConversa(o){
    this.limpar();
    this.add(this.topo());
    this.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">${this.esc(o.num || '')}</div>
        <div class="tit">${this.esc(o.titulo || '')}</div>
        <div class="loc">${this.esc(o.loc || '')}</div>
      </div>
      <div class="narrativa">${o.quem && o.monologo ? this.narrarMonologo(o.falas || [], o.quem) : this.narrar(o.falas || [], o.quem || null)}</div>
      ${o.extra || ''}
      <div id="avisos" class="avisos"></div>
      <div id="escolhas" class="escolhas" style="margin-top:18px">
        ${(o.botoes || []).map(b => b.icone
          /* botão com desenho e classe (a luta, em vermelho): o mesmo das ações de cena;
             com `trava`, a porta fechada fica na tela, com o cadeado e o motivo */
          ? `<button class="escolha com-icone${b.classe ? ' ' + b.classe : ''}" ${b.trava ? 'disabled' : `onclick="${b.acao}"`}>${svgIcone(b.trava ? 'trancado' : b.icone)}<span class="esc-rot">${this.esc(txt(b.texto))}${
              b.trava ? `<span class="esc-trava">${this.esc(txt(b.trava))}</span>` : ''}</span></button>`
          : `<button class="escolha${b.classe ? ' ' + b.classe : ''}" onclick="${b.acao}">${this.esc(txt(b.texto))}</button>`).join('')}
      </div>
    </div>`);
    if (o.avisos && o.avisos.length) this.avisos(o.avisos);
    this.rolarTopo();
  },

  telaResultadoLiga(o){
    this.limpar();
    this.add(this.topo());
    /* no meio de uma sequência (sala da Elite, rodada de torneio ou de
       Conferência) só tem a porta da frente: a ala não deixa sair até
       vencer os quatro ou perder pra um, e o chaveamento tem a
       desistência dele */
    const meio = !!(o.continuar || o.torneio || o.conferencia || o.copa);
    this.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">${this.esc(o.sub||'Liga Pokémon')}</div>
        <div class="tit">${this.esc(o.titulo)}</div>
        <div class="loc">${this.esc(o.loc || 'Planalto Indigo')}</div>
      </div>
      <div class="narrativa">${o.quem ? this.narrarMonologo((o.falas||[]).filter(Boolean), o.quem) : (o.falas||[]).filter(Boolean).map(t=>`<p>${this.esc(txt(t))}</p>`).join('')}</div>
      ${o.chave || ''}
      <div id="avisos" class="avisos"></div>
      <div id="escolhas" class="escolhas" style="margin-top:20px">
        ${o.continuar ? `<button class="escolha" onclick="Jogo.continuarElite()">Abrir a próxima porta</button>` : ''}
        ${o.torneio ? `<button class="escolha" onclick="UI.telaTorneio()">Voltar ao chaveamento</button>` : ''}
        ${o.conferencia ? `<button class="escolha" onclick="UI.telaConferencia()">Voltar ao chaveamento</button>` : ''}
        ${o.copa ? `<button class="escolha" onclick="CopaSevii.tela()">Voltar ao chaveamento</button>` : ''}
        ${!meio && o.botoes ? o.botoes.map(b => `<button class="escolha${b.classe ? ' ' + b.classe : ''}" onclick="${b.acao}">${this.esc(txt(b.texto))}</button>`).join('') : ''}
        ${meio || o.botoes ? '' : `
        ${!o.venceu && Exploracao.temCentro(Mundo.atual()) ? `<button class="escolha" onclick="Jogo.hubCentro()">Passar no Centro</button>` : ''}
        <button class="escolha" onclick="UI.telaLiga()">Voltar à Liga</button>
        <button class="escolha" onclick="Jogo.voltarDosGinasios()">Continuar a jornada</button>`}
      </div>
    </div>`);
    if (o.avisos && o.avisos.length) this.avisos(o.avisos);
    this.rolarTopo();
  },

  /* ========================================================
     FINAIS
     ======================================================== */
  telaFinal(final){
    this.tom('final'); this.limpar();
    const d = Estado.dados;
    /* "a jornada continua" é o fim do que está escrito, não um final */
    const codice = (final.continua ? Estado.finaisDescobertos() : Estado.registrarFinal(final.id || 'fim', final.titulo))
      .filter(ehFinalDeVerdade);
    const totalFinais = contarFinais().total;
    const mortos = d.cemiterio.length
      ? `<h3>Quem não voltou</h3><p class="sussurro">${d.cemiterio.map(p=>this.esc(nomeExib(p))+' — '+this.esc(p.causaMorte)).join('<br>')}</p>` : '';
    const presos = Estado.lendariosCapturados();
    /* O final conta o que aconteceu com Kanto. O epílogo conta o que
       aconteceu com você, e quem escolhe é o crachá, a via e o que
       Kanto conta de você. */
    const ep = (typeof epilogoDaJornada === 'function') ? epilogoDaJornada() : null;
    const rodape = (typeof rodapeDaJornada === 'function') ? rodapeDaJornada() : [];
    if (ep) Estado.registrarFinal('ep_' + ep.id, 'Epílogo: ' + ep.titulo);
    /* o que o final deixa pra quem continua pela estrada (depois.js) */
    const depois = (typeof Depois !== 'undefined') ? Depois.linhas(final, d) : [];

    this.add(`<div class="painel final">
      <div class="tit">${this.esc(final.titulo)}</div>
      ${final.texto.map(t=>`<p>${this.esc(txt(t))}</p>`).join('')}
      ${ep ? `<hr class="final-corte">
        <div class="tit epilogo">${this.esc(ep.titulo)}</div>
        ${ep.texto.map(t=>`<p>${this.esc(txt(t))}</p>`).join('')}
        ${rodape.length ? `<div class="epilogo-rodape">${rodape.map(t=>`<p>${this.esc(txt(t))}</p>`).join('')}</div>` : ''}` : ''}
      <hr class="final-corte">
      <div class="final-bloco">
        <h3>Como você terminou</h3>
        <div class="final-numeros">${[
          ['Reputação final', Estado.nomeRep()], ['Insígnias', d.insignias.length], ['Time', `${d.time.length} Pokémon`],
          ['Mortes permanentes', d.cemiterio.length], ['Dias de jornada', d.relogio.dia], ['Instabilidade de Kanto', d.mundo.instabilidade],
          ['Lendários em cativeiro', presos.length ? presos.map(l=>DEX[l.dex].nome).join(', ') : 'nenhum']
        ].map(([k, v]) => `<div class="fn-quadro"><b>${this.esc(String(v))}</b><span>${k}</span></div>`).join('')}</div>
        ${mortos}
      </div>
      <div class="final-bloco">
        <h3>Finais descobertos — ${codice.length} de ${totalFinais}</h3>
        <div class="codice-barra"><i style="width:${totalFinais ? Math.round(codice.length / totalFinais * 100) : 0}%"></i></div>
        ${codice.map(f=>`<div class="linha longa"><span class="k">${this.esc(f.titulo)}</span><span class="v">${f.titulo===final.titulo?'agora':'✓'}</span></div>`).join('')}
        <p class="sussurro">Escolhas diferentes levam a finais diferentes. A campanha tem ${totalFinais}.</p>
      </div>
      ${depois.length ? `<div class="final-bloco depois-do-fim">
        <h3>Depois do fim</h3>
        <p class="sussurro">A história acaba aqui. A estrada, não: dá pra voltar pro mapa com o time e a mochila, do jeito que o final te deixou.</p>
        ${depois.map(([k, v]) => `<div class="linha longa"><span class="k">${this.esc(k)}</span><span class="v">${this.esc(v)}</span></div>`).join('')}
      </div>` : ''}
      <div id="escolhas" class="escolhas final-bloco">
        <button class="escolha com-icone" onclick="Jogo.continuarPelaEstrada()">${svgIcone('seta')}<span class="esc-rot">Continuar pela estrada</span></button>
        <button class="escolha com-icone" onclick="Jogo.novo()">${svgIcone('bola')}<span class="esc-rot">Nova jornada</span></button>
        <button class="escolha com-icone" onclick="UI.modalDiario()">${svgIcone('diario')}<span class="esc-rot">Ler o diário completo</span></button>
        <button class="escolha com-icone" onclick="UI.modalRota()">${svgIcone('mapa')}<span class="esc-rot">Ver a rota que você percorreu</span></button>
      </div>
    </div>`);
    this.rolarTopo();
  },

  /* O fim da jornada: no meio da tela, como a abertura, e no mesmo
     idioma visual dela — mas com a Pokébola apagada e rachada. O motivo
     vem numa caixa de diálogo; embaixo, o que a jornada deixou: os
     números, quem ficou no time e quem não voltou antes. */
  telaGameOver(motivo){
    this.tom('final'); this.limpar();
    document.body.classList.add('na-abertura');
    const d = Estado.dados;
    /* antes do capítulo 1 começar não tem capítulo: conta como o primeiro */
    const cap = (typeof numeroDoCapitulo === 'function' && numeroDoCapitulo(Historia.capitulo(d.capitulo)))
      || 'Capítulo ' + Math.max(1, d.capitulo || 0);
    const nIns = (d.insignias || []).filter(i => i !== 'Título de Campeão' && i !== 'Campeão de Kanto').length;
    const dias = (d.relogio || {}).dia || 1;
    const quadro = (k, v) => `<div class="tf-quadro"><span class="tf-v">${this.esc(String(v))}</span><span class="tf-k">${this.esc(k)}</span></div>`;
    const pk = (p, nota) => `<div class="tf-pk${p.morto ? ' morto' : ''}">
        <span class="tf-pk-icone">${imgSprite(p, 'icone')}</span>
        <span class="tf-pk-nome">${this.esc(nomeExib(p))}</span>
        <span class="tf-pk-nota">${this.esc(nota)}</span>
      </div>`;
    const time = (d.time || []).map(p => pk(p, `Nv ${p.nivel}`)).join('');
    const foram = (d.cemiterio || []).map(p => pk(p, p.causaMorte || `Nv ${p.nivel}`)).join('');
    this.add(`<div class="tela-fim">
      <svg class="tf-pokebola" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="5"/>
        <path d="M4 50h30M66 50h30" stroke="currentColor" stroke-width="5"/>
        <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" stroke-width="5"/>
        <path class="tf-racha" d="M58 6 L50 22 L60 30 L52 42" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="bevel"/>
      </svg>
      <h1 class="tf-titulo">FIM DA JORNADA</h1>
      <div class="tf-caixa"><p>${this.esc(motivo || 'Seu HP chegou a zero.')}</p></div>
      <p class="tf-nota">Morte de treinador é permanente. Não tem Centro Pokémon para isso.</p>
      <div class="tf-quadros">
        ${quadro('Até onde chegou', cap)}
        ${quadro(dias === 1 ? 'Dia na estrada' : 'Dias na estrada', dias)}
        ${quadro(nIns === 1 ? 'Insígnia' : 'Insígnias', `${nIns} de 8`)}
        ${quadro('Reputação', Estado.nomeRep())}
      </div>
      ${time ? `<h3 class="tf-sub">${d.time.length === 1 ? 'Quem ficou sem você' : 'Os que ficaram sem você'}</h3><div class="tf-time">${time}</div>` : ''}
      ${foram ? `<h3 class="tf-sub">Os que não voltaram antes</h3><div class="tf-time">${foram}</div>` : ''}
      <div class="tf-botoes"><button class="tt-btn tt-principal" onclick="Jogo.novo()">Começar de novo</button></div>
    </div>`);
    Estado.apagarSave('auto');
    this.rolarTopo();
  },

  /* ========================================================
     MODAIS
     ======================================================== */
  /* classe: 'mochila' | 'pokedex' | '' — muda o jeito que a caixa abre
     vars:   { '--alguma-cor': '#hex' } — aplicado na caixa, para o tema da aba */
  modal(titulo, html, semFechar, classe, vars){
    this.fecharModal(true);
    /* Pokédex e Cartão são aparelho na mão: cabem na tela, não rolam
       por fora, e só fecham no X — tocar fora não guarda o aparelho */
    const soX = classe === 'pokedex' || classe === 'cartao';
    /* com-x: o × no canto em vez do Fechar embaixo, e continua fechando
       por fora e no Esc (a mochila) */
    const classes = String(classe || '').split(/\s+/).filter(Boolean);
    const comX = soX || classes.includes('com-x');
    /* o título leva o desenho da janela numa moeda da cor dele, e a
       janela de ler (regras, tutorial, ajustes…) ganha a folha do HUD */
    const ic = ICONE_DA_JANELA[classe];
    const cor = ic && typeof corDoIcone === 'function' ? corDoIcone(ic) : '';
    const folha = JANELAS_DE_LER.has(classe) ? ' folha' : '';
    const m = this.el(`<div class="modal-fundo ${classes.length ? 'fundo-' + classes[0] : ''}" id="modal">
      <div class="modal ${classe || ''}${folha}${soX ? ' so-x' : ''}"${cor ? ` style="--ac:${cor}"` : ''}>
        ${comX ? '<button class="modal-x" aria-label="Fechar" title="Fechar" onclick="UI.fecharModal()">×</button>' : ''}
        ${titulo ? `<h2>${ic ? svgIcone(ic, 'janela-icone') : ''}${this.esc(titulo)}</h2>` : ''}
        <div class="modal-corpo">${html}</div>
        ${semFechar || comX ? '' : '<div class="modal-pe"><button class="btn" onclick="UI.fecharModal()">Fechar</button></div>'}
      </div></div>`);
    if (!vars && classes.includes('mochila') && typeof paletaMochila === 'function')
      vars = paletaMochila(mochilaAtual().cor);
    if (vars){
      const caixa = m.querySelector('.modal');
      for (const [k, v] of Object.entries(vars)) caixa.style.setProperty(k, v);
    }
    document.body.appendChild(m);
    if (!semFechar && !soX){
      m.onclick = e => { if (e.target === m) this.fecharModal(); };
      this._escModal = ev => { if (ev.key === 'Escape') this.fecharModal(); };
      document.addEventListener('keydown', this._escModal);
    }
  },
  fecharModal(imediato){
    /* cor provada e não salva volta pra salva */
    if (this._molduraProva){ this._molduraProva = null; aplicarMoldura(molduraSalva()); }
    const m = document.getElementById('modal');
    if (this._escModal){ document.removeEventListener('keydown', this._escModal); this._escModal = null; }
    if (!m) return;
    m.id = '';
    if (imediato) return m.remove();
    m.classList.add('saindo');
    setTimeout(() => m.remove(), 200);
  },

  /* O time: só nome e HP. Tocar num abre o que dá pra fazer com ele. */
  /* Uma linha do time, a mesma na tela do time e na troca da luta. */
  linhaTime(p, onclick, marca, travada){
    const pct = p.hpMax ? Math.max(0, Math.round(p.hp / p.hpMax * 100)) : 0;
    const cls = p.morto ? ' morto' : (p.hp <= 0 ? ' caido' : '');
    const faixa = pct > 50 ? '' : (pct > 22 ? 'medio' : 'baixo');
    return `<button class="time-linha${cls}${marca ? ' ativo' : ''}" data-uid="${p.uid}" ${travada ? 'disabled' : `onclick="${onclick}"`}>
      <span class="time-icone">${imgSprite(p, 'icone')}</span>
      <span class="time-nome">${this.esc(nomeExib(p))}${this.shi(p)}${p.segurando ? `<span class="time-segura" title="${this.esc(p.segurando)}">${imgItem(p.segurando)}</span>` : ''}${
        (() => { const f = typeof Fome !== 'undefined' ? Fome.estado(p) : null; return f ? `<span class="time-fome ${f === 'faminto' ? 'grave' : ''}">${f === 'faminto' ? 'famint' + pron(p).o : f}</span>` : ''; })()}</span>
      <span class="time-hp"><span class="barra ${faixa}"><i style="width:${pct}%"></i></span><span class="hp-num">${marca ? this.esc(marca) + ' · ' : ''}${p.morto ? 'morto' : `${p.hp}/${p.hpMax}`}</span></span>
    </button>`;
  },

  /* ========================================================
     SEU TIME — as seis vagas, como na tela de time dos jogos
     O primeiro é quem entra na briga. Tocar abre o que dá pra fazer
     com ele; "Trocar de lugar" marca um e o próximo toque troca os
     dois de posição.
     ======================================================== */
  cartaoDoTime(p, i, troca){
    const pct = p.hpMax ? Math.max(0, Math.min(100, Math.round(p.hp / p.hpMax * 100))) : 0;
    const faixa = pct > 50 ? '' : pct > 22 ? 'medio' : 'baixo';
    const est = p.morto ? ' morto' : p.hp <= 0 ? ' caido' : '';
    const fome = !p.morto && typeof Fome !== 'undefined' ? Fome.estado(p) : null;
    const acao = troca ? `UI.trocarNoTime('${troca}','${p.uid}')` : `UI.timeAcoes('${p.uid}')`;
    /* o cartão na cor do tipo, como a vaga do time dos jogos de hoje */
    const t1 = COR_TIPO[p.tipos[0]] || '#8a8f99', t2 = COR_TIPO[p.tipos[1] || p.tipos[0]] || t1;
    return `<button class="tm-carta${est}${i === 0 ? ' frente' : ''}${troca === p.uid ? ' marcado' : ''}" data-uid="${p.uid}" style="--t1:${t1};--t2:${t2}" onclick="${acao}">
      ${i === 0 ? '<span class="tm-selo">Na frente</span>' : ''}
      <span class="tm-icone">${imgSprite(p, 'icone')}</span>
      <span class="tm-corpo">
        <span class="tm-linha1"><span class="tm-nome">${this.esc(nomeExib(p))}</span>${this.shi(p)}<span class="tm-nv">Nv ${p.nivel}</span></span>
        <span class="barra ${faixa}"><i style="width:${pct}%"></i></span>
        <span class="tm-linha2">
          <span class="tm-hp mono">${p.morto ? 'Morto' : `${Math.max(0, p.hp)}/${p.hpMax}`}</span>
          ${p.status && !p.morto && p.hp > 0 ? this.etiquetaStatus(p.status, p) : ''}
          ${p.hp <= 0 && !p.morto ? `<span class="tm-tag">Desmaiad${pron(p).o}</span>` : ''}
          ${fome ? `<span class="time-fome${fome === 'faminto' ? ' grave' : ''}">${this.esc(maiuscula(fome === 'faminto' ? 'famint' + pron(p).o : fome))}</span>` : ''}
          ${p.segurando ? `<span class="tm-item" title="${this.esc(p.segurando)}">${imgItem(p.segurando)}</span>` : ''}
        </span>
      </span>
    </button>`;
  },

  modalTime(troca){
    const d = Estado.dados;
    this._sumarioDe = 'time';      // a ficha aberta daqui volta pra cá
    if (troca && !d.time.some(p => p.uid === troca)) troca = null;
    const vivos = d.time.filter(p => !p.morto);
    const racao = Estado.contaItem('Ração');
    const fome = typeof Fome !== 'undefined' ? Fome.doTime() : null;
    const vagas = Array.from({length:Math.max(0, 6 - d.time.length)}, () =>
      '<div class="tm-carta vaga" aria-hidden="true"><span>Vaga</span></div>').join('');
    const grade = d.time.length
      ? `<div class="tm-grade${troca ? ' trocando' : ''}">${d.time.map((p, i) => this.cartaoDoTime(p, i, troca)).join('')}${vagas}</div>`
      : '<p class="nada">Você não tem nenhum Pokémon.</p>';
    const quem = troca ? d.time.find(p => p.uid === troca) : null;
    const aviso = quem ? `<div class="tm-aviso">
        <span>Toque em quem vai trocar de lugar com <b>${this.esc(nomeExib(quem))}</b>.</span>
        <button class="btn mini" onclick="UI.modalTime()">Cancelar</button></div>` : '';
    const comida = vivos.length && !emLuta() ? `<div class="tm-comida">
        <span class="tm-racao">${imgItem('Ração')}<b>${racao}</b> ${racao === 1 ? 'Ração' : 'Rações'}${fome
          ? ` <span class="time-fome${fome === 'faminto' ? ' grave' : ''}">Time ${fome}</span>` : ''}</span>
        <button class="btn mini" ${racao > 0 ? 'onclick="UI.alimentarTime()"' : 'disabled'}>Alimentar o time</button>
      </div>` : '';
    const cem = d.cemiterio.length ? `<details class="tm-cemiterio">
        <summary>Não voltaram · ${d.cemiterio.length}</summary>
        <div class="tm-cem-lista">${d.cemiterio.map(p => `<button class="tm-cem" onclick="UI.sumario('${p.uid}')">
          ${imgSprite(p, 'icone')}<span><b>${this.esc(nomeExib(p))}</b><small>${this.esc(maiuscula(p.causaMorte || ''))}</small></span>
        </button>`).join('')}</div>
      </details>` : '';
    this.modal('', `<div class="tm-topo">
        <span class="tm-titulo">${svgIcone('bola', 'janela-icone')}Seu time</span>
        <span class="tm-conta">${d.time.length} de 6${d.pc.length ? ` · ${d.pc.length} no PC` : ''}</span>
      </div>` + aviso + grade + comida + cem, false, 'time');
  },

  /* troca dois de lugar; o primeiro da lista é quem entra na briga */
  trocarNoTime(a, b){
    const d = Estado.dados;
    const i = d.time.findIndex(p => p.uid === a), j = d.time.findIndex(p => p.uid === b);
    if (i >= 0 && j >= 0 && i !== j){ [d.time[i], d.time[j]] = [d.time[j], d.time[i]]; Estado.salvar('auto'); }
    this.modalTime();
  },

  alimentarTime(){
    if (emLuta() || !Fome.daRacaoPraTodos()) return this.modalTime();
    Estado.salvar('auto');
    this.modalTime();
    const c = document.querySelector('#modal .tm-comida');
    if (c) c.insertAdjacentHTML('afterend', '<p class="sussurro tm-nota">Você abre o saco e divide em partes. Ninguém espera a sua vez.</p>');
  },

  timeAcoes(uid){
    const d = Estado.dados;
    const i = d.time.findIndex(x => x.uid === uid);
    const p = d.time[i];
    if (!p) return this.modalTime();
    const temEquipavel = Object.entries(d.itens).some(([n, q]) => q > 0 && (ITENS_INFO[n] || {}).tipo === 'equipar');
    const pct = p.hpMax ? Math.max(0, Math.min(100, Math.round(p.hp / p.hpMax * 100))) : 0;
    const opcao = (ic, attr, rot, estilo) => {
      const c = corDoIcone(ic);
      return `<button class="escolha menu com-icone"${c ? ` style="--ac:${c}"` : ''} ${attr}>${svgIcone(ic, null, estilo)}<span class="esc-rot">${rot}</span></button>`;
    };
    this.modal('', `<div class="tm-acoes-cab">
        <span class="tm-icone">${imgSprite(p, 'icone')}</span>
        <span class="tm-corpo">
          <span class="tm-linha1"><span class="tm-nome">${this.esc(nomeExib(p))}</span>${this.shi(p)}<span class="tm-nv">Nv ${p.nivel}</span></span>
          <span class="barra ${pct > 50 ? '' : pct > 22 ? 'medio' : 'baixo'}"><i style="width:${pct}%"></i></span>
        </span>
      </div>
      <div class="tm-acoes">
        ${opcao('pokedex', `onclick="UI.sumario('${uid}')"`, 'Sumário')}
        ${d.time.length > 1 ? opcao('troca', `onclick="UI.modalTime('${uid}')"`, 'Trocar de lugar') : ''}
        ${i > 0 && !p.morto ? opcao('seta', `onclick="UI.trocarNoTime('${uid}','${d.time[0].uid}')"`, 'Pôr na frente', 'rotate:-90deg') : ''}
        ${p.morto ? '' : (p.segurando
          ? opcao('itens', `onclick="UI.tirarItem('${uid}')"`, `Retirar ${this.esc(p.segurando)}`)
          : opcao('itens', temEquipavel ? `onclick="UI.menuEquipar('${uid}')"` : 'disabled', 'Dar item pra segurar'))}
        <button class="escolha utilitaria" onclick="UI.modalTime()">Voltar</button>
      </div>`, true, 'time', {'--t1': COR_TIPO[p.tipos[0]] || '#8a8f99', '--t2': COR_TIPO[p.tipos[1] || p.tipos[0]] || COR_TIPO[p.tipos[0]] || '#8a8f99'});
  },

  /* ========================================================
     SUMÁRIO — a ficha de um Pokémon, no jeito do sumário dos jogos
     Cabeça com nome, sexo, nível e a bola em que veio; a arte num
     palco na cor dos tipos; HP e experiência sempre à vista; quatro
     abas: Info, Atributos, Golpes e Vínculo. As setas passam pro
     vizinho da mesma lista (time, PC ou quem não voltou).
     ======================================================== */
  /* o que o golpe faz além do dano, em uma linha */
  efeitoDoGolpe(nome){
    const g = GOLPES[nome] || {}, ef = g.ef || {}, pr = (typeof PR_GOLPE !== 'undefined' && PR_GOLPE[nome]) || {};
    const ESTADO = {paralisia:'paralisar', sono:'fazer dormir', confusao:'confundir', queimadura:'queimar',
                    veneno:'envenenar', congelamento:'congelar', recuo:'fazer recuar'};
    const ACAO = {proteger:'Protege por um turno', substituto:'Põe um substituto na frente', tela:'Barreira contra golpe especial',
                  reflexo:'Barreira contra golpe físico', nevoa:'Ninguém baixa os atributos do seu lado', haze:'Desfaz as mudanças de atributo',
                  soprar:'Tira o outro da luta', desabilitar:'Trava o último golpe do outro', transformar:'Vira uma cópia do outro',
                  teleporte:'Sai da luta', espelho:'Devolve o último golpe', semente:'Planta uma semente que suga HP',
                  identificar:'Desfaz a esquiva do outro', salvaguarda:'Protege o seu lado de condição', aguentar:'Aguenta um golpe com 1 de HP',
                  maldicao:'Troca HP por força, ou amaldiçoa', atracao:'Deixa o outro apaixonado', pesadelo:'Pesadelo em quem dorme',
                  copiar:'Copia um golpe do outro', sonambulo:'Usa um golpe dormindo', foco:'Prepara um crítico', conversao:'Muda o próprio tipo',
                  fanfarra:'Encara o outro e nada mais', esquivas:'Esquiva sem gastar Vontade até sair da luta'};
    const est = k => NOME_ESTAGIO[k] || k;
    const L = [];
    if (ef.prioridade) L.push('Sai primeiro');
    if (ef.tipo && ESTADO[ef.tipo]){
      const ch = ef.chance || 100;
      L.push(ch >= 100 ? maiuscula(ESTADO[ef.tipo]) + (ef.grave ? ', grave' : '') : `${ch}% de chance de ${ESTADO[ef.tipo]}`);
    }
    if (ef.baixa) L.push(`Baixa ${ef.forte ? 'muito ' : ''}${est(ef.baixa)} do outro`);
    if (ef.sobe) L.push(`Sobe ${ef.forte ? 'muito ' : ''}${est(ef.sobe)}`);
    if (ef.cura) L.push('Cura metade do HP');
    if (ef.drena) L.push('Recupera metade do dano');
    if (ef.dorme) L.push('Dorme e cura tudo');
    if (pr.dupla || ef.golpes === 2) L.push('Bate duas vezes');
    else if (pr.tripla) L.push('Bate três vezes');
    else if (ef.golpes) L.push('Bate de duas a cinco vezes');
    if (ef.critico || pr.crit) L.push('Crítico mais fácil');
    if (ef.carga) L.push('Carrega um turno antes');
    if (ef.recarga) L.push('Perde a vez seguinte');
    if (ef.recuo) L.push('Machuca quem usa');
    if (ef.preso) L.push('Prende o outro');
    if (ef.confundeSe) L.push('Confunde quem usa no fim');
    if (ef.autodestroi) L.push('Derruba quem usa');
    if (ef.clima) L.push('Muda o clima');
    if (ef.amizade) L.push('Poder pela moral');
    if (ef.corte) L.push('Mais forte a cada uso seguido');
    if (ef.soDormindo || ef.soSeDormindo) L.push('Só funciona dormindo');
    if (ef.acao && ACAO[ef.acao]) L.push(ACAO[ef.acao]);
    return L.join(' · ');
  },

  /* a conta do golpe pra este Pokémon, como a luta faz: precisão e dano */
  contaDoGolpe(p, nome){
    const g = GOLPES[nome] || {}, pr = (typeof PR_GOLPE !== 'undefined' && PR_GOLPE[nome]) || {};
    const sig = k => k === 'soc' ? 'Social' : k === 'von' ? 'Vontade' : SIGLA_ATRIB[k];
    const val = k => k === 'soc' ? socialDoNivel(p.nivel) : k === 'von' ? (p.stats.ins || 1) + 2 : (p.stats[k] || 1);
    const melhor = (lista, padrao) => ((lista && lista.length) ? lista : [padrao]).reduce((m, k) => val(k) > val(m) ? k : m);
    let precisao;
    if (pr.nunca || g.a >= 999) precisao = g.c === 'status' && !pr.a ? 'Em si mesmo' : 'Não erra';
    else {
      const k = melhor(pr.a, g.c === 'esp' ? 'esp' : 'des');
      const per = pr.h ? periciaDoNivel(p.nivel) : 0;
      precisao = `${sig(k)} ${val(k)}${per ? ` + ${pr.h} ${per}` : ''} = ${val(k) + per}d6${pr.r ? ` · −${pr.r}` : ''}`;
    }
    let dano = '';
    if (g.c !== 'status'){
      if (pr.fixo) dano = `Fixo: ${pr.fixo}`;
      else if (pr.ohko) dano = 'Nocaute';
      else if (pr.posto) dano = 'Dados pelo posto';
      else if (pr.metade) dano = 'Metade do HP do outro';
      else {
        const k = melhor(pr.d, g.c === 'fis' ? 'for' : 'esp');
        const pw = pr.p || Math.max(1, Math.round((g.p || 40) / 25));
        const stab = p.tipos.includes(g.t) ? 1 : 0;
        dano = `${sig(k)} ${val(k)} + poder ${pw}${stab ? ' + 1 do tipo' : ''} = ${val(k) + pw + stab}d6`;
      }
    }
    return {precisao, dano};
  },

  sumario(uid, aba, deOnde){
    const d = Estado.dados;
    /* de onde a ficha foi aberta (o PC ou o time): as setas e as abas
       chamam sem dizer, e o Voltar continua levando pro mesmo lugar */
    if (deOnde !== undefined) this._sumarioDe = deOnde;
    const lista = [d.time, d.pc, d.cemiterio].find(l => l.some(x => x.uid === uid));
    const p = lista && lista.find(x => x.uid === uid);
    if (!p) return this.modalTime();
    const noTime = lista === d.time, noPC = lista === d.pc;
    const ABAS = [['info', 'Info'], ['atributos', 'Atributos'], ['golpes', 'Golpes'], ['vinculo', 'Vínculo']];
    const tem = a => ABAS.some(x => x[0] === a);
    const atual = tem(aba) ? aba : (tem(this._abaSumario) ? this._abaSumario : 'info');
    this._abaSumario = atual;
    const e = s => this.esc(s), M = s => this.esc(maiuscula(s));
    const esp = DEX[p.dex] || {};
    const num = String(p.dex).padStart(3, '0');
    const t1 = COR_TIPO[p.tipos[0]] || '#8a8f99', t2 = COR_TIPO[p.tipos[1] || p.tipos[0]] || t1;
    const dl = pares => { const l = pares.filter(x => x && x[1] != null && x[1] !== '')
      .map(([k, v]) => `<dt>${e(k)}</dt><dd>${v}</dd>`).join(''); return l ? `<dl class="sm-dl">${l}</dl>` : ''; };
    const bloco = (titulo, html, nota) => html ? `<section class="sm-bloco">
        <h4>${e(titulo)}${nota ? ` <span class="sm-h-nota">${e(nota)}</span>` : ''}</h4>${html}</section>` : '';

    /* as setas: o vizinho da mesma lista */
    const i = lista.indexOf(p);
    const seta = (dir, alvo) => lista.length > 1
      ? `<button class="sm-seta" aria-label="${dir < 0 ? 'Anterior' : 'Próximo'}" onclick="UI.sumario('${alvo.uid}')">${dir < 0 ? '‹' : '›'}</button>`
      : '<span class="sm-seta vazia" aria-hidden="true"></span>';
    const bola = (p.capturadoEm && p.capturadoEm.bola) || 'Poké Ball';
    const pctHP = p.hpMax ? Math.max(0, Math.min(100, p.hp / p.hpMax * 100)) : 0;
    const faixa = pctHP > 50 ? '' : pctHP > 22 ? 'medio' : 'baixo';
    const xpPct = p.expProx ? Math.max(0, Math.min(100, Math.round(p.exp / p.expProx * 100))) : 100;
    const falta = p.expProx ? Math.max(0, p.expProx - p.exp) : 0;

    const cabeca = `<div class="sm-cabeca">
        ${seta(-1, lista[(i - 1 + lista.length) % lista.length])}
        <div class="sm-id">
          <img class="sm-bola" src="${spriteDaBola(bola)}" alt="" onerror="this.remove()">
          <span class="sm-nome">${e(p.apelido || esp.nome || p.nome)}</span>${this.shi(p)}
          <span class="sm-nv">Nv ${p.nivel}</span>
        </div>
        ${seta(1, lista[(i + 1) % lista.length])}
      </div>
      <div class="sm-palco${p.morto ? ' morto' : ''}" style="--t1:${t1};--t2:${t2}">
        <span class="sm-num mono">Nº ${num}${p.apelido ? ` · ${e(esp.nome || p.nome)}` : ''}</span>
        <span class="sm-tipos">${p.tipos.map(t => this.tipoTag(t)).join('')}</span>
        <span class="sm-chao" aria-hidden="true"></span>
        ${imgSprite(p, 'frente')}
        ${p.status && !p.morto ? `<span class="sm-condicao">${this.etiquetaStatus(p.status, p)}</span>` : ''}
        ${p.morto ? `<span class="sm-luto">${e(maiuscula(p.causaMorte || 'Não voltou'))}</span>` : ''}
      </div>
      ${p.morto ? '' : `<div class="sm-vida">
        <span class="k">HP</span><span class="barra ${faixa}"><i style="width:${pctHP}%"></i></span><span class="v mono">${Math.max(0, p.hp)}/${p.hpMax}</span>
        <span class="k">XP</span><span class="barra-exp"><i style="width:${xpPct}%"></i></span><span class="v mono">${p.nivel >= 100 ? 'Máximo' : `Faltam ${fmtDin(falta)}`}</span>
      </div>`}
      <nav class="sm-abas" role="tablist" aria-label="Sumário" style="--t1:${t1}">${ABAS.map(([k, n]) =>
        `<button class="sm-aba${k === atual ? ' sel' : ''}" role="tab" aria-selected="${k === atual}" onclick="UI.sumario('${uid}','${k}')">${n}</button>`).join('')}</nav>`;

    const abas = {
      info: () => {
        const g = generoDe(p);
        const origem = p.capturadoEm
          ? `Capturad${pron(p).o} no ${e(UI.navCapitulo(p.capturadoEm.cap))}, com ${e(p.capturadoEm.bola || 'Poké Ball')}`
          : p.trocado ? 'Veio de troca' : '';
        return bloco('Ficha', dl([
            ['Espécie', `Nº ${num} · ${e(esp.nome || p.nome)}`],
            ['Tipo', p.tipos.map(t => this.tipoTag(t)).join('')],
            ['Natureza', p.naturezaVista ? e(p.natureza) : '<span class="sm-fraco">Ainda não deu pra ler</span>'],
            ['Sexo', g === 'm' ? 'Macho' : g === 'f' ? 'Fêmea' : 'Sem sexo'],
            ['Posto', `${e(nomePosto(p.nivel))} <span class="sm-fraco">· Perícia ${periciaDoNivel(p.nivel)}</span>`],
            ['Origem', origem]
          ]))
          + bloco('Item', p.morto ? '' : (p.segurando
              ? `<div class="sm-item">${imgItem(p.segurando)}<span><b>${e(p.segurando)}</b><small>${M(fichaItem(p.segurando))}</small></span></div>`
              : '<p class="sm-texto sm-fraco">Mão livre.</p>'))
          + (p.historia ? bloco('História', `<p class="sm-historia">${e(p.historia)}</p>`) : '');
      },

      atributos: () => {
        const pr = PR_ESPECIE[p.dex] || [0, 1, 1, 1, 1, 1, 5, 5, 5, 5, 5];
        const v = vontadeDe(p), vMax = vontadeMaxDe(p);
        const pips = Array.from({length:vMax}, (_, k) => `<i class="${k < v ? 'on' : ''}"></i>`).join('');
        const linha = (k, n) => {
          const val = p.stats[k] || 0, teto = Math.max(val, pr[6 + n] || 5);
          const pontos = Array.from({length:teto}, (_, x) => `<i class="${x < val ? 'on' : ''}"></i>`).join('');
          return `<div class="sm-atrib">
            <span class="sa-nome">${NOME_ATRIB[k]}</span>
            <span class="sa-pontos" role="img" aria-label="${NOME_ATRIB[k]} ${val} de ${teto}">${pontos}</span>
            <span class="sa-valor mono">${val}</span>
            <span class="sa-teto mono">de ${teto}</span>
          </div>`;
        };
        return bloco('Vontade', `<div class="sm-medidor"><span class="sm-pips">${pips}</span><span class="v mono">${v}/${vMax}</span></div>`)
          + bloco('Atributos', `<div class="sm-atribs">${ATRIBUTOS.map(linha).join('')}</div>`, 'Até onde a espécie chega')
          + bloco('Na luta', dl([
            ['Social', `<span class="mono">${socialDoNivel(p.nivel)}</span>`],
            ['Perícia', `<span class="mono">${periciaDoNivel(p.nivel)}</span> <span class="sm-fraco">· ${e(nomePosto(p.nivel))}</span>`],
            ['Contra físico', `Vitalidade <span class="mono">${p.stats.vit}</span>`],
            ['Contra especial', `Instinto <span class="mono">${p.stats.ins}</span>`],
            ['Fraco contra', e(this.fraquezas(p.tipos).join(', ') || '—')],
            ['Resiste a', e(this.resistencias(p.tipos).join(', ') || '—')]
          ]));
      },

      golpes: () => {
        const cartas = p.golpes.map(gs => {
          const g = GOLPES[gs.nome] || {};
          const cor = COR_TIPO[g.t] || '#8a8f99';
          const c = this.contaDoGolpe(p, gs.nome), efeito = this.efeitoDoGolpe(gs.nome);
          return `<div class="sm-golpe" style="--gt:${cor}">
            <div class="gt"><span class="gn">${e(gs.nome)}</span>${g.t ? this.tipoTag(g.t) : ''}
              <span class="gcat">${{fis:'Físico', esp:'Especial', status:'Status'}[g.c] || '—'}</span></div>
            <dl class="gl">
              <dt>Precisão</dt><dd>${e(c.precisao)}</dd>
              ${c.dano ? `<dt>Dano</dt><dd>${e(c.dano)}</dd>` : ''}
            </dl>
            ${efeito ? `<div class="gef">${e(efeito)}</div>` : ''}
          </div>`;
        });
        while (cartas.length < 4) cartas.push('<div class="sm-golpe vago">—</div>');
        return bloco('Golpes', `<div class="sm-golpes">${cartas.join('')}</div>`, 'O dano ainda perde a defesa de quem leva');
      },

      vinculo: () => {
        const moral = Math.max(0, Math.min(100, p.moral || 0));
        const oculta = typeof Mewtwo !== 'undefined' && Mewtwo.escondeMoral(p);
        const palavra = oculta ? 'Não dá pra dizer'
                      : moral >= 90 ? 'Inseparável' : moral >= 70 ? 'Confia em você' : moral >= 50 ? 'Pegando confiança'
                      : moral >= 30 ? 'Desconfiad' + pron(p).o : 'Distante';
        const af = typeof linhaDeAfinidade === 'function' ? linhaDeAfinidade(p) : null;
        const fome = noTime && !p.morto && typeof Fome !== 'undefined' ? Fome.estado(p) : null;
        const par = noTime && typeof parDe === 'function' ? parDe(p) : null;
        return bloco('Moral', `<div class="sm-moral">
            <div class="sm-moral-cab"><b>${e(palavra)}</b><span class="mono">${oculta ? '?' : moral}/100</span></div>
            <div class="rep-barra bom"><i style="width:${oculta ? 0 : moral}%"></i></div>
          </div>`)
          + bloco('Com você', dl([
            ['Afinidade', af ? M(af) : '<span class="sm-fraco">Ainda não dá pra dizer</span>'],
            ['Fome', noTime && !p.morto ? (fome ? `<span class="time-fome${fome === 'faminto' ? ' grave' : ''}">${M(fome)}</span>` : 'Alimentad' + pron(p).o) : ''],
            ['Par no time', par ? e(nomeExib(par)) : ''],
            ['Onde está', noTime ? 'No time' : noPC ? 'No PC' : 'Não voltou']
          ]));
      }
    };

    const volta = noPC || this._sumarioDe === 'pc' ? `UI.modalPC('${uid}')` : 'UI.modalTime()';
    /* a janela inteira na cor dos tipos: abas, blocos, golpes e pontos */
    this.modal('', cabeca + `<div class="sm-folha" role="tabpanel">${abas[atual]()}</div>
      <div class="sm-pe"><button class="btn" onclick="${volta}">Voltar</button></div>`, true, 'sumario', {'--t1': t1, '--t2': t2});
  },

  /* Pokédex, PokéNav, Cartão e Mapa moram no bolso de Itens-chave:
     aberto um deles, o topo é o caminho de volta pra mochila. */
  abasMochila(atual){
    const ap = APARELHOS.find(a => a.id === atual);
    if (!ap) return '';
    return `<nav class="volta-mochila" aria-label="Mochila">
      <button class="aba-volta" onclick="UI.modalItens(null, 'chave')">${imgBolso('chave')}<span>Mochila</span></button>
      <span class="aparelho-aberto">${imgItem(ap.item)}<span>${this.esc(ap.nome)}</span></span>
    </nav>`;
  },

  /* Ajustes: o que não é do jogo, e sim de quem joga. */
  modalAjustes(){
    const salva = molduraSalva();
    this._molduraProva = null;
    this.modal('Ajustes', `
      <h3>Cor do jogo</h3>
      <div class="ajuste-moldura">
        <div class="bolinhas" role="radiogroup" aria-label="Cor do jogo">
          ${CORES_MOLDURA.map(c => `<button class="bolinha${c.id === salva ? ' sel' : ''}" role="radio"
              aria-checked="${c.id === salva}" aria-label="${c.nome}" title="${c.nome}" data-cor="${c.id}"
              style="--c1:${c.c1};--c2:${c.c2};--c-brilho:${c.brilho}" onclick="UI.provarMoldura('${c.id}')"></button>`).join('')}
        </div>
        <div class="moldura-pe">
          <span class="moldura-nome" id="moldura-nome">${this.esc((CORES_MOLDURA.find(c => c.id === salva) || CORES_MOLDURA[0]).nome)}</span>
          <button class="btn mini" id="moldura-salvar" onclick="UI.salvarMoldura()" disabled>Salvar</button>
        </div>
      </div>
      ${this.ajustesDeSom()}
      ${typeof Letra !== 'undefined' ? Letra.ajustes() : ''}
      ${typeof Dificuldade !== 'undefined' ? Dificuldade.ajustes() : ''}
      ${Velocidade.ajustes()}
      ${Estado.dados ? `<h3>Salvar</h3>
      <button class="escolha com-icone" onclick="UI.modalSalvar()">${svgIcone('salvar')}<span class="esc-rot">Baixar o save<small class="esc-det">a jornada inteira num arquivo .json · na abertura, Carregar jogo lê de volta</small></span></button>` : ''}
      <h3>Ajuda</h3>
      <button class="escolha com-icone" onclick="UI.modalRegras()">${svgIcone('dado')}<span class="esc-rot">Regras<small class="esc-det">todas as contas do jogo, com os números</small></span></button>
      <button class="escolha com-icone" onclick="UI.modalTutorial()">${svgIcone('pergunta')}<span class="esc-rot">Tutorial<small class="esc-det">a primeira hora, passo a passo</small></span></button>
      ${typeof TutorialLuta !== 'undefined' ? `<button class="escolha com-icone" id="tl-rever" onclick="TutorialLuta.rever(this)">${svgIcone('lutar')}<span class="esc-rot">Tutorial da luta<small class="esc-det">${TutorialLuta.textoDoRever()}</small></span></button>` : ''}`, false, 'ajustes');
  },

  /* ========================================================
     SALVAR E CARREGAR — o save num arquivo .json (ArquivoSave)
     O Salvar baixa na hora do toque e a janela é o recibo; o Carregar
     jogo, na abertura, mostra de quem é a jornada do arquivo antes de
     pôr ela no lugar da do navegador.
     ======================================================== */
  /* "Capítulo 12 · O título" de um save qualquer; curto, só o número */
  /* depois do fim, o save só tem capítulo quando está dentro de um das
     ilhas, que contam do 1 (numeroDoPosJogo); entre um e outro, é o fim */
  capDoPosJogoNoSave(d){
    const cap = d && typeof Historia !== 'undefined' ? Historia.capitulo(d.capitulo) : null;
    return cap && cap.posJogo && !(Array.isArray(d.capitulosFechados) ? d.capitulosFechados : []).includes(cap.num) ? cap : null;
  },
  capituloDoSave(d, curto){
    const ilha = d.depoisDoFim ? this.capDoPosJogoNoSave(d) : null;
    if (ilha && typeof numeroDoCapitulo === 'function') return numeroDoCapitulo(ilha) + (ilha.titulo && !curto ? ' · ' + ilha.titulo : '');
    /* depois do fim: não tem capítulo, tem o final que você viveu */
    if (d.depoisDoFim) return 'Depois do fim' + (!curto && d.depoisDoFim.titulo ? ' · ' + String(d.depoisDoFim.titulo) : '');
    const cap = typeof Historia !== 'undefined' ? Historia.capitulo(d.capitulo) : null;
    if (cap && typeof numeroDoCapitulo === 'function') return numeroDoCapitulo(cap) + (cap.titulo && !curto ? ' · ' + cap.titulo : '');
    return 'Capítulo ' + Math.max(1, Math.floor(+d.capitulo || 0));
  },
  /* 27/10/2026, às 14:03 */
  dataDoSave(iso){
    const t = new Date(iso);
    if (isNaN(t)) return '';
    return t.toLocaleDateString('pt-BR') + ', às ' + t.toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
  },
  /* O cartão de uma jornada guardada: quem, até onde e com quem. Tudo
     que sai do save passa pelo esc — o arquivo pode ter vindo de outra
     pessoa —, e o rosto só entra com caminho de arquivo limpo. */
  cartaoDoSave(d, nota){
    const e = x => this.esc(String(x == null ? '' : x));
    const j = d.jogador || {};
    const nIns = (Array.isArray(d.insignias) ? d.insignias : []).filter(i => i !== 'Título de Campeão' && i !== 'Campeão de Kanto').length;
    const dias = Math.max(1, Math.floor(+(d.relogio || {}).dia || 1));
    const lugar = d.local && typeof LOCAIS !== 'undefined' && LOCAIS[d.local] ? LOCAIS[d.local].nome : '';
    const rosto = FotoJogador.doSave(j, d);
    const time = (d.time || []).slice(0, 6).map(p =>
      `<span class="save-pk" title="${e(nomeExib(p))} · Nv ${e(p.nivel)}">${imgSprite({dex:p.dex, shiny:!!p.shiny}, 'icone')}</span>`).join('');
    const notas = [].concat(nota || []);
    if (d.lutaSalva) notas.push('no meio de uma luta, que volta junto');
    const cap = typeof Historia !== 'undefined' && !d.depoisDoFim ? Historia.capitulo(d.capitulo) : this.capDoPosJogoNoSave(d);
    const titulo = cap ? cap.titulo : d.depoisDoFim && d.depoisDoFim.titulo;
    /* cada fato num chip, como no alto da tela: a linha quebra entre um
       e outro, nunca no meio */
    const fatos = [[lugar, 'alfinete'], [`${dias} ${dias === 1 ? 'dia' : 'dias'} de estrada`, 'relogio'],
      [`${nIns} ${nIns === 1 ? 'insígnia' : 'insígnias'}`, 'ginasio']].filter(f => f[0]);
    return `<div class="save-cartao">
      <span class="save-rosto${rosto ? '' : ' vazio'}" aria-hidden="true">${rosto
        ? `<img src="${e(rosto)}" alt="" onerror="this.parentNode.classList.add('vazio');this.remove()">` : ''}<b>${e((j.nome || '?').slice(0, 1).toUpperCase())}</b></span>
      <div class="save-quem">
        <b class="save-nome">${e(j.nome || 'Sem nome')}</b>
        <span class="save-capnum">${e(this.capituloDoSave(d, true))}</span>
        ${titulo ? `<span class="save-cap">${e(titulo)}</span>` : ''}
      </div>
      <div class="save-fatos">${fatos.map(([t, ic]) => `<span>${svgIcone(ic)}${e(t)}</span>`).join('')}</div>
      ${time ? `<div class="save-time" aria-label="Time">${time}</div>` : ''}
      ${notas.length ? `<p class="save-nota">${e(maiuscula(notas.join(' · ')))}</p>` : ''}
    </div>`;
  },

  /* Salvar: o toque já baixa o arquivo, e a janela é o recibo, com o
     que foi nele. O navegador pode barrar o download calado: na página
     publicada quem entrega é a publicação, que pergunta antes
     (ArquivoSave.entregar), e o texto também se copia. */
  modalSalvar(){
    if (!Estado.dados) return;
    this.modal('Salvar', `
      ${this.cartaoDoSave(Estado.dados, 'salvo agora')}
      <div id="save-status"><p class="sussurro" role="status">Salvando…</p></div>
      <p class="sussurro">O jogo também se salva sozinho neste navegador, a cada passo, no lugar da Jornada ${Estado.jornada}. O arquivo é uma cópia deste momento: pra continuar noutro aparelho ou noutro navegador, abra o jogo lá e escolha <b>Carregar jogo</b>, na abertura.</p>
      <div class="save-botoes">
        <button class="btn destaque" onclick="UI.salvarDeNovo()">${svgIcone('salvar')}Baixar de novo</button>
        <button class="btn" onclick="UI.copiarSave()">Copiar o texto</button>
      </div>
      <div id="save-copia"></div>`, false, 'salvar');
    this.salvarDeNovo();
  },
  statusDoSave(r){
    const nome = r && r.nome, b = nome ? `<b>${this.esc(nome)}</b>` : '';
    if (r && r.como === 'pagina')
      return `<p class="save-ok" role="status">${svgIcone('salvar')}<span>Salvo: ${b}.</span></p>`;
    if (r && r.como === 'recusou')
      return `<p class="sussurro" role="status">O arquivo não foi salvo. Dá pra baixar de novo ou copiar o texto.</p>`;
    if (r && r.como === 'espera')
      return `<p class="sussurro" role="status">Já tem uma pergunta de salvar aberta. Responda ela, ou baixe de novo daqui a pouco.</p>`;
    return nome
      ? `<p class="save-ok" role="status">${svgIcone('salvar')}<span>Baixado: ${b}. Se ele não aparecer nos downloads, copie o texto e guarde num arquivo .json.</span></p>`
      : `<p class="save-erro" role="alert">${svgIcone('alerta')}<span>O navegador não deixou montar o arquivo. Copie o texto e guarde num arquivo .json.</span></p>`;
  },
  async salvarDeNovo(){
    const r = await ArquivoSave.entregar();
    const el = document.getElementById('save-status');
    if (el) el.innerHTML = this.statusDoSave(r);
  },
  async copiarSave(){
    const texto = ArquivoSave.texto();
    const ok = await ArquivoSave.copiar(texto);
    const el = document.getElementById('save-copia');
    if (!el) return;
    el.innerHTML = ok
      ? `<p class="save-ok" role="status">${svgIcone('salvar')}<span>Copiado. Cole num arquivo de texto e salve com o fim <b>.json</b>, ou cole direto no Carregar jogo, noutro navegador.</span></p>`
      : `<p class="sussurro">O navegador não deixou copiar sozinho: o texto está aqui embaixo, já selecionado.</p>
         <textarea class="save-texto" id="save-texto" rows="6" readonly spellcheck="false" aria-label="Texto do save"></textarea>`;
    const ta = document.getElementById('save-texto');
    if (ta){ ta.value = texto; ta.focus(); ta.select(); }
  },

  /* Carregar jogo, na abertura: o .json que o Salvar baixou. O seletor
     de arquivo abre junto com a janela; o arquivo escolhido (ou solto
     na tela, ou o texto colado) mostra de quem é a jornada antes de
     trocar, e a do navegador, se tiver, diz que vai sair. */
  modalCarregar(abrirSeletor){
    this._saveLido = null;
    /* o lugar onde o arquivo entra: o da jornada em uso, se está vazio;
       senão o primeiro vazio; sem nenhum vazio, o da jornada em uso */
    this.alvoPadraoDoCarregar();
    this.janelaCarregar(null);
    if (abrirSeletor){ const i = document.getElementById('save-arquivo'); if (i) i.click(); }
  },
  janelaCarregar(lido){
    this.modal('Carregar jogo', `<div id="save-carregar">${this.corpoCarregar(lido)}</div>`, false, 'carregar');
    /* arquivo solto fora da caixa: sem isso o navegador abre o .json
       no lugar do jogo */
    const m = document.getElementById('modal');
    if (m){ m.addEventListener('dragover', ev => ev.preventDefault()); m.addEventListener('drop', ev => this.soltarSave(ev)); }
  },
  corpoCarregar(lido){
    const entrada = `<input type="file" id="save-arquivo" class="vis-oculto" accept=".json,application/json,text/plain"
      onchange="UI.lerArquivoDeSave(this.files && this.files[0]); this.value=''">`;
    if (lido && lido.dados){
      const alvo = this._alvoCarregar || Estado.jornada;
      const atual = ArquivoSave.doNavegador(alvo);
      /* em qual dos três lugares ela entra: tocar escolhe */
      const lugares = Array.from({length:JORNADAS_NO_NAVEGADOR}, (_, i) => {
        const n = i + 1, s = Estado.saveCru(n), tem = !!s || Estado.existeSave(n);
        return `<button type="button" class="save-lugar${n === alvo ? ' sel' : ''}${tem ? '' : ' vazio'}" role="radio" aria-checked="${n === alvo}"
          onclick="UI.alvoDoCarregar(${n})"><small>Jornada ${n}</small><b>${this.esc(s ? (s.jogador.nome || 'Sem nome') : tem ? 'Salva' : 'Vazia')}</b></button>`;
      }).join('');
      const onde = `<div class="save-lugares" role="radiogroup" aria-label="Onde a jornada entra">${lugares}</div>`;
      const troca = atual ? `<p class="save-troca">${svgIcone('alerta')}<span>A Jornada ${alvo} deste navegador (<b>${this.esc(atual.jogador.nome || 'sem nome')}</b>, ${this.esc(this.capituloDoSave(atual, true))}) sai, e esta entra no lugar dela. Pra guardar as duas, escolha um lugar vazio.</span></p>`
        : Estado.existeSave(alvo) ? `<p class="save-troca">${svgIcone('alerta')}<span>A jornada que está na Jornada ${alvo} sai, e esta entra no lugar dela.</span></p>` : '';
      /* o códice separa final de epílogo, e a nota também */
      const fins = (lido.finais || []).filter(ehFinalDeVerdade).length, eps = (lido.finais || []).filter(ehEpilogo).length;
      const codice = [fins ? `${fins} ${fins === 1 ? 'final' : 'finais'}` : '', eps ? `${eps} ${eps === 1 ? 'epílogo' : 'epílogos'}` : ''].filter(Boolean);
      const notas = [lido.salvoEm ? 'baixado em ' + this.dataDoSave(lido.salvoEm) : '',
        codice.length ? `${codice.join(' e ')} no códice, que somam com os deste navegador` : ''].filter(Boolean);
      return `${this.cartaoDoSave(lido.dados, notas)}
        <h3 class="save-onde">Onde ela entra</h3>${onde}${troca}
        <div class="save-botoes">
          <button class="btn destaque" onclick="UI.usarSaveLido()">${svgIcone('carregar')}Carregar esta jornada</button>
          <label class="btn" for="save-arquivo">Escolher outro arquivo</label>
        </div>${entrada}`;
    }
    return `${lido && lido.erro ? `<p class="save-erro" role="alert">${svgIcone('alerta')}<span>${this.esc(lido.erro)}</span></p>` : ''}
      <label class="save-zona" ondragover="event.preventDefault();this.classList.add('sobre')" ondragleave="this.classList.remove('sobre')">
        ${svgIcone('carregar')}<span><b>Escolher o arquivo do save</b><small>o .json que o Salvar baixou — ou arraste ele pra cá</small></span>
        ${entrada}
      </label>
      <details class="save-colar"><summary>Colar o texto do save</summary>
        <textarea id="save-colado" class="save-texto" rows="5" spellcheck="false" aria-label="Texto do save"></textarea>
        <button class="btn mini" onclick="UI.lerTextoDeSave(document.getElementById('save-colado').value)">Ler o texto</button>
      </details>
      <p class="sussurro">Carregar põe a jornada do arquivo num dos três lugares deste navegador, do jeito que ela estava quando foi baixada. Depois de ler o arquivo, você escolhe qual.</p>`;
  },
  alvoPadraoDoCarregar(){
    const vazio = n => !Estado.existeSave(n);
    const lugares = Array.from({length:JORNADAS_NO_NAVEGADOR}, (_, i) => i + 1);
    this._alvoCarregar = vazio(Estado.jornada) ? Estado.jornada : (lugares.find(vazio) || Estado.jornada);
  },
  alvoDoCarregar(n){
    this._alvoCarregar = n;
    const caixa = document.getElementById('save-carregar');
    if (caixa && this._saveLido) caixa.innerHTML = this.corpoCarregar(this._saveLido);
  },
  lerArquivoDeSave(arq){
    if (!arq) return;
    if (arq.size > 30 * 1024 * 1024) return this.mostrarSaveLido({erro:'Esse arquivo é grande demais pra ser um save.'});
    const r = new FileReader();
    r.onload = () => this.mostrarSaveLido(ArquivoSave.ler(r.result));
    r.onerror = () => this.mostrarSaveLido({erro:'O navegador não conseguiu ler esse arquivo.'});
    r.readAsText(arq);
  },
  lerTextoDeSave(texto){
    if (!String(texto || '').trim()) return this.mostrarSaveLido({erro:'Cole o texto do save na caixa antes de ler.'}, '');
    this.mostrarSaveLido(ArquivoSave.ler(texto), texto);
  },
  /* o .json solto na abertura ou na janela */
  soltarSave(ev){
    ev.preventDefault(); ev.stopPropagation();
    document.querySelectorAll('.save-zona.sobre').forEach(z => z.classList.remove('sobre'));
    const arq = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (arq) this.lerArquivoDeSave(arq);
  },
  mostrarSaveLido(lido, colado){
    this._saveLido = lido && lido.dados ? lido : null;
    const caixa = document.getElementById('save-carregar');
    if (caixa) caixa.innerHTML = this.corpoCarregar(lido);
    else { this.alvoPadraoDoCarregar(); this.janelaCarregar(lido); }
    /* erro no texto colado: a caixa fica aberta com o texto, pra
       consertar ali mesmo (o valor vai pelo DOM, nunca pelo esc, que
       resolveria as marcas de gênero de dentro do save) */
    const ta = colado != null && !this._saveLido ? document.getElementById('save-colado') : null;
    if (ta){ ta.value = colado; ta.closest('details').open = true; ta.focus(); }
  },
  usarSaveLido(){
    const lido = this._saveLido;
    if (!lido) return;
    this._saveLido = null;
    ArquivoSave.usar(lido.dados, lido.finais, this._alvoCarregar || Estado.jornada);
  },

  /* ========================================================
     MOCHILA — a bolsa aberta, no jeito da mochila dos jogos de hoje
     Três partes no forro: os bolsos (coluna no computador, faixa no
     celular), a lista do bolso aberto e a ficha do item tocado, com o
     que dá pra fazer com ele e, pra TM, pedra e item de segurar, o
     time de relance. Trocar de bolso ou de item redesenha só o miolo
     (a bolsa não abre de novo a cada toque); a cor continua a da
     bolsa que você carrega (paletaMochila).
     ======================================================== */
  modalItens(modo, bolsoPedido){
    const luta = modo === 'luta' && emLuta();
    /* na luta, o de Itens-chave e o de TMs não abrem */
    const bolsos = BOLSOS.filter(b => !luta || !b.foraDaLuta);
    const quer = bolsoPedido || (bolsos.some(b => b.id === this._bolso) ? this._bolso : (luta ? 'remedios' : 'itens'));
    const atual = (bolsos.find(b => b.id === quer) || bolsos[0]).id;
    this._bolso = atual;
    this._mochLuta = luta;
    const aberta = document.querySelector('#modal .modal.mochila-cheia');
    /* no celular a ficha abre por cima da lista quando você toca num
       item, e a janela que abre de novo começa com a lista inteira */
    if (!aberta) this._mochFicha = false;
    const html = this.mioloMochila(luta, atual, bolsos);
    const vars = paletaMochila(mochilaAtual().cor);
    if (aberta && aberta.dataset.luta === String(luta)){
      aberta.querySelector('.modal-corpo').innerHTML = html;
      for (const [k, v] of Object.entries(vars)) aberta.style.setProperty(k, v);
      return;
    }
    this.modal('', html, false, 'mochila mochila-cheia com-x', vars);
    const m = document.querySelector('#modal .modal.mochila-cheia');
    if (m) m.querySelector('.moch').classList.toggle('vendo-ficha', !!this._mochFicha);
    if (m){ m.dataset.luta = String(luta); m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Mochila'); }
  },

  /* o que mora em cada bolso: [nome, quantidade, quebrado], já na ordem
     das categorias; ferramenta quebrada tem linha própria */
  itensDoBolso(id, luta){
    const d = Estado.dados;
    const aparelhos = luta ? [] : APARELHOS.filter(a => a.tem());
    const itens = Object.entries(d.itens).filter(([n, q]) => q > 0 && bolsoDoItem(n) === id
      && !(id === 'chave' && aparelhos.some(a => a.item === n)));
    const ORDEM = ['Captura','Recuperação','Treinador','Máquina','Campo','Evolução','Segurado','Vínculo','Fóssil','Ferramenta','Vestuário','Outro'];
    const grupos = {};
    for (const [n, q] of itens){
      const c = CONSUMIVEL_DE_CAMPO.has(n) ? 'Campo' : categoriaItem(n);
      const dura = typeof Desgaste !== 'undefined' && Desgaste.dura(n);
      const quebradas = dura ? Desgaste.quebrados(n) : 0;
      const g = (grupos[c] = grupos[c] || []);
      if (q - quebradas > 0) g.push([n, q - quebradas, false]);
      if (quebradas) g.push([n, quebradas, true]);
    }
    return ORDEM.filter(c => grupos[c] && grupos[c].length).map(c => ({cat:c, itens:grupos[c]}));
  },

  /* serve agora? — na luta, o que vale no meio da briga; fora, o que
     tem uso pela mochila */
  servePraLuta(n){
    const info = ITENS_INFO[n] || {};
    return info.tipo === 'bola' ? Batalha.tipo !== 'treinador' : usavelEmBatalha(n);
  },

  mioloMochila(luta, atual, bolsos){
    const d = Estado.dados;
    const todos = Object.entries(d.itens).filter(([,q]) => q > 0);
    const total = todos.reduce((a, [,q]) => a + q, 0);
    const bolsa = mochilaAtual();
    const B = BOLSOS.find(b => b.id === atual);
    const aparelhos = luta || atual !== 'chave' ? [] : APARELHOS.filter(a => a.tem());
    const grupos = this.itensDoBolso(atual, luta);
    const conta = id => this.itensDoBolso(id, luta).reduce((a, g) => a + g.itens.length, 0)
      + (id === 'chave' && !luta ? APARELHOS.filter(a => a.tem()).length : 0);
    const L = luta ? "'luta'" : 'null';

    const cab = `<header class="moch-cab">
      <span class="moch-bolsa"><img src="${desenhoDaBolsa(bolsa)}" alt=""></span>
      <span class="moch-cab-txt">
        <b class="moch-nome">${this.esc(bolsa.nome)}</b>
        <span class="moch-peso">${total} ${total === 1 ? 'unidade' : 'unidades'} · ${todos.length} ${todos.length === 1 ? 'tipo' : 'tipos'}</span>
        ${luta ? '<span class="moch-luta">Na luta · usar gasta a sua vez</span>' : ''}
      </span>
    </header>`;

    const nav = `<nav class="moch-bolsos" role="tablist" aria-label="Bolsos da mochila">${bolsos.map(b => {
      const n = conta(b.id);
      return `<button class="moch-bolso${b.id === atual ? ' sel' : ''}" role="tab" aria-selected="${b.id === atual}"
        style="--bolso:${b.cor}" onclick="UI.modalItens(${L}, '${b.id}')">
        ${imgBolso(b.id)}<span class="moch-bolso-nome">${b.nome}</span>${n ? `<span class="moch-bolso-n">${n}</span>` : ''}
      </button>`;
    }).join('')}</nav>`;

    /* a seleção: a de antes, se ainda está no bolso; senão o primeiro
       que serve (na luta) ou o primeiro da lista */
    const linhas = grupos.flatMap(g => g.itens);
    const ant = this._mochSel;
    let sel = ant && linhas.find(([n,, qb]) => n === ant.n && qb === ant.quebrado);
    if (!sel) sel = (luta && linhas.find(([n]) => this.servePraLuta(n))) || linhas[0] || null;
    this._mochSel = sel ? {n:sel[0], quebrado:sel[2]} : null;

    const cat = t => `<h3 class="moch-cat">${this.esc(t)}</h3>`;
    const aparelhosHTML = aparelhos.length ? cat('Aparelhos') + aparelhos.map(a => `<button class="moch-item aparelho" onclick="${a.abrir}">
        <span class="moch-ic">${imgItem(a.item)}</span>
        <span class="moch-item-txt"><span class="moch-item-nome">${this.esc(a.nome)}${a.novos && a.novos() ? `<b class="aparelho-novos">${a.novos()}</b>` : ''}</span>
          <small>${this.esc(a.ficha())}</small></span>
        <span class="moch-abrir" aria-hidden="true">Abrir ›</span>
      </button>`).join('') : '';
    const variasCats = grupos.length > 1 || !!aparelhosHTML;
    const lista = grupos.map(g => (variasCats ? cat(NOME_DA_CATEGORIA[g.cat] || g.cat) : '')
      + g.itens.map(([n, q, qb]) => this.linhaMochila(n, q, qb, luta, sel && sel[0] === n && sel[2] === qb)).join('')).join('');
    const vazio = !lista && !aparelhosHTML
      ? `<p class="moch-nada">${todos.length ? 'Nada neste bolso.' : 'A mochila está vazia. Tudo o que você tiver vai ter vindo de alguém ou de algum balcão.'}</p>` : '';

    return `<div class="moch${this._mochFicha && sel ? ' vendo-ficha' : ''}" style="--bolso:${B.cor}">
      ${cab}${nav}
      <section class="moch-lista" role="tabpanel" aria-label="${this.esc(B.nome)}" onkeydown="UI.mochilaTecla(event)">${aparelhosHTML}${lista}${vazio}</section>
      <aside class="moch-ficha" aria-live="polite">${sel ? this.voltaDaFicha() + this.fichaMochila(sel[0], sel[2], luta) : ''}</aside>
    </div>`;
  },

  /* no celular, a ficha cobre a lista: esta barra volta pra ela (no
     computador a ficha mora do lado, e a barra não aparece) */
  voltaDaFicha(){
    return `<button class="mf-volta" onclick="UI.mochilaFecharFicha()" aria-label="Voltar pra lista do bolso">
      <span aria-hidden="true">‹</span> Lista</button>`;
  },

  mochilaFecharFicha(){
    this._mochFicha = false;
    const caixa = document.querySelector('#modal .moch');
    if (!caixa) return;
    caixa.classList.remove('vendo-ficha');
    const sel = caixa.querySelector('.moch-item.sel');
    if (sel) sel.focus({preventScroll:false});
  },

  /* uma linha da lista: ícone, nome (com o desgaste, se gasta) e quantas */
  linhaMochila(n, q, quebrado, luta, sel){
    const at = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const info = ITENS_INFO[n] || {};
    let marca = '';
    if (quebrado) marca = `<span class="uso-tag uso-quebrado">${this.esc(Desgaste.rotulo(n, 'quebrado'))}</span>`;
    else if (typeof Desgaste !== 'undefined' && Desgaste.dura(n)){
      const est = Desgaste.estado(n), c = est.replace(/ /g, '-');
      marca = `<span class="uso-barra uso-${c}" title="${at(Desgaste.rotulo(n, est))}"><i style="width:${Math.round((1 - Desgaste.fracao(n)) * 100)}%"></i></span>`;
    } else if (info.tipo === 'bolsa' && mochilaAtual().nome === n) marca = '<span class="uso-tag uso-em-uso">em uso</span>';
    const apagado = luta && !this.servePraLuta(n);
    return `<button class="moch-item${sel ? ' sel' : ''}${quebrado ? ' quebrado' : ''}${apagado ? ' apagado' : ''}"
      data-item="${at(n)}" data-quebrado="${quebrado ? 1 : 0}" aria-pressed="${!!sel}" onclick="UI.mochilaVer(this)">
      <span class="moch-ic">${imgItem(n)}</span>
      <span class="moch-item-txt"><span class="moch-item-nome">${this.esc(n)}</span>${marca}${
        info.tipo === 'tm' && info.ger ? `<small class="moch-ger">${info.ger === 1 ? 'Red/Blue' : 'Gold/Silver'}</small>` : ''}</span>
      <span class="moch-q">×${q}</span>
    </button>`;
  },

  /* a ficha do item tocado */
  fichaMochila(n, quebrado, luta){
    const at = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const info = ITENS_INFO[n] || {};
    const d = Estado.dados;
    const q = Estado.contaItem(n);
    const c = CONSUMIVEL_DE_CAMPO.has(n) ? 'Campo' : categoriaItem(n);
    const dura = typeof Desgaste !== 'undefined' && Desgaste.dura(n);
    const f = FERRAMENTA_FEMININA.has(n);
    const bolsa = mochilaAtual();
    const emUso = info.tipo === 'bolsa' && bolsa.nome === n;
    const quantas = dura ? (quebrado ? Desgaste.quebrados(n) : q - Desgaste.quebrados(n)) : q;

    /* o estado da ferramenta: a barra e o nome dele */
    let uso = '';
    if (quebrado) uso = `<div class="mf-uso quebrado"><span>${this.esc(maiuscula(Desgaste.rotulo(n, 'quebrado')))}</span></div>`;
    else if (dura){
      const est = Desgaste.estado(n), cl = est.replace(/ /g, '-');
      uso = `<div class="mf-uso"><span>${this.esc(maiuscula(Desgaste.rotulo(n, est)))}</span>
        <span class="uso-barra uso-${cl}" aria-hidden="true"><i style="width:${Math.round((1 - Desgaste.fracao(n)) * 100)}%"></i></span></div>`;
    }

    /* o time de relance: quem aprende a TM, em quem a pedra funciona,
       quem já segura alguma coisa (e, no Eviolite, quem já não evolui) */
    let time = '';
    const vivos = (d.time || []).filter(p => !p.morto);
    const icone = (p, cl, rot) => `<span class="mf-p ${cl}" title="${at(nomeExib(p) + ' · ' + rot)}">${imgSprite(p, 'icone')}<small>${this.esc(rot)}</small></span>`;
    if (!quebrado && vivos.length){
      if (info.tipo === 'tm' && info.golpe){
        time = vivos.map(p => p.golpes.some(g => g.nome === info.golpe) ? icone(p, 'ja', 'já sabe')
          : aprendeTM(p, n) ? icone(p, 'sim', 'aprende') : icone(p, 'nao', 'não aprende')).join('');
      } else if (info.tipo === 'pedra'){
        const tab = pedrasDe(n) || {};
        time = vivos.map(p => tab[p.dex] ? icone(p, 'sim', 'funciona') : icone(p, 'nao', 'nada')).join('');
      } else if (info.tipo === 'cabo'){
        /* quem evolui trocado segurando um item: sem o item, não vai */
        time = vivos.map(p => { const c = evolucaoPeloCabo(p);
          return !c ? icone(p, 'nao', 'nada') : c.pronto ? icone(p, 'sim', 'funciona') : icone(p, 'nao', 'falta item'); }).join('');
      } else if (info.tipo === 'equipar'){
        const naoPega = p => info.efeito && info.efeito.soQuemEvolui && !aindaEvolui(p.dex);
        time = vivos.map(p => p.segurando === n ? icone(p, naoPega(p) ? 'nao' : 'ja', naoPega(p) ? 'segura à toa' : 'segura')
          : naoPega(p) ? icone(p, 'nao', 'não evolui')
          : p.segurando ? icone(p, 'nao', 'mão ocupada') : icone(p, 'sim', 'mão livre')).join('');
      }
    }

    /* o que dá pra fazer com ele */
    const btn = (rot, acao, cl, ic) => `<button class="mf-btn ${cl || ''}" data-item="${at(n)}" onclick="${acao}">${ic ? svgIcone(ic, 'mf-btn-ic') : ''}<span>${rot}</span></button>`;
    const acoes = [];
    let nota = '';
    if (luta){
      if (info.tipo === 'bola'){
        if (Batalha.tipo !== 'treinador') acoes.push(btn('Arremessar', 'UI.usarNaLuta(this.dataset.item)', 'bola', 'bola'));
        else nota = 'Pokémon de treinador não se captura.';
      } else if (usavelEmBatalha(n)){
        acoes.push(btn(info.tipo === 'curaJogador' ? 'Usar em você' : 'Usar', 'UI.usarNaLuta(this.dataset.item)', 'usar', 'cura'));
      } else nota = 'No meio da luta, isso fica na mochila.';
    } else if (quebrado){
      acoes.push(btn('Descartar', 'UI.descartarFerramenta(this.dataset.item)', 'perigo', 'alerta'));
      nota = `Não serve pra nada assim. Dá pra descartar e comprar outr${f ? 'a' : 'o'}.`;
    } else {
      const usavel = ['pedra','cabo','curaJogador','cura','revive','status','moral','repelente','vontade','tm','vontadeMais'].includes(info.tipo)
        || (info.tipo === 'mapa' && d.modo === 'mundo');
      if (usavel){
        const rot = info.tipo === 'tm' ? 'Ensinar' : info.tipo === 'mapa' ? 'Abrir o mapa' : info.tipo === 'curaJogador' ? 'Usar em você' : 'Usar';
        acoes.push(btn(rot, 'UI.usarDaMochila(this.dataset.item)', 'usar', info.tipo === 'mapa' ? 'mapa' : info.tipo === 'tm' ? 'brilho' : 'cura'));
      }
      if (info.tipo === 'equipar') acoes.push(btn('Dar pra segurar', 'UI.menuEquiparItem(this.dataset.item)', 'segurar', 'itens'));
      if (info.tipo === 'ovo' && typeof Creche !== 'undefined') nota = Creche.notaDosOvos();
      if (info.tipo === 'bolsa'){
        if (emUso) nota = 'É a que está nas suas costas.';
        else acoes.push(btn('Usar esta bolsa', 'UI.usarBolsa(this.dataset.item)', 'segurar', 'itens'));
      }
    }

    const desc = info.desc && info.tipo !== 'bola' ? descricaoItem(n) : '';
    return `<div class="mf" data-item="${at(n)}">
      <div class="mf-topo">
        <span class="mf-pedestal${quebrado ? ' quebrado' : ''}">${imgItem(n, 'mf-ic')}</span>
        <div class="mf-tit">
          <h3 class="mf-nome">${this.esc(n)}</h3>
          <span class="mf-tags"><span class="mf-tag">${this.esc(NOME_DA_CATEGORIA[c] || c)}</span>${
            /* o número da TM se repete entre as gerações (TM01 é Mega Punch e
               Dynamic Punch): a geração vai na ficha */
            info.tipo === 'tm' && info.ger ? `<span class="mf-tag">${info.ger === 1 ? '1ª geração · Red/Blue' : '2ª geração · Gold/Silver'}</span>` : ''
          }<span class="mf-tag n">×${quantas} na mochila</span></span>
        </div>
      </div>
      ${uso}
      ${info.tipo === 'tm' && info.golpe ? `<div class="mf-golpe">${this.cartaoGolpe(info.golpe)}</div>` : ''}
      ${fichaItem(n) && info.tipo !== 'tm' ? `<p class="mf-efeito">${this.esc(fichaItem(n))}</p>` : ''}
      ${desc ? `<p class="mf-desc">${this.esc(desc)}</p>` : ''}
      ${time ? `<div class="mf-time">${time}</div>` : ''}
      ${nota ? `<p class="mf-nota">${this.esc(nota)}</p>` : ''}
      ${acoes.length ? `<div class="mf-acoes">${acoes.join('')}</div>` : ''}
    </div>`;
  },

  /* tocar num item: só a seleção e a ficha mudam */
  mochilaVer(btn){
    const caixa = btn && btn.closest('.moch');
    if (!caixa) return;
    const n = btn.dataset.item, quebrado = btn.dataset.quebrado === '1';
    this._mochSel = {n, quebrado};
    caixa.querySelectorAll('.moch-item.sel').forEach(b => { b.classList.remove('sel'); b.setAttribute('aria-pressed', 'false'); });
    btn.classList.add('sel'); btn.setAttribute('aria-pressed', 'true');
    const ficha = caixa.querySelector('.moch-ficha');
    ficha.innerHTML = this.voltaDaFicha() + this.fichaMochila(n, quebrado, this._mochLuta);
    ficha.scrollTop = 0;
    this._mochFicha = true;
    caixa.classList.add('vendo-ficha');
  },

  /* setas sobem e descem na lista; Enter faz a primeira coisa da ficha */
  mochilaTecla(ev){
    const linha = ev.target && ev.target.closest && ev.target.closest('.moch-item');
    if (!linha) return;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp'){
      const todas = [...linha.closest('.moch-lista').querySelectorAll('.moch-item')];
      const i = todas.indexOf(linha) + (ev.key === 'ArrowDown' ? 1 : -1);
      if (todas[i]){ ev.preventDefault(); todas[i].focus(); if (!todas[i].classList.contains('aparelho')) this.mochilaVer(todas[i]); }
    } else if (ev.key === 'Enter' && linha.classList.contains('sel')){
      const b = document.querySelector('#modal .moch-ficha .mf-btn');
      if (b){ ev.preventDefault(); b.click(); }
    }
  },

  /* na luta: a bola e o remédio de você gastam a vez na hora; o resto
     pergunta em quem */
  usarNaLuta(n){
    const info = ITENS_INFO[n] || {};
    if (!Estado.contaItem(n) || !emLuta()) return;
    if (info.tipo === 'bola' || info.tipo === 'curaJogador'){
      this.fecharModal(); this.modoBatalha = 'menu';
      return Jogo.acaoBatalha(info.tipo === 'bola' ? {tipo:'bola', nome:n} : {tipo:'item', nome:n});
    }
    this.bagEmQuem(n);
  },

  descartarFerramenta(nome){
    if (typeof Desgaste === 'undefined' || !Desgaste.quebrados(nome)) return;
    const f = FERRAMENTA_FEMININA.has(nome);
    this.modal('', `<div class="confirma-compra">
        <div class="cc-item">${imgItem(nome)}<span class="cc-nome">${this.esc(nome)} quebrad${f ? 'a' : 'o'}</span></div>
        <p>Descartar ${f ? 'a' : 'o'} ${this.esc(nome.toLowerCase())} quebrad${f ? 'a' : 'o'}? Não tem volta.</p>
        <div class="cc-botoes">
          <button class="btn perigo" onclick="UI.confirmarDescarte('${nome.replace(/'/g, "\\'")}')">Descartar</button>
          <button class="btn" onclick="UI.modalItens()">Não</button>
        </div></div>`, true, 'mochila');
  },
  confirmarDescarte(nome){
    if (typeof Desgaste === 'undefined' || !Desgaste.descartar(nome)) return this.modalItens();
    Estado.salvar('auto');
    this.modalItens();
  },

  usarBolsa(nome){
    if (!Estado.contaItem(nome)) return;
    Estado.dados.jogador.bolsa = nome;
    Estado.salvar('auto');
    this.modalItens();
    /* a mochila da foto do alto da tela é a bolsa que você carrega */
    const rosto = document.querySelector('.topo-rosto img'), src = retratoDoJogador();
    if (rosto && src && rosto.getAttribute('src') !== src) rosto.src = src;
  },

  /* ---------- TM ----------
     Como nos jogos: a lista do time diz na hora quem aprende e quem não
     aprende. Quem já sabe quatro golpes escolhe qual esquecer, e a TM só
     some se o golpe ficar. */
  ensinarTM(nome){
    const info = ITENS_INFO[nome] || {};
    const golpe = info.golpe;
    const time = (Estado.dados.time || []).filter(p => !p.morto);
    const linhas = time.map(p => {
      const sabe = p.golpes.some(g => g.nome === golpe);
      const pode = aprendeTM(p, nome);
      const estado = sabe ? 'já sabe' : (pode ? 'aprende' : 'não aprende');
      return `<button class="escolha com-item tm-alvo${pode && !sabe ? '' : ' nao'}" ${pode && !sabe ? '' : 'disabled'}
        onclick="UI.ensinarTMa('${p.uid}','${nome.replace(/'/g, "\\'")}')">
        ${imgSprite(p, 'icone')}${this.esc(nomeExib(p))} <span class="pd">Nv ${p.nivel} · ${estado}</span></button>`;
    }).join('');
    this.modal(nome, `<div class="aprender-novo">${this.cartaoGolpe(golpe)}</div>
      <p class="sussurro">Ensinar pra quem?</p>${linhas || '<p class="nada">Ninguém no time.</p>'}`, false, 'mochila');
  },
  ensinarTMa(uid, nome){
    const p = (Estado.dados.time || []).find(x => x.uid === uid);
    const golpe = (ITENS_INFO[nome] || {}).golpe;
    if (!p || !golpe || !aprendeTM(p, nome) || !Estado.contaItem(nome)) return;
    const quem = this.esc(nomeExib(p));
    const pronto = (velho) => {
      Estado.usarItem(nome);
      Estado.registrar(`${nomeExib(p)} aprendeu ${golpe} com a ${nome}.`);
      Estado.salvar('auto');
      this.modal('', `${velho ? `<p>1, 2 e… pronto! ${quem} esqueceu <b>${this.esc(velho)}</b>.</p>` : ''}
        <p>E… ${quem} aprendeu <b>${this.esc(golpe)}</b>!</p>`, false, 'mochila');
    };
    if (p.golpes.length < 4){ ofertarGolpe(p, golpe); return pronto(null); }
    this.perguntarGolpe(p, golpe, 'modal', (i) => {
      if (i < 0){
        aprenderNoLugar(p, golpe, -1);
        return this.modal('', `<p>${quem} não aprendeu ${this.esc(golpe)}.</p><p class="sussurro">A ${this.esc(nome)} continua na mochila.</p>`, false, 'mochila');
      }
      pronto(aprenderNoLugar(p, golpe, i));
    });
  },

  /* ---------- PP Up: +1 de Vontade máxima num Pokémon, até três vezes ---------- */
  escolherPPUp(nome, uid){
    const d = Estado.dados;
    const esc = s => s.replace(/'/g, "\\'");
    if (!uid){
      const alvos = d.time.filter(p => !p.morto);
      return this.modal('Em quem?', alvos.map(p => {
        const cheio = (p.vontadeExtra || 0) >= 3;
        return `<button class="escolha com-item" ${cheio ? 'disabled' : ''} onclick="UI.escolherPPUp('${esc(nome)}','${p.uid}')">
          ${imgSprite(p, 'icone')}${this.esc(nomeExib(p))} <span class="pd">Vontade ${vontadeMaxDe(p)}${cheio ? ' · no máximo' : ''}</span></button>`;
      }).join(''), false, 'mochila');
    }
    const p = d.time.find(x => x.uid === uid);
    if (!p || (p.vontadeExtra || 0) >= 3 || !Estado.contaItem(nome)) return;
    Estado.usarItem(nome);
    p.vontadeExtra = (p.vontadeExtra || 0) + 1;
    p.vontade = vontadeDe(p) + 1;
    Estado.salvar('auto');
    this.modal('', `<p>A Vontade de ${this.esc(nomeExib(p))} subiu: agora vai até ${vontadeMaxDe(p)}.</p>`, false, 'mochila');
  },

  /* ---------- EQUIPAR ---------- */
  menuEquipar(uid){
    const d = Estado.dados;
    const disp = Object.entries(d.itens).filter(([n,q]) => q > 0 && (ITENS_INFO[n]||{}).tipo === 'equipar');
    if (!disp.length)
      return this.modal('Equipar', '<p class="nada">Você não tem nenhum item que se segura. Eles aparecem em loja de cidade grande e em rota.</p>', false, 'mochila');
    this.modal('Equipar em quem?', disp.map(([n,q]) =>
      `<button class="escolha" onclick="UI.equipar('${uid}','${n.replace(/'/g,"\\'")}')">
        ${this.esc(n)} <span class="pd">${this.esc(fichaItem(n))} · você tem ${q}</span></button>`).join(''),
      false, 'mochila');
  },
  menuEquiparItem(nome){
    const vivos = Estado.dados.time.filter(p => !p.morto);
    if (!vivos.length) return this.modal('Equipar', '<p class="nada">Não tem em quem.</p>', false, 'mochila');
    this.modal('Quem segura?', vivos.map(p =>
      `<button class="escolha" onclick="UI.equipar('${p.uid}','${nome.replace(/'/g,"\\'")}')">
        ${this.esc(nomeExib(p))} <span class="pd">${p.segurando ? 'já segura '+this.esc(p.segurando)+' — volta pra mochila' : 'mão livre'}</span></button>`).join(''),
      false, 'mochila');
  },
  equipar(uid, nome){
    const p = Estado.equipar(uid, nome);
    Estado.salvar('auto');
    if (!p) return this.modal('', '<p class="nada">Não deu.</p>', false, 'mochila');
    this.modal('', `<p>${this.esc(nomeExib(p))} passa a segurar <b>${this.esc(nome)}</b>.</p>
      <p class="ficha-bloco">${this.esc(fichaItem(nome))}</p>
      <p class="sussurro">${this.esc(descricaoItem(nome))}</p>`, false, 'mochila');
  },
  tirarItem(uid){
    const p = Estado.desequipar(uid);
    Estado.salvar('auto');
    if (!p) return;
    this.timeAcoes(uid);
  },

  /* usar item fora de combate: pedra evolutiva, cura, PP, repelente */
  usarDaMochila(nome){
    const info = ITENS_INFO[nome] || {};
    const d = Estado.dados;
    if (!Estado.contaItem(nome)) return;
    /* na luta, item se usa pela Mochila da barra de ações, gastando o turno; a do topo só mostra */
    if (emLuta()) return this.modal('', '<p>No meio da luta, item se usa pela Mochila da barra de ações.</p>', false, 'mochila');
    if (info.tipo === 'tm') return this.ensinarTM(nome);
    if (info.tipo === 'vontadeMais') return this.escolherPPUp(nome);
    if (info.tipo === 'mapa') return Exploracao.mapa('mochila');

    if (info.tipo === 'curaJogador'){
      Estado.usarItem(nome); Estado.curarJogador(info.valor); Estado.salvar('auto');
      this.modal('', `<p>Você se cuida sozinh{o|a}, sentad{o|a} em algum lugar que não é confortável.</p>
        <p class="sussurro">HP ${Estado.j.hp}/${Estado.hpMaxJogador()}.</p>`, false, 'mochila');
      return;
    }
    if (info.tipo === 'repelente'){
      Estado.usarItem(nome);
      sincronizarHora(d.relogio);
      d.repelenteAte = (d.relogio.dia * 24 + d.relogio.hora) + info.valor * 6;   // valor em períodos
      Estado.salvar('auto');
      this.modal('', '<p>O cheiro é horrível e funciona. Por uns períodos, o mato em volta fica mais quieto do que devia.</p>', false, 'mochila');
      return;
    }
    if (info.tipo === 'cabo'){
      const pelo = d.time.map(p => ({p, c:evolucaoPeloCabo(p)})).filter(x => x.c);
      if (!pelo.length)
        return this.modal('', `<p class="nada">Você encaixa o cabo na Pokébola de cada um, um por um, e a luz não corre.
          Nenhum deles é de evoluir numa troca.</p>`, false, 'mochila');
      return this.modal('Em quem?', pelo.map(({p, c}) => c.pronto
        ? `<button class="escolha" data-uid="${p.uid}" onclick="UI.aplicarCabo(this.dataset.uid)">
            ${this.esc(nomeExib(p))} <span class="pd">vira ${this.esc(DEX[c.destino].nome)} — e não volta</span></button>`
        : `<button class="escolha" disabled>
            ${this.esc(nomeExib(p))} <span class="pd">só segurando ${this.esc(c.item)}</span></button>`).join(''),
        false, 'mochila');
    }
    if (info.tipo === 'pedra'){
      const tabela = pedrasDe(nome) || {};
      const alvos = d.time.filter(p => !p.morto && tabela[p.dex]);
      if (!alvos.length)
        return this.modal('', `<p class="nada">Você segura a pedra perto de cada um deles, um por um, e não acontece nada.
          Ou nenhum deles é do tipo, ou nenhum deles está pronto. Não dá pra saber qual das duas.</p>`, false, 'mochila');
      return this.modal('Em quem?', alvos.map(p =>
        `<button class="escolha" onclick="UI.aplicarPedra('${nome.replace(/'/g,"\\'")}','${p.uid}')">
          ${this.esc(nomeExib(p))} <span class="pd">vira ${this.esc(DEX[tabela[p.dex]].nome)} — e não volta</span></button>`).join(''),
        false, 'mochila');
    }
    /* cura, revive, status, moral, vontade: abre o time e você toca em quem */
    const lista = this.escolherDoTime(p => `UI.aplicarItemFora('${nome.replace(/'/g,"\\'")}','${p.uid}')`);
    if (!lista) return this.modal('', '<p class="nada">Não tem em quem usar.</p>', false, 'mochila');
    this.modal(nome, `<div class="time-lista">${lista}</div>
      <div style="margin-top:12px"><button class="btn" onclick="UI.modalItens()">Voltar</button></div>`, true, 'mochila');
  },

  aplicarPedra(nome, uid){
    const d = Estado.dados;
    const p = d.time.find(x => x.uid === uid);
    const destino = (pedrasDe(nome)||{})[p && p.dex];
    if (!p || !destino) return;
    Estado.usarItem(nome);
    const antigo = nomeExib(p);
    evoluir(p, destino);
    Estado.marcar('usou_pedra');
    Estado.registrar(`${antigo} virou ${p.nome} com ${nome}.`);
    Estado.salvar('auto');
    this.modal('', `<p>Leva uns quatro segundos e não tem som nenhum.</p>
      <p>${this.esc(antigo)} muda de tamanho, de cor e de peso na sua mão, e quando acaba você está segurando ${this.esc(nomeExib(p))} e a pedra virou pó entre os seus dedos.</p>
      <p class="sussurro">Ele te olha exatamente do mesmo jeito. Isso é a parte que ninguém conta.</p>`, false, 'mochila');
  },

  /* o cabo: a viagem de uma troca sem ninguém do outro lado. O item
     que a troca pede vai junto e não volta, como nos jogos */
  aplicarCabo(uid){
    const d = Estado.dados, nome = 'Link Cable';
    const p = d.time.find(x => x.uid === uid);
    const c = evolucaoPeloCabo(p);
    if (!p || !c || !c.pronto || !Estado.contaItem(nome)) return;
    Estado.usarItem(nome);
    const antigo = nomeExib(p);
    if (c.item) p.segurando = null;
    evoluir(p, c.destino);
    Estado.marcar('usou_cabo');
    Estado.registrar(`${antigo} virou ${p.nome} pelo ${nome}${c.item ? `, segurando ${c.item}` : ''}.`);
    Estado.salvar('auto');
    this.modal('', `<p>Você encaixa as duas pontas na mesma Pokébola. A luz corre pelo cabo de uma ponta à outra, uma vez só, e a Pokébola esquenta na sua mão.</p>
      <p>Quando ela abre, quem sai é ${this.esc(nomeExib(p))}.${c.item ? ` ${this.esc(c.item === "King's Rock" ? 'A King\'s Rock' : c.item === 'Dragon Scale' ? 'A Dragon Scale' : 'O ' + c.item)} que ${pron(p).ele} segurava não voltou da viagem.` : ''}</p>
      <p class="sussurro">O cabo esfriou e não acende mais.</p>`, false, 'mochila');
  },

  aplicarItemFora(nome, uid){
    const info = ITENS_INFO[nome] || {};
    const p = Estado.dados.time.find(x => x.uid === uid);
    if (!p) return;
    const hpAntes = Math.max(0, p.hp);
    let msg = '';
    if (info.tipo === 'cura'){
      /* o Full Restore tira a condição junto; cheio e sem condição, nada
         se gasta (o Revive já não se gastava em quem está de pé) */
      const tira = info.tiraCondicao && p.status;
      if (p.hp <= 0) msg = `${nomeExib(p)} está desmaiad${pron(p).o}. ${nome} não resolve isso.`;
      else if (p.hp >= p.hpMax && !tira) msg = `${nomeExib(p)} já está com o HP cheio.`;
      else { Estado.usarItem(nome); const a = p.hp; p.hp = info.inteiro ? p.hpMax : Math.min(p.hpMax, p.hp + info.valor);
             if (tira){ p.status = null; p.statusTurnos = 0; }
             msg = p.hp > a ? `${nomeExib(p)} recuperou ${p.hp - a} de HP${tira ? ' e teve as condições curadas' : ''}.` : `${nomeExib(p)} teve as condições curadas.`; }
    } else if (info.tipo === 'revive'){
      if (p.hp > 0) msg = `${nomeExib(p)} não está desmaiad${pron(p).o}.`;
      else { Estado.usarItem(nome); p.hp = info.inteiro ? p.hpMax : Math.floor(p.hpMax/2); msg = `${nomeExib(p)} voltou a si com ${p.hp} de HP.`; }
    } else if (info.tipo === 'status'){
      Estado.usarItem(nome); p.status = null; p.statusTurnos = 0;
      msg = `${nomeExib(p)} teve as condições curadas.`;
    } else if (info.tipo === 'moral'){
      Estado.usarItem(nome); p.moral = Math.min(100, p.moral + info.valor);
      if (typeof Fome !== 'undefined') Fome.alimentar(p);
      msg = typeof Mewtwo !== 'undefined' && Mewtwo.escondeMoral(p)
        ? `${nomeExib(p)} come o que você deu sem tirar os olhos de você.`
        : `${nomeExib(p)} come devagar e depois encosta em você. É pouco e é alguma coisa.`;
    } else if (info.tipo === 'vontade'){
      if (vontadeDe(p) >= vontadeMaxDe(p)) msg = `${nomeExib(p)} já está com a Vontade cheia.`;
      else { Estado.usarItem(nome); p.vontade = Math.min(vontadeMaxDe(p), vontadeDe(p) + info.valor);
             msg = `${nomeExib(p)} recuperou Vontade: ${p.vontade}/${vontadeMaxDe(p)}.`; }
    }
    Estado.salvar('auto');
    if (typeof Som !== 'undefined') Som.efeito('item');
    /* a barra sai de onde estava e anda até onde ficou, como na luta */
    const mudou = p.hp !== hpAntes;
    const linha = mudou ? `<div class="time-lista">${this.escolherDoTime(() => '', x => x.uid === p.uid)}</div>` : '';
    this.modal('', `${linha}<p>${this.esc(msg)}</p>`, false, 'mochila');
    if (mudou) this.animarBarraDoTime(p, hpAntes);
  },
  /* Fora da luta, o XP ganho (treino) aparece como na luta: a barra de
     cada um sai de onde estava, enche, e a cada nível vai ao fim, pisca,
     zera e continua. */
  barrasDeXP(antes){
    const caixa = document.getElementById('avisos');
    if (!caixa || !antes || !antes.length) return;
    const time = Estado.dados.time;
    const linhas = antes.map(a => ({a, p:time.find(x => x.uid === a.uid)})).filter(x => x.p && !x.p.morto);
    if (!linhas.length) return;
    const bloco = this.el(`<div class="xp-treino">${linhas.map(({a, p}) => `
      <div class="xp-linha" data-uid="${p.uid}">
        <span class="time-icone">${imgSprite(p, 'icone')}</span>
        <span class="xp-nome">${this.esc(nomeExib(p))} <span class="mono nv">Nv ${a.nivel}</span></span>
        <div class="barra-exp"><i style="width:${Math.round(a.exp / a.expProx * 100)}%"></i></div>
      </div>`).join('')}</div>`);
    caixa.appendChild(bloco);
    const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    linhas.forEach(({a, p}, k) => {
      const lin = bloco.querySelector(`.xp-linha[data-uid="${p.uid}"]`);
      const i = lin.querySelector('.barra-exp i'), nv = lin.querySelector('.nv');
      /* os trechos: até o fim de cada nível subido, e o que sobrou no último */
      const trechos = [];
      let pct = a.exp / a.expProx * 100;
      for (let n = a.nivel; n < p.nivel; n++){ trechos.push({de:pct, para:100, nivel:n + 1}); pct = 0; }
      trechos.push({de:pct, para:p.expProx ? p.exp / p.expProx * 100 : 100, nivel:null});
      if (reduz){ i.style.width = trechos[trechos.length - 1].para + '%'; nv.textContent = 'Nv ' + p.nivel; return; }
      const tocar = (t) => new Promise(ok => {
        const ms = 300 + Math.abs(t.para - t.de) * 7, t0 = performance.now();
        const passo = agora => {
          const q = Math.min(1, (agora - t0) / ms), e = 1 - Math.pow(1 - q, 2);
          i.style.width = (t.de + (t.para - t.de) * e).toFixed(1) + '%';
          if (q < 1) requestAnimationFrame(passo); else ok();
        };
        requestAnimationFrame(passo);
      });
      (async () => {
        await new Promise(z => setTimeout(z, 250 + k * 120));
        for (const t of trechos){
          await tocar(t);
          if (t.nivel){
            lin.classList.add('subiu'); nv.textContent = 'Nv ' + t.nivel;
            await new Promise(z => setTimeout(z, 260));
            lin.classList.remove('subiu'); i.style.width = '0%';
          }
        }
      })();
    });
  },

  /* barra de HP de uma linha do time indo de `de` até o HP atual */
  animarBarraDoTime(p, de){
    const caixa = document.querySelector('#modal .time-lista .time-linha');
    if (!caixa) return;
    caixa.removeAttribute('onclick');
    const barra = caixa.querySelector('.barra'), i = barra && barra.querySelector('i'), num = caixa.querySelector('.hp-num');
    const pct = v => Math.max(0, Math.min(100, v / p.hpMax * 100));
    const faixa = v => pct(v) > 50 ? '' : (pct(v) > 22 ? 'medio' : 'baixo');
    if (!i) return;
    const para = Math.max(0, p.hp), ms = 650;
    barra.className = 'barra ' + faixa(de);
    i.style.width = pct(de) + '%';
    if (num) num.textContent = `${de}/${p.hpMax}`;
    caixa.classList.toggle('caido', de <= 0);
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches){
      i.style.width = pct(para) + '%'; barra.className = 'barra ' + faixa(para);
      if (num) num.textContent = `${para}/${p.hpMax}`; caixa.classList.toggle('caido', para <= 0); return;
    }
    const t0 = performance.now();
    const passo = t => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      const v = de + (para - de) * e;
      i.style.width = pct(v) + '%';
      barra.className = 'barra ' + faixa(v);
      if (num) num.textContent = `${Math.round(v)}/${p.hpMax}`;
      if (k < 1) requestAnimationFrame(passo);
      else caixa.classList.toggle('caido', para <= 0);
    };
    setTimeout(() => requestAnimationFrame(passo), 220);
  },

  /* ========================================================
     FICHA DO TREINADOR — a pasta que mora atrás do cartão
     Na cor do cartão, com cinco abas: quem você é, o corpo e os
     status (com a parada de cada teste escrita, a mesma conta da
     folha de regras), a jornada, quem lembra de você e o mundo.
     ======================================================== */
  /* uma linha de status: bolinhas de cinco em cinco, o valor e a
     parada do teste (status + perícia), em d6, como nas cenas */
  statusDoTreinador(k, comBotao){
    const def = STATUS_DO_TREINADOR.find(s => s[0] === k);
    if (!def) return '';
    const v = (Estado.j.status && Estado.j.status[k]) || 0;
    const total = Math.max(5, Math.ceil(v / 5) * 5);
    const pontos = Array.from({length:total}, (_, i) =>
      `${i && i % 5 === 0 ? '<b class="fs-vao"></b>' : ''}<i class="${i < v ? 'on' : ''}"></i>`).join('');
    return `<div class="ficha-status">
      <span class="fs-nome">${def[1]}</span>
      <span class="fs-pontos" role="img" aria-label="${def[1]} ${v}">${pontos}</span>
      <span class="fs-valor mono">${v}</span>
      <span class="fs-parada mono" title="status ${v} + perícia ${Dados.PERICIA_BASE}">${v + Dados.PERICIA_BASE}d6</span>
      ${comBotao ? `<button class="btn mini" id="up-${k}" onclick="Jogo.gastarPonto('${k}')">+1</button>` : ''}
      <span class="fs-uso">${this.esc(def[2])}</span>
    </div>`;
  },

  modalFicha(aba){
    const d = Estado.dados, j = d.jogador;
    const ABAS = [['perfil', 'Perfil'], ['status', 'Status'], ['jornada', 'Jornada'], ['pessoas', 'Pessoas'], ['mundo', 'Mundo']];
    const tem = a => ABAS.some(x => x[0] === a);
    const atual = tem(aba) ? aba : (tem(this._abaFicha) ? this._abaFicha : 'perfil');
    this._abaFicha = atual;
    const e = s => this.esc(s), M = s => this.esc(maiuscula(s));
    /* sem linha nenhuma, não tem lista: o bloco some, em vez de mostrar o título sozinho */
    const dl = pares => { const l = pares.filter(p => p && p[1] != null && p[1] !== '')
      .map(([k, v]) => `<dt>${e(k)}</dt><dd>${v}</dd>`).join(''); return l ? `<dl class="ficha-dl">${l}</dl>` : ''; };
    const bloco = (titulo, html, nota) => html ? `<section class="fi-bloco">
        <h4>${e(titulo)}${nota ? ` <span class="ficha-h-nota">${e(nota)}</span>` : ''}</h4>${html}</section>` : '';

    /* ---------- cabeça: quem é, na cor do cartão ---------- */
    const id = String((d.criadoEm || 0) % 100000).padStart(5, '0');
    const campeao = d.insignias.includes('Campeão de Kanto') || d.flags.campeao_de_kanto;
    const titulo = j.cargo || (campeao ? '{Campeão|Campeã} de Kanto'
      : d.flags.tem_licenca || d.flags.tem_cartao ? '{Treinador registrado|Treinadora registrada}' : '{Treinador|Treinadora} sem registro');
    const rosto = retratoDoJogador(d);
    const dias = d.relogio ? d.relogio.dia : 0;
    const cabeca = `<div class="ficha-capa">
        <span class="ficha-sigla">Ficha do treinador</span>
        <span class="ficha-id mono">Nº ${id}</span>
      </div>
      <div class="ficha-quem">
        ${rosto ? `<img class="ficha-retrato" src="${rosto}" alt="" onerror="this.remove()">`
                : `<span class="ficha-monograma" aria-hidden="true">${e((j.nome || '?').trim().charAt(0).toUpperCase())}</span>`}
        <div class="ficha-ident">
          <div class="ficha-nome">${e(j.nome)}</div>
          <div class="ficha-titulo">${e(titulo)}</div>
          <div class="ficha-chips">
            <span>${idadeJogador()} anos</span><span>${e(j.genero)}</span><span>${e(j.cidade)}</span>
            <span>${dias} ${dias === 1 ? 'dia' : 'dias'} na estrada</span>
          </div>
        </div>
        ${d.flags.tem_cartao && d.flags.tem_pokedex
          ? '<button class="btn mini ficha-cartao" onclick="UI.modalCartao()">Cartão</button>' : ''}
      </div>
      <nav class="ficha-abas" role="tablist" aria-label="Ficha">${ABAS.map(([k, n]) =>
        `<button class="ficha-aba${k === atual ? ' sel' : ''}" role="tab" aria-selected="${k === atual}" onclick="UI.modalFicha('${k}')">${n}</button>`).join('')}</nav>`;

    /* ---------- as abas ---------- */
    const abas = {
      perfil: () => {
        const r = rumoDe(); const m = METAS.find(x => x.id === r.meta);
        const cap = Historia.capitulo(d.capitulo);
        const linha = typeof linhaAtual === 'function' ? linhaAtual(d) : null;
        const casa = typeof casaCompleto === 'function' ? e(casaCompleto()) : '';
        const forte = STATUS_DO_TREINADOR.find(s => s[0] === j.forte);
        /* a bolsa que você carrega agora, como quem te descreve fala dela */
        const carrega = mochilaAtual(), bolsa = bolsaPorExtenso(carrega.nome, carrega.corNome);
        const mochila = bolsa ? `<i class="ficha-cor" style="background:${carrega.cor}"></i>${M(bolsa)}` : '';
        return bloco('Quem você é', dl([
            ['Personalidade', M(j.personalidade || '—')],
            ['No que é bom', forte ? `${e(forte[1])} <span class="ficha-nota">Começou em 2</span>` : ''],
            ['Objetivo', `${M(j.objetivo || '—')}${m ? `<span class="ficha-nota bloco">Quer dizer: ${e(m.nome)}</span>` : ''}`],
            ['Gosta de', r.gostos.texto ? M(r.gostos.texto) : ''],
            ['Não gosta de', r.desgostos.texto ? M(r.desgostos.texto) : '']
          ]))
          + bloco('Como te veem', dl([
            ['Aparência', j.aparencia ? M(j.aparencia) : ''],
            ['Roupa', j.vestimenta ? M(j.vestimenta) : ''],
            ['Bolsa', mochila]
          ]))
          + bloco('De onde você vem', dl([
            ['Aniversário', e(textoNascimento(nascimentoDe()))],
            ['Cidade natal', e(j.cidade)],
            ['Em casa', casa]
          ]))
          + bloco('Agora', dl([
            ['Capítulo', cap ? `${e(numeroDoCapitulo(cap))} <span class="ficha-nota">${e(cap.titulo)}</span>` : ''],
            ['Kanto te vê como', d.via && d.via !== 'neutro' && NOME_VIA[d.via] ? M(NOME_VIA[d.via]) : ''],
            ['Do lado de', linha === 'rocket' ? 'Quem manda o envelope sem timbre' : linha && NOME_DA_LINHA[linha] ? M(NOME_DA_LINHA[linha]) : ''],
            ['Dinheiro', `<span class="mono">${fmtDin(j.dinheiro)} ₽</span>`]
          ]));
      },

      status: () => {
        const hp = j.hp, hpMax = Estado.hpMaxJogador();
        const pct = Math.max(0, Math.min(100, hp / hpMax * 100));
        const faixa = pct > 50 ? '' : pct > 22 ? 'medio' : 'baixo';
        const v = Estado.vontadeJogador(), vMax = Estado.vontadeMaxJogador();
        const pips = Array.from({length:vMax}, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('');
        const corpo = `<div class="ficha-medidor">
            <span class="fm-rot">HP</span>
            <span class="barra ${faixa}"><i style="width:${pct}%"></i></span>
            <span class="fm-num mono">${hp}/${hpMax}</span>
          </div>
          <div class="ficha-medidor">
            <span class="fm-rot">Vontade</span>
            <span class="fm-pips" role="img" aria-label="Vontade ${v} de ${vMax}">${pips}</span>
            <span class="fm-num mono">${v}/${vMax}</span>
          </div>`;
        const leituras = [
          leNatureza() ? 'Lê a natureza de quem está do outro lado' : '',
          leTipo() ? 'Lê o tipo de um desconhecido' : ''
        ].filter(Boolean);
        const ferid = (j.ferimentos || []).slice(-4).reverse().map(f =>
          `<li><span class="mono">−${f.qtd}</span> ${M(f.causa)}${f.cap ? ` <span class="ficha-nota">${e(numeroDoCapitulo(Historia.capitulo(f.cap)) || 'Capítulo ' + f.cap)}</span>` : ''}</li>`).join('');
        return bloco('Corpo', corpo)
          + bloco('Status', `<div class="fs-tabela">${STATUS_DO_TREINADOR.map(([k]) => this.statusDoTreinador(k, false)).join('')}</div>`,
                  `Teste: status + ${Dados.PERICIA_BASE} de perícia, em d6`)
          + bloco('Pontos', `<p class="ficha-texto">${j.pontos
              ? `${j.pontos} ${j.pontos === 1 ? 'ponto guardado' : 'pontos guardados'}: entram no fim do próximo capítulo, no máximo um por status.`
              : 'Nenhum guardado. Cada capítulo fechado dá um.'}</p>`)
          + (leituras.length ? bloco('Na luta, você já', `<ul class="ficha-lista">${leituras.map(t => `<li>${e(t)}</li>`).join('')}</ul>`) : '')
          + (ferid ? bloco('Ferimentos', `<ul class="ficha-lista">${ferid}</ul>`, 'Os últimos') : '');
      },

      jornada: () => {
        const nivel = Estado.nivelRep(), eixo = d.reputacao.eixo;
        const val = eixo === 'bom' ? d.reputacao.bom : d.reputacao.ruim;
        const prog = Estado.progressoRep();
        const rep = `<div class="ficha-rep">
            <div class="fr-nome">${e(nivel.nome)} <span class="ficha-nota">${eixo === 'bom' ? 'Boa' : 'Má'} · ${val} de 8</span></div>
            <div class="rep-barra ${eixo}"><i style="width:${Math.round(prog.atual * 100)}%"></i></div>
            <div class="ficha-nota">${prog.prox ? `Faltam ${prog.falta} ${prog.falta === 1 ? 'ponto' : 'pontos'} para o próximo degrau` : 'Não tem degrau acima deste'}</div>
            ${nivel.ef ? `<p class="ficha-texto">${e(nivel.ef)}</p>` : ''}
          </div>`;
        const ins = d.insignias.filter(i => i !== 'Título de Campeão' && i !== 'Campeão de Kanto');
        const insignias = `<div class="ficha-insignias">${GINASIOS.map(g => {
            const tem = ins.includes(g.insignia), src = caminhoInsignia(g.id);
            return `<span class="fi-slot${tem ? ' tem' : ''}" title="${tem ? e(g.insignia) : 'vaga'}">${tem && src
              ? `<img src="${src}" alt="${e(g.insignia)}" onerror="this.remove()">` : ''}</span>`;
          }).join('')}</div>`;
        const cargos = typeof Cargos !== 'undefined' ? Cargos.lista().map(idc => Cargos.porId(idc)).filter(Boolean) : [];
        const postos = cargos.length
          ? `<ul class="ficha-lista">${cargos.map(c => `<li>${e(c.nome)}${c.orgao ? ` <span class="ficha-nota">${e(c.orgao)}</span>` : ''}</li>`).join('')}</ul>`
          : '<p class="ficha-texto">Nenhum posto assinado.</p>';
        const rival = d.rival && d.npcs['Ezra'] ? (() => {
            const a = ARCOS_RIVAL[arcoRival()];
            return `<div class="ficha-rival">
              <div class="fr-nome">${e(d.rival.nome)} <span class="ficha-nota">${M(a.nome)}</span></div>
              <p class="ficha-texto">${M(a.resumo)}</p>
              ${dl([['Parceiro dele', `${d.flags.sabe_do_pico ? 'Pico · ' : ''}${e(especieDoPico())}`]])}
            </div>`;
          })() : '';
        const extras = (typeof rivaisConquistados === 'function' && rivaisConquistados().length)
          ? rivaisConquistados().map(({def, reg}) => `<div class="ficha-rival">
              <div class="fr-nome">${e(def.nome)} <span class="ficha-nota">${M(defArcoExtra(def).nome)}</span></div>
              <p class="ficha-texto">${M(reg.desde || def.desde)} · ${e(defArcoExtra(def).resumo || def.origem)}</p>
            </div>`).join('') : '';
        return bloco('Reputação', rep)
          + bloco('Insígnias', insignias, `${ins.length} de 8${campeao ? ' · Campeão de Kanto' : ''}`)
          + bloco('Postos', postos + `<button class="btn mini" onclick="UI.modalCredenciais()">Credenciais</button>`)
          + bloco('Rival', rival + extras);
      },

      pessoas: () => {
        const todos = Object.values(d.npcs || {});
        if (!todos.length) return bloco('Quem lembra de você', '<p class="ficha-texto">Ninguém ainda. Kanto é grande e você acabou de chegar.</p>');
        const linhaNpc = n => {
          const mem = (n.memorias || []).slice(-1)[0];
          const o = n.opiniao || 0;
          return `<li class="ficha-npc">
            <span class="fn-quem">${e(String(n.nome).charAt(0).toUpperCase() + String(n.nome).slice(1))}</span>
            <span class="fn-op ${o > 0 ? 'bom' : o < 0 ? 'ruim' : ''}" title="opinião">${o > 0 ? '+' : ''}${o}</span>
            ${mem || n.viuVoce ? `<span class="fn-mem">${e(mem ? mem.texto : n.viuVoce)}</span>` : ''}
          </li>`;
        };
        const grupo = (t, lista) => lista.length ? bloco(t, `<ul class="ficha-gente">${lista
          .sort((a, b) => Math.abs(b.opiniao || 0) - Math.abs(a.opiniao || 0)).map(linhaNpc).join('')}</ul>`, String(lista.length)) : '';
        return grupo('Do seu lado', todos.filter(n => (n.opiniao || 0) >= 3))
          + grupo('Conhecidos', todos.filter(n => Math.abs(n.opiniao || 0) < 3))
          + grupo('Contra você', todos.filter(n => (n.opiniao || 0) <= -3));
      },

      mundo: () => {
        /* o que o final deixou, pra quem continuou pela estrada (depois.js) */
        const fim = typeof Depois !== 'undefined' ? Depois.ficha() : [];
        const depois = fim.length ? bloco('Depois do fim', dl(fim.map(([k, v]) => [k, e(v)]))) : '';
        const campo = typeof Campo !== 'undefined' ? dl(Campo.resumo().map(([nome, r]) =>
          [nome, r.pode ? M(r.como || 'sim') : `<span class="ficha-falta">Falta ${e(r.falta)}</span>`])) : '';
        const lend = Object.values(d.lendarios || {});
        const lendarios = lend.length ? dl(lend.map(l => [DEX[l.dex].nome,
          `${M(l.estado)} · ${e(l.disposicao)}${l.caçandoVoce ? ' · <b class="ficha-falta">te caçando</b>' : ''}`])) : '';
        const liga = `${d.liga.avisos}${d.liga.detencao ? ' · detenção ativa' : d.liga.ordemDevolucao ? ' · ordem de devolução' : ''}`;
        return depois + bloco('O que dá pra fazer no mundo', campo)
          + (lendarios ? bloco('Lendários', lendarios) : '')
          + bloco('Kanto', dl([
            ['Clima', M(typeof NOME_DO_CLIMA !== 'undefined' && NOME_DO_CLIMA[d.mundo.clima] || d.mundo.clima)],
            ['Instabilidade', `<span class="mono">${d.mundo.instabilidade}</span>`],
            ['Avisos da Patrulha', `<span class="mono">${e(liga)}</span>`]
          ]));
      }
    };

    this.modal('', cabeca + `<div class="ficha-folha" role="tabpanel">${abas[atual]()}</div>`,
      false, 'ficha', varsCartao(j.corCartao));
  },

  /* ========================================================
     CARTÃO DE TREINADOR
     ======================================================== */
  corDoCartao(k){
    if (!CORES_CARTAO[k]) return;
    Estado.j.corCartao = k;
    Estado.salvar('auto');
    this.modalCartao();
  },

  /* duas abas: o cartão e os títulos (titulos.js), que escolhem o que
     vai escrito embaixo do nome */
  abasDoCartao(atual){
    return `<nav class="cartao-abas" role="tablist" aria-label="Cartão de Treinador">${[['cartao', 'Cartão'], ['titulos', 'Títulos']].map(([k, n]) =>
      `<button class="cartao-aba${k === atual ? ' sel' : ''}" role="tab" aria-selected="${k === atual}" onclick="UI.modalCartao('${k}')">${n}</button>`).join('')}</nav>`;
  },
  modalCartaoTitulos(){
    const d = Estado.dados, j = d.jogador;
    const agora = Titulos.idAtual(d);
    const lista = TITULOS.map(t => {
      if (!Titulos.vale(t, d)) return `<li class="titulo-linha bloqueado"><span class="titulo-selo" aria-hidden="true">${svgIcone('trancado')}</span>
        <span class="titulo-txt"><b>???</b><small>Um título que você ainda não tem.</small></span></li>`;
      const sel = t.id === agora;
      return `<li class="titulo-linha${sel ? ' sel' : ''}"><span class="titulo-selo" aria-hidden="true">${svgIcone(sel ? 'cartao' : 'brilho')}</span>
        <span class="titulo-txt"><b>${this.esc(Titulos.nome(t, d))}</b><small>${this.esc(Titulos.como(t, d))}</small></span>
        ${sel ? '<span class="titulo-no-cartao">No cartão</span>'
              : `<button class="btn mini" onclick="Titulos.escolher('${t.id}')">Usar no cartão</button>`}</li>`;
    }).join('');
    const n = Titulos.ganhos(d).length;
    this.modal('', this.abasMochila('cartao') + this.abasDoCartao('titulos') + `
      <div class="cartao-topo">
        <span class="cartao-sigla">TÍTULOS</span>
        <span class="cartao-id">${n} de ${TITULOS.length}</span>
      </div>
      <div class="cartao-titulos">
        <div class="cartao-sub">Embaixo do nome: ${this.esc(Titulos.atual(d))}</div>
        <ul class="titulos-lista">${lista}</ul>
      </div>
    `, false, 'cartao', varsCartao(j.corCartao));
  },
  modalCartao(aba){
    const d = Estado.dados;
    if (!d.flags.tem_cartao || !d.flags.tem_pokedex) return this.modalFicha();
    if (aba === 'titulos' && typeof Titulos !== 'undefined') return this.modalCartaoTitulos();
    const j = d.jogador;
    const c = Estado.contagemDex();
    const nivel = Estado.nivelRep();
    const eixo = d.reputacao.eixo;
    const val = eixo === 'bom' ? d.reputacao.bom : d.reputacao.ruim;
    const prog = Estado.progressoRep();
    const id = String((d.criadoEm || 0) % 100000).padStart(5, '0');
    const campeao = d.insignias.includes('Campeão de Kanto') || d.flags.campeao_de_kanto;

    /* O cartão só sabe o que você já sabe: enquanto a cidade não
       for pisada, o slot é um recorte vazio sem nome e sem lugar. */
    const insignias = GINASIOS.map(g => {
      const tem = d.insignias.includes(g.insignia);
      const sabe = tem || (typeof Mundo !== 'undefined' && Mundo.visitado(g.id));
      const cor = g.tipo === 'variado' ? '#d9b53a' : (COR_TIPO[g.tipo] || '#a8aeb8');
      const nome = g.insignia.replace(/^Insígnia\s+/, '');
      const titulo = sabe ? `${this.esc(g.cidade)} · ${this.esc(g.lider)}` : 'Um ginásio que você ainda não encontrou';
      return `<div class="insignia-slot ${tem ? 'tem' : ''} ${sabe ? '' : 'oculta'}" title="${titulo}">
        ${caminhoInsignia(g.id)
          ? `<img class="insignia-img${tem ? '' : ' vaga'}" src="${caminhoInsignia(g.id)}" alt="${this.esc(g.insignia)}" onerror="this.remove()">`
          : `<span class="forma ins-${g.id}" style="--ins-cor:${sabe ? cor : 'transparent'}"></span>`}
        <span class="rot">${tem || sabe ? this.esc(nome) : '—'}</span>
        <span class="cid">${sabe ? this.esc(g.cidade) : '???'}</span>
      </div>`;
    }).join('');

    const nInsig = d.insignias.filter(i => i !== 'Título de Campeão' && i !== 'Campeão de Kanto').length;

    this.modal('', this.abasMochila('cartao') + (typeof Titulos !== 'undefined' ? this.abasDoCartao('cartao') : '') + `
      <div class="cartao-topo">
        <span class="cartao-sigla">REGISTRO DE TREINADOR</span>
        <span class="cartao-id">Nº ${id}</span>
      </div>

      <div class="cartao-corpo">
        <div class="cartao-retrato">${retratoDoJogador(d)
          ? `<img class="cartao-foto" src="${retratoDoJogador(d)}" alt="" onerror="this.remove()">`
          : '<span class="silhueta" aria-hidden="true"></span>'}
        </div>
        <div class="cartao-dados">
          <div class="cartao-nome">${this.esc(j.nome)}</div>
          <div class="cartao-titulo">${this.esc(typeof Titulos !== 'undefined' ? Titulos.atual(d) : (j.cargo || (campeao ? '{Campeão|Campeã} de Kanto' : '{Treinador registrado|Treinadora registrada}')))}</div>
          <div class="cartao-linha"><span class="k">Idade</span><span class="v">${idadeJogador()} anos</span></div>
          <div class="cartao-linha"><span class="k">Cidade natal</span><span class="v">${this.esc(j.cidade)}</span></div>
          <div class="cartao-linha"><span class="k">Na estrada há</span><span class="v">${d.relogio.dia} ${d.relogio.dia === 1 ? 'dia' : 'dias'}</span></div>
          <div class="cartao-linha grana"><span class="k">Dinheiro</span><span class="v mono">${fmtDin(j.dinheiro)} ₽</span></div>
          <div class="cartao-linha"><span class="k">Pokédex</span><span class="v mono">${c.catalogados} catalogados · ${c.vistos} vistos</span></div>
          <div class="cartao-linha"><span class="k">Time</span><span class="v">${d.time.length} em mãos${d.pc.length ? ' · ' + d.pc.length + ' no PC' : ''}</span></div>
          ${d.cemiterio.length ? `<div class="cartao-linha"><span class="k">Não voltaram</span><span class="v perdas">${d.cemiterio.length}</span></div>` : ''}
        </div>
      </div>

      <div class="cartao-rep">
        <div class="cartao-linha"><span class="k">Reputação</span><span class="v">${this.esc(nivel.nome)} · ${eixo === 'bom' ? 'boa' : 'má'} · ${val} de 8</span></div>
        <div class="rep-barra ${eixo}"><i style="width:${Math.round(prog.atual*100)}%"></i></div>
        <div class="rep-nota">${prog.prox
          ? `${prog.pontos} ponto${prog.pontos === 1 ? '' : 's'} · faltam ${prog.falta} para o próximo degrau`
          : `${prog.pontos} pontos · não tem degrau acima deste`}</div>
      </div>

      <div class="cartao-insignias">
        <div class="cartao-sub">Insígnias — ${nInsig} de 8${campeao ? this.esc(' · {Campeão|Campeã} de Kanto') : ''}</div>
        <div class="grade-insignias">${insignias}</div>
      </div>

      <div class="cartao-pe">
        <div class="cartao-cores" role="group" aria-label="Cor do cartão">
          ${Object.entries(CORES_CARTAO).map(([k, c]) => `<button class="cartao-cor${(j.corCartao || 'azul') === k ? ' sel' : ''}"
            style="background:${c[1]}" title="${this.esc(c[3])}" aria-label="${this.esc(c[3])}" onclick="UI.corDoCartao('${k}')"></button>`).join('')}
        </div>
        <button class="btn mini" onclick="UI.modalFicha()">Ficha completa</button>
      </div>
    `, false, 'cartao', varsCartao(j.corCartao));
  },

  modalPokedex(){
    if (typeof Som !== 'undefined' && !(document.querySelector('#modal .modal.pokedex'))) Som.efeito('pokedex');
    const c = Estado.contagemDex();
    const pd = Estado.pdex();
    /* Antes do upgrade, o aparelho mostra Kanto e os lendários que
       a sua história atravessou. Depois, mostra os duzentos e
       cinquenta e um e não pede desculpa pelo tamanho da lista. */
    const nacional = dexNacional();
    const ids = registroAtivo();
    const cat = ids.filter(d => pd.catalogados[d]).length;
    const vis = ids.filter(d => pd.vistos[d]).length;
    const pct = Math.round((cat / ids.length) * 100);

    const cabeca = `<div class="pokedex-topo">
      <span class="pokedex-lente"></span>
      <span class="pokedex-luzes"><i></i><i></i><i></i></span>
    </div>
    <div class="dex-leitura">
      <span class="campo"><b>${cat}</b><small>catalogados</small></span>
      <span class="campo"><b>${vis}</b><small>vistos</small></span>
      <span class="campo"><b>${ids.length}</b><small>${nacional ? 'nacional' : 'registros'}</small></span>
      ${c.brilhantes ? `<span class="campo brilho"><b>✦ ${c.brilhantesPegos}/${c.brilhantes}</b><small>brilhantes</small></span>` : ''}
      <span class="pct">${pct}%</span>
    </div>
    <div class="dex-barra"><i style="width:${pct}%"></i></div>`;

    const celas = ids.map(dex => {
      const esp = DEX[dex];
      const num = String(dex).padStart(3,'0');
      const cat = pd.catalogados[dex];
      const vis = pd.vistos[dex];
      const bri = (pd.brilhantes || {})[dex];
      const est = bri ? ` brilho${bri === 'capturado' ? ' pego' : ''}` : '';
      const sel = bri ? '<span class="dex-brilho">✦</span>' : '';
      const arte = d => imgSpriteDex(dex, 'icone', {oculto:!d, classe:'dex-icone'});
      /* número e marca em cima, o nome embaixo com a largura inteira:
         na mesma linha, a etiqueta "visto" cortava o nome ("Sands…") */
      const texto = (nome, marca) => `<span class="dex-txt"><span class="dex-l1"><span class="n">${num}</span>${sel}${marca || ''}</span><span class="nm">${nome}</span></span>`;
      if (cat) return `<button class="dex-cela cat${est}" onclick="UI.dexEntrada(${dex})">
        ${arte(true)}${texto(this.esc(esp.nome))}</button>`;
      if (vis) return `<button class="dex-cela vis${est}" onclick="UI.dexEntrada(${dex})">
        ${arte(false)}${texto(this.esc(esp.nome), '<span class="marca">visto</span>')}</button>`;
      return `<span class="dex-cela vazia">${texto('???')}</span>`;
    }).join('');

    const faixas = nacional
      ? `<div class="dex-faixas">
           <span><b>Kanto</b> ${DEX_KANTO_IDS.concat(pd.catalogados[151] || pd.vistos[151] ? [151] : []).filter(d => pd.catalogados[d]).length}/${DEX_KANTO_IDS.length + (pd.catalogados[151] || pd.vistos[151] ? 1 : 0)}</span>
           <span><b>Johto</b> ${DEX_NACIONAL_IDS.filter(d => d > 151 && pd.catalogados[d]).length}/${DEX_NACIONAL_IDS.filter(d => d > 151).length}</span>
           ${idsDeHoenn().length ? `<span><b>Hoenn</b> ${idsDeHoenn().filter(d => pd.catalogados[d]).length}/${idsDeHoenn().length} vistos</span>` : ''}
         </div>`
      : '';

    this.modal('', this.abasMochila('pokedex') + cabeca + faixas +
      `<div class="dex-grade">${celas}</div>`, false, 'pokedex');
  },

  /* ficha técnica de um registro */
  dexEntrada(dex){
    const esp = DEX[dex];
    const pd = Estado.pdex();
    const num = String(dex).padStart(3,'0');
    if (!pd.catalogados[dex]){
      return this.modal('', `<div class="pokedex-topo">
          <span class="pokedex-lente"></span>
          <span class="pokedex-luzes"><i></i><i></i><i></i></span>
        </div>
        <div class="dex-ficha">
          <div class="cab"><span class="num">#${num}</span><span class="nomeg">${this.esc(esp.nome)}</span></div>
          <div class="dex-arte">${imgSpriteDex(dex, 'frente', {oculto:true})}</div>
          <div class="nota">Avistado. A Pokédex guardou o número e o nome e mais nada.</div>
        </div>
        <div style="margin-top:12px"><button class="btn" onclick="UI.modalPokedex()">Voltar à lista</button></div>`,
        true, 'pokedex');
    }
    /* a espécie no Pokérole: de onde cada atributo parte e até onde vai */
    const pr = PR_ESPECIE[dex] || [0,1,1,1,1,1,1,1,1,1,1];
    const linha = (k, i) => `<div class="base-linha dupla">
      <span class="k">${NOME_ATRIB[k]}</span>
      <span class="barrinha faixa"><i style="left:${pr[1 + i] * 10}%;width:${(pr[6 + i] - pr[1 + i]) * 10}%"></i></span>
      <span class="v mono">${pr[1 + i]}</span>
      <span class="ind mono">até ${pr[6 + i]}</span></div>`;
    this.modal('', `<div class="pokedex-topo">
        <span class="pokedex-lente"></span>
        <span class="pokedex-luzes"><i></i><i></i><i></i></span>
      </div>
      <div class="dex-ficha">
        <div class="cab"><span class="num">#${num}</span><span class="nomeg">${this.esc(esp.nome)}</span>
          <span style="margin-left:auto">${esp.tipos.map(t=>this.tipoTag(t)).join('')}</span></div>
        <div class="dex-arte">${imgSprite({dex, nome:esp.nome, shiny: Estado.brilhanteDe(dex) === 'capturado'}, 'frente')}</div>

        <h3 class="cat-item">Atributos da espécie</h3>
        ${ATRIBUTOS.map(linha).join('')}
        <div class="nota mono">HP base ${pr[0]} · soma dos máximos ${pr.slice(6).reduce((a, b) => a + b, 0)}</div>

        <h3 class="cat-item">Ficha</h3>
        <div class="linha"><span class="k">Tipos</span><span class="v">${this.esc(esp.tipos.join(' / '))}</span></div>
        <div class="linha"><span class="k">Sexo</span><span class="v">${this.esc(proporcaoGenero(dex))}</span></div>
        <div class="linha"><span class="k">Evolução</span><span class="v">${esp.evo
          ? this.esc(DEX[esp.evo].nome) + (esp.nivelEvo ? ' — nível ' + esp.nivelEvo
              /* o jeito, sem dizer qual pedra: isso o jogador descobre */
              : Object.values(PEDRAS).some(m => m[dex]) ? ' — por pedra'
              : EVO_TROCA[dex] ? ' — por troca'
              : ' — por pedra ou troca')
          : 'forma final'}</span></div>
        <div class="linha"><span class="k">Classificação</span><span class="v">${esp.lendario ? 'lendário' : 'comum'}</span></div>
        ${Estado.brilhanteDe(dex) ? `<div class="linha"><span class="k">Anomalia cromática</span><span class="v brilho-v">✦ ${Estado.brilhanteDe(dex) === 'capturado' ? 'exemplar brilhante no seu registro' : 'um exemplar brilhante avistado'}</span></div>` : ''}
        <div class="linha"><span class="k">Fraco contra</span><span class="v">${this.esc(this.fraquezas(esp.tipos).join(', ') || '—')}</span></div>
        <div class="linha"><span class="k">Resiste a</span><span class="v">${this.esc(this.resistencias(esp.tipos).join(', ') || '—')}</span></div>

        ${this.dexGolpes(dex)}
      </div>
      <div style="margin-top:12px"><button class="btn" onclick="UI.modalPokedex()">Voltar à lista</button></div>`,
      true, 'pokedex');
  },

  /* Golpes da espécie: a lista de nível é a dos jogos, mas o nome só
     aparece depois que um Pokémon dessa espécie aprendeu o golpe na
     sua mão — o aparelho cadastra o que viu, não o que leu. O nível
     fica à mostra, que é o espaço em branco pedindo pra ser preenchido. */
  dexGolpes(dex){
    const pd = Estado.pdex();
    const sabidos = new Set(((pd.golpes || {})[dex]) || []);
    const lista = (typeof APRENDE !== 'undefined' && APRENDE[dex]) || [];
    if (!lista.length && !sabidos.size) return '';
    const vistos = new Set();
    const linhas = lista.map(([nv, nome]) => {
      vistos.add(nome);
      const g = GOLPES[nome] || {};
      const tem = sabidos.has(nome);
      return `<div class="dex-golpe ${tem ? 'tem' : 'falta'}">
        <span class="nv">${nv <= 1 ? 'início' : 'Nv ' + nv}</span>
        <span class="nm">${tem ? this.esc(nome) : '???'}</span>
        <span class="tp">${tem && g.t ? this.tipoTag(g.t) : ''}</span>
      </div>`;
    }).join('');
    /* golpe que a espécie sabe na sua mão mas não é da lista dela
       (veio de TM, ou da forma anterior antes de evoluir) */
    const fora = [...sabidos].filter(n => !vistos.has(n));
    /* a tabela repete golpe (Ember no início e no 9): conta cada um uma vez */
    const unicos = [...vistos];
    const nTem = unicos.filter(n => sabidos.has(n)).length;
    return `<h3 class="cat-item">Golpes <span class="fraco">· ${nTem} de ${unicos.length} cadastrados</span></h3>
      <div class="dex-golpes">${linhas}</div>
      ${fora.length ? `<div class="nota">Também sabe na sua mão: ${fora.map(n => this.esc(n)).join(', ')}.</div>` : ''}`;
  },

  /* A ficha só cita tipo que o aparelho conhece: Sombrio e
     Metálico não existem para quem ainda está em Kanto. */
  tiposConhecidos(){ return dexNacional() ? TIPOS : TIPOS_KANTO; },
  fraquezas(tipos){
    const T = this.tiposConhecidos();
    return T.filter(t => eficacia(t, tipos) > 1).map(t => t + ' ×' + eficacia(t, tipos));
  },
  resistencias(tipos){
    const T = this.tiposConhecidos();
    return T.filter(t => eficacia(t, tipos) < 1).map(t => t + ' ×' + eficacia(t, tipos));
  },

  /* as missões em aberto: o capítulo e as secundárias (missoes.js) */
  modalMissoes(){ if (typeof Missoes !== 'undefined') Missoes.abrir(); },

  /* o Diário é o que aconteceu; o que está em aberto (o capítulo, o fio
     dele e as tarefas) mora nas Missões */
  modalDiario(){
    const log = Estado.dados.log.slice().reverse();
    /* "Time: Pikachu Nv30…" vira linha de ficha; a primeira, que é você, vai grande */
    const resumo = Historia.resumo().map((l, i) => {
      const m = i ? /^([^:]{3,40}):\s(.+)$/.exec(l) : null;
      return m ? `<p class="da-linha"><span class="da-k">${this.esc(m[1])}</span><span class="da-v">${this.esc(m[2])}</span></p>`
               : `<p class="${i ? 'da-solta' : 'da-quem'}">${this.esc(l)}</p>`;
    }).join('');
    this.modal('Diário de campanha', `
      <h3>Onde você está</h3><div class="diario-agora">${resumo}</div>
      ${typeof Sabe !== 'undefined' ? Sabe.html() : ''}
      <h3>O que aconteceu</h3>
      ${log.length ? `<ol class="diario-lista">${log.map(l=>`<li><span class="dl-quando">${this.esc(capituloCurto(l.cap))} · dia ${l.dia}</span><span class="dl-texto">${this.esc(l.texto)}</span></li>`).join('')}</ol>`
                   : '<p class="nada">Nada registrado ainda.</p>'}`, false, 'diario');
  },

  modalRota(){
    const d = Estado.dados;
    /* o que você viveu, na ordem em que viveu: os fechados e o de agora.
       Pelo número ("todo capítulo até o atual") entravam os dez capítulos
       de caminho do 12 de uma vez, e nenhum condicional que você viveu.
       E o que não aconteceu não aparece: quem não passou por um desvio
       nunca fica sabendo que ele existia (condicionais.js). */
    const fechados = d.capitulosFechados || [];
    const percorridos = fechados.concat(fechados.includes(d.capitulo) ? [] : [d.capitulo])
      .map(n => CAPITULOS.find(c => c.num === n)).filter(Boolean);
    const agora = fechados.includes(d.capitulo) ? null : d.capitulo;
    this.modal('A sua rota', `
      <div class="rota-via"><span>Rota narrativa</span><b>${this.esc(NOME_VIA[d.via]||d.via||'neutro')}</b></div>
      <h3>Capítulos vividos</h3>
      <ol class="rota-trilha">${percorridos.map(c=>`<li${c.num === agora ? ' class="agora"' : ''} data-tom="${this.esc(c.tom || '')}">
        <span class="rt-num">${this.esc(c.caminho || c.posJogo ? capituloCurto(c.num) : String(c.num))}</span>
        <span class="rt-tit">${this.esc(c.titulo)}</span><span class="rt-fim">${c.num === agora ? '<span class="rt-agora">agora</span>' : ''}${c.tom ? `<span class="rt-tom">${this.esc(c.tom)}</span>` : ''}</span></li>`).join('')}</ol>
      <h3>Decisões que o mundo registrou</h3>
      ${d.reputacao.historico.length
        ? `<ul class="rota-decisoes">${d.reputacao.historico.slice(-25).map(h=>`<li class="${h.eixo === 'bom' ? 'bom' : 'ruim'}"><span class="rd-cap">${this.esc(capituloCurto(h.cap))}</span><span class="rd-motivo">${this.esc(h.motivo)}</span><span class="rd-delta">${h.eixo === 'bom' ? 'boa' : 'má'} +${h.delta}</span></li>`).join('')}</ul>`
        : '<p class="nada">Nada ainda.</p>'}
    `, false, 'rota');
  },

  modalFinais(){
    const codice = Estado.finaisDescobertos();
    const F = contarFinais();
    const totalFim = F.total, totalEp = F.epilogos;
    const eps = codice.filter(ehEpilogo);
    const fins = codice.filter(ehFinalDeVerdade);
    const bloco = (titulo, lista, total, vazio) =>
      `<h3>${titulo} — ${lista.length} de ${total}</h3><div class="codice-barra"><i style="width:${total ? Math.round(lista.length / total * 100) : 0}%"></i></div>` +
      (lista.length ? lista.map(f=>`<div class="linha longa"><span class="k">${this.esc(String(f.titulo).replace(/^Epílogo: /,''))}</span><span class="v">✓</span></div>`).join('')
                    : `<p class="nada">${vazio}</p>`);
    this.modal('Códice de finais',
      bloco('Finais', fins, totalFim, 'Nenhum ainda.') +
      bloco('Epílogos', eps, totalEp, 'Nenhum ainda.') +
      `<p class="sussurro">O final é o que aconteceu com Kanto. O epílogo é o que aconteceu com você, e depende do crachá que você carregava, do caminho que Kanto viu você seguir e do que Kanto conta de você.</p>`, false, 'finais');
  },

  /* ========================================================
     CREDENCIAIS — o balcão onde se assume posto
     ======================================================== */
  modalCredenciais(lugar){
    /* No balcão do Centro só se pega a licença de treinador. O resto
       se pega no lugar de cada um (delegacia, redação, laboratório…),
       e cada lugar diz o que pede. */
    const quadro = Cargos.quadro();
    const daqui = x => lugar ? x.cargo.lugar === lugar && x.cargo.onde === Mundo.id() : x.cargo.onde === 'centro';
    const meus = lugar ? quadro.filter(x => x.tem && daqui(x)) : quadro.filter(x => x.tem);
    const abertos = quadro.filter(x => !x.tem && x.ok && daqui(x));
    const fechados = quadro.filter(x => !x.tem && !x.ok && daqui(x) && !x.cedo);

    const ben = b => {
      const L = [];
      if (b.renda) L.push(`${fmtDin(b.renda)} ₽ por capítulo`);
      if (b.loja) L.push(`${Math.round((1 - b.loja) * 100)}% de desconto nas lojas`);
      if (b.centro) L.push('Centro Pokémon sem custo');
      if (b.status) L.push(({forca:'Força',percepcao:'Percepção',intelecto:'Intelecto',carisma:'Carisma',sorte:'Sorte',resistencia:'Resistência'}[b.status] || b.status) + ' +1');
      if (b.moral) L.push(`+${b.moral} de moral no time por capítulo`);
      if (b.guarita) L.push('passa em guarita e cerca');
      if (b.fila) L.push('entra onde tem fila');
      if (b.semEspera) L.push('revanche sem espera de capítulo');
      if (b.lei) L.push('voz onde a regra é escrita');
      if (b.repRuim) L.push(`reputação piora ${b.repRuim} por capítulo`);
      return L;
    };

    const cartao = (x, acao) => `<div class="cargo ${x.tem ? 'meu' : (x.ok ? 'aberto' : 'fechado')}">
      <div class="cargo-topo">
        <span class="cargo-nome">${this.esc(x.cargo.nome)}</span>
        <span class="cargo-orgao">${this.esc(x.cargo.orgao)}</span>
        <span class="cargo-peso">${'●'.repeat(x.cargo.peso)}${'○'.repeat(5 - x.cargo.peso)}</span>
      </div>
      <div class="cargo-resumo">${this.esc(x.cargo.resumo)}</div>
      ${x.tem && typeof Defesa !== 'undefined' && Defesa.notaDoCartao(x.cargo.id) ? `<div class="cargo-resumo"><b>${this.esc(Defesa.notaDoCartao(x.cargo.id))}</b></div>` : ''}
      <div class="cargo-ben">${(l => l.length ? l.map(b => `<span>${this.esc(b)}</span>`).join('') : '<span>—</span>')(ben(x.cargo.beneficios || {}))}</div>
      ${x.cargo.aviso ? `<div class="cargo-aviso">${this.esc(x.cargo.aviso)}</div>` : ''}
      ${acao}
    </div>`;

    const corpo =
      (meus.length ? `<h3>No seu bolso</h3>` + meus.map(x => cartao(x,
        `<button class="btn mini" onclick="Jogo.largarCargo('${x.cargo.id}')">largar</button>`)).join('') : '') +
      (abertos.length ? `<h3>Aberto pra você</h3>` + abertos.map(x => cartao(x,
        `<button class="btn destaque" onclick="Jogo.assumirCargo('${x.cargo.id}')">Assumir</button>`)).join('') : '') +
      (fechados.length ? `<h3>Ainda não</h3>` : '') +
      fechados.map(x => cartao(x, `<ul class="cargo-pede">${Cargos.pedidos(x.cargo).map(p =>
        `<li class="${p.ok ? 'ok' : 'falta'}">${p.ok ? '✓' : '✗'} ${this.esc(p.t)}</li>`).join('')}</ul>`
        /* sem licença, o cadastro se faz aqui mesmo, se tem Centro onde você está */
        + (x.cargo.id === 'treinador' && !Estado.dados.flags.tem_licenca && Exploracao.temCentro(Mundo.atual())
          ? `<button class="btn destaque" onclick="UI.fecharModal(true);Cidade.cadastro()">Fazer o cadastro</button>` : ''))).join('');

    this.modal(lugar || 'Credenciais', corpo, false, 'credencial');
  },

  telaDoacao(c, avisos){
    this.fecharModal(true);   // o balcão fica por cima da tela se não fechar
    this.limpar();
    this.add(this.topo());
    this.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">${fmtDin(c.valor)} ₽</div>
        <div class="tit">${this.esc(c.nome)}</div>
        <div class="loc">${this.esc(c.linha)}</div>
      </div>
      <div class="narrativa">${this.narrar(c.texto || [])}</div>
      <div id="avisos" class="avisos"></div>
      <div class="escolhas" style="margin-top:16px">
        <button class="escolha" onclick="Exploracao.tela()">Seguir.</button>
      </div>
    </div>`);
    if (avisos && avisos.length) this.avisos(avisos);
    this.rolarTopo();
  },

  telaCargo(c, avisos){
    this.fecharModal(true);   // o balcão fica por cima da tela se não fechar
    this.limpar();
    /* o falante vem depois do limpar(), que zera o da tela anterior */
    this.falanteDaCena = c.falante || null; this.vozesDaCena = c.vozes || null;
    this.add(this.topo());
    this.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num">${this.esc(c.orgao)}</div>
        <div class="tit">${this.esc(c.nome)}</div>
        <div class="loc">${this.esc(c.resumo)}</div>
      </div>
      <div class="narrativa">${this.narrar(c.fala || [])}</div>
      <div id="avisos" class="avisos"></div>
      <div class="escolhas" style="margin-top:16px">
        <button class="escolha" onclick="Exploracao.tela()">${this.esc(c.guardar || 'Seguir.')}</button>
      </div>
    </div>`);
    /* como na cena: o falante não passa pro que abre por cima */
    this.falanteDaCena = null; this.vozesDaCena = null;
    if (avisos && avisos.length) this.avisos(avisos);
    this.rolarTopo();
  },

  /* ========================================================
     TUTORIAL — a apostila. Fica fora da partida, aberta por
     quem quiser estudar, pra que nada precise ser explicado
     no meio da cena.
     ======================================================== */
  modalTutorial(aba){
    const atual = aba || this._abaTutorial || 'passos';
    this._abaTutorial = atual;
    const ABAS = [
      ['passos',   'Primeiros passos'],
      ['comeco',   'Começo'],
      ['ficha',    'A ficha'],
      ['combate',  'Combate'],
      ['natureza', 'Naturezas'],
      ['vinculo',  'Vínculo'],
      ['mundo',    'Mundo'],
      ['pokenav',  'PokéNav'],
      ['risco',    'Risco']
    ];
    const barra = `<div class="tut-abas">${ABAS.map(([k, r]) =>
      `<button class="tut-aba${k === atual ? ' sel' : ''}" onclick="UI.modalTutorial('${k}')">${r}</button>`
    ).join('')}</div>`;

    this.modal('Tutorial', barra + `<div class="tut-corpo">${this.tutorialAba(atual)}</div>`, false, 'tutorial');
  },

  tutorialAba(k){
    const L = (a, b) => `<div class="linha"><span class="k">${a}</span><span class="v">${b}</span></div>`;

    /* passo a passo, na ordem em que as coisas acontecem na primeira hora */
    if (k === 'passos') return `
      <h3>A primeira hora, passo a passo</h3>
      <ol class="tut-passos">
        <li><b>Inscrição.</b> Seis passos: quem você é, o seu jeito, o que você quer, a aparência, quem fica em casa e a conferência. O que pesa no jogo é escolha: o jeito mexe em quem te obedece, o seu forte começa em 2, o objetivo vira o rumo que abre cada capítulo, e lugar ou Pokémon de que você gosta pesa nos dados e na moral. A aparência é a foto: você escolhe o corpo e, na Customização, a cor do cabelo, dos olhos, da pele, da camisa, da calça, dos sapatos e dos detalhes, e é isso que os outros vão dizer de você. No passo da casa você escolhe também como começa: o inicial, o ritmo do combate e a dificuldade (Fácil, Normal ou Difícil, que dá pra trocar depois nos Ajustes). O dado ao lado de um campo sorteia uma sugestão, e "Sortear o resto" preenche o que ficou em branco.</li>
        <li><b>O capítulo 1.</b> Você acorda em casa. Leia a cena e toque numa opção — ou escreva o que quer fazer no campo de baixo. Não tem opção certa: tem o que você fez.</li>
        <li><b>O primeiro Pokémon.</b> Os três iniciais saem da Pokébola na sua frente; escolha um e, se quiser, dê um apelido.</li>
        <li><b>A licença.</b> No Centro Pokémon (em Pallet, no laboratório). Com ela, o Centro cura de graça.</li>
        <li><b>O mapa.</b> Fora das cenas você está num lugar: <i>Onde entrar</i> são portas (Centro, loja, ginásio, sua casa), <i>O que fazer</i> gasta o tempo (vasculhar, procurar, treinar, acampar à noite) e <i>Para onde ir</i> leva ao vizinho. O capítulo seguinte aparece em <i>Aqui</i>, na cidade em que ele acontece.</li>
        <li><b>Missões.</b> O botão do alto da tela mostra o que está em aberto: o capítulo (o que está correndo, ou onde o próximo espera) e o que as pessoas te pediram, cada uma com o que a pessoa disse e onde. A que só falta entregar acende em verde, e o botão conta quantas são.</li>
        <li><b>A luta.</b> Lutar escolhe o golpe; Mochila usa item (o item primeiro, depois quem recebe); Time troca quem está na frente; Pokédex lê o adversário. Cada golpe rola dados de seis lados: cada 4, 5 ou 6 é um acerto, e a conta aparece no registro da luta.</li>
        <li><b>Quando cair.</b> Pokémon desmaiado volta com Revive ou no Centro. Se o time inteiro cair diante de um selvagem bravo, quem apanha é você.</li>
        <li><b>Ginásio.</b> Na porta do ginásio, na cidade, na ordem que você quiser. O capítulo seguinte pede um mínimo de insígnias, e a porta fechada diz quantas faltam.</li>
        <li><b>Mochila.</b> Os itens ficam em bolsos, como nos jogos: Itens, Remédios, Pokébolas, TMs e Itens-chave. A Pokédex, o PokéNav, o Cartão e o Mapa moram em Itens-chave: toque pra abrir. Regras, este tutorial e o som ficam em Ajustes.</li>
        <li><b>O tempo.</b> Um minuto jogando é uma hora em Kanto. De noite aparecem outros Pokémon e outra gente na estrada.</li>
      </ol>
      <p class="sussurro">O jogo salva sozinho a cada passo. As contas de tudo, com os números, estão em Regras.</p>`;

    if (k === 'comeco') return `
      <h3>O que é isto</h3>
      <p class="sussurro">Um RPG de mesa de Kanto jogado por texto. Você lê uma cena, escolhe o que faz, e o dado decide o que não é só sua vontade. Não existe caminho certo e não existe desfazer: o mundo guarda o que você fez e devolve depois.</p>
      ${L('Escolhas', 'permanentes — o jogo salva sozinho')}
      ${L('Opção que some', 'você já fez aquilo e não tem mais nada ali')}
      ${L('Parar e olhar', 'uma vez por cena — a segunda olhada nunca mostra nada')}
      ${L('Escrever em vez de escolher', 'o campo embaixo das opções aceita qualquer coisa')}
      <p class="sussurro">O campo livre lê o que você escreveu: se bate com uma saída que já existe, ele segue por ela; se não bate, o jogo improvisa e isso conta igual.</p>
      <h3>Criar o personagem</h3>
      ${L('Inscrição', 'seis passos: você, seu jeito, o que você quer, aparência, casa e começo, conferência · o dado sorteia a sugestão de um campo · "Sortear o resto" preenche o que está em branco · a dificuldade, no passo da casa, se troca depois nos Ajustes')}
      ${L('Personalidade', `${TRACOS_MIN} ou ${TRACOS_MAX} traços da lista, mais uma palavra sua se quiser · cada traço é lido nos cinco eixos e pesa como regra, veja Vínculo`)}
      ${L('No que você é bom', 'um dos seis status começa em 2; os outros, em 1 · Resistência em 2 já começa com HP 32 e Vontade 4')}
      ${L('Objetivo', 'um dos sete rumos, numa frase sua (ou na sugerida) · a frase sai da sua boca na história, e o rumo abre cada capítulo')}
      ${L('Gostos', `até ${GOSTOS_MAX} coisas de que você gosta e ${DESGOSTOS_MAX} de que não gosta, entre lugares, tipos de Pokémon e uma espécie · a mesma coisa não fica nas duas listas · o que cada uma faz está em Objetivo e gostos`)}
      ${L('Aparência', 'a foto do cartão, entre as do seu gênero · na Customização, uma aba por parte (cabelo, olhos, pele, camisa, calça, sapatos e detalhes), cada uma com a cor Padrão, a do desenho, e as outras · o desenho é sempre o mesmo, só a cor muda, e só na foto escolhida · parte que a foto não mostra (olho atrás dos óculos, pé descalço) não tem cor · a mochila que a foto carrega (a da mochileira, a do viajante) sai na cor da bolsa que você carrega · tudo menos a pele vira a descrição que os outros fazem de você quando precisam, peça por peça, com a bolsa que você carrega no fim (a da inscrição até comprar outra) · sem foto, a descrição fica vaga · nada disso mexe em regra')}
      ${L('Mochila e cartão', 'a cor da mochila na tela, na foto e na sua descrição, até você comprar outra bolsa: aí vale a que você carrega · a cor do Cartão de Treinador · a foto vai no cartão e na Ficha · nada disso mexe em regra')}
      ${typeof TITULOS !== 'undefined' ? L('Títulos', `o que vai escrito embaixo do seu nome no Cartão de Treinador, escolhido na aba Títulos dele · ${TITULOS.length} títulos, e cada um vem do que você fez: o registro, o posto que você ocupa, a Liga, o Torneio Aberto, a Conferência e o Torneio das Ilhas (chegar à final e perder já vale o de Vice das Ilhas) · sem escolha, vai o posto, o Campeão de Kanto ou o registro · nada disso mexe em regra`) : ''}
      ${L('Gênero', 'o texto inteiro concorda com ele — narração, tratamento, cargo e título')}
      ${L('Quem fica em casa', 'a voz que te acorda e o primeiro número do PokéNav · o parentesco decide como a história fala dessa pessoa · o que ficar em branco é sorteado combinando nome e parentesco')}
      ${L('Inicial clássico', 'nasceu em Pallet: o Professor entrega na rua, na manhã da saída · fora de Pallet: a perua do laboratório, uma vez por mês')}
      ${L('Pokédex e cartão', 'fora de Pallet, os dois saem do Centro da sua cidade, no cadastro · em Pallet, a Pokédex sai da mão do Professor, no laboratório, e o cartão só no Centro de Viridian, que é o primeiro do caminho · quem sai sem cadastro faz depois, em qualquer Centro, e os dois saem ali')}
      ${L('Inicial aleatório', 'já morava na sua casa — vínculo máximo desde o primeiro dia · sai da tabela de inicial: 1d6 escolhe a coluna (1–4, o que vive na sua cidade natal; 5–6, o que combina com o seu jeito) e 1d6 a linha')}
      ${L('Ritmo do combate', 'Pokérole (o HP do livro) ou prolongado (HP base em dobro)')}`;

    if (k === 'ficha') return `
      <h3>Os seis status</h3>
      ${L('Força', 'escapar de quem te encurralou · testes de cena')}
      ${L('Percepção', 'vasculhar · ler a natureza do seu time · observar · com 3, ler a natureza de quem está do outro lado')}
      ${L('Intelecto', 'a hora de pegar a estrada · andar pela cidade · com Percepção, ler o tipo de um desconhecido em combate (os dois em 4)')}
      ${L('Carisma', 'treinar · encarar um selvagem · ser obedecido com a moral baixa')}
      ${L('Sorte', 'o que o vasculho acha · pescaria · chance de brilhante')}
      ${L('Resistência', 'HP máximo · aguentar o golpe que sobra pra você')}
      <p class="sussurro">Sobem por ponto: 1 no fim de cada capítulo, no máximo +1 por status por capítulo. Alguns cargos e algumas cenas dão um ponto fora disso.</p>
      <h3>Perícia</h3>
      ${L('A rolagem', 'parada de d6 do Pokérole: status + 2 de perícia + o cinto · cada 4, 5 ou 6 é um sucesso · a cena pede de 1 a 5 sucessos')}
      ${L('Um a mais', 'crítico')} ${L('Na conta', 'sucesso')} ${L('Faltou um', 'parcial')} ${L('Faltaram dois', 'fracasso')}
      <p class="sussurro">Toda rolagem aparece na bandeja de dados, inclusive as que o jogo faz sozinho. O que o cinto soma está na aba Vínculo.</p>
      <h3>Reputação</h3>
      ${L('Como sobe', 'por pontos, não por ato · degraus em 36, 114, 257, 458, 715, 1.030 e 1.430 pontos · um ato vale 1, 3, 6, 10… conforme o tamanho')}
      ${L('Diante de quem manda', 'vale o dobro')}
      ${L('Ginásio, Liga, conselho', 'passa por cima do teto do capítulo')}
      ${L('O mesmo feito', 'conta uma vez por capítulo')}
      <p class="sussurro">Os dois eixos se pagam: enquanto você deve de um lado, o que faz do outro serve primeiro pra quitar.</p>`;

    if (k === 'combate') return `
      ${typeof TutorialLuta !== 'undefined' ? `<button class="escolha com-icone" id="tl-rever-tut" onclick="TutorialLuta.rever(this)">${svgIcone('lutar')}<span class="esc-rot">Ver os botões da luta<small class="esc-det">${TutorialLuta.textoDoRever()}</small></span></button>` : ''}
      <h3>A conta — Pokérole</h3>
      ${L('Os dados', 'parada de d6 · cada 4, 5 ou 6 é um sucesso')}
      ${L('Precisão', 'atributo + perícia · 1 sucesso acerta · dor e precisão baixa tiram')}
      ${L('Dano', 'Força ou Especial + poder + 1 de STAB − Vitalidade ou Instinto · sucesso = 1 de dano')}
      ${L('Tipo', '+1 por fraqueza · −1 por resistência · imune não sofre · conhecendo o tipo do outro lado, o botão do golpe avisa')}
      ${L('Crítico', 'sobra de 3 sucessos na precisão (mais no posto alto) → +2 dados')}
      ${L('Ordem', 'prioridade · depois 1d6 + Destreza + Alerta')}
      ${L('Fuga', 'Destreza + Atletismo contra os do selvagem')}
      ${L('Sem PP', 'golpe não acaba, como no livro · o que limita é a Vontade e o turno')}
      <h3>Na sua vez</h3>
      ${L('Golpe', 'qualquer um dos quatro, quantas vezes quiser')}
      ${L('Pokébola', 'só em selvagem — não se joga Pokébola no Pokémon de treinador')}
      ${L('Mochila', 'a mesma de fora, com os bolsos de Itens, Remédios e Pokébolas · TMs e Itens-chave não abrem na luta · o que não serve fica apagado (e Pokébola contra treinador)')}
      ${L('Pokédex', 'quantas vezes quiser · não gasta o turno')}
      ${L('Trocar', 'gasta o turno · o time aparece como fora da luta, na mesma ordem, com quem está brigando marcado')}
      ${L('Substituir quem desmaiou', 'não gasta · o novo entra sem apanhar')}
      ${L('Velocidade', 'o botão do canto da arena gira 1×, 2× e 3×, até no meio do golpe · só a animação encurta, a conta é a mesma · a escolha também mora nos Ajustes')}
      <h3>Status</h3>
      ${L('Sono', '5 sucessos de Instinto somados pra acordar')} ${L('Paralisia', '−2 de Destreza')}
      ${L('Queimadura', '1 de dano por turno')} ${L('Veneno', '2 de dano por turno · o grave sobe 2 a cada turno')}
      ${L('Congelamento', '20% de descongelar por turno')} ${L('Confusão', 'tira sucessos · errar tira 1 de HP')}`;

    if (k === 'natureza') {
      const NOMES = {atk:'Força', def:'Vitalidade', spa:'Especial', spd:'Instinto', spe:'Destreza'};
      const linhas = Object.keys(NATUREZAS).map(n => {
        const x = NATUREZAS[n];
        const stats = x.mais ? `pontos puxam pra ${NOMES[x.mais]} · fogem de ${NOMES[x.menos]}` : 'não puxa pra lado nenhum';
        return `<div class="tut-nat${x.agressiva ? ' agressiva' : ''}">
          <span class="tut-nat-nome">${n}</span>
          <span class="tut-nat-stat mono">${stats}</span>
          <span class="tut-nat-traco">${this.esc(x.traco)}</span>
        </div>`;
      }).join('');
      return `
        <h3>As vinte e cinco naturezas</h3>
        <p class="sussurro">A natureza é do indivíduo, não da espécie. Ela decide pra onde vão os pontos de atributo que ele ganha subindo de nível, e mexe no que ele faz quando você manda. As marcadas em vermelho são agressivas: se o seu time cair contra um selvagem assim, ele pode atacar VOCÊ.</p>
        <div class="tut-nats">${linhas}</div>
        <p class="sussurro">Nos seus, a natureza aparece sozinha depois de alguns combates juntos, por um teste de Percepção. Nos dos outros, só com Percepção 3 ou mais, pelo jeito que eles se mexem — a Pokédex lê espécie, tipo e atributos, não temperamento.</p>`;
    }

    if (k === 'vinculo') {
      const nomes = {discricao:'discrição', paciencia:'paciência', coragem:'coragem', simpatia:'simpatia', cuidado:'cuidado'};
      const linhas = Object.keys(TEMPERAMENTO).map(n => {
        const t = TEMPERAMENTO[n];
        const eixos = Object.keys(t).filter(e => t[e] !== 0)
          .map(e => `${t[e] > 0 ? '+' : '−'}${Math.abs(t[e])} ${nomes[e]}`).join(' · ') || 'neutro em tudo';
        return `<div class="tut-nat"><span class="tut-nat-nome">${n}</span><span class="tut-nat-traco mono">${eixos}</span></div>`;
      }).join('');
      return `
        <h3>Moral e obediência</h3>
        ${L('Chance de desobedecer', '(60 − moral) ÷ 2 − insígnias × 3 − Carisma × 1,5')}
        ${L('Afinidade', 'soma ou desconta dessa conta')}
        <p class="sussurro">Moral alta zera a conta sozinha. Além disso, cada natureza tem a sua teimosia própria: tem quem recuse golpe especial, quem hesite em chegar perto, quem ataque antes da ordem e quem erre o alvo de propósito.</p>
        <h3>Os cinco eixos</h3>
        <p class="sussurro">A personalidade que você escolhe na inscrição e a natureza de cada Pokémon são lidas nos mesmos cinco eixos. O encontro dos dois dá a afinidade, de −10 a +10, e a convivência amacia o desencontro com o tempo.</p>
        ${L('+5 ou mais', 'obedece muito mais fácil · crítico um ponto mais perto · +1 nas perícias')}
        ${L('+2 a +4', 'obedece mais fácil')}
        ${L('−2 a −4', 'obedece pior · −1 nas perícias')}
        ${L('−5 ou menos', 'obedece muito pior · −1 nas perícias')}
        <h3>Como cada natureza pesa fora do combate</h3>
        <p class="sussurro">Numa perícia, o melhor do time naquele eixo soma, o pior desconta metade, e a afinidade de quem vai na frente entra por cima. Percepção pede cuidado, Carisma pede simpatia, Força pede coragem, Intelecto pede paciência.</p>
        <div class="tut-nats">${linhas}</div>`;
    }

    if (k === 'mundo') return `
      <h3>Cidade</h3>
      ${L('Centro Pokémon', 'com licença é de graça · sem licença, 300 ₽ + 250 por ferido · sem o dinheiro e com o time todo caído, ela atende e fica com o que você tem · quem saiu de casa sem cadastro faz no balcão de qualquer Centro, a qualquer hora')}
      ${L('PC', 'no saguão do Centro — guarda e retira do cinto de seis')}
      ${L('Loja', 'dez cidades · cada uma vende o que a cidade é')}
      ${L('Ginásio', 'a insígnia é permanente e muda quem te obedece')}
      ${L('Situações', 'cidade e rota têm coisa acontecendo por conta própria')}
      ${L('Doação', 'aparece quando existe uma causa que você já conheceu · rende reputação, nunca item')}
      ${L('Como te recebem', 'uma linha no alto da tela que muda com reputação e crachá')}
      <h3>Preço por cidade</h3>
      ${L('Celadon', '0,85× — o mais barato de Kanto, sete andares')}
      ${L('Cais de Vermilion', '0,9× — metade do estoque entra sem imposto')}
      ${L('Pallet, Viridian, Fuchsia', '1×')}
      ${L('Cerulean', '1,05×')} ${L('Lavender', '1,1×')} ${L('Pewter', '1,15×')}
      ${L('Cinnabar', '1,25×')} ${L('Saffron', '1,3× — tudo com nota fiscal')}
      <h3>Cortar, atravessar, voar, forçar, iluminar, e o que se leva na mochila</h3>
      <div class="linha"><span class="k">Não existe HM</span><span class="v">nenhum Pokémon aprende "Corte" nem "Surf" neste jogo</span></div>
      <div class="linha"><span class="k">Cortar</span><span class="v">machado na mochila · 900 ₽ na ferragem de Pewter e no posto do Safári</span></div>
      <div class="linha"><span class="k">Quebrar pedra</span><span class="v">picareta na mochila · 1.100 ₽ na ferragem de Pewter</span></div>
      <div class="linha"><span class="k">Atravessar água</span><span class="v">Pokémon do tipo Água de porte médio ou grande</span></div>
      <div class="linha"><span class="k">Voar</span><span class="v">Pokémon do tipo Voador de grande porte, e que voe de verdade</span></div>
      <div class="linha"><span class="k">Forçar o que é pesado</span><span class="v">qualquer Pokémon de grande porte</span></div>
      <div class="linha"><span class="k">Enxergar no escuro</span><span class="v">lanterna com pilha: cada uso gasta 1 Pilha · ou um Pokémon que emita luz, que não gasta</span></div>
      <div class="linha"><span class="k">Ferramenta que gasta</span><span class="v">machado e picareta aguentam 15 usos, a lanterna 20 · a mochila mostra nova, meio desgastada (¼), desgastada (½) e quebrando (¾) · no último uso quebra e fica na mochila até você descartar · quebrada não abre passagem, não dá dado e não vende · com a sua quebrada, a loja vende outra</span></div>
      <div class="linha"><span class="k">Ferramenta no vasculhar</span><span class="v">a do lugar dá +1 dado de Percepção e gasta um uso: machado em floresta e campo · picareta em caverna, montanha e vulcão · lanterna em caverna, gastando 1 Pilha</span></div>
      <div class="linha"><span class="k">Corda</span><span class="v">desce e sobe onde não tem degrau · numa queda ou numa escalada da história, o tombo dói bem menos</span></div>
      <div class="linha"><span class="k">Máscara de pó</span><span class="v">o vasculhar que falha em caverna, montanha e vulcão levanta pó e tira 1 de HP de quem não tem máscara (nunca o último)</span></div>
      <div class="linha"><span class="k">Bota de borracha</span><span class="v">perto de cabo energizado, o choque da história tira 1 de HP em vez do golpe inteiro</span></div>
      <div class="linha"><span class="k">Cobertor térmico</span><span class="v">acampar com ele dá +1 dado de Resistência · na montanha e nas Seafoam, quem dorme sem ele perde 2 de HP na noite (nunca o último) e o time recupera no máximo o do parcial · na noite fria da história, o frio dói menos</span></div>
      <div class="linha"><span class="k">Onde conferir</span><span class="v">a passagem fechada no mapa diz o que falta (machado, picareta, porte, luz) e quem do time já serve</span></div>
      <p class="sussurro">Metade disso é objeto e metade é o corpo do Pokémon. Machado e picareta são ferramenta de gente: qualquer um compra, ninguém precisa ensinar nada a ninguém. Atravessar, voar e forçar dependem do tamanho de quem está com você — um Pidgey não te levanta por mais nível que tenha, e um Lapras te atravessa no primeiro dia. Luz é a única que tem os dois caminhos: a lanterna resolve e acaba; Lanturn e Ampharos resolvem e não acabam.</p>
      <p class="sussurro">Tem oito lugares no mapa que só abrem assim — um bambuzal plantado na Floresta de Viridian, uma parede de alvenaria dentro do Monte da Lua, o subsolo da Torre de Lavender, a ilhota no meio do rio de Cerulean, um contêiner virado pro muro no pátio de Vermilion, a ilha do sudoeste vista de cima, e na pedreira de Pewter um buraco no fundo de uma fenda e a poeira de uma detonação. Nenhum é obrigatório pra terminar a jornada. Todos aparecem na tela mesmo quando você não pode entrar, dizendo o que falta, porque ver a porta fechada é o que faz querer a chave.</p>

      <h3>Perguntar o nome</h3>
      <div class="linha"><span class="k">Quando aparece</span><span class="v">sempre que fala com você alguém que o jogo chama pela função</span></div>
      <div class="linha"><span class="k">Como</span><span class="v">o botão no fim da cena, ou escrevendo "qual é o seu nome?"</span></div>
      <div class="linha"><span class="k">O que muda</span><span class="v">o balão passa a usar o nome — nessa cena e em todas depois</span></div>
      <div class="linha"><span class="k">Custa</span><span class="v">nada: não gasta dia, não muda reputação, não fecha escolha</span></div>
      <div class="linha"><span class="k">Nem todo mundo diz</span><span class="v">alguns recusam, e a recusa é sobre quem eles são</span></div>
      <div class="linha"><span class="k">Quem se apresenta</span><span class="v">crachá, placa, nome pintado na porta: o balão passa a usar o nome sem você perguntar</span></div>
      <p class="sussurro">Este jogo chama quase todo mundo de "a enfermeira", "o barqueiro", "a dona do armazém" — que é como a gente enxerga desconhecido de verdade. Perguntar o nome é a única ação do jogo que não serve pra nada mecanicamente e existe só pra desfazer isso. Uma mesma jornada sempre dá o mesmo nome pra mesma pessoa; jornadas diferentes dão nomes diferentes — menos pra quem a própria cena apresenta, que é sempre quem é.</p>

      <h3>Caminho que a escolha fecha</h3>
      <div class="linha"><span class="k">Boca do Túnel de Pedra</span><span class="v">fechada pra quem virou inimigo dos caçadores da floresta · abre vencendo o caçador que espera ali (a luta aparece na lista da Rota 9 e do túnel) · o outro caminho é por Saffron e pela Rota 8</span></div>
      <div class="linha"><span class="k">Entrada da Ciclovia</span><span class="v">fechada pra quem foi expulso do cassino · abre vencendo o chefe da segurança (em Celadon e na Rota 16) · o outro caminho é por Lavender e pelas Rotas 12 e 13</span></div>
      <div class="linha"><span class="k">Guarita norte de Saffron</span><span class="v">fechada com reputação Ruim 4 ou pior · abre quando a reputação sai daí · as outras três guaritas continuam abertas</span></div>
      <p class="sussurro">Toda barreira tem outro caminho, mais comprido. A porta aparece fechada no mapa e diz quem está nela.</p>

      <h3>Capítulos que podem não acontecer</h3>
      <div class="linha"><span class="k">Quantos</span><span class="v">4 dos 32 são condicionais</span></div>
      <div class="linha"><span class="k">O que abre</span><span class="v">uma coisa que você descobriu antes, não uma insígnia nem um nível</span></div>
      <div class="linha"><span class="k">Se não abrir</span><span class="v">a jornada segue reto e você nunca fica sabendo que existia</span></div>
      <div class="linha"><span class="k">Onde conferir</span><span class="v">"Ver a rota que você percorreu", na tela final, lista "o que não aconteceu nesta jornada"</span></div>
      <p class="sussurro">Quatro capítulos só existem pra quem passou por onde precisava passar: uma casa de portão verde em Cerulean, onze linhas num livro de guarita em Lavender, um fax que chega toda segunda em Celadon e um galpão sem placa na zona industrial de Saffron. Cada um deles nasce de uma cena de abertura específica dos capítulos 6, 7, 9 e 11 — e as aberturas são sorteadas de acordo com o seu estado. Duas jornadas seguidas podem ver capítulos diferentes.</p>

      <h3>Finais e epílogos</h3>
      <div class="linha"><span class="k">Final</span><span class="v">o que aconteceu com Kanto — sai das suas escolhas no fim</span></div>
      <div class="linha"><span class="k">Epílogo</span><span class="v">o que aconteceu com você — sai do crachá, da via e da reputação</span></div>
      <div class="linha"><span class="k">Quem desempata</span><span class="v">crachá fala mais alto que via · via fala mais alto que reputação</span></div>
      <div class="linha"><span class="k">Rodapé</span><span class="v">quem ficou pelo caminho, promessa cumprida, Pokédex, credenciais, lendário no cinto</span></div>
      <div class="linha"><span class="k">Onde a história fecha</span><span class="v">a caverna do norte é um dos nove lugares, não o único</span></div>
      ${(F => `<p class="sussurro">São ${F.total} finais e ${F.epilogos} epílogos, e os dois se combinam: a mesma cena termina diferente pra quem é Líder de Ginásio, pra quem carrega o envelope sem timbre e pra quem não virou nada. O códice guarda os dois em listas separadas.</p>
      <p class="sussurro">${F.caverna} finais estão na caverna do norte e ${F.antes} estão antes dela: ${F.historia} espalhados por ${F.capsHistoria} capítulos da história e ${F.caminhos} no terceiro capítulo de cada caminho. Os de antes da caverna não são derrota nem desistência: são escolhas escritas, que só aparecem quando o seu caminho pagou por elas, e que encerram a campanha ali com epílogo e tudo. Assinar um contrato, sentar numa cadeira vazia, assumir um ginásio, voltar pra casa e não sair mais — cada um desses é um fim de verdade, e o jogo não avisa antes qual escolha é qual. Depois de qualquer um, dá pra continuar pela estrada, do jeito que o final te deixou.</p>`)(contarFinais())}

      <h3>O que o crachá muda na história</h3>
      <div class="linha"><span class="k">Opção que só existe com posto</span><span class="v">cais de Vermilion · recepção da Silph · cerca de Fuchsia</span></div>
      <div class="linha"><span class="k">Como o lugar te recebe</span><span class="v">uma linha no alto da tela, que muda com reputação e crachá</span></div>
      <p class="sussurro">Com credencial na mão dá pra entrar pela porta da frente onde antes só dava pra pular a cerca — e o que você acha entrando pela frente não é o mesmo que você acha pulando.</p>

      <h3>Onde o dinheiro vira outra coisa</h3>
      <div class="linha"><span class="k">Doação</span><span class="v">aparece na cidade quando existe uma causa que você conhece</span></div>
      <div class="linha"><span class="k">O que rende</span><span class="v">reputação notória — nada material, nunca</span></div>
      <div class="linha"><span class="k">Uma vez cada</span><span class="v">causa paga não volta a pedir</span></div>
      <p class="sussurro">As causas são pontas soltas que a história deixou e que você só vê depois de ter passado por elas. Quem nunca ouviu falar do museu de Pewter não sabe que tem uma lona no telhado desde noventa e quatro.</p>

      <h3>Cargos</h3>
      <div class="linha"><span class="k">O que dá</span><span class="v">renda por capítulo · desconto de loja · Centro sem custo · passagem · status</span></div>
      <div class="linha"><span class="k">Salário</span><span class="v">o maior entre os seus postos, não a soma</span></div>
      <div class="linha"><span class="k">Onde se assume</span><span class="v">no lugar de cada um: licença de treinador no balcão do Centro · Auxiliar, Pesquisador e Professor no laboratório de Pallet · Guarda de rota no posto da Patrulha, em Viridian · Criador na Associação, em Cerulean · Repórter na redação, em Fuchsia · Policial na delegacia, Investigador na Auditoria e Perito na Comissão, em Saffron · Conselheiro na prefeitura de Celadon · Instrutor, Líder e Elite no Planalto · o envelope sem timbre, nos armários do Centro de Vermilion</span></div>
      <div class="linha"><span class="k">O que cada um pede</span><span class="v">a lista aparece no lugar, com ✓ no que você já tem e ✗ no que falta</span></div>
      <div class="linha"><span class="k">Policial de Kanto</span><span class="v">${this.esc('3 insígnias · reputação boa {Reconhecido|Reconhecida} ou mais · ter sido Guarda de rota · 800 ₽ por capítulo, Centro sem custo, passagem e Força +1')}</span></div>
      <p class="sussurro">Quinze postos, de licença de treinador a conselheiro regional. Cada um pede uma coisa diferente — espécies catalogadas, insígnias, reputação, o time que você leva, o que você já fez — e alguns só existem depois de muita estrada. O envelope sem timbre chega a quem a rede conhece: quem carregou carga pra ela, ou quem já tem a reputação ruim. Quem carrega o envelope sem timbre não recebe crachá da Liga, e vice-versa; e esse envelope piora a sua reputação sozinho, todo capítulo.</p>

      <h3>Estrada e tempo</h3>
      ${L('Viagem', 'um dia por trecho do caminho real — não existe teleporte')}
      ${L('O que passa', 'quatro horas por trecho · cada lugar do trajeto fica visitado')}
      ${L('Na cidade', 'cada ação gasta um período do dia, e o dia acaba')}
      <h3>Pokédex e captura</h3>
      ${L('Espécie não catalogada', 'aparece como ???')}
      ${L('O que entra pro time', 'catalogado na hora — captura, troca, presente')}
      ${L('Brilhante', 'cerca de 1 em 1000 · Sorte aperta até 1 em 300')}
      ${L('Troca', 'quem só evolui trocando chega já evoluído na sua mão')}
      ${L('Link Cable', 'usado como pedra, evolui quem só evolui trocando · quem a troca pede segurando um item, só segurando o item')}`;

    if (k === 'pokenav') return `
      <h3>A agenda</h3>
      <p class="sussurro">Só entra número que te deram. Quando alguém te dá o dele, aparece pra gravar — e número não gravado não some, fica esperando.</p>
      ${L('Revanche', 'a ligação marca o lugar (a rota, a cidade ou o ginásio onde a pessoa está); chegando lá, "Procurar" começa a luta, com o time subido junto com você')}
      ${L('Favor', 'tem limite de vezes e espera de capítulos')}
      ${L('Depois do último capítulo', 'cada capítulo de espera vira 7 dias')}
      ${L('Missão', 'pedir · cumprir no mundo · ligar de volta pra entregar')}
      ${L('Notícia', 'não rende nada material — muda o que a pessoa pensa de você')}
      <p class="sussurro">Missão entregue não se pede de novo e missão aberta não se entrega antes da hora. Algumas pessoas ligam pra você primeiro: atender custa tempo e não atender custa outra coisa.</p>
      <h3>Cargos</h3>
      <p class="sussurro">Kanto tem postos, e posto é papel assinado: muda o que você paga, o que você recebe todo capítulo, onde você entra, como as pessoas te recebem e com que epílogo a sua história termina. Cada posto se pega no lugar dele — delegacia, redação, laboratório, Planalto —, e o lugar diz o que pede.</p>
      ${L('Peso 1 · cedo', 'Treinador licenciado · Auxiliar de campo')}
      ${L('Peso 2 · meio', 'Guarda de rota · Criador registrado · Repórter credenciado')}
      ${L('Peso 3 · tarde', 'Informante · Policial · Investigador de campo · Pesquisador associado')}
      ${L('Peso 4 · muito tarde', 'Perito da Comissão · Instrutor do Planalto')}
      ${L('Peso 5 · fim', 'Líder de ginásio · Elite dos Quatro · Professor · Conselheiro')}
      ${L('Salário', 'quem tem dois postos recebe o maior, não a soma')}
      ${L('Incompatível', 'crachá da Liga e envelope sem timbre não cabem no mesmo bolso')}`;

    return `
      <h3>Como isso acaba</h3>
      ${L('Final', 'o que aconteceu com Kanto — 36 deles')}
      ${L('Epílogo', 'o que aconteceu com você — 20 deles')}
      ${L('Quem escolhe o epílogo', 'o crachá primeiro, depois a via, depois a reputação')}
      <p class="sussurro">Terminar a campanha duas vezes com as mesmas escolhas e credenciais diferentes dá dois desfechos diferentes. O códice de finais guarda os dois em listas separadas.</p>

      <h3>Morte</h3>
      <p class="sussurro">Em combate normal é desmaio — ele volta. Morte permanente só acontece por escolha narrativa: escudo, abandono, sacrifício, treino forçado, não intervir. O cemitério não esvazia.</p>
      ${L('Treinador com 0 HP', 'fim de jogo permanente')}
      ${L('Pokémon desmaiado', 'volta no Centro')}
      ${L('Pokémon morto', 'não volta nunca')}
      <h3>Quando o seu cai contra um selvagem</h3>
      <p class="sussurro">Se o selvagem tem natureza agressiva, ele rola o Instinto dele: com um sucesso, ataca VOCÊ. Dano = Força dele + 2 em d6, e cada sucesso tira 3 do seu HP. As naturezas agressivas estão marcadas na aba Naturezas.</p>
      <h3>O que não dá pra desfazer</h3>
      ${L('Salvar', 'automático, a cada passo — não existe voltar atrás, a não ser por um arquivo baixado antes')}
      ${L('Arquivo', 'o Salvar, no alto da tela, baixa a jornada num .json · Carregar jogo, na abertura, lê de volta')}
      ${L('Jornadas', 'três por navegador, cada uma no seu lugar · as abas no alto do cartão da abertura escolhem qual')}
      ${L('Nova jornada', 'apaga a do lugar escolhido · as outras ficam')}
      ${L('Carregar jogo', 'põe a do arquivo no lugar que você escolher · se ele tinha uma, ela sai')}
      ${L('Insígnia, morte, reputação', 'ficam')}`;
  },

  modalRegras(){
    this.modal('Regras do sistema', `
      <h3>Como ler esta folha</h3>
      <p class="sussurro">Cada linha é uma regra: à esquerda o que é, à direita a conta. Tudo rola a parada de d6 do Pokérole e conta os 4, 5 e 6: <b>gente e cena</b> com o status do treinador mais 2 dados de perícia, contra os sucessos que a cena pede; <b>Pokémon brigando</b> com os atributos do Pokémon, como no livro.</p>
      <div class="exemplo-regra">
        <b>Exemplo de golpe.</b> Seu Charmander (Força 2) usa Scratch (poder 2) num Rattata (Vitalidade 1).
        Precisão: Destreza 2 + Briga 1 = 3d6 → 2, 5, 6 = 2 sucessos (precisa de 1: acertou).
        Dano: Força 2 + poder 2 − Vitalidade 1 = 3d6 → 4, 1, 6 = 2 sucessos = 2 de dano. É essa conta que aparece no registro da luta.
      </div>
      <div class="exemplo-regra">
        <b>Exemplo de teste de cena.</b> Vasculhar pede 2 sucessos de Percepção. Você tem Percepção 2: 2 + 2 de perícia = 4d6 → 1, 5, 3, 2 = 1 sucesso, sucesso parcial. Num lugar de que você gosta seria 5d6, com um dado a mais pra achar o segundo.
      </div>

      ${typeof Dificuldade !== 'undefined' ? Dificuldade.regras() : ''}

      <h3>Combate — Pokérole</h3>
      <p class="sussurro">O combate segue o Pokérole 3.0. Tudo é parada de d6: cada 4, 5 ou 6 é um sucesso. A bandeja mostra cada parada com as faces, e o log mostra a conta.</p>
      <div class="linha"><span class="k">Precisão</span><span class="v">atributo + perícia do golpe · precisa de 1 sucesso</span></div>
      <div class="linha"><span class="k">Precisão baixa</span><span class="v">o golpe tira sucessos: Take Down 2, Sing 3, Horn Drill 5</span></div>
      <div class="linha"><span class="k">Dor</span><span class="v">−1 sucesso com metade do HP ou menos · −2 com 1 de HP</span></div>
      <div class="linha"><span class="k">Crítico</span><span class="v">3 sucessos além do necessário no Iniciante e no Novato · +1 por posto do Regular pra cima · crítico alto e Focus Energy tiram 1 · +2 dados de dano</span></div>
      <div class="linha"><span class="k">Dano</span><span class="v">Força (físico) ou Especial + poder do golpe + 1 de STAB − Vitalidade (físico) ou Instinto (especial) · cada sucesso é 1 de dano</span></div>
      <div class="linha"><span class="k">Zero sucesso</span><span class="v">1 de dano, e só</span></div>
      <div class="linha"><span class="k">Tipo</span><span class="v">+1 por fraqueza · −1 por resistência · imune não sofre nada · golpe que acerta tira pelo menos 1 · com o tipo do outro lado conhecido, o botão do golpe avisa: super eficaz, pouco eficaz ou sem efeito</span></div>
      <div class="linha"><span class="k">Ação dupla e tripla</span><span class="v">Double Kick, Triple Kick… cada acerto rola a sua parada</span></div>
      <div class="linha"><span class="k">Ações sucessivas</span><span class="v">Fury Attack, Pin Missile… 1 acerto e mais 1 por sucesso sobrando na precisão, até 5</span></div>
      <div class="linha"><span class="k">Pelo posto</span><span class="v">Seismic Toss, Night Shade, Psywave: 1, 2, 4, 6, 8 ou 10 dados pelo posto, ignorando a defesa</span></div>
      <div class="linha"><span class="k">Dano fixo</span><span class="v">Dragon Rage 2 · Sonic Boom 1 · Super Fang: dados iguais à metade do HP que sobra, até 10</span></div>
      <div class="linha"><span class="k">Efeito secundário</span><span class="v">dados de chance do livro: pega se algum d6 der 6 (Ember 1 dado, Body Slam 3)</span></div>
      <div class="linha"><span class="k">Ordem</span><span class="v">prioridade primeiro · depois iniciativa: 1d6 na entrada + Destreza + Alerta</span></div>
      <div class="linha"><span class="k">Fuga</span><span class="v">Destreza + Atletismo do seu contra os do selvagem · empate é seu</span></div>
      <div class="linha"><span class="k">Sem PP</span><span class="v">o Pokérole não tem PP: golpe não acaba · Ether (+1) e Elixir (+2) repõem Vontade, e o PP Up dá +1 de Vontade máxima</span></div>
      <p class="sussurro">Duas adaptações pro jogo de um golpe por turno. No livro, o Pokémon de posto alto gasta a sobra da precisão em mais ações na mesma rodada; aqui ele age uma vez, então a sobra que vira crítico sobe com o posto. E não existe choque, e a esquiva não sai de graça: no livro ela é uma reação que gasta uma das ações da rodada; aqui, onde cada um age uma vez, ela custa 1 de Vontade. Minimize e Double Team, que no livro dão até cinco esquivas por rodada, aqui deixam ela de graça.</p>

      <h3>Vontade</h3>
      <p class="sussurro">Os pontos de Vontade (Will) do Pokérole 3.0. Ficam no Pokémon de uma luta pra outra e aparecem como bolinhas na ficha dele; o botão Vontade, no menu da luta, gasta. Os três primeiros valem pro turno que vem e só um deles por turno.</p>
      <div class="linha"><span class="k">Quanto</span><span class="v">Instinto + 2 pontos</span></div>
      <div class="linha"><span class="k">Forçar o destino</span><span class="v">+1 sucesso na precisão do golpe (no livro, Pushing Fate · não vale em dano nem em chance)</span></div>
      <div class="linha"><span class="k">Arriscar</span><span class="v">um dado da precisão que falhou rola de novo (Take Your Chances)</span></div>
      <div class="linha"><span class="k">Esquivar</span><span class="v">quando o golpe do outro acerta: Destreza + Evasão (a perícia do posto) contra os sucessos da precisão dele · empate é seu · golpe social e golpe que não erra não se esquivam · quem foi identificado (Foresight) não esquiva</span></div>
      <div class="linha"><span class="k">Aguentar a dor</span><span class="v">ignora uma penalidade de dor até o fim da luta · não ocupa o turno (Power Through the Pain)</span></div>
      <div class="linha"><span class="k">Zerou</span><span class="v">quem gasta toda a Vontade numa luta desmaia quando ela acaba</span></div>
      <div class="linha"><span class="k">Recupera</span><span class="v">toda no Centro e em casa · +2 num dia de treino · +1 por vitória, pra quem está de pé</span></div>
      <div class="linha"><span class="k">Do outro lado</span><span class="v">todo adversário tem Vontade (Instinto + 2) e gasta, selvagem também · Aguentar a dor quando a dor tira dois sucessos · Esquivar com metade do HP ou menos · Forçar o destino quando o golpe é impreciso ou a dor já pesa · Arriscar com golpe forte, atrás do crítico · nunca o último ponto</span></div>
      <div class="linha"><span class="k">Quem gasta mais</span><span class="v">líder, Elite dos Quatro, rival, torneio e veterano gastam sempre que o critério bate na chance cheia · selvagem e treinador de estrada, com metade dessa chance</span></div>
      <h3>Vontade do treinador</h3>
      <div class="linha"><span class="k">Quanto</span><span class="v">2 + Resistência · aparece no topo da tela, do lado do HP</span></div>
      <div class="linha"><span class="k">Gastar</span><span class="v">num teste de cena, rolar gastando 1 de Vontade: um sucesso a mais, garantido (o Forçar o destino do livro)</span></div>
      <div class="linha"><span class="k">Zerou</span><span class="v">quando a cena acaba você desaba e perde metade do HP que tinha (no livro, desmaia; aqui isso não vira fim de jogo)</span></div>
      <div class="linha"><span class="k">Recupera</span><span class="v">toda no Centro e em casa · +2 num dia de treino</span></div>

      <h3>Atributos do Pokémon</h3>
      <div class="linha"><span class="k">Força · FOR</span><span class="v">dano físico · precisão de golpe de impacto</span></div>
      <div class="linha"><span class="k">Destreza · DES</span><span class="v">precisão da maioria dos golpes · iniciativa · fuga</span></div>
      <div class="linha"><span class="k">Vitalidade · VIT</span><span class="v">desconta do dano físico · soma no HP</span></div>
      <div class="linha"><span class="k">Especial · ESP</span><span class="v">dano especial · precisão de golpe de energia</span></div>
      <div class="linha"><span class="k">Instinto · INS</span><span class="v">desconta do dano especial · acordar · resistir a confusão e paixão</span></div>
      <div class="linha"><span class="k">HP</span><span class="v">HP base da espécie + Vitalidade · de 4 a uns 20</span></div>
      <div class="linha"><span class="k">De onde partem</span><span class="v">o mínimo da espécie no livro · cada espécie tem um teto por atributo</span></div>
      <div class="linha"><span class="k">Pontos por nível</span><span class="v">1 a cada 7 níveis, até 14 no nível 98</span></div>
      <div class="linha"><span class="k">Pra onde vai o ponto</span><span class="v">pro atributo que a espécie mais usa, pesado pelos atributos base dos jogos · a natureza puxa ×1,3 pro que ela sobe e ×0,7 pro que ela desce · nunca passa do teto</span></div>
      <div class="linha"><span class="k">Evoluir</span><span class="v">refaz a conta com o mínimo e o teto da forma nova</span></div>
      <div class="linha"><span class="k">Posto</span><span class="v">Iniciante até o 9 · Novato 10 · Regular 20 · Avançado 35 · Especialista 50 · Ás 65 · Mestre 80 · Campeão 90</span></div>
      <div class="linha"><span class="k">Perícias</span><span class="v">todas no teto do posto: 1 no Iniciante, até 5 do Especialista pra cima</span></div>
      <div class="linha"><span class="k">Golpes pelo posto</span><span class="v">quem nasce no mato ou num time alheio sabe 2 golpes no Iniciante, 3 no Novato e 4 do Regular pra cima · os mais recentes da tabela, sempre com pelo menos um que bate · o seu aprende mais subindo de nível, até 4</span></div>
      <div class="linha"><span class="k">Posto da área</span><span class="v">rota e lugar mostram o posto do que vive ali, pelo nível da área · andar pra frente é subir de posto</span></div>
      <div class="linha"><span class="k">Social e Vontade</span><span class="v">golpe de status que pede atributo social usa 1 + um ponto a cada três · Vontade é Instinto + 2</span></div>
      <p class="sussurro">A Pokédex mostra, na ficha da espécie, de onde cada atributo parte e até onde vai; na ficha de um exemplar escaneado, onde ele está agora.</p>

      <h3>Onde a batalha acontece</h3>
      <p class="sussurro">O fundo do combate não é enfeite: ele sai do lugar. Cada ponto do mapa e cada capítulo têm um ambiente, e cada ambiente tem o seu cenário. Os nove ambientes escritos se agrupam em cinco arenas, que é o que decide o tipo de chão sob os pés. As duas bases embaixo dos lutadores seguem a arena — a sua fica maior e mais perto, a do outro lado menor e mais longe.</p>
      <div class="linha"><span class="k">Grama</span><span class="v">campo · floresta</span></div>
      <div class="linha"><span class="k">Água</span><span class="v">mar, rio, doca e ponte</span></div>
      <div class="linha"><span class="k">Rocha</span><span class="v">caverna · montanha · vulcão</span></div>
      <div class="linha"><span class="k">Piso duro</span><span class="v">cidade · ruína · cemitério</span></div>
      <div class="linha"><span class="k">Quadra</span><span class="v">ginásio, Elite dos Quatro, torneio e Conferência, em qualquer lugar · a exibição marcada na arena central também</span></div>
      <p class="sussurro">Quadra ganha de tudo: se é desafio de líder, Elite ou torneio, o chão é piso oficial, não importa a cidade. Encontro livre no mapa usa o ambiente do ponto onde você está; batalha de cena usa o ambiente do capítulo. Uma cena pode fixar a arena quando a briga acontece num canto que o ambiente do capítulo não descreve.</p>
      <p class="sussurro">Praia e mar são o cenário de água; a ruína é o mato seco que tomou conta da usina; o cemitério é a pedra da torre na luz errada. A quadra é a única arena sem cenário fotografado: ela é desenhada, com arquibancada, refletor e o círculo do meio.</p>

      <h3>Quando ele não faz o que você mandou</h3>
      <div class="linha"><span class="k">Chance de desobedecer</span><span class="v">(60 − moral) ÷ 2 − insígnias × 3 − Carisma × 1,5</span></div>
      <div class="linha"><span class="k">Afinidade</span><span class="v">soma ou desconta dessa conta</span></div>
      <div class="linha"><span class="k">Par no time</span><span class="v">a chance que sobrar cai pela metade</span></div>
      <div class="linha"><span class="k">Mewtwo</span><span class="v">estar no cinto não basta: até te aceitar, ele decide a cada ordem (faz o que você pediu, escolhe o golpe sozinho ou não faz nada), e a moral dele não aparece · aceita só com as oito insígnias e o resto do seu time forte o bastante perto dele, e pelo que viu você decidir: a sua reputação, como você trata os outros e quem morreu no seu cinto · aceitou, a moral aparece e ele obedece como qualquer outro</span></div>
      <div class="linha"><span class="k">Moral do inicial</span><span class="v">chega com 50 de 100 · quem já morava na sua casa chega com 100 · o resto vocês constroem juntos</span></div>
      <div class="linha"><span class="k">Fome</span><span class="v">um dia sem comer não muda nada · passou de um dia com Ração na mochila, o time come sozinho: uma Ração por dia que passou, +2 de moral em cada, e o topo da tela mostra quantas sobram · sem Ração: 24 h, com fome · 48 h, faminto</span></div>
      <div class="linha"><span class="k">Fome na luta</span><span class="v">com fome, 10% de chance de se distrair e não fazer o que você mandou · faminto, 20% · comer resolve na hora</span></div>
      <div class="linha"><span class="k">Fome e moral</span><span class="v">só quem está faminto perde moral: −2 a cada 12 horas, no máximo −10 num jejum inteiro · a fome sozinha não leva ninguém abaixo de 30</span></div>
      <div class="linha"><span class="k">Comer</span><span class="v">Centro, casa e toda cura completa alimentam · quem sai do PC sai alimentado · Ração em toda loja de Kanto, 200 ₽ de base (a cidade mexe no preço) · Ração na mão: um Pokémon, +10 de moral · Alimentar o time (no Seu time): uma Ração pra todos, +2 de moral cada · acampar e treinar gastam uma Ração cada · dias que a história conta como vividos ("na sexta seguinte", "no dia seguinte", os dias entre um capítulo e outro) o time passa comendo</span></div>
      <div class="linha"><span class="k">A história e a moral</span><span class="v">o que uma cena tira do time é no máximo 10 de moral, e cena nenhuma derruba alguém abaixo de 30, nem a fome · abaixo disso, só o que acontece com o próprio Pokémon: desistir de uma luta, o par solto ou morto · o que a cena dá entra inteiro</span></div>
      <p class="sussurro">Moral alta zera a conta sozinha. Além disso, cada natureza tem a sua própria teimosia em combate — tem quem recuse golpe especial, quem hesite em chegar perto, quem ataque antes da ordem e quem use o golpe errado de propósito. O jogo diz na hora qual natureza fez o quê; a lista inteira você monta jogando.</p>
      <h3>Condições</h3>
      <div class="linha"><span class="k">PAR · paralisado</span><span class="v">−2 de Destreza (precisão e iniciativa)</span></div>
      <div class="linha"><span class="k">BRN · queimado</span><span class="v">1 de dano no fim do turno</span></div>
      <div class="linha"><span class="k">PSN · envenenado</span><span class="v">2 de dano no fim do turno · no grave, 2 a mais a cada turno (2, 4, 6…)</span></div>
      <div class="linha"><span class="k">SLP · dormindo</span><span class="v">rola Instinto a cada vez · acorda quando somar 5 sucessos (Rest: 2)</span></div>
      <div class="linha"><span class="k">FRZ · congelado</span><span class="v">20% por turno de descongelar</span></div>
      <p class="sussurro">Tipo Elétrico não paralisa, Fogo não queima, Venenoso e Metálico não envenenam e Gelo não congela. O congelado é regra da casa: no livro ele só sai quebrando o gelo por fora, e numa luta de um contra um isso não acaba nunca.</p>
      <h3>Estágios de atributo</h3>
      <div class="linha"><span class="k">Faixa</span><span class="v">de −${ESTAGIO_MAXIMO} a +${ESTAGIO_MAXIMO} · aparece na ficha de HP durante a luta</span></div>
      <div class="linha"><span class="k">FOR, VIT, ESP, INS, DES</span><span class="v">cada estágio é 1 ponto no atributo · nenhum fica abaixo de 1</span></div>
      <div class="linha"><span class="k">Precisão e evasão</span><span class="v">cada estágio é 1 sucesso a mais ou a menos · a precisão de quem ataca contra a evasão de quem apanha · evasão só desce (Sweet Scent): nenhum golpe faz ela subir</span></div>
      <div class="linha"><span class="k">No limite</span><span class="v">golpe que sobe ou baixa estágio já em ±${ESTAGIO_MAXIMO} não faz nada · o adversário não escolhe esse golpe, e quanto mais perto do limite, menos ele escolhe</span></div>
      <p class="sussurro">Nos jogos o estágio vai até seis. Aqui cada estágio é um ponto inteiro de atributo, e no livro nenhum golpe dá mais que três de uma vez: o Belly Drum, que nos jogos põe o Ataque no máximo, dá +3 de Força.</p>
      <div class="linha"><span class="k">Cura de golpe</span><span class="v">Recover, Softboiled e Synthesis devolvem metade do HP · Rest enche e faz dormir · acertou, a cura só ativa gastando 1 de Vontade, e sem Vontade não cura · o adversário não se cura com 80% do HP ou mais, e quanto mais ferido, mais ele escolhe a cura</span></div>
      <div class="linha"><span class="k">Efeito de golpe de dano</span><span class="v">nos dados de chance do livro · golpe sem essa ficha segue a chance dos jogos</span></div>

      <h3>Estados que os golpes deixam</h3>
      <div class="linha"><span class="k">Confusão</span><span class="v">2 a 5 turnos · no começo da vez, 2 sucessos de Instinto ignoram · senão −1 sucesso (−2 do Avançado ao Ás, −3 do Mestre pra cima), e golpe que erra tira 1 de quem usou</span></div>
      <div class="linha"><span class="k">Preso</span><span class="v">Wrap, Bind, Clamp, Fire Spin · 4 rodadas · no fim de cada uma, 2d6 de dano sem defesa (cada 4+ tira 1) · não foge nem troca · acaba antes se quem prendeu cai ou sai da luta</span></div>
      <div class="linha"><span class="k">Leech Seed</span><span class="v">1 de HP por turno vai pra quem plantou · Grama não pega</span></div>
      <div class="linha"><span class="k">Curse</span><span class="v">Fantasma: gasta metade do HP e o outro perde 1/4 por turno · outros: FOR +1, VIT +1, DES −1</span></div>
      <div class="linha"><span class="k">Nightmare</span><span class="v">só em quem dorme · 1/4 do HP por turno enquanto dormir</span></div>
      <div class="linha"><span class="k">Attract</span><span class="v">só entre sexos opostos · o apaixonado bate com metade do dano, a menos que tire 3 sucessos de Instinto</span></div>
      <div class="linha"><span class="k">Disable</span><span class="v">trava o último golpe do outro por 2 a 7 turnos</span></div>
      <div class="linha"><span class="k">Substitute</span><span class="v">custa 1/4 do HP · o boneco apanha no lugar e segura golpe de status</span></div>
      <div class="linha"><span class="k">Protect, Detect, Endure</span><span class="v">agem antes de tudo · Endure fica com 1 de HP · usar seguido: metade da chance a cada vez</span></div>
      <div class="linha"><span class="k">Reflect / Light Screen</span><span class="v">5 turnos pro lado inteiro · +2 de Vitalidade / Instinto contra dano · crítico atravessa</span></div>
      <div class="linha"><span class="k">Mist / Safeguard</span><span class="v">5 turnos · ninguém baixa atributo / nenhuma condição pega, vindo do outro lado</span></div>
      <div class="linha"><span class="k">Haze</span><span class="v">zera os estágios dos dois lados e desfaz o Minimize e o Double Team</span></div>
      <div class="linha"><span class="k">Minimize · Double Team</span><span class="v">até sair da luta, a esquiva sai de graça em todo golpe que dá pra esquivar (a mesma rolagem do Esquivar, sem gastar Vontade) · a esquiva que gasta Vontade ainda vale, como segunda chance · usar de novo não soma · o Stomp passa por quem se encolheu</span></div>
      <div class="linha"><span class="k">Focus Energy</span><span class="v">o crítico pede 1 sucesso a menos</span></div>
      <div class="linha"><span class="k">Foresight</span><span class="v">o outro não esquiva mais de nada (nem com Vontade, nem com Minimize ou Double Team) · Normal e Lutador passam a acertar Fantasma</span></div>
      <div class="linha"><span class="k">Roar, Whirlwind</span><span class="v">agem por último · em selvagem acabam a luta · em treinador trocam o Pokémon dele</span></div>
      <div class="linha"><span class="k">Teleport</span><span class="v">sai de luta contra selvagem</span></div>
      <div class="linha"><span class="k">Transform</span><span class="v">vira cópia do outro: tipos, atributos (menos HP), golpes e estágios · desfaz no fim</span></div>
      <div class="linha"><span class="k">Mirror Move · Psych Up · Conversion</span><span class="v">repete o último golpe do outro · copia os estágios dele · vira do tipo de um golpe seu</span></div>
      <div class="linha"><span class="k">Swagger</span><span class="v">Força do outro +2 e confusão</span></div>
      <div class="linha"><span class="k">Sleep Talk · Snore</span><span class="v">só dormindo · Sleep Talk sorteia outro golpe seu · Snore pode fazer encolher (30%)</span></div>
      <div class="linha"><span class="k">Encolher</span><span class="v">quem se encolhe perde a ação do turno · só pega quem ainda não agiu: quem já tinha agido, passa, e não leva pro turno seguinte</span></div>
      <div class="linha"><span class="k">Fury Cutter</span><span class="v">+1 de poder a cada acerto seguido, até +4</span></div>
      <div class="linha"><span class="k">Self-Destruct · Explosion</span><span class="v">quem usa desmaia no fim do golpe, acertando ou não · se os dois caem juntos, o adversário manda o próximo e você troca o seu</span></div>
      <div class="linha"><span class="k">Return · Frustration</span><span class="v">poder pela moral: 5 com moral 100 · 5 com moral 0 (moral ÷ 20)</span></div>
      <p class="sussurro">Esses estados somem quando o Pokémon sai da luta; Reflect, Light Screen, Mist e Safeguard ficam no lado inteiro até acabar o tempo.</p>

      <h3>Clima</h3>
      <div class="linha"><span class="k">Rain Dance · chuva</span><span class="v">5 turnos · Água +1 de poder · Fogo −1 de dano</span></div>
      <div class="linha"><span class="k">Sunny Day · sol</span><span class="v">5 turnos · Fogo +1 de poder · Água −1 de dano · Solar Beam sem carregar</span></div>
      <div class="linha"><span class="k">Sandstorm · areia</span><span class="v">5 turnos · 1 de dano no fim do turno, menos Pedra, Terrestre e Metálico · Pedra ganha +1 de Instinto</span></div>
      <h3>Captura</h3>
      <div class="linha"><span class="k">A regra</span><span class="v">a do Pokérole: o selo da Pokébola (sucesso em 4+) mais os sucessos de bônus, contra os sucessos que o posto do alvo pede · o nível manda, não a espécie</span></div>
      <div class="linha"><span class="k">Selo</span><span class="v">Poké Ball ${SELO_DA_BOLA['Poké Ball']}d6 · Great Ball ${SELO_DA_BOLA['Great Ball']}d6 · Ultra Ball ${SELO_DA_BOLA['Ultra Ball']}d6 · Master Ball fecha sem rolagem</span></div>
      <div class="linha"><span class="k">O posto pede</span><span class="v">${POSTOS[0]} (até o nível 9) ${SUCESSOS_DO_POSTO[0]} · ${POSTOS[1]} (10 a 19) ${SUCESSOS_DO_POSTO[1]} · ${POSTOS[2]} (20 a 34) ${SUCESSOS_DO_POSTO[2]} · ${POSTOS[3]} (35 a 49) ${SUCESSOS_DO_POSTO[3]} · ${POSTOS[4]} (50 a 64) ${SUCESSOS_DO_POSTO[4]} · ${POSTOS[5]} pra cima ${SUCESSOS_DO_POSTO[5]}</span></div>
      <div class="linha"><span class="k">Bônus</span><span class="v">com metade do HP ou menos +1 · com 1 HP +2 (no lugar do +1) · +1 por condição (a de status e a confusão)</span></div>
      <div class="linha"><span class="k">Alegria e medo</span><span class="v">espécie já catalogada de que você gosta (pela espécie ou pelo tipo): +1 dado no selo · de que você não gosta: −1</span></div>
      <div class="linha"><span class="k">Sacudidas</span><span class="v">na conta, três e o clique · faltou um sucesso, duas e abre · faltaram dois, uma · mais que isso, ele sai antes da primeira</span></div>
      <p class="sussurro">A Pokédex mostra, na varredura, quantos sucessos aquele exemplar pede. Nenhuma bola tira mais sucessos do que tem dados: a Poké Ball, com 4, só pega quem pede 6 ou mais se o bônus completar.</p>
      <h3>Centro Pokémon</h3>
      <div class="linha"><span class="k">Lá dentro</span><span class="v">enfermeira, PC, balcão de credenciais, mapa na parede e mural de recados</span></div>
      <div class="linha"><span class="k">Sem licença</span><span class="v">a enfermeira cobra 300 ₽ + 250 por Pokémon ferido · com licença, de graça · sem o dinheiro e com o time todo caído, ela atende e fica com o que você tem</span></div>
      <div class="linha"><span class="k">O cadastro depois</span><span class="v">quem saiu de casa sem licença faz o cadastro no balcão de qualquer Centro, a qualquer hora, de graça · vem o que vinha no primeiro dia: a licença, a Pokédex, o cartão, cinco Poké Balls e dois Potion</span></div>
      <div class="linha"><span class="k">Quanto demora</span><span class="v">de noite você dorme lá e acorda às seis · de dia espera o time voltar, e o dia anda um período · em casa, o mesmo, de graça</span></div>
      <div class="linha"><span class="k">No meio de um capítulo</span><span class="v">se ele acontece numa cidade com Centro, dá pra passar lá e voltar pro mesmo ponto da história · ali quem anda com a hora é a história, e o balcão não mexe no relógio</span></div>
      <div class="linha"><span class="k">Atalho pro balcão</span><span class="v">a derrota no ginásio e na Liga, e o rival que te para na saída do capítulo, têm o botão pro Centro da cidade · onde não tem Centro, não tem botão · o rival espera você voltar</span></div>
      <div class="linha"><span class="k">Achado andando</span><span class="v">loja, ginásio, quem quer trocar e o Relembrador de Golpes: nada disso tem placa, você acha andando pela cidade · a loja do saguão do Planalto não precisa achar: fica do lado do Centro</span></div>
      <h3>Quem aparece onde</h3>
      <div class="linha"><span class="k">Espécie</span><span class="v">cada lugar do mapa tem a sua lista, com o comum e o raro · a de FireRed/LeafGreen, em quase tudo</span></div>
      <div class="linha"><span class="k">Cidade</span><span class="v">o que vem das rotas em volta e da água do porto</span></div>
      <div class="linha"><span class="k">Nunca no mato</span><span class="v">fóssil (só renasce no laboratório) e Porygon · lendário, só depois que a história te põe na frente dele</span></div>
      <div class="linha"><span class="k">Lendário que ronda</span><span class="v">depois do primeiro encontro na história, cada lendário anda por uns poucos lugares do mapa (rota e área especial, nunca cidade) · 1 em 100 encontros selvagens num desses lugares é ele · não ronda quem está preso, morreu ou foi vendido · vencer ou fugir não muda nada: ele continua por aí</span></div>
      <div class="linha"><span class="k">Nível</span><span class="v">o do lugar, nunca o do seu time · a maioria entre 3 abaixo e 3 acima · 12 em 100 vêm de 3 a 6 abaixo · 8 em 100 vêm de 4 a 9 acima · 3 em 100, a partir do capítulo 2, são um velho do mato: de 14 a 26 acima (no mínimo 20), já evoluído quando a linha evolui por nível — um Raticate de nível 30 na Rota 1</span></div>
      <div class="linha"><span class="k">Forma</span><span class="v">a da tabela do lugar · quem veio acima do lugar e já passou do nível de evoluir aparece evoluído (só evolução por nível: pedra e troca não acontecem no mato)</span></div>
      <div class="linha"><span class="k">Dia e noite</span><span class="v">quem é da noite (Zubat, Gastly, Oddish, Venonat, Meowth, Clefairy, Hoothoot, Murkrow…) aparece o triplo à noite e 1/5 de dia · quem é do dia (Pidgey, Spearow, Caterpie, Weedle, Doduo, Sentret, Ledyba…) aparece 1,5× de dia e 1/5 à noite</span></div>
      <div class="linha"><span class="k">Gente na estrada</span><span class="v">quem treina de dia (garoto, garota, caçador de inseto, campista, nadador, ciclista) some à noite · quem anda de noite (motoqueiro, jogador, médium, guitarrista) só aparece à noite · o resto, a qualquer hora</span></div>
      <p class="sussurro">O que nos jogos era presente ou troca aparece raro, no lugar da história da espécie. O mato de Kanto é só de Kanto: os Pokémon de Johto que andam soltos ficam nas Ilhas Sevii, misturados com os daqui.</p>

      <h3>Objetivo e gostos</h3>
      <div class="linha"><span class="k">Objetivo</span><span class="v">o rumo escolhido na inscrição: ser campeão, completar a Pokédex, proteger quem precisa, ter poder e dinheiro, crescer com o time, conhecer Kanto ou voltar pra casa com orgulho · aparece na Ficha</span></div>
      <div class="linha"><span class="k">Começo do capítulo</span><span class="v">é acaso, uma vez por capítulo · a linha da sua via (como Kanto te vê) sai com ${Math.round(CHANCE_DA_VIA * 100)}% de chance, mais 10% por degrau de reputação acima do primeiro, até 85% · quando a via muda no meio, o capítulo diz que mudou, sempre</span></div>
      <div class="linha"><span class="k">O momento do objetivo</span><span class="v">sai pelo status que o objetivo puxa: ser campeão, Força · completar a Pokédex, Intelecto · proteger quem precisa e crescer com o time, Carisma · poder e dinheiro, Sorte · conhecer Kanto, Percepção · voltar pra casa, Resistência · ${Math.round(chanceDoMomento(1) * 100)}% com o status em 1, +15% por ponto, até ${Math.round(chanceDoMomento(9) * 100)}% · quando sai, deixa uma coisa pequena: 1 de Vontade, moral pro time, uma Poké Ball ou uma Potion, dinheiro (100 ₽ no começo, crescendo com os capítulos) ou fôlego</span></div>
      <div class="linha"><span class="k">A sua linha</span><span class="v">o lado em que você está: o posto de maior peso (Patrulha e Polícia são a Lei, o envelope sem timbre é a Rocket, o Laboratório é a Ciência, o Jornal, a Associação de Criadores, a Liga) ou, sem posto, a via (herói, mercenário, foragido)</span></div>
      <div class="linha"><span class="k">Cenas da linha</span><span class="v">na virada de capítulo, quem é do seu lado te acha: no máximo uma cena por capítulo, em ordem, e cada uma lembra o que você escolheu na anterior · mexem em reputação, dinheiro e moral como qualquer escolha</span></div>
      <div class="linha"><span class="k">Trocar de linha</span><span class="v">a linha que você deixou reage uma vez · a nova começa do começo</span></div>
      <div class="linha"><span class="k">No fim</span><span class="v">o epílogo fecha cada linha em que você viveu alguma coisa, pelo que você escolheu nela</span></div>
      <div class="linha"><span class="k">Lugar de que você gosta</span><span class="v">um dado a mais nos testes lá dentro (mar, caverna, montanha, floresta, cidade, torre, calor, campo) · de que não gosta, um a menos</span></div>
      <div class="linha"><span class="k">Pokémon de que você gosta</span><span class="v">pelo tipo ou pela espécie (a espécie manda antes do tipo): chega com +10 de moral · o de que você não gosta, −10</span></div>
      <div class="linha"><span class="k">Alegria e medo na luta</span><span class="v">quando aparece do outro lado um Pokémon que a Pokédex já catalogou e de que você gosta, +1 de Vontade do treinador (até o máximo) · de que você não gosta, −1 (nunca abaixo de 1) · uma vez por luta · e ±1 dado no selo da Pokébola</span></div>

      <h3>Quem já te conhece</h3>
      <div class="linha"><span class="k">Reencontro</span><span class="v">quem a história registrou e tem opinião 3 ou mais sobre você (pra cima ou pra baixo), ou duas lembranças, te reconhece pelo nome quando aparece num capítulo seguinte · uma vez por capítulo · com a cara que a opinião manda</span></div>

      <h3>Caminhos</h3>
      <div class="linha"><span class="k">Desvio</span><span class="v">depois do capítulo 12, do 19 e do 25, a jornada passa por um capítulo do seu caminho e volta · três capítulos por caminho, dez caminhos</span></div>
      <div class="linha"><span class="k">Qual caminho</span><span class="v">o seu lado na hora do desvio: Lei, Rocket, Ciência, Imprensa, Criação, Liga (pelo posto de maior peso), ou Herói, Mercenário, Foragido, Ciência (pela via) · sem lado, Liga com 4 insígnias ou mais, Andarilho com menos</span></div>
      <div class="linha"><span class="k">Trocou de lado</span><span class="v">o próximo capítulo é o do lado novo, e ele funciona sozinho</span></div>
      <div class="linha"><span class="k">Final</span><span class="v">o terceiro capítulo de cada caminho pode acabar a jornada ali, com finais que só existem nele · ou você segue pro Planalto</span></div>

      <h3>Rivais</h3>
      <div class="linha"><span class="k">Arco</span><span class="v">recalculado a cada encontro, pelo que você fez: a opinião dele, a sua reputação, o lado em que você está e o placar · o arco muda as falas, o time, o nível e a moral</span></div>
      <div class="linha"><span class="k">Tamanho do time</span><span class="v">pelas suas insígnias: 2 sem nenhuma, 3 com 1–2, 4 com 3–4, 5 com 5, 6 com 6 ou mais · o Ezra tem a conta dele${(() => {
        /* a rival das ilhas (tamPorLuta, em RIVAIS_EXTRA) */
        const R = typeof RIVAIS_EXTRA !== 'undefined' && RIVAIS_EXTRA.find(r => Array.isArray(r.tamPorLuta) && r.tamPorLuta.length > 1);
        if (!R) return '';
        const t = R.tamPorLuta;
        return ` · a rival das ilhas cresce de luta em luta com você: ${t.slice(0, -1).map((n, i) => `${n} ${['na primeira', 'na segunda', 'na terceira', 'na quarta'][i]}`).join(', ')} e ${t[t.length - 1]} daí em diante`;
      })()}</span></div>
      <div class="linha"><span class="k">Golpes</span><span class="v">os de nível da espécie · da ${INSIGNIAS_PRO_TM_DO_RIVAL}ª insígnia sua em diante, o Rory e o Otto trocam o golpe mais fraco de cada Pokémon por um de TM, quando a espécie aprende (como o do veterano, abaixo)</span></div>
      <div class="linha"><span class="k">Ezra</span><span class="v">Parceiro (opinião 5+) · Rival · Ressentido (opinião −2 ou menos) · Perseguidor (reputação ruim 5, duas mortes, rede de Celadon ou Comissão; time contra o seu, +5 níveis) · Quebrado (perdeu 4+ e foi maltratado, −3 níveis)</span></div>
      <div class="linha"><span class="k">Pico</span><span class="v">o parceiro do Ezra é sorteado no começo, pela mesma tabela do inicial aleatório (1d6 de coluna, 1d6 de linha, da sua cidade), nunca da sua espécie · é o último e o mais forte do time dele, e evolui com o nível</span></div>
      <div class="linha"><span class="k">Onde o Ezra aparece</span><span class="v">ele é da sua cidade · quem nasceu em Pallet ou Viridian conhece ele no Centro de Viridian · o resto, na saída da própria cidade, no fim do primeiro capítulo, e reencontra ele em Viridian</span></div>
      <div class="linha"><span class="k">Lior</span><span class="v">Teimoso · Inspirado (opinião 6+ ou reputação boa 3+; fósseis no time, +1 nível) · Desconfiado (lado Rocket, Mercenário ou Foragido, ou reputação ruim 3+; +2) · Cansado (perdeu 3 sem ganhar nenhuma; −2)</span></div>
      <div class="linha"><span class="k">Nolan</span><span class="v">Orgulhoso · Esperança (ajudou com a carta da mãe, ou opinião 8+) · Vendedor (lado Rocket, Mercenário ou Foragido, ou reputação ruim 3+; +1)</span></div>
      <div class="linha"><span class="k">Rory</span><span class="v">pelo que você fez no corredor do Anne: Devedor (deu o prêmio; +1) · Quase (deu cinco mil; +2) · Companhia (perdeu e ficou com ele; +1) · Ressentido (o resto; time venenoso, +3)</span></div>
      <div class="linha"><span class="k">Otto</span><span class="v">Caçador (+2) · Colega (lado Rocket, Mercenário ou Foragido; +4) · Cansado (opinião acima de −3, ou reputação boa 6+; larga a rede, +1)</span></div>
      <div class="linha"><span class="k">Diana</span><span class="v">não vem de escolha sua: ela é que escolhe, e se apresenta na estrada · o time já está na forma final, e ninguém abaixo do nível em que a forma chega nos jogos (o Rhydon, 42) · o Rhydon sai por último · Desafio (+1) · Respeito (perdeu 2+ e mais do que ganhou; +2) · Desdém (ganhou 2+ sem perder nenhuma, ou opinião −2 ou menos; +0) · Contra (lado Rocket, Mercenário ou Foragido, ou reputação ruim 4+; +2)</span></div>
      <div class="linha"><span class="k">Passagem dividida</span><span class="v">o Ezra tem preferência · quando dois rivais esperam na mesma saída de capítulo, a primeira aparição de quem ainda não se apresentou vai na frente, e depois quem você viu há mais tempo</span></div>

      <h3>Idade e aniversário</h3>
      <div class="linha"><span class="k">Idade</span><span class="v">todo mundo sai de casa com 15 anos · a ficha pede só o dia e o mês do aniversário · se ele cai durante a jornada, você faz 16 na estrada · aparece na Ficha e no Cartão de Treinador</span></div>
      <div class="linha"><span class="k">Aniversário</span><span class="v">na primeira tela de mapa do dia: quem ficou em casa liga (ou manda carta, sem PokéNav), quem te conhece bem manda parabéns · +1.000 ₽, 2× Super Potion e +5 de moral no time inteiro · uma vez por ano</span></div>
      <div class="linha"><span class="k">Lembrança</span><span class="v">o que a história conta da sua infância conta a partir dos 3 anos: as coisas de casa têm, no máximo, a sua idade menos três</span></div>
      <div class="linha"><span class="k">Responsável</span><span class="v">a licença pede assinatura de quem ficou em casa, porque você sai com 15</span></div>
      <div class="linha"><span class="k">Bico</span><span class="v">estiva do cais de Vermilion (5h às 11h, paga por Força) · cassino de Celadon (aposta pela Sorte) · nenhum dos dois pergunta a idade</span></div>

      <h3>Relógio e calendário</h3>
      <div class="linha"><span class="k">Hora</span><span class="v">um minuto de jogo aberto é uma hora em Kanto, e um segundo é um minuto · parado durante a luta, com a janela fora de foco e nas cenas de capítulo, onde a hora é a que a história conta</span></div>
      <div class="linha"><span class="k">Luz</span><span class="v">o céu do cenário segue o relógio, minuto a minuto: madrugada azul e escura, amanhecer rosado, dia claro, pôr do sol laranja · caverna, vulcão e ginásio não mudam</span></div>
      <div class="linha"><span class="k">Período</span><span class="v">madrugada 0h–5h · manhã 6h–11h · tarde 12h–17h · noite 18h–23h</span></div>
      <div class="linha"><span class="k">Sem Relógio</span><span class="v">você só sabe o período, pelo céu · hora, data e dia da semana não aparecem em lugar nenhum</span></div>
      <div class="linha"><span class="k">Com Relógio</span><span class="v">item de mochila (Viridian, Vermilion, Saffron e Celadon) · o alto da tela mostra dia da semana, data e hora</span></div>
      <div class="linha"><span class="k">Calendário</span><span class="v">1º de março é uma segunda · a jornada começa no dia em que a perua do laboratório passa pela sua cidade (Pallet, dia 1) · os meses têm o tamanho de verdade</span></div>
      <div class="linha"><span class="k">Dia marcado</span><span class="v">algumas coisas só acontecem num dia do mês ou da semana, numa faixa de hora e num lugar · quem marca anuncia no mural do Centro · na hora certa, aparece na lista do lugar · cada uma, uma vez por data</span></div>
      <div class="linha"><span class="k">Fazer coisa</span><span class="v">vasculhar, procurar, pescar, andar, conversar e esperar levam o dia pro começo do próximo período · treinar, dois</span></div>
      <div class="linha"><span class="k">Acampar</span><span class="v">só de noite ou de madrugada · acorda às 6h · gasta 1 Ração, e o time janta</span></div>
      <div class="linha"><span class="k">Treinar</span><span class="v">um dia de treino por dia do jogo · gasta 1 Ração, e o time come no fim · entre um treino e outro, ${TREINO_ESPERA_MIN} minutos de verdade, mesmo que o acampamento pule a noite</span></div>

      <h3>Andar pela rota</h3>
      <div class="linha"><span class="k">Entrar ou sair de uma rota</span><span class="v">30% de um treinador dali te parar · se não, teste de Intelecto (dif. 5) e um selvagem sai do mato: 15% no crítico, 25% no sucesso, 35% no parcial, 45% na falha</span></div>
      <div class="linha"><span class="k">Procurar Pokémon</span><span class="v">20% de ser um treinador em vez de um selvagem</span></div>
      <div class="linha"><span class="k">Vasculhar</span><span class="v">22% de treinador · 15% de selvagem que estava debaixo do que você mexeu</span></div>
      <div class="linha"><span class="k">O que se acha vasculhando</span><span class="v">40% de alguma coisa acontecendo ali (o que acontece depende do tipo de lugar) · senão, teste de Percepção (dif. 5): no sucesso, lugar escondido ou achado do ambiente (item pequeno, ou rastro que acende a espécie na Pokédex), e com Sorte crítica, coisa rara · no parcial, só o rastro</span></div>
      <div class="linha"><span class="k">Treinar</span><span class="v">25% de treinador · 12% de selvagem atraído pelo barulho · a briga vira o treino do dia</span></div>
      <div class="linha"><span class="k">Acampar</span><span class="v">18% de selvagem mexendo na mochila de noite</span></div>
      <div class="linha"><span class="k">Esperar</span><span class="v">15% de treinador · 10% de selvagem</span></div>
      <div class="linha"><span class="k">Repel</span><span class="v">segura o selvagem · não segura gente</span></div>
      <p class="sussurro">Você não escolhe: acontece. Com o time inteiro caído, ninguém te para.</p>

      <h3>Quem treina na estrada</h3>
      <div class="linha"><span class="k">Onde</span><span class="v">65 treinadores em 23 rotas e lugares, de 1 a 4 por lugar</span></div>
      <div class="linha"><span class="k">Quatro times</span><span class="v">um por escalão de insígnias: 0–1, 2–3, 4–5 e 6–8 · parte do time é sorteada a cada luta (40% por lugar, menos o último)</span></div>
      <div class="linha"><span class="k">Tamanho do time</span><span class="v">sem insígnia, 1 Pokémon · depois, até 2, 3, 3 e 3 por escalão · os três do Caminho da Vitória levam um a mais</span></div>
      <div class="linha"><span class="k">Nível</span><span class="v">o maior entre o do escalão (5, 14, 24 e 34, +2 por insígnia além do mínimo) e o do lugar − 4 · o time inteiro cabe em 2 níveis, o último no topo · alguns treinadores vêm mais pesados</span></div>
      <div class="linha"><span class="k">Forma</span><span class="v">o nível escolhe: o mesmo treinador leva Pidgey no começo e Pidgeot no fim · quem evolui por pedra só aparece a partir do nível 30, por troca ou amizade a partir do 36</span></div>
      <div class="linha"><span class="k">Vencido</span><span class="v">não te para de novo até você subir de escalão · aí volta com o time novo</span></div>
      <div class="linha"><span class="k">Depois do fim</span><span class="v">com a história fechada, a estrada ganha um quinto escalão: quem já te parou volta uma vez, com o time do escalão de cima e um Pokémon a mais, ${-ACIMA_DEPOIS} níveis abaixo da média dos seus três mais fortes (nunca abaixo do que o lugar pede) · vencido ali, não te para mais</span></div>
      <div class="linha"><span class="k">Ir atrás</span><span class="v">na rota, dá pra procurar quem ainda não lutou com você neste escalão</span></div>
      <div class="linha"><span class="k">Fuga</span><span class="v">não existe: na estrada, quem cruza o olhar luta</span></div>

      <h3>Veteranos</h3>
      <div class="linha"><span class="k">Onde</span><span class="v">12, cada um num lugar só: Monte da Lua, Cerulean, Vermilion, Lavender, Celadon, Saffron, Rota 16, Fuchsia, Seafoam, Cinnabar, Caminho da Vitória e Planalto Indigo</span></div>
      <div class="linha"><span class="k">Quando aparecem</span><span class="v">com 1 a 8 insígnias, conforme o lugar · o do Planalto, só depois da cadeira do Campeão</span></div>
      <div class="linha"><span class="k">Quem começa</span><span class="v">você: veterano não te para na estrada, você vai atrás dele</span></div>
      <div class="linha"><span class="k">Nível</span><span class="v">o do lugar + 9 · se a média dos seus três mais fortes passou disso, essa média · o time vai de 3 abaixo desse número até ele, o último no topo</span></div>
      <div class="linha"><span class="k">Tamanho do time</span><span class="v">fixo, pelas insígnias que o lugar pede: 3 com 1, 4 com 2–3, 5 com 4–5, 6 com 6 ou mais · voltar mais forte vale a pena</span></div>
      <div class="linha"><span class="k">Golpes</span><span class="v">os de nível da espécie, e o mais fraco trocado por um golpe de TM do dono, quando a espécie aprende · o mais fraco é pelo poder do golpe, e o de dano fixo conta pelo que causa (o Night Shade, pelos dados do posto) · golpe de status de TM só entra em vaga vazia</span></div>
      <div class="linha"><span class="k">Escolha do golpe</span><span class="v">todo adversário pega o segundo melhor golpe 22% das vezes · veterano, 8% · o erro é sempre entre golpes que fazem alguma coisa: o que não afeta você, a condição que não pega (você já tem uma, ou o seu tipo segura) e o estágio no limite não entram</span></div>
      <div class="linha"><span class="k">Prêmio</span><span class="v">valor da classe × nível do último Pokémon × 3 · na primeira vitória, uma TM e um item que o veterano carrega</span></div>
      <div class="linha"><span class="k">Perder</span><span class="v">não custa dinheiro · ele continua lá</span></div>
      <div class="linha"><span class="k">Lutar de novo no lugar</span><span class="v">depois da primeira vitória, só pelo gosto: não paga dinheiro · a revanche que paga é a do PokéNav</span></div>
      <div class="linha"><span class="k">Depois de vencer</span><span class="v">dá o número do PokéNav · revanche com time de 6 e +2 níveis · três dias depois ele pode ligar com um convite</span></div>
      <div class="linha"><span class="k">Convite</span><span class="v">aceito na chamada, vira um lugar pra ir no mapa · quem marcou dia e hora te espera nela, e ir até o convite leva o relógio até lá · uma luta, um treino ou outra coisa · perdendo a luta, o convite continua de pé</span></div>
      <div class="linha"><span class="k">Torneio Aberto</span><span class="v">veterano que você venceu pode cair no seu chaveamento, com o time do tamanho e do nível do torneio</span></div>

      <h3>Elite dos Quatro</h3>
      <div class="linha"><span class="k">Quem entra</span><span class="v">quem tem as 8 insígnias · quatro salas seguidas, sem Centro Pokémon entre elas · perdeu uma, a ala recomeça da primeira porta</span></div>
      <div class="linha"><span class="k">O corredor</span><span class="v">entre uma porta e outra, a máquina da ala levanta quem caiu, com metade do HP, e devolve a Vontade de todo mundo · quem ficou de pé continua com o HP e a condição que tinha · morto não levanta · antes do salão do Campeão, a sala do Lance cura o time inteiro</span></div>
      <div class="linha"><span class="k">Vencer a Elite</span><span class="v">passar as quatro portas numa ala só, ganhando ou perdendo do Campeão depois · é o que o posto da Elite dos Quatro pede, além de uma porta sem o dono de volta</span></div>
      <div class="linha"><span class="k">Nível</span><span class="v">o de cada porta, um a mais por Pokémon do time, e o último 2 acima disso · a quarta porta é sempre a mais alta</span></div>
      <div class="linha"><span class="k">Fora da ala</span><span class="v">quando a história leva a Elite pra outro lugar, são as mesmas quatro cadeiras, com os mesmos times e a mesma regra: uma depois da outra, com o mesmo intervalo do corredor, e perder de uma volta pra primeira · vencer as quatro ali dá a cadeira do Campeão, com o mesmo prêmio da ala</span></div>
      <div class="linha"><span class="k">Os titulares</span><span class="v">Lorelei, Bruno e Agatha estão em casa desde antes do capítulo 17, cada um na sua cidade · quem senta na cadeira de cada um conta onde, ganhando ou perdendo, e a cidade também conta, pra quem anda e conversa</span></div>
      <div class="linha"><span class="k">Voltar ou não</span><span class="v">cada titular pesa uma coisa que você fez antes, na cidade dele, e o resto se decide na visita: o que você diz, o que você faz e, às vezes, um teste · o jogo não diz o que cada um pesa</span></div>
      <div class="linha"><span class="k">A visita</span><span class="v">abre depois do capítulo 17, pra quem sabe onde a pessoa está, e só até a cadeira do Campeão · ir embora sem decidir deixa a porta pra outro dia; o que se decide nela não se desfaz</span></div>
      <div class="linha"><span class="k">Quem volta</span><span class="v">toma a porta de quem sentava nela, com o próprio time, 2 níveis acima do substituto na primeira e na segunda porta e 1 na terceira · com os três de volta, a ala não tem porta vaga pra cargo nenhum</span></div>

      <h3>Torneio Aberto</h3>
      <div class="linha"><span class="k">Quem entra</span><span class="v">qualquer um que chegue à arena do Planalto Indigo (a guarita da Rota 23 pede as oito insígnias) · inscrição de 2.000 ₽</span></div>
      <div class="linha"><span class="k">Quando</span><span class="v">um chaveamento por dia · a inscrição abre de manhã e fecha às seis da tarde · o chaveamento sai à uma, e quem se inscreve antes espera · o torneio toma a tarde: no fim, ganhando, perdendo ou desistindo, são seis horas</span></div>
      <div class="linha"><span class="k">Chaveamento</span><span class="v">dezesseis vagas, sorteadas na inscrição: oitavas, quartas, semifinal e final · você é uma delas, e os outros quinze são inscritos com nome e cidade · até quatro são gente que já cruzou com você (veterano que você venceu também entra) · ninguém tem vaga marcada: quem chega na final do outro lado é quem ganhou as dele</span></div>
      <div class="linha"><span class="k">As outras lutas</span><span class="v">acontecem nas outras quadras enquanto você luta a sua · cada lado rola uma parada de d6, um dado a cada 10 níveis somados do time que levaria pra arena naquela rodada · 4+ é sucesso, quem tira mais passa e o empate rola de novo · a chave mostra quem passou, nunca o placar · caindo, você fica até o fim da tarde e vê quem leva o título</span></div>
      <div class="linha"><span class="k">Nível</span><span class="v">o ás de cada inscrito fica 5 abaixo da média dos seus três mais fortes nas oitavas, 3 nas quartas, 2 na semifinal e no mesmo nível na final, mais o acerto de cada um (de −7 a +7, pra todos pesarem parecido) · o resto do time vai de 3 abaixo do ás até ele</span></div>
      <div class="linha"><span class="k">Tamanho do time</span><span class="v">pelas suas insígnias: 3 com 0–1, 4 com 2–3, 5 com 4–5, 6 com 6 ou mais</span></div>
      <div class="linha"><span class="k">Golpes e item</span><span class="v">os de nível da espécie, o mais fraco trocado por um de TM do dono, pela mesma conta do veterano · o ás segura um item de luta</span></div>
      <div class="linha"><span class="k">Escolha do golpe</span><span class="v">o segundo melhor golpe 14% das vezes nas oitavas, 12% nas quartas, 10% na semifinal e 8% na final · gasta Vontade com a chance cheia</span></div>
      <div class="linha"><span class="k">Entre as rodadas</span><span class="v">dá pra curar o time · recarregar o jogo entre uma rodada e outra volta pra chave</span></div>
      <div class="linha"><span class="k">Prêmio</span><span class="v">1.500, 3.000, 8.000 e 25.000 ₽, com itens · perdendo, 30% do prêmio da rodada · a reputação da semifinal e da final vem só na primeira vez que você passa por elas; dinheiro e itens, toda vez</span></div>
      <p class="sussurro">As finais de torneio que acontecem na história, no navio e no Planalto, também vêm com o nível do seu time e item no ás, erram a escolha do golpe 10% a 12% das vezes e gastam Vontade com a chance cheia.</p>

      <h3>Conferência do Planalto Indigo</h3>
      <div class="linha"><span class="k">Quem entra</span><span class="v">só quem sentou na cadeira do Campeão · inscrição de 5.000 ₽</span></div>
      <div class="linha"><span class="k">Quando</span><span class="v">uma por semana, no sábado, com a hora do torneio: inscrição de manhã até as seis, chaveamento à uma, e a tarde inteira na arena · no dia em que você joga um, o outro já fechou</span></div>
      <div class="linha"><span class="k">Chaveamento</span><span class="v">a mesma chave de dezesseis do torneio: oitavas, quartas, semifinal e final · a Greer, dona de três Conferências, entra sempre, e quem você já venceu na estrada também (vem atrás de revanche) · o resto sai no dado entre os outros veteranos e convidados que só aparecem aqui · ninguém tem vaga marcada, nem a Greer</span></div>
      <div class="linha"><span class="k">As outras lutas</span><span class="v">como no torneio: uma parada de d6 de cada lado, um dado a cada 10 níveis somados do time, e quem tira mais passa · a chave mostra quem passou, nunca o placar</span></div>
      <div class="linha"><span class="k">Nível</span><span class="v">a média dos seus três mais fortes + 2, com 1 a menos nas oitavas, 1 a mais na semifinal e 2 a mais na final, nunca abaixo de 64, 66, 68 e 72, mais o acerto de cada um (de −10 a +10, pra todos pesarem parecido) · time de 6</span></div>
      <div class="linha"><span class="k">Entre as rodadas</span><span class="v">dá pra curar o time · recarregar o jogo entre uma rodada e outra volta pra chave</span></div>
      <div class="linha"><span class="k">Prêmio</span><span class="v">6.000, 12.000, 25.000 e 60.000 ₽, com itens · perdendo, 20% do prêmio da rodada · a reputação de cada rodada vem só na primeira vez · a primeira Conferência vem com uma Master Ball</span></div>
      <h3>Quando o seu Pokémon cai contra um selvagem</h3>
      <p class="sussurro">Se o selvagem tem natureza agressiva (Naughty, Brave, Adamant, Hasty, Impish, Jolly, Naive, Lonely, Rash), ele rola o Instinto dele: com um sucesso, ataca VOCÊ (quem tem mais Instinto vem mais vezes). Dano = Força dele + 2 em d6, e cada sucesso tira 3 do seu HP, que é HP de gente e não de Pokémon. Naturezas passivas não atacam o treinador. A sua barra de vida aparece na arena enquanto isso durar.</p>
      <h3>Nível, golpes e evolução</h3>
      <div class="linha"><span class="k">Experiência por nocaute</span><span class="v">total de base do vencido × nível dele ÷ 22 · ×1,5 se era de treinador</span></div>
      <div class="linha"><span class="k">Diferença de nível</span><span class="v">× ((2 × nível dele + 10) ÷ (nível dele + o seu + 10))^2,5 · bater em quem é bem mais fraco quase não rende</span></div>
      <div class="linha"><span class="k">Treinar</span><span class="v">uma vez por dia · rende até 5 níveis acima da área e menos a cada nível acima dela · Carisma decide quanto</span></div>
      <div class="linha"><span class="k">Atrás da área</span><span class="v">quem está abaixo do nível da área do capítulo ganha +10% de experiência, de luta e de treino, por nível abaixo dela, até o dobro · no nível da área ou acima, o de sempre</span></div>
      <div class="linha"><span class="k">Divisão</span><span class="v">por igual entre quem entrou contra aquele adversário e ainda está de pé</span></div>
      <div class="linha"><span class="k">Exp. Share</span><span class="v">quem segura fica com metade, mesmo sem entrar · quem lutou divide a outra metade</span></div>
      <div class="linha"><span class="k">PP Up</span><span class="v">+1 de Vontade máxima num Pokémon, pra sempre · até 3 vezes no mesmo</span></div>
      <div class="linha"><span class="k">Próximo nível</span><span class="v">nível³ × 0,08 + nível × 12 + 20</span></div>
      <div class="linha"><span class="k">Golpe de nível</span><span class="v">aprende todos os que a espécie aprende naquele nível, pela tabela dela</span></div>
      <div class="linha"><span class="k">Selvagem e de treinador</span><span class="v">os quatro últimos golpes da tabela da espécie até o nível dele</span></div>
      <div class="linha"><span class="k">Já sabe quatro</span><span class="v">você escolhe qual esquecer, ou desiste do novo</span></div>
      <div class="linha"><span class="k">Evolução</span><span class="v">no fim da batalha, depois de Continuar · Parar adia pro próximo nível</span></div>
      <div class="linha"><span class="k">Relembrador de golpes</span><span class="v">Cerulean, Celadon e Planalto Indigo · 1.000 ₽ por golpe aprendido</span></div>
      <p class="sussurro">A pergunta do golpe novo aparece na hora, na própria tela de batalha. A tabela é a da espécie atual, como nos jogos: o que a forma anterior aprendia fica pra trás na evolução. O Relembrador ensina qualquer golpe de nível que a espécie já passou e que ele não sabe mais, e só cobra quando o golpe fica. A Pokédex cadastra cada golpe que um Pokémon da espécie aprende com você; os outros aparecem como ???.</p>

      <h3>TM</h3>
      <div class="linha"><span class="k">Quais</span><span class="v">44 das 50 de Red/Blue e as 37 de Gold/Silver que não repetem golpe, cada uma com o número dos jogos dela</span></div>
      <div class="linha"><span class="k">Quem aprende</span><span class="v">a tabela de TM da espécie nos jogos de Game Boy</span></div>
      <div class="linha"><span class="k">Uso</span><span class="v">fora de batalha, pela mochila · some ao ensinar · desistiu, ela fica</span></div>
      <div class="linha"><span class="k">Onde</span><span class="v">Grande Loja de Celadon, 2º andar · prêmio dos oito líderes de ginásio e dos doze veteranos · e largadas pela estrada: vasculhando, uma vez por disco (Sorte crítica acha sempre, Sorte comum uma vez em cinco)</span></div>
      <div class="linha"><span class="k">Venda</span><span class="v">toda TM tem preço de tabela, e o balcão paga metade</span></div>
      <div class="linha"><span class="k">Gold/Silver</span><span class="v">Sunny Day, Rain Dance e Sandstorm desde o começo · as outras com a Pokédex Nacional</span></div>

      <h3>Fim da batalha</h3>
      <div class="linha"><span class="k">Log</span><span class="v">resultado, fala do adversário, dinheiro e captura que foi pro PC</span></div>
      <div class="linha"><span class="k">Líder de ginásio</span><span class="v">prêmio do ginásio · revanche: 900 + 420 por insígnia</span></div>
      <div class="linha"><span class="k">Torneio</span><span class="v">o prêmio da rodada · perdendo, 30% dele</span></div>
      <div class="linha"><span class="k">Rival da Rota 1</span><span class="v">perder custa 800 ₽ · às vezes ganhar rende 3.000</span></div>
      <div class="linha"><span class="k">Rival que você fez na estrada</span><span class="v">perder custa 700 ₽, ou 1.200</span></div>
      <div class="linha"><span class="k">Elite dos Quatro</span><span class="v">nenhuma porta paga · o prêmio é o do título</span></div>
      <div class="linha"><span class="k">Campeão</span><span class="v">${fmtDin(PREMIO_CAMPEAO)} ₽, Master Ball, 5 Hyper Potion e 5 Full Heal · e a Pokédex Nacional, com os 251 registros e Johto aberto, pra quem ainda não trouxe ela do laboratório</span></div>
      <div class="linha"><span class="k">Treinador de cena</span><span class="v">valor da classe × nível do último Pokémon dele · se a cena já te paga, é esse o prêmio</span></div>
      <div class="linha"><span class="k">Treinador de estrada</span><span class="v">a mesma conta · perdendo, você paga a ele o que ele te pagaria</span></div>
      <div class="linha"><span class="k">Veterano</span><span class="v">a mesma conta × 3, só na primeira vitória · perdendo, nada</span></div>
      <div class="linha"><span class="k">Conferência do Planalto Indigo</span><span class="v">o prêmio da rodada · perdendo, 20% dele</span></div>
      <div class="linha"><span class="k">Valor por classe</span><span class="v">o de Red/Blue: 10 (Bug Catcher) a 99 (líder e Elite) · sem classe, 20</span></div>
      <div class="linha"><span class="k">Captura com o time cheio</span><span class="v">vai direto pro PC</span></div>
      <p class="sussurro">A tela não fecha sozinha: nada anda até você apertar Continuar.</p>

      <h3>Vocês dois</h3>
      <p class="sussurro">A personalidade que você escolheu na inscrição e a natureza de cada Pokémon são lidas nos mesmos cinco eixos: discrição, paciência, coragem, simpatia e cuidado. O encontro dos dois dá a afinidade, de −10 a +10, e a convivência amacia o desencontro com o tempo.</p>
      <div class="linha"><span class="k">+5 ou mais</span><span class="v">obedece muito mais fácil · crítico um ponto mais perto · +1 nas perícias</span></div>
      <div class="linha"><span class="k">+2 a +4</span><span class="v">obedece mais fácil</span></div>
      <div class="linha"><span class="k">−2 a −4</span><span class="v">obedece pior · −1 nas perícias</span></div>
      <div class="linha"><span class="k">−5 ou menos</span><span class="v">obedece muito pior · −1 nas perícias</span></div>
      <p class="sussurro">Quem vai na frente é quem pesa nas perícias. O jogo não diz qual natureza combina com qual traço, e não avisa antes de uma tarefa que tipo de Pokémon ela pede: isso é pra reparar, não pra consultar.</p>
      <h3>Sexo</h3>
      <p class="sussurro">Todo Pokémon nasce macho (♂), fêmea (♀) ou sem sexo, na proporção dos jogos, e fica assim pra sempre — evoluir não muda. A ficha da espécie na Pokédex mostra a proporção. Sexo não mexe em atributo nem em jeito: o jeito é a natureza. A história fala dele como ele é, e algumas cenas reparam nisso.</p>
      <div class="linha"><span class="k">Proporção</span><span class="v">meio a meio na maioria · 7♂ pra 1♀ nos iniciais, fósseis, Eevee, Togepi e Snorlax · 3♂ pra 1♀ em Growlithe, Abra, Machop, Elekid, Magby · 1♂ pra 3♀ em Clefairy, Vulpix, Jigglypuff, Snubbull</span></div>
      <div class="linha"><span class="k">Sem sexo</span><span class="v">Magnemite, Voltorb, Staryu, Ditto, Porygon, Unown e os lendários</span></div>
      <div class="linha"><span class="k">Com história</span><span class="v">quem chega pela mão de alguém que já falou dele (a caixa da vizinha, a primeira troca de cada pessoa) chega com o sexo da fala, se a espécie tiver esse sexo · o inicial ganha o sexo na hora da escolha, na proporção de sempre</span></div>
      <div class="linha"><span class="k">Attract</span><span class="v">só pega em sexo oposto · sem sexo não se apaixona nem apaixona</span></div>
      <div class="linha"><span class="k">Par</span><span class="v">mesma linha de evolução (os dois Nidoran contam como uma) e sexos opostos, no mesmo time · cada um tem um par só</span></div>
      <div class="linha"><span class="k">Par no time</span><span class="v">desobedece metade do que desobedeceria</span></div>
      <div class="linha"><span class="k">Par cai na luta</span><span class="v">o outro entra com FOR +1 e ESP +1, uma vez por luta · vale pro time do adversário também</span></div>
      <div class="linha"><span class="k">Par solto</span><span class="v">quem fica perde 10 de moral</span></div>
      <div class="linha"><span class="k">Par morre</span><span class="v">quem fica perde 20 de moral</span></div>
      <h3>Morte</h3>
      <p class="sussurro">Em combate normal é desmaio — ele volta. Morte permanente só acontece por escolha narrativa: escudo, abandono, sacrifício, treino forçado, não intervir. Treinador com 0 HP = fim de jogo permanente.</p>
      ${Estado.dados && Object.values(Estado.dados.lendarios||{}).some(l=>l.encontros || l.visto) ? `
      <h3>Captura de lendários</h3>
      <div class="linha"><span class="k">Bola</span><span class="v">só Ultra Ball e Master Ball · qualquer outra bate e cai aberta, e gasta${Estado.dados.flags.bola_fraca_em_lendario ? ' — você viu' : ''}</span></div>
      <div class="linha"><span class="k">Ultra Ball</span><span class="v">a mesma regra da captura comum, com o mesmo bônus · lendário conta no mínimo como Ás: pede 10 · com o HP cheio, não tem como</span></div>
      <div class="linha"><span class="k">Master Ball</span><span class="v">fecha sem rolagem</span></div>
      <div class="linha"><span class="k">Insistir</span><span class="v">cada Pokébola que ele rompe conta · na terceira, quem estava neutro fica hostil</span></div>
      ${Estado.dados && Object.values(Estado.dados.lendarios||{}).some(l=>l.quebrouBola) ? '<p class="sussurro">E existem coisas que simplesmente quebram a Pokébola no ar.</p>' : ''}
      <h3>Lendário no cinto</h3>
      <div class="linha"><span class="k">Alguém viu</span><span class="v">${this.esc('seis vezes em dez, e sempre pra quem já é {Famoso|Famosa} ou {Temido|Temida} · quem era {Respeitado|Respeitada} ou mais vira notícia boa,')} o resto vira notícia ruim, e as duas andam muito · a Patrulha conversa na primeira vez, manda devolver na segunda e emite ordem de detenção na terceira</span></div>
      <div class="linha"><span class="k">Ninguém viu</span><span class="v">a reputação espera · dois capítulos depois alguém fala, e aí conta, e a Patrulha fica sabendo</span></div>
      <div class="linha"><span class="k">A Patrulha na estrada</span><span class="v">com lendário preso que alguém viu, ou com ordem de detenção, o oficial pode te parar num trecho de rota, uma vez por dia no máximo: ${CHANCE_PATRULHA.conversa} em 100 trechos na conversa, ${CHANCE_PATRULHA.devolucao} com a ordem de devolução, ${CHANCE_PATRULHA.detencao} com a de detenção · devolver fecha a ocorrência ou a ordem · não devolver sobe um degrau</span></div>
      <div class="linha"><span class="k">Detenção</span><span class="v">se entregar: ${porExtenso(DIAS_DE_CUSTODIA)} dias de custódia, ${fmtDin(MULTA_PATRULHA)} ₽ de multa (ou o que você tiver) e o lendário apreendido, solto longe · devolvendo antes, ou já tendo soltado: um dia e metade da multa · lutar com o oficial (três Pokémon no nível do seu time): vencendo, você passa, com a ordem aberta e a fama pior · perdendo ou desistindo, é a custódia (perdendo, com a multa em dobro) · a custódia cura você e o time e fecha a ordem</span></div>
      <div class="linha"><span class="k">Sua casa</span><span class="v">com ordem de detenção no seu nome, a Patrulha vigia a sua rua e a casa fecha até a ordem fechar</span></div>
      <div class="linha"><span class="k">Enquanto estiver preso</span><span class="v">a cada dois capítulos a reputação piora e Kanto fica mais instável · com a moral abaixo de 30 ele pode romper a Pokébola numa virada de capítulo e sumir, hostil</span></div>
      <div class="linha"><span class="k">O grupo dele</span><span class="v">preso um do trio lendário ou das três aves, os outros do grupo passam a caçar você · o grupo inteiro preso quebra o clima de Kanto</span></div>
      <div class="linha"><span class="k">Quem te caça</span><span class="v">aparece em qualquer rota ou área especial, sem esperar a história: ${CHANCE_CACANDO} em 100 encontros selvagens, ${CHANCE_CACANDO_ULTIMO} em 100 o último solto de um grupo que já perdeu dois · vem três níveis acima do seu time (seis, o último), nunca abaixo do lugar nem acima do nível dele</span></div>
      <div class="linha"><span class="k">Clima de Kanto</span><span class="v">uma das aves presa deixa o clima instável: ${CHANCE_CLIMA_NA_LUTA.instavel} em 100 lutas com selvagem começam com chuva, sol forte ou tempestade de areia, pelas regras de clima de sempre · as três aves, ou o trio lendário inteiro: ${CHANCE_CLIMA_NA_LUTA.caotico} em 100 · sol só de dia · caverna e vulcão não têm céu</span></div>
      <div class="linha"><span class="k">Soltar</span><span class="v">ele vai embora sem atacar · Kanto acalma um pouco · os do grupo param de caçar</span></div>
      <div class="linha"><span class="k">Kanto instável</span><span class="v">o número da aba Mundo, na Ficha · sobe com lendário preso e com o que se descobre no norte, e muda o que o norte faz com você</span></div>` : ''}
      <h3>Perícias</h3>
      <p class="sussurro">Parar e olhar vale uma vez por cena: a segunda olhada nunca mostrou nada.</p>
      <p class="sussurro">Parada de d6: status + 2 de perícia + o cinto, sucesso em 4+, contra os sucessos que a cena pede. Um a mais é crítico, na conta é sucesso, faltou um é parcial, faltaram dois é fracasso. Toda rolagem aparece na bandeja de dados, inclusive as que o jogo faz sozinho.</p>
      <p class="sussurro">O cinto conta porque cada perícia puxa um eixo — Percepção pede cuidado, Carisma pede simpatia, Força pede coragem, Intelecto pede paciência. O melhor do time naquele eixo dá dados a mais, o pior tira metade, e a afinidade de quem vai na frente entra por cima. A linha embaixo do resultado mostra os dados e quem ajudou; por que aquele ajudou é com você.</p>
      <div class="linha"><span class="k">Força</span><span class="v">fugir de um selvagem que te encurralou · testes de cena</span></div>
      <div class="linha"><span class="k">Percepção</span><span class="v">vasculhar · ler a natureza do seu time · observar a cena · testes · com 3, ler a natureza de quem está do outro lado</span></div>
      <div class="linha"><span class="k">Intelecto</span><span class="v">escolher a hora de pegar a estrada · andar pela cidade · com Percepção, ler o tipo de um desconhecido em combate (os dois em 4)</span></div>
      <div class="linha"><span class="k">Carisma</span><span class="v">treinar · encarar um selvagem · o time obedecer quando a moral está baixa</span></div>
      <div class="linha"><span class="k">Sorte</span><span class="v">o que o vasculho acha · pescaria · chance de brilhante</span></div>
      <div class="linha"><span class="k">Resistência</span><span class="v">HP máximo · aguentar o golpe que sobra pra você · dormir no chão</span></div>
      <h3>Reputação</h3>
      <div class="linha"><span class="k">Como sobe</span><span class="v">por pontos, não por ato</span></div>
      <div class="linha"><span class="k">Tamanho do ato</span><span class="v">o pequeno vale 1 ponto, e o maior cresce rápido: 3, 6, 10, 15 · o primeiro degrau pede ${LIMIARES_REP[1]} pontos, o segundo ${LIMIARES_REP[2]}, o terceiro ${LIMIARES_REP[3]}</span></div>
      <div class="linha"><span class="k">Diante de quem manda</span><span class="v">vale o dobro</span></div>
      <div class="linha"><span class="k">Ginásio, Liga, conselho</span><span class="v">vale muito mais e não tem teto</span></div>
      <div class="linha"><span class="k">O que vira notícia</span><span class="v">doação, depoimento, coisa feita na frente da cidade inteira · vale uma vez e meia e também não tem teto</span></div>
      <div class="linha"><span class="k">Teto por capítulo</span><span class="v">o que passa dele conta por 15%</span></div>
      <div class="linha"><span class="k">O mesmo feito</span><span class="v">conta uma vez por capítulo</span></div>
      <div class="linha"><span class="k">Quem muda de opinião</span><span class="v">escolha que muda em 2 ou mais a opinião de alguém conta 1 ponto mesmo sem ser notícia: gente comum que sai melhor conta pro lado bom, a que sai pior pro ruim · com gente do crime é o contrário · quem trabalha pra Comissão ou fica no meio não entra · uma vez por pessoa e por lado em cada capítulo</span></div>
      <div class="linha"><span class="k">Líder que recusa</span><span class="v">Misty volta a aceitar o desafio com reputação Boa 4, Erika com Boa 5, Sabrina com Boa 6</span></div>
      <div class="linha"><span class="k">Saffron</span><span class="v">com menos de 3 insígnias, Sabrina recebe quem aparecer · da terceira em diante, a Silph é tomada e o ginásio fecha até a Silph (capítulo 11) se resolver</span></div>
      <p class="sussurro">Consertar a calha da vizinha é uma coisa boa e não é notícia. Reputação é o que Kanto conta sobre você, então só muda de degrau o que foi grande o bastante para ser contado — ou o que aconteceu na frente de quem conta. Cada capítulo tem um teto: fazer tudo o que dá num capítulo rende mais que fazer metade, mas não rende o dobro, porque Kanto só fala de você na medida em que te viu. Ginásio, Liga e o que a cidade inteira viu passam por cima do teto — isso é notícia em qualquer altura. Os dois eixos se pagam: enquanto você deve de um lado, o que você faz do outro serve primeiro para quitar.</p>

      <h3>O que você sabe</h3>
      <div class="linha"><span class="k">No Diário</span><span class="v">o quadro "O que você sabe" junta o que voltou de um capítulo pro outro (o mesmo endereço, o mesmo nome, a mesma palavra num papel daqui e num de lá), com a linha do diário de cada vez que você viu · aparece quando a coisa já passou por dois capítulos, com até ${porExtensoF(PISTAS_POR_CAPITULO)} linhas de cada um · só entra o que você viu, e o quadro não diz o que aquilo quer dizer</span></div>
      <div class="linha"><span class="k">Depois de um capítulo pesado</span><span class="v">o seguinte abre com um Pokémon de Kanto por perto, fazendo o que faz · a espécie entra como vista na Pokédex</span></div>
      <div class="linha"><span class="k">Espécie não catalogada</span><span class="v">aparece como ???</span></div>
      <div class="linha"><span class="k">Troca</span><span class="v">cada pessoa troca uma vez só, e o que ela oferece é dela · depois passa o número, pra você ligar e perguntar do que foi com ela</span></div>
      <div class="linha"><span class="k">Troca que completa</span><span class="v">Kadabra, Machoke, Graveler e Haunter só evoluem numa troca · quem te entrega um deles numa troca entrega já evoluído</span></div>
      <div class="linha"><span class="k">Intuição</span><span class="v">às vezes ela pede pra você voltar a um lugar · o aviso aparece quando chega a hora, e de novo uma vez por capítulo enquanto você não for · ela não diz por quê, nem quando é a hora</span></div>
      <div class="linha"><span class="k">Fóssil</span><span class="v">Fóssil de Hélice, Fóssil de Domo e Âmbar Antigo se acham vasculhando caverna, com Sorte crítica · o laboratório de Cinnabar revive um de cada vez, pronto em 24 horas do jogo, no nível 30</span></div>
      <div class="linha"><span class="k">Porygon</span><span class="v">não vive no mato · fica na vitrine do balcão de prêmios do cassino de Celadon, 9.800 ₽</span></div>
      <div class="linha"><span class="k">Apelido do seu</span><span class="v">quem chega por captura ou presente pode ganhar um, na hora (até 12 letras) · quem chega por troca fica com o nome que veio</span></div>
      <div class="linha"><span class="k">Pokémon de treinador com apelido</span><span class="v">só o apelido</span></div>
      <div class="linha"><span class="k">Depois de apontar a Pokédex</span><span class="v">Apelido (Espécie)</span></div>
      <div class="linha"><span class="k">Ler a Pokédex em combate</span><span class="v">quantas vezes quiser · não gasta o turno</span></div>
      <div class="linha"><span class="k">Ordem do time</span><span class="v">em Seu time, toque num Pokémon: "Pôr na frente" leva ele pro primeiro lugar, e "Trocar de lugar" troca ele com o próximo que você tocar · o primeiro do time é quem entra na briga</span></div>
      <div class="linha"><span class="k">Na luta</span><span class="v">Time e Mochila do alto da tela ficam trancados: troca e item são pela barra de ações, e gastam o turno · as Pokébolas na ficha mostram quem de cada lado ainda está de pé</span></div>
      <div class="linha"><span class="k">Comprar</span><span class="v">a loja pergunta antes de cobrar</span></div>
      <div class="linha"><span class="k">Pokédex de Kanto</span><span class="v">150 casas · o 151 e os lendários de Johto que cruzam Kanto só ganham casa depois que a Pokédex registra um deles · a Nacional mostra os 251, e três deles não passam por Kanto: Lugia, Celebi e Unown são de Johto</span></div>
      <div class="linha"><span class="k">O que entra pro seu time</span><span class="v">catalogado na hora</span></div>
      <div class="linha"><span class="k">Pokédex Nacional</span><span class="v">vem com o título de Campeão, ou com o Professor, no laboratório de Pallet: ${porExtensoF(CATALOGADAS_PRA_NACIONAL)} espécies de Kanto catalogadas, depois das oito insígnias (ou do capítulo ${CAPITULO_DA_NACIONAL}) · catalogar é capturar ou apontar a Pokédex na luta · com ela, as evoluções da 2ª geração valem, a creche dá os bebês e a loja abre o que guardava · os de Johto que andam soltos ficam no mato das Ilhas Sevii, depois do fim</span></div>
      <p class="sussurro">A natureza é do indivíduo, não da espécie. Nos seus, ela aparece sozinha depois de alguns combates juntos, por um teste de Percepção — quanto mais tempo com você, mais fácil. Nos dos outros, só com Percepção 3 ou mais: aí você lê pelo jeito que eles se mexem, sem dado, quando entram. A Pokédex lê espécie, tipo e atributos, não temperamento, e treinador nenhum entrega o temperamento do próprio time.</p>
      <p class="sussurro">O tipo de quem está do outro lado fica escondido até a espécie estar catalogada. Sem Pokédex, só Percepção 4 e Intelecto 4 juntos leem o tipo de um desconhecido. Espécie já catalogada não se cadastra de novo: a Pokédex só abre a ficha.</p>

      <h3>Brilhantes</h3>
      <div class="linha"><span class="k">Frequência</span><span class="v">cerca de 1 em 1000</span></div>
      <div class="linha"><span class="k">Sorte</span><span class="v">cada ponto aperta a conta — no máximo, 1 em 300</span></div>
      <div class="linha"><span class="k">Atributos</span><span class="v">idênticos aos da espécie</span></div>
      <p class="sussurro">A cor é a única diferença, e é a diferença inteira. Um brilhante avistado fica marcado na Pokédex mesmo que escape; capturado, a marca muda. Evoluir não tira a cor.</p>

      <h3>PokéNav</h3>
      <div class="linha"><span class="k">No aparelho</span><span class="v">chamada recebida, ligação que você faz, mensagem e recado de quem é do seu lado acontecem dentro do PokéNav, por cima da tela · guardar o aparelho volta pra onde você estava</span></div>
      <div class="linha"><span class="k">Desistir</span><span class="v">contra treinador não se foge: desiste · conta como derrota (com o que a derrota já custa ali) · multa de arena de 60 ₽ por nível de quem está em campo do lado de lá · −5 de moral no time inteiro</span></div>
      <div class="linha"><span class="k">Recarregar</span><span class="v">a luta continua de onde parou, no mesmo turno · recarregar na tela do Continuar mostra o mesmo resultado de novo</span></div>
      <div class="linha"><span class="k">Na luta</span><span class="v">não dá pra ligar · chamada ou recado que chega no meio da luta espera ela acabar e toca depois · item só pela Mochila da barra de ações, gastando o turno</span></div>
      <div class="linha"><span class="k">Agenda</span><span class="v">só entra número que te deram · você grava na hora ou depois</span></div>
      <div class="linha"><span class="k">Revanche</span><span class="v">ninguém luta pelo telefone: a ligação marca o lugar (a rota de quem é de rota, o ginásio do líder, a cidade de quem mora nela, uma rota do lado de onde você está pra quem vive na estrada) · chegando lá, aparece "Procurar" · o time vem subido junto com você · vencer dá +1 de reputação</span></div>
      <div class="linha"><span class="k">Ligação que você faz</span><span class="v">acontece dentro do PokéNav, por cima do que você estava fazendo · desligar volta pra agenda</span></div>
      <div class="linha"><span class="k">Favor</span><span class="v">tem limite de vezes e espera de capítulos</span></div>
      <div class="linha"><span class="k">Depois do último capítulo</span><span class="v">cada capítulo de espera vira 7 dias</span></div>
      <div class="linha"><span class="k">Missão</span><span class="v">pedir · cumprir no mundo · ligar de volta pra entregar</span></div>
      <div class="linha"><span class="k">Notícia</span><span class="v">não rende nada material · muda o que a pessoa pensa de você</span></div>
      <div class="linha"><span class="k">Gente da estrada</span><span class="v">19 dos treinadores de rota passam o número na primeira vez que perdem pra você · a revanche vem com o time de quem tem duas insígnias a mais, e +2 de nível</span></div>
      <div class="linha"><span class="k">Gente da história</span><span class="v">quem gostou de você o bastante passa o número depois do capítulo em que vocês se conheceram</span></div>
      <div class="linha"><span class="k">Quem está longe</span><span class="v">quem foi embora pra outra região (o elenco das Ilhas Sevii) liga e atende de lá: conta de casa, pergunta das ilhas e do seu time · revanche não tem, e a ficha diz por quê · nem recado com presente, nem pedido de favor · de longe ninguém fica sabendo das notícias de Kanto · a afinidade anda pelo telefone como a de qualquer um</span></div>
      <div class="linha"><span class="k">Quando toca</span><span class="v">cada ação no mapa rola ${DADOS_DO_TOQUE === 1 ? '1 dado' : DADOS_DO_TOQUE + ' dados'} de chance, e o 6 faz o PokéNav tocar: entrar num lugar, andar pela cidade, conversar com os moradores, procurar Pokémon, ir atrás de quem treina, vasculhar, treinar, pescar, esperar a hora passar, acampar e começar um capítulo · toca primeiro a ligação da história que estiver esperando; sem ela, alguém da agenda liga à toa, manda recado ou pede um favor, ${TOQUES_A_TOA_POR_DIA === 1 ? 'uma vez' : TOQUES_A_TOA_POR_DIA + ' vezes'} por dia no máximo (quem ficou em casa, com notícia que não espera, liga mesmo assim) · sem ninguém que possa ligar, não rola · no meio da luta ou com uma janela aberta, toca depois · toda chamada tem "Não atender"</span></div>
      <div class="linha"><span class="k">Ligação à toa</span><span class="v">alguém da agenda liga só pra conversar · a mesma pessoa não procura de novo antes de ${RECADO_POR_CONTATO_DIAS} dias · quem gosta mais de você liga mais · resposta boa aproxima (+1 de afinidade, até ${AFINIDADE_TETO_LIGACAO}) · resposta ruim ou não atender afasta (−1, até ${String(AFINIDADE_PISO_LIGACAO).replace('-', '−')})</span></div>
      <div class="linha"><span class="k">Só conversar</span><span class="v">você também liga à toa, pela ficha de quem está na agenda · uma vez por dia por pessoa, nunca de madrugada (quem ficou em casa, com notícia que não espera, atende a qualquer hora) · é a mesma conversa da ligação à toa, com a mesma afinidade e o mesmo teto · quem já falou com você hoje, por qualquer lado, não liga de novo no mesmo dia · com chamada perdida da pessoa, a linha é a de retornar</span></div>
      <div class="linha"><span class="k">De madrugada</span><span class="v">da meia-noite às seis só toca a ligação da história · ninguém liga à toa, manda recado nem pede favor, e a mensagem do prazo do pedido espera amanhecer · a exceção é quem ficou em casa, com notícia que não espera</span></div>
      <div class="linha"><span class="k">O que mudou</span><span class="v">quem liga sabe o que aconteceu desde a última conversa com você e fala disso antes de qualquer outro assunto: a insígnia nova (todo mundo, menos o líder que deu), os dias com a Patrulha (quem ficou em casa e quem não é treinador) e o Pokémon que morreu (quem ficou em casa e quem tem afinidade ${AFINIDADE_DA_NOTICIA} ou mais) · atender deixa a pessoa em dia, e a mesma notícia não volta · depois de uma morte ou da custódia, quem ficou em casa liga no mesmo dia, sem esperar os ${RECADO_POR_CONTATO_DIAS}, uma vez por dia até você atender, e de madrugada também</span></div>
      <div class="linha"><span class="k">Chamada perdida</span><span class="v">quem você não atendeu fica na agenda até a meia-noite · retornar no mesmo dia, pela ficha da pessoa, devolve o −1, e ela continua o assunto de onde parou (a notícia, o pedido, a ligação da história) · virou o dia, a chamada some e o −1 fica</span></div>
      <div class="linha"><span class="k">Silencioso</span><span class="v">o sino na barra da agenda · o dado do toque rola igual, mas nada toca · a ligação vira chamada perdida, sem o −1 · o recado e a mensagem do prazo viram mensagem por ler na ficha de quem mandou, e ficam até você ler · a ligação da história não se gasta: a pessoa tenta de novo outro dia · a tela do mapa mostra numa linha quem ligou e o que chegou</span></div>
      <div class="linha"><span class="k">Afinidade</span><span class="v">é o que a pessoa pensa de você · gente da história guarda o que viveu com você nas cenas · quem só te deu o número começa em ${AFINIDADE_DA_ESTRADA} · quem ficou em casa, em ${AFINIDADE_DE_CASA} · acima de ${AFINIDADE_TETO_LIGACAO}, só pelo que acontece entre vocês fora do telefone</span></div>
      <div class="linha"><span class="k">Recado</span><span class="v">com afinidade ${PRESENTE_MIN_AFINIDADE} ou mais, o contato pode ser recado de que a pessoa separou alguma coisa pra você (quanto mais afinidade, mais vezes) · ela espera na cidade dela (quem vive na estrada, na cidade mais perto da estrada dela) e aparece "Encontrar" no que fazer de lá · um por pessoa de cada vez, e outro só ${PRESENTE_ESPERA_DIAS} dias depois de buscar · ficar um período conversando no encontro aproxima (+1)</span></div>
      <div class="linha"><span class="k">Pedido</span><span class="v">com afinidade ${PEDIDO_MIN_AFINIDADE} ou mais, a ligação à toa pode ser um pedido de favor (${CHANCE_DO_PEDIDO}% das vezes): achar um Pokémon que fugiu numa rota e deixar no Centro da cidade do lado, levar uma encomenda de uma cidade pra outra, ou contar se vir uma espécie que você nunca viu · aceitar, dizer que não dá (não custa nada) ou não atender (−1) · um pedido aberto por vez, e a mesma pessoa pede de novo só ${PEDIDO_ESPERA_DIAS} dias depois</span></div>
      <div class="linha"><span class="k">Cumprir o pedido</span><span class="v">o que fazer aparece no lugar certo · procurar o Pokémon leva um período e é teste de Percepção (${Dados.sucessosPedidos(DIFICULDADE_DA_PROCURA)} sucessos), e a estrada pode te parar no meio · achar o rastro dá +1 dado nas próximas procuras · contar é ligar de volta pela ficha da pessoa: +${AFINIDADE_DO_PEDIDO} de afinidade (até ${AFINIDADE_TETO_PEDIDO}, acima do teto do telefone), um presente do degrau novo e +${REP_DO_PEDIDO} de reputação boa · largar o pedido pela ficha: −1</span></div>
      <div class="linha"><span class="k">Prazo do pedido</span><span class="v">o Pokémon que fugiu, ${PRAZO_DO_PEDIDO.perdido} dias · a encomenda, ${PRAZO_DO_PEDIDO.entrega} · a espécie, ${PRAZO_DO_PEDIDO.avistar} · passou do prazo, a pessoa manda mensagem e fica −1 · com a encomenda na mochila ou o Pokémon atrás de você, o prazo para e o pedido não se larga · cumprido, espera você ligar</span></div>
      ${PRESENTES_POR_AFINIDADE.map((t, i, l) => `<div class="linha"><span class="k">${this.esc(t.nome.charAt(0).toUpperCase() + t.nome.slice(1))} (${i ? t.min + '–' + (l[i - 1].min - 1) : t.min + ' ou mais'})</span><span class="v">${t.itens.map(([n, q]) => this.esc((q > 1 ? q + '× ' : '') + n)).join(' · ')}${t.min >= 5 ? ' · o líder de ginásio pode separar a pedra do ginásio dele' : ''}</span></div>`).join('')}
      <p class="sussurro">Missão entregue não se pede de novo, e missão aberta não se entrega antes da hora. Algumas pessoas ligam pra você primeiro — atender custa tempo e não atender custa outra coisa. Quem te dá o número não explica quem é: isso está na conversa em que você conheceu a pessoa.</p>

      <h3>Presente de quem mora na cidade</h3>
      <div class="linha"><span class="k">Quando</span><span class="v">depois de conversar com alguém na cidade · teste de Carisma, ${Dados.sucessosPedidos(PRESENTE_DA_CIDADE_DIFICULDADE)} sucessos · uma vez por dia em cada cidade · a mesma pessoa, só depois de ${PRESENTE_DA_CIDADE_ESPERA_DIAS} dias</span></div>
      <div class="linha"><span class="k">O que vem</span><span class="v">sobe com o seu Carisma · o crítico sobe um degrau</span></div>
      ${PRESENTES_DA_CIDADE.map((t, i, l) => `<div class="linha"><span class="k">Carisma ${i ? t.min + (l[i - 1].min - 1 > t.min ? '–' + (l[i - 1].min - 1) : '') : t.min + ' ou mais'}</span><span class="v">${t.itens.map(([n]) => this.esc(n)).join(' · ')}</span></div>`).join('')}

      ${typeof TAREFAS !== 'undefined' ? `<h3>Tarefas</h3>
      <div class="linha"><span class="k">Quem pede</span><span class="v">gente das cidades e das rotas · ${TAREFAS.length} pessoas, cada uma uma vez · mais gente onde mora mais gente (uma em Pallet, três em Vermilion, Celadon e Saffron) · aparece quando a jornada chega perto (as das Ilhas Sevii, com o arco andando) e você já pisou no lugar · dizer que não pode deixa pra outro dia</span></div>
      <div class="linha"><span class="k">O primeiro encontro</span><span class="v">é sorteio: ninguém está na tela do lugar antes de você topar com a pessoa, fazendo alguma coisa ali · ${Object.entries(CHANCE_DE_TOPAR).map(([a, c]) => `${({andar:'andar pela cidade', conversar:'conversar', esperar:'esperar', pescar:'pescar', vasculhar:'vasculhar', procurar:'procurar Pokémon'})[a] || a} ${c}%`).join(' · ')} · uma pessoa por lugar por dia, e de madrugada ninguém · depois disso ela fica na seção Tarefas do lugar, com o rosto e a marca: ! tem um pedido, ✓ está pronto pra entregar, … ainda espera</span></div>
      <div class="linha"><span class="k">Resgate</span><span class="v">o Pokémon de alguém se perdeu num lugar · lá, procurar (teste de Percepção, Carisma, Força, Intelecto, Sorte ou Resistência; quem tem Ração na mochila pode gastar uma e esperar, sem teste; quem tem Pokémon que atravessa água ou dá luz, às vezes, passa sem teste) · achou, e quase sempre tem um selvagem em volta dele, no nível do lugar mais um: vencer (ou capturar) resgata, perder ou fugir faz ele sumir de novo</span></div>
      <div class="linha"><span class="k">Coleta</span><span class="v">juntar o que a pessoa pediu num lugar, uma procura de cada vez · o sucesso dá um, e o crítico, um a mais · uma das procuras costuma ser uma briga com quem guarda o melhor pedaço, que dá mais · tem coisa que só se acha de noite, e dá pra esperar a noite lá · o que você junta vai pra mochila e sai dela na entrega</span></div>
      <div class="linha"><span class="k">Entrega e mostrar</span><span class="v">levar o que a pessoa te deu até quem ela disse, e voltar pra contar · ou mostrar um Pokémon que ela quer ver, de pé no seu cinto: de um tipo, que voltou de fóssil, que já evoluiu, ou que gosta muito de você (moral ${MORAL_DE_QUEM_GOSTA} ou mais) · ele sai contente: +${MORAL_DO_MOSTRAR} de moral</span></div>
      <div class="linha"><span class="k">Cada procura</span><span class="v">leva um período (esperar com Ração, dois), e rola o PokéNav como as outras ações do mapa</span></div>
      <div class="linha"><span class="k">A volta</span><span class="v">dinheiro e itens, que sobem com a jornada · quem pediu passa a gostar mais de você (+${OPINIAO_DA_TAREFA}) · +1 de reputação boa · quem tem telefone deixa o número no PokéNav · a aba Missões guarda o que cada um pediu, do jeito que a pessoa disse, e quantos você já juntou</span></div>` : ''}

      <h3>De onde vem o seu primeiro</h3>
      <div class="linha"><span class="k">Qual dos três</span><span class="v">você escolhe na hora, com os três fora da Pokébola, na sua frente · nenhuma vem escolhida</span></div>
      <div class="linha"><span class="k">Nasceu em Pallet</span><span class="v">o Professor traz a bandeja pra rua, na manhã em que você sai de casa</span></div>
      <div class="linha"><span class="k">Nasceu em qualquer outra</span><span class="v">a perua do laboratório passa uma vez por mês</span></div>
      <div class="linha"><span class="k">O que já morava na casa</span><span class="v">não passa por ninguém: já é seu</span></div>
      <div class="linha"><span class="k">Onde a jornada começa</span><span class="v">na cidade em que você nasceu · quem nasceu longe de Pallet e Viridian tem, na rodoviária da cidade, o ônibus até Viridian, uma vez, se quiser · com licença a passagem é de graça, sem licença custa 500 ₽</span></div>
      <div class="linha"><span class="k">Sua casa</span><span class="v">na sua cidade natal · cura o time inteiro e você, de graça, e a noite passa</span></div>
      <div class="linha"><span class="k">Pallet</span><span class="v">não tem Centro Pokémon nem loja · o cadastro de treinador é no laboratório do Professor · quem sai sem ele faz no primeiro Centro do caminho, ou em qualquer outro</span></div>
      <p class="sussurro">Bulbasaur, Charmander e Squirtle saem de Pallet numa caixa térmica, uma fileira de cada. Quem assina a inscrição é quem é responsável por você; a espécie ninguém escolhe no papel. Se a manhã acabar sem você na frente da caixa, a Pokébola que o laboratório separou te espera no balcão do Centro (em Pallet, na porta de casa). Quem não aparece vira duas letras no caderno. A volta é mensal e a perua não deixa de passar por chuva.</p>

      <h3>Loja</h3>
      <div class="linha"><span class="k">Onde</span><span class="v">nove cidades (Pallet não tem loja) e o saguão do Planalto, do lado do Centro · cada uma vende o que a cidade é</span></div>
      <div class="linha"><span class="k">Venda</span><span class="v">todo balcão compra pela metade do preço de tabela · ferramenta gasta vale ¾, ½ ou ¼ disso · quebrada, coisa da história sem preço e a mochila que você está usando não se vendem</span></div>
      <div class="linha"><span class="k">Compra</span><span class="v">a loja pergunta quantos antes de cobrar, até o que o dinheiro paga (99 no máximo) · ferramenta que não gasta, mapa e mochila se compram uma vez só</span></div>
      <div class="linha"><span class="k">Como nos jogos</span><span class="v">Poké Ball e Potion desde Viridian · Repel a partir de Cerulean · Super Potion a partir de Vermilion · Great Ball e Revive a partir de Lavender e Celadon · Ultra Ball em Fuchsia e Cinnabar · Full Heal em Fuchsia, Saffron e Cinnabar · Hyper Potion em Saffron e Cinnabar · Full Restore e Max Potion só no saguão do Planalto, como no Indigo Plateau</span></div>
      <div class="linha"><span class="k">Remédios</span><span class="v">Potion +2 de HP · Super Potion +4 · Hyper Potion +14 · Max Potion, todo o HP · Full Restore, todo o HP e qualquer condição · Revive levanta quem desmaiou com metade do HP · Max Revive levanta com o HP cheio · Full Heal tira qualquer condição, o Antidote só veneno · em quem não precisa (HP cheio, de pé) o remédio não sai da mochila e, na luta, não gasta a vez</span></div>
      <div class="linha"><span class="k">Max Revive</span><span class="v">antes do título, loja nenhuma vende · sai do vasculhar no Caminho da Vitória e nas Seafoam, raro · de presente de quem é de confiança no PokéNav · na final do Torneio Aberto (1) e da Conferência (2) · depois do título, a loja do saguão do Planalto abre a prateleira do Campeão: Max Revive a ${fmtDin(PRECO_DO_CAMPEAO['Max Revive'])} ₽ e PP Up · o balcão compra por ${fmtDin(Math.round(PRECO_BASE['Max Revive'] / 2))} ₽</span></div>
      <div class="linha"><span class="k">Preço</span><span class="v">base × o multiplicador da cidade</span></div>
      <div class="linha"><span class="k">Mais barato</span><span class="v">Celadon (0,85×) e o cais de Vermilion (0,9×)</span></div>
      <div class="linha"><span class="k">Mais caro</span><span class="v">Saffron (1,3×) e Cinnabar (1,25×)</span></div>
      <p class="sussurro">Pewter não vende Pokébola barata e Lavender não vende repelente, porque ninguém de Lavender vai pro mato. Pedra evolutiva só em quem tem: Celadon tem quase tudo, Cerulean tem a da Água, Cinnabar tem a do Fogo. O Link Cable fica na vitrine de pedras de Celadon e na Silph. O que a Pokédex Nacional destrava também aparece na prateleira depois.</p>

      <h3>Cortar, atravessar, voar, forçar, iluminar, e o que se leva na mochila</h3>
      <div class="linha"><span class="k">Não existe HM</span><span class="v">nenhum Pokémon aprende "Corte" nem "Surf" neste jogo</span></div>
      <div class="linha"><span class="k">Cortar</span><span class="v">machado na mochila · 900 ₽ na ferragem de Pewter e no posto do Safári</span></div>
      <div class="linha"><span class="k">Quebrar pedra</span><span class="v">picareta na mochila · 1.100 ₽ na ferragem de Pewter</span></div>
      <div class="linha"><span class="k">Atravessar água</span><span class="v">Pokémon do tipo Água de porte médio ou grande</span></div>
      <div class="linha"><span class="k">Voar</span><span class="v">Pokémon do tipo Voador de grande porte, e que voe de verdade</span></div>
      <div class="linha"><span class="k">Forçar o que é pesado</span><span class="v">qualquer Pokémon de grande porte</span></div>
      <div class="linha"><span class="k">Enxergar no escuro</span><span class="v">lanterna com pilha: cada uso gasta 1 Pilha · ou um Pokémon que emita luz, que não gasta</span></div>
      <div class="linha"><span class="k">Ferramenta que gasta</span><span class="v">machado e picareta aguentam 15 usos, a lanterna 20 · a mochila mostra nova, meio desgastada (¼), desgastada (½) e quebrando (¾) · no último uso quebra e fica na mochila até você descartar · quebrada não abre passagem, não dá dado e não vende · com a sua quebrada, a loja vende outra</span></div>
      <div class="linha"><span class="k">Ferramenta no vasculhar</span><span class="v">a do lugar dá +1 dado de Percepção e gasta um uso: machado em floresta e campo · picareta em caverna, montanha e vulcão · lanterna em caverna, gastando 1 Pilha</span></div>
      <div class="linha"><span class="k">Corda</span><span class="v">desce e sobe onde não tem degrau · numa queda ou numa escalada da história, o tombo dói bem menos</span></div>
      <div class="linha"><span class="k">Máscara de pó</span><span class="v">o vasculhar que falha em caverna, montanha e vulcão levanta pó e tira 1 de HP de quem não tem máscara (nunca o último)</span></div>
      <div class="linha"><span class="k">Bota de borracha</span><span class="v">perto de cabo energizado, o choque da história tira 1 de HP em vez do golpe inteiro</span></div>
      <div class="linha"><span class="k">Cobertor térmico</span><span class="v">acampar com ele dá +1 dado de Resistência · na montanha e nas Seafoam, quem dorme sem ele perde 2 de HP na noite (nunca o último) e o time recupera no máximo o do parcial · na noite fria da história, o frio dói menos</span></div>
      <div class="linha"><span class="k">Onde conferir</span><span class="v">a passagem fechada no mapa diz o que falta (machado, picareta, porte, luz) e quem do time já serve</span></div>
      <p class="sussurro">Metade disso é objeto e metade é o corpo do Pokémon. Machado e picareta são ferramenta de gente: qualquer um compra, ninguém precisa ensinar nada a ninguém. Atravessar, voar e forçar dependem do tamanho de quem está com você — um Pidgey não te levanta por mais nível que tenha, e um Lapras te atravessa no primeiro dia. Luz é a única que tem os dois caminhos: a lanterna resolve e acaba; Lanturn e Ampharos resolvem e não acabam.</p>
      <p class="sussurro">Tem oito lugares no mapa que só abrem assim — um bambuzal plantado na Floresta de Viridian, uma parede de alvenaria dentro do Monte da Lua, o subsolo da Torre de Lavender, a ilhota no meio do rio de Cerulean, um contêiner virado pro muro no pátio de Vermilion, a ilha do sudoeste vista de cima, e na pedreira de Pewter um buraco no fundo de uma fenda e a poeira de uma detonação. Nenhum é obrigatório pra terminar a jornada. Todos aparecem na tela mesmo quando você não pode entrar, dizendo o que falta, porque ver a porta fechada é o que faz querer a chave.</p>

      <h3>Perguntar o nome</h3>
      <div class="linha"><span class="k">Quando aparece</span><span class="v">sempre que fala com você alguém que o jogo chama pela função</span></div>
      <div class="linha"><span class="k">Como</span><span class="v">o botão no fim da cena, ou escrevendo "qual é o seu nome?"</span></div>
      <div class="linha"><span class="k">O que muda</span><span class="v">o balão passa a usar o nome — nessa cena e em todas depois</span></div>
      <div class="linha"><span class="k">Custa</span><span class="v">nada: não gasta dia, não muda reputação, não fecha escolha</span></div>
      <div class="linha"><span class="k">Nem todo mundo diz</span><span class="v">alguns recusam, e a recusa é sobre quem eles são</span></div>
      <div class="linha"><span class="k">Quem se apresenta</span><span class="v">crachá, placa, nome pintado na porta: o balão passa a usar o nome sem você perguntar</span></div>
      <p class="sussurro">Este jogo chama quase todo mundo de "a enfermeira", "o barqueiro", "a dona do armazém" — que é como a gente enxerga desconhecido de verdade. Perguntar o nome é a única ação do jogo que não serve pra nada mecanicamente e existe só pra desfazer isso. Uma mesma jornada sempre dá o mesmo nome pra mesma pessoa; jornadas diferentes dão nomes diferentes — menos pra quem a própria cena apresenta, que é sempre quem é.</p>

      <h3>Insígnias que a estrada cobra</h3>
      <div class="linha"><span class="k">Capítulo 6, Cerulean</span><span class="v">1 insígnia</span></div>
      <div class="linha"><span class="k">Capítulo 8, Vermilion</span><span class="v">2</span></div>
      <div class="linha"><span class="k">Capítulo 10, a Usina</span><span class="v">3</span></div>
      <div class="linha"><span class="k">Capítulo 11, a Silph</span><span class="v">3 · antes disso a Rocket não chegou a Saffron</span></div>
      <div class="linha"><span class="k">Capítulo 12, Fuchsia</span><span class="v">4</span></div>
      <div class="linha"><span class="k">Capítulo 14, Cinnabar</span><span class="v">5</span></div>
      <div class="linha"><span class="k">Capítulo 17, Rota 23</span><span class="v">6</span></div>
      <div class="linha"><span class="k">Capítulo 22, Planalto Indigo</span><span class="v">8</span></div>
      <div class="linha"><span class="k">Rota 23 → Caminho da Vitória</span><span class="v">8 · as guaritas não deixam subir com menos</span></div>
      <div class="linha"><span class="k">Enquanto falta</span><span class="v">o capítulo aparece no lugar, fechado, dizendo quantas faltam · ele não começa até você ter as que faltam</span></div>
      <div class="linha"><span class="k">Nível do líder</span><span class="v">pela faixa de insígnias que você tem (base 10 com 0–1, 18 com 2–3, 28 com 4–5, 40 com 6 ou mais, + a dificuldade do ginásio, + 3 por insígnia dentro da faixa) · nunca abaixo da área do capítulo em que você está − 8 · e, na luta por uma insígnia que a história ainda vai pedir (as que o próximo capítulo com trava exige), nunca acima dela: o time no máximo no nível da área, o ás no máximo 4 acima; com mais insígnias que isso, vale o nível que elas pedem · cada Pokémon da fila um nível acima, o ás +2 (o do Blue, +4)</span></div>
      <div class="linha"><span class="k">Ginásio que não te aceita</span><span class="v">se nenhum ginásio que falta está aberto pra você (recusou, trancado), a porta abre com o que você tem</span></div>
      <div class="linha"><span class="k">Hora marcada</span><span class="v">o ginásio de Cinnabar só aceita desafio às quintas, das 14h às 18h · fora disso a porta diz o dia de hoje e você volta na quinta · "Esperar a hora passar" na cidade, na quinta à tarde antes das 14h, espera até a porta abrir · conta como aberto, então não destrava porta nenhuma</span></div>
      <p class="sussurro">Os capítulos condicionais (29 a 32) não cobram insígnia. Ginásio se desafia na porta dele, na cidade, na ordem que você quiser.</p>

      <h3>Caminho que a escolha fecha</h3>
      <div class="linha"><span class="k">Boca do Túnel de Pedra</span><span class="v">fechada pra quem virou inimigo dos caçadores da floresta · abre vencendo o caçador que espera ali (a luta aparece na lista da Rota 9 e do túnel) · o outro caminho é por Saffron e pela Rota 8</span></div>
      <div class="linha"><span class="k">Entrada da Ciclovia</span><span class="v">fechada pra quem foi expulso do cassino · abre vencendo o chefe da segurança (em Celadon e na Rota 16) · o outro caminho é por Lavender e pelas Rotas 12 e 13</span></div>
      <div class="linha"><span class="k">Guarita norte de Saffron</span><span class="v">fechada com reputação Ruim 4 ou pior · abre quando a reputação sai daí · as outras três guaritas continuam abertas</span></div>
      <p class="sussurro">Toda barreira tem outro caminho, mais comprido. A porta aparece fechada no mapa e diz quem está nela.</p>

      <h3>Capítulos que podem não acontecer</h3>
      <div class="linha"><span class="k">Quantos</span><span class="v">4 dos 32 são condicionais</span></div>
      <div class="linha"><span class="k">O que abre</span><span class="v">uma coisa que você descobriu antes, não uma insígnia nem um nível</span></div>
      <div class="linha"><span class="k">Se não abrir</span><span class="v">a jornada segue reto e você nunca fica sabendo que existia</span></div>
      <div class="linha"><span class="k">Onde conferir</span><span class="v">"Ver a rota que você percorreu", na tela final, lista "o que não aconteceu nesta jornada"</span></div>
      <p class="sussurro">Quatro capítulos só existem pra quem passou por onde precisava passar: uma casa de portão verde em Cerulean, onze linhas num livro de guarita em Lavender, um fax que chega toda segunda em Celadon e um galpão sem placa na zona industrial de Saffron. Cada um deles nasce de uma cena de abertura específica dos capítulos 6, 7, 9 e 11 — e as aberturas são sorteadas de acordo com o seu estado. Duas jornadas seguidas podem ver capítulos diferentes.</p>

      <h3>Finais e epílogos</h3>
      <div class="linha"><span class="k">Final</span><span class="v">o que aconteceu com Kanto — sai das suas escolhas no fim</span></div>
      <div class="linha"><span class="k">Epílogo</span><span class="v">o que aconteceu com você — sai do crachá, da via e da reputação</span></div>
      <div class="linha"><span class="k">Quem desempata</span><span class="v">crachá fala mais alto que via · via fala mais alto que reputação</span></div>
      <div class="linha"><span class="k">Rodapé</span><span class="v">quem ficou pelo caminho, promessa cumprida, Pokédex, credenciais, lendário no cinto</span></div>
      <div class="linha"><span class="k">Onde a história fecha</span><span class="v">a caverna do norte é um dos nove lugares, não o único</span></div>
      ${(F => `<p class="sussurro">São ${F.total} finais e ${F.epilogos} epílogos, e os dois se combinam: a mesma cena termina diferente pra quem é Líder de Ginásio, pra quem carrega o envelope sem timbre e pra quem não virou nada. O códice guarda os dois em listas separadas.</p>
      <p class="sussurro">${F.caverna} finais estão na caverna do norte e ${F.antes} estão antes dela: ${F.historia} espalhados por ${F.capsHistoria} capítulos da história e ${F.caminhos} no terceiro capítulo de cada caminho. Os de antes da caverna não são derrota nem desistência: são escolhas escritas, que só aparecem quando o seu caminho pagou por elas, e que encerram a campanha ali com epílogo e tudo. Assinar um contrato, sentar numa cadeira vazia, assumir um ginásio, voltar pra casa e não sair mais — cada um desses é um fim de verdade, e o jogo não avisa antes qual escolha é qual.</p>`)(contarFinais())}
      <h3>Depois do fim</h3>
      <div class="linha"><span class="k">Continuar</span><span class="v">todo final tem "Continuar pela estrada": a história fecha (não tem mais capítulo nem chamado no mapa) e você volta pro mapa com o time, a mochila e o dinheiro · o final fica no códice do mesmo jeito</span></div>
      <div class="linha"><span class="k">O que o final deixa</span><span class="v">a tela do fim diz a sua situação, onde você recomeça e o que fechou pra você · as portas fechadas ficam na tela, com o motivo</span></div>
      <div class="linha"><span class="k">Procurado</span><span class="v">a Patrulha tem ordem de detenção no seu nome e vigia a sua rua: a sua casa fecha até a ordem fechar · quem chega ao fim com ordem de detenção (lendário preso na frente de testemunha, mandado aberto) sai do fim procurado, seja qual for o final, menos nos que resolvem isso</span></div>
      <div class="linha"><span class="k">A custódia do fim</span><span class="v">na estrada a Patrulha te para como em qualquer detenção · quem saiu do fim procurado e se entrega fica ${porExtenso(DIAS_DE_CUSTODIA_DO_FIM)} dias na custódia, com ${fmtDin(MULTA_PATRULHA * 2)} ₽ de multa (dez dias e metade, devolvendo antes o lendário preso) · cumprida, a ordem fecha e a casa abre</span></div>
      <div class="linha"><span class="k">Lendário preso</span><span class="v">sem virada de capítulo, o que ele pesava a cada capítulo passa a pesar a cada ${DIAS_DO_TICK_DEPOIS} dias</span></div>
      <div class="linha"><span class="k">Quem você enganou</span><span class="v">sabe onde fica a sua casa: ela fecha</span></div>
      <div class="linha"><span class="k">Parou de competir</span><span class="v">ginásio, ala da Elite, arena e Conferência fecham, e você recomeça em casa</span></div>
      <div class="linha"><span class="k">Licença suspensa</span><span class="v">até ela voltar, o Centro cobra como de quem não tem licença, o balcão não emite outra e a Liga não te inscreve · ela volta sozinha no dia</span></div>
      <div class="linha"><span class="k">Lugar fechado</span><span class="v">quem disse que não volta a um lugar não volta: a passagem pra ele fica trancada</span></div>
      <div class="linha"><span class="k">Cargo</span><span class="v">o que você virou aparece na Ficha · o ginásio que é seu não se desafia: é a sua quadra, e é você quem defende ele (O seu ginásio e a sua porta) · posto que esperava um capítulo da história abre depois do fim (ela já passou dele), e o resto do que ele pede continua valendo</span></div>

      <h3>Ilhas Sevii</h3>
      <div class="linha"><span class="k">Quem vai</span><span class="v">depois do fim, com o título de Campeão: o Blue, em Pallet, entrega a passagem · quem parou de competir no final não vai, e com a licença suspensa, só depois que ela volta · são seis capítulos à parte, que não mudam o final que você já viu nem dependem dele</span></div>
      <div class="linha"><span class="k">A travessia</span><span class="v">a primeira é a do S.S. Anne, no capítulo · depois, a balsa vai de ilha em ilha pelo caminho, e o cais de Vermilion e da vila de cada ilha tem a balsa direta, pra qualquer cais aberto, num período e sem pagar · a Um e a Dois abrem na chegada, a Três depois do capítulo da Maré, a Quatro e a Cinco depois do dos Faróis, a Seis e a Sete depois do armazém · a balsa fechada diz por quê · depois do torneio, as sete ilhas ficam abertas pra sempre</span></div>
      <div class="linha"><span class="k">O mapa</span><span class="v">as ilhas são a outra página do mapa desenhado, com a aba Kanto / Ilhas Sevii · voar leva a qualquer cidade já pisada, das ilhas ou de Kanto, por cima do mar também, no mesmo período de um voo comum</span></div>
      <div class="linha"><span class="k">O mato</span><span class="v">Kanto e Johto misturados · os Pokémon de Johto que andam soltos vivem só aqui · nível de 60 a 68, pelo lugar</span></div>
      <div class="linha"><span class="k">A lei</span><span class="v">a Patrulha de Kanto não atravessa o mar: nas ilhas ninguém te para por ordem de Kanto · quem cuida das ilhas é a Guarda, um sargento só</span></div>
      <div class="linha"><span class="k">As lutas da história</span><span class="v">o nível acompanha a média dos seus três mais fortes, nunca abaixo de 58 · quem é de gangue vem um pouco abaixo dela · o que a gangue levou e não voltou fica fora do time do dono no torneio</span></div>
      <div class="linha"><span class="k">Torneio das Ilhas</span><span class="v">a mesma chave de dezesseis do Torneio Aberto, sorteada na inscrição: oitavas, quartas, semifinal e final · gente de Johto, de Hoenn e das ilhas, cada um com o time dele · na história, a primeira chave é sem inscrição · depois do arco, todo domingo, com a hora da arena (inscrição de manhã até as seis, chaveamento à uma), por ${fmtDin(INSCRICAO_COPA)} ₽</span></div>
      <div class="linha"><span class="k">A folha de inscrição</span><span class="v">até ${INSCRITOS_NA_COPA} Pokémon, do cinto e do PC · os ${TIME_NA_COPA} primeiros lutam e os outros ficam no banco · toda luta é ${TIME_NA_COPA} contra ${TIME_NA_COPA} · antes de cada luta, um do banco pode entrar no lugar de um dos ${TIME_NA_COPA} (uma troca por luta, que se desfaz até você entrar na arena) · os vinte minutos de cura entre uma luta e outra curam a folha inteira · no fim da tarde, cada um volta pro lugar de onde saiu, no cinto ou no PC</span></div>
      <div class="linha"><span class="k">Nível do torneio</span><span class="v">acompanha o seu Pokémon mais forte da folha: o ás deles vem ${SUBIDA_COPA.map((x, i) => `${x > 0 ? x + ' acima' : x === 0 ? 'no mesmo nível' : -x + ' abaixo'} ${['nas oitavas', 'nas quartas', 'na semifinal', 'na final'][i]}`).join(', ')}, com o acerto de cada um (até 8 pra cima ou pra baixo), e o resto do time um pouco abaixo do ás · o time de cada um é a ficha inteira · erra a escolha do golpe ${ERRO_IA_COPA.map((x, i) => `${x}% ${['nas oitavas', 'nas quartas', 'na semifinal', 'na final'][i]}`).join(', ')} · a final é com tudo: só nela eles seguram o item da ficha e gastam Vontade com a chance cheia</span></div>
      <div class="linha"><span class="k">Prêmio do torneio</span><span class="v">${PREMIO_COPA.map(r => fmtDin(r.dinheiro)).join(', ')} ₽, com itens · perdendo, 20% do prêmio da rodada · a reputação da semifinal e da final vem só na primeira vez · o primeiro título vem com o Troféu das Ilhas, e a primeira final, com o que mais as ilhas tiverem pra te dar</span></div>
      <div class="linha"><span class="k">Depois do arco</span><span class="v">quem veio de Johto e de Hoenn fica ${porExtenso(ESTADIA_DO_ELENCO)} dias depois da final, e na pousada da arena cada um senta com você uma vez por dia e conta mais a cada noite, em três conversas · a sua rival das ilhas, se você tiver uma, fica no cais da Ilha Um, uma vez por semana</span></div>
      <div class="linha"><span class="k">Quem vai embora</span><span class="v">no fim dessa semana o S.S. Anne passa na Ilha Um e leva quem veio de longe · quem te conhece e não tem nada contra você deixa o número no PokéNav, no cais ou, se você não foi, num envelope no balcão da pousada · quem nunca falou com você embarca sem saber quem você é · o que cada um sabe de você vai junto</span></div>
      <div class="linha"><span class="k">A diária da pousada</span><span class="v">depois do arco, uma noite na pousada da arena custa ${fmtDin(DIARIA_DA_POUSADA)} ₽ · acorda às sete, com o time curado e comido e o seu HP e a sua Vontade cheios · a terma dá +${MORAL_DA_DIARIA} de moral a cada um · uma noite por dia</span></div>
      <div class="linha"><span class="k">O domingo depois</span><span class="v">com o elenco fora, a chave é de quem atravessa de Kanto na balsa, do Magnus e da sua rival das ilhas, se ela estiver livre · quem vem de Kanto traz o time dele, não uma ficha montada, e por isso o ás vem ${AJUSTE_VIAJANTE} níveis acima da conta de cada rodada · a folha, o erro e o prêmio são os mesmos</span></div>

      <h3>O que o crachá muda na história</h3>
      <div class="linha"><span class="k">Opção que só existe com posto</span><span class="v">cais de Vermilion · recepção da Silph · cerca de Fuchsia</span></div>
      <div class="linha"><span class="k">Como o lugar te recebe</span><span class="v">uma linha no alto da tela, que muda com reputação e crachá</span></div>
      <p class="sussurro">Com credencial na mão dá pra entrar pela porta da frente onde antes só dava pra pular a cerca — e o que você acha entrando pela frente não é o mesmo que você acha pulando.</p>

      <h3>Onde o dinheiro vira outra coisa</h3>
      <div class="linha"><span class="k">Doação</span><span class="v">aparece na cidade quando existe uma causa que você conhece</span></div>
      <div class="linha"><span class="k">O que rende</span><span class="v">reputação notória — nada material, nunca</span></div>
      <div class="linha"><span class="k">Uma vez cada</span><span class="v">causa paga não volta a pedir</span></div>
      <p class="sussurro">As causas são pontas soltas que a história deixou e que você só vê depois de ter passado por elas. Quem nunca ouviu falar do museu de Pewter não sabe que tem uma lona no telhado desde noventa e quatro.</p>

      <h3>Cargos</h3>
      <div class="linha"><span class="k">O que dá</span><span class="v">renda por capítulo · desconto de loja · Centro sem custo · passagem · status</span></div>
      <div class="linha"><span class="k">Salário</span><span class="v">o maior entre os seus postos, não a soma</span></div>
      <div class="linha"><span class="k">Onde se assume</span><span class="v">no lugar de cada um: licença de treinador no balcão do Centro · Auxiliar, Pesquisador e Professor no laboratório de Pallet · Guarda de rota no posto da Patrulha, em Viridian · Criador na Associação, em Cerulean · Repórter na redação, em Fuchsia · Policial na delegacia, Investigador na Auditoria e Perito na Comissão, em Saffron · Conselheiro na prefeitura de Celadon · Instrutor, Líder e Elite no Planalto · o envelope sem timbre, nos armários do Centro de Vermilion</span></div>
      <div class="linha"><span class="k">O que cada um pede</span><span class="v">a lista aparece no lugar, com ✓ no que você já tem e ✗ no que falta</span></div>
      <div class="linha"><span class="k">Policial de Kanto</span><span class="v">${this.esc('3 insígnias · reputação boa {Reconhecido|Reconhecida} ou mais · ter sido Guarda de rota · 800 ₽ por capítulo, Centro sem custo, passagem e Força +1')}</span></div>
      <p class="sussurro">Quinze postos, de licença de treinador a conselheiro regional. Cada um pede uma coisa diferente — espécies catalogadas, insígnias, reputação, o time que você leva, o que você já fez — e alguns só existem depois de muita estrada. O envelope sem timbre chega a quem a rede conhece: quem carregou carga pra ela, ou quem já tem a reputação ruim. Quem carrega o envelope sem timbre não recebe crachá da Liga, e vice-versa; e esse envelope piora a sua reputação sozinho, todo capítulo.</p>

      <h3>O seu ginásio e a sua porta</h3>
      ${(() => {
        /* os números moram em defesa.js e liga.js */
        const nv = n => n === 0 ? 'na média dos seus três mais fortes' : n < 0 ? `${-n} abaixo da média dos seus três mais fortes` : `${n} acima da média dos seus três mais fortes`;
        const L = (k, v) => `<div class="linha"><span class="k">${k}</span><span class="v">${v}</span></div>`;
        const ex = [0, 2, 4, 6].map(n => { const R = Defesa.regra('pewter', n); return `${n ? `com ${n} insígnias` : 'sem insígnia'}: ${R.tam} Pokémon até o nível ${R.nivel}`; }).join(' · ');
        return L('O ginásio', 'o posto de Líder dá o ginásio que está vago: no dado entre os oito, ou o que a história já deixou vago · cidade que ficou fechada pra você não entra no dado · o seu ginásio não se desafia: é a sua quadra, e a porta dele na cidade abre ela')
          + L('O tipo do ginásio', `você escolhe ao ficar com o ginásio, entre os que os outros sete não usam: o tipo de quem saiu fica livre, e Sombrio e Metálico só com a Pokédex Nacional · o tipo fica até você trocar de ginásio · o ginásio reabre ${REABRE_EM_DIAS} dias depois da ficha assinada`)
          + L('A batalha no ginásio', `no seu ginásio você só usa Pokémon do tipo do ginásio, do cinto ou do PC, até o número e o nível do ás que o líder de antes usaria contra as insígnias de quem desafia: o nível base do escalão de insígnias (${ESCALOES_NIVEL.map(f => f.base).join(', ')}, a partir de ${ESCALOES_NIVEL.map(f => f.min).join(', ')} insígnias), mais a dificuldade do ginásio, mais 3 por insígnia além do começo do escalão, mais o tamanho do time, mais 1 · em Pewter: ${ex} · quem batalha entra curado · sem ninguém que sirva, é desistir · nessas batalhas ninguém ganha experiência`)
          + L('A porta', 'a cadeira na Elite dá, no dado, uma das três portas cujo dono não voltou · quem sentava nela sai, e o dono dela não volta mais · na ala, a sua porta se atravessa sem luta')
          + L('Desafio', `alguém marca a cada ${ESPERA_ENTRE_DESAFIOS[0]} a ${ESPERA_ENTRE_DESAFIOS[1]} dias · a secretaria do Planalto avisa pelo PokéNav · quem marcou espera ${PRAZO_DA_DEFESA} dias · capítulo que anda no meio do prazo remarca o prazo · com o ginásio e a porta, um desafio de cada vez: o segundo espera o primeiro acabar`)
          + L('Quem desafia', `no ginásio, gente da estrada, com zero a sete insígnias, no sorteio, e o time do escalão dela, no tamanho e no nível que o líder de antes usaria: do nível base pra cima, um por Pokémon, e o ás no nível máximo, errando ${DEFESAS.lider.erroIA}% · na porta, gente do Torneio Aberto e quem você conhece da estrada, com o time e o item dele, ${DEFESAS.elite.tam} Pokémon, o ás ${nv(DEFESAS.elite.nivel)}, errando ${DEFESAS.elite.erroIA}% · os dois gastam Vontade`)
          + L('Ganhou', `${fmtDin(DEFESAS.lider.bonus)} ₽ no ginásio, ${fmtDin(DEFESAS.elite.bonus)} ₽ na porta · uma advertência a menos`)
          + L('Perdeu', 'no ginásio, a insígnia vai e a fama da quadra volta pro zero, sem advertência (no Difícil, com advertência) · na porta, uma advertência e a fama volta pro zero')
          + L('Desistiu ou faltou', 'uma advertência · faltar é a insígnia, ou a passagem, sem luta · a fama da quadra volta pro zero')
          + L('Fama da quadra', `cada defesa ganha seguida sobe um degrau, até o ${FAMA_DA_QUADRA.length - 1}º, e quem marca o desafio seguinte vem mais preparado · `
            + FAMA_DA_QUADRA.slice(1).map((F, i) => `${i + 1}º degrau: ${F.itens === 1 ? 'um Pokémon dele segura' : F.itens + ' Pokémon dele seguram'} ${ITEM_DA_FAMA}${F.tam ? (F.tam === 1 ? ' e ele traz um Pokémon a mais' : ` e ele traz ${F.tam} Pokémon a mais`) : ''}`).join(' · ')
            + ` · quem segura são os mais fortes, fora o ás, que já segura o dele · no ginásio, o Pokémon a mais vem por cima do tamanho do escalão · time que já é de seis não cresce · a lousa da quadra conta as seguidas`)
          + L('Advertências', `com ${ADVERTENCIAS_PRA_PERDER}, a Liga tira o posto: o ginásio vai pra outra pessoa, a porta volta pra quem sentava nela · assumir de novo sorteia outra vaga`)
          + L('Depois da luta', 'o time sai curado, ganhando ou perdendo · no ginásio, quem batalhou volta pro cinto ou pro PC de onde saiu');
      })()}

      <h3>A rede</h3>
      <div class="linha"><span class="k">O que é</span><span class="v">o que sobrou da Rocket; quem entra é quem carrega o envelope sem timbre</span></div>
      <div class="linha"><span class="k">Escalões</span><span class="v">${ESCALOES.map(e => this.esc(concordaJogador(e.nome))).join(' · ')}</span></div>
      ${ESCALOES.slice(1).map(e => `<div class="linha"><span class="k">${this.esc(concordaJogador(e.nome))}</span><span class="v">confiança ${e.conf} · capítulo ${e.cap} · vencer a prova · ${fmtDin(e.renda)} ₽ por capítulo · ${Math.round((1 - e.loja) * 100)}% de desconto</span></div>`).join('')}
      <div class="linha"><span class="k">Confiança</span><span class="v">o que a rede viu você fazer na história, mais o que os serviços somam · sabotagem que ela percebe tira; a que ela não percebe não conta</span></div>
      <div class="linha"><span class="k">Serviço</span><span class="v">no ponto da rede da cidade: Vermilion; Celadon desde ${this.esc(concordaJogador(ESCALOES[1].nome))}; Fuchsia desde ${this.esc(concordaJogador(ESCALOES[2].nome))} · um a cada ${SERVICO_ESPERA_DIAS} dias · cada um uma vez, do degrau dele até o seguinte · leva um período, ou o tempo que ele conta (a noite inteira na porta, a madrugada no canal, a tarde na fila) · feito direito, +1 a +3 de confiança · luta perdida no serviço, −1 e não paga</span></div>
      <div class="linha"><span class="k">Esconder o que fez</span><span class="v">teste da cena; falhou, a rede percebe</span></div>
      <div class="linha"><span class="k">Prova</span><span class="v">luta contra quem já está no degrau, no ponto dele · time de ${Object.values(PROVAS_DA_REDE).map(x => x.tam).join(', ').replace(/, (\d+)$/, ' e $1')} · nível: o maior entre o lugar + 2 e a média dos seus três mais fortes, mais ${Object.values(PROVAS_DA_REDE).map(x => x.acima).join(', ').replace(/, (\d+)$/, ' e $1')} — o mais forte nesse nível, o resto até 3 abaixo · erra ${ERRO_IA_VETERANO}% e gasta Vontade · paga classe × nível × ${PAGA_PROVA} · perdeu, volta a valer em ${PROVA_ESPERA_DIAS} dia</span></div>
      <div class="linha"><span class="k">Subir</span><span class="v">reputação ruim +1 · um item do degrau na mochila · o nome do degrau no cartão e o salário dele no lugar do anterior</span></div>
      <div class="linha"><span class="k">Luta de serviço</span><span class="v">time de 2 a 4 · nível da mesma conta, de −5 a +2</span></div>
      <div class="linha"><span class="k">Sair</span><span class="v">terminar um serviço com a confiança em ${CONFIANCA_EXPULSA} ou menos e a rede para de ligar · quem larga o envelope, por qualquer porta, não recebe outro</span></div>
      <p class="sussurro">O uniforme também pode chegar sem prova, quando quem oferece é a própria voz. Acima do último degrau não tem escalão: tem a mesa de cima, e ela não se ganha em luta marcada.</p>

      <h3>Estrada e tempo</h3>
      <div class="linha"><span class="k">Viagem entre capítulos</span><span class="v">um dia por trecho do caminho real</span></div>
      <div class="linha"><span class="k">O que passa</span><span class="v">quatro horas por trecho · cada lugar do trajeto fica visitado</span></div>
      <div class="linha"><span class="k">Centro Pokémon</span><span class="v">de graça com licença · sem licença, 300 ₽ + 250 por ferido · sem o dinheiro e com o time todo caído, ela fica com o que você tem · a licença sai no cadastro, em qualquer Centro</span></div>
      <div class="linha"><span class="k">Mapa</span><span class="v">com o Mapa de Kanto, no bolso de Itens-chave da mochila, ou na parede de qualquer Centro Pokémon · Kanto inteira, toda cidade e toda rota com nome · lugar que não está em mapa nenhum só aparece depois que você descobre</span></div>
      <div class="linha"><span class="k">Tocar num lugar</span><span class="v">mostra o que ele é, com o que liga, se tem Centro e se você já foi · loja e ginásio só aparecem depois que você acha andando · vizinho: botão de ir · cidade longe onde você já pisou: botão de voar, se der</span></div>
      <div class="linha"><span class="k">Voar pelo mapa</span><span class="v">com um Voador de grande porte que voe de verdade · até qualquer cidade onde você já pisou · um período do dia</span></div>
      <p class="sussurro">Entre um capítulo e outro não existe teleporte: você atravessa cada rota e cada cidade entre onde estava e onde vai, e o relógio corre por isso. Voar pelo mapa só vale andando pelo mundo, entre cidades que você já conhece. Cidades e rotas têm situações acontecendo por conta própria, independentes do capítulo — quem passa sem olhar não vê.</p>

      <h3>Trocas</h3>
      <div class="linha"><span class="k">Onde</span><span class="v">algumas cidades e algumas rotas · nunca em todas</span></div>
      <div class="linha"><span class="k">O que vale</span><span class="v">o que o outro pede · troca feita não desfaz</span></div>
      <div class="linha"><span class="k">Evolução por troca</span><span class="v">chega já evoluído na sua mão</span></div>
      <div class="linha"><span class="k">Link Cable</span><span class="v">usado como pedra, faz a viagem de uma troca sem ninguém do outro lado, e quem só evolui trocando evolui ali · quem evolui trocado segurando um item só evolui segurando o mesmo item, e o item vai junto e não volta · os de Johto, só com a Pokédex Nacional · gasta no uso · ${fmtDin(PRECO_BASE['Link Cable'])} ₽ de tabela, na Grande Loja de Celadon e na Silph de Saffron</span></div>
      <p class="sussurro">Quem só evolui trocando evolui no ato da troca: o Machoke que sai da mão do outro chega como Machamp na sua. O que chega entra na Pokédex na hora.</p>

      <h3>Creche e ovos</h3>
      <div class="linha"><span class="k">Onde</span><span class="v">na Rota 5, numa casa de quintal cercado · cuida de até 2 Pokémon do seu cinto, e pelo menos 1 fica com você</span></div>
      <div class="linha"><span class="k">Quem dá ovo</span><span class="v">dois da mesma linha de evolução, macho e fêmea · ou qualquer um com Ditto · quem não tem sexo, só com Ditto · bebê e lendário não dão · Nidoran macho e fêmea são uma família só</span></div>
      <div class="linha"><span class="k">Quando</span><span class="v">1d6 por dia que os dois passam juntos: mesma espécie 3+, mesma linha 4+, com Ditto 5+ · o ovo espera no quintal, um de cada vez, e a senhora entrega quando você passa</span></div>
      <div class="linha"><span class="k">O ovo</span><span class="v">vai pra mochila e choca 72 horas do relógio depois, na primeira tela de mapa · quem nasce sai no nível 5, com moral 80, e é a primeira forma da linha</span></div>
      <div class="linha"><span class="k">Bebês de Johto</span><span class="v">com a Pokédex Nacional, a linha que tem bebê dá o bebê · Pichu, Cleffa, Igglybuff, Tyrogue, Smoochum, Elekid e Magby só saem de ovo · o Togepi também, e o primeiro vem de um ovo sem dono que o casal guarda e entrega uma vez, a quem chega com a Pokédex Nacional</span></div>
      <div class="linha"><span class="k">Diária</span><span class="v">100 ₽ por dia, cobrada quando você busca · sem o bastante, eles ficam com o que você tem · volta curado</span></div>
      <p class="sussurro">Na creche ninguém treina e ninguém sobe de nível. Ela não come da sua Ração: quem cuida é o casal.</p>

      <h3>Item segurado</h3>
      <div class="linha"><span class="k">Quantos</span><span class="v">1 por Pokémon</span></div>
      <div class="linha"><span class="k">Onde</span><span class="v">Time → o Pokémon → equipar · ou Mochila, bolso de Itens → equipar</span></div>
      <div class="linha"><span class="k">Quais</span><span class="v">os dos jogos, com o nome e o ícone deles · o Quick Claw e o Eviolite fazem o que o livro manda; os outros o livro não tem, e o efeito é o dos jogos traduzido pra parada de dados</span></div>
      <div class="linha"><span class="k">Leftovers</span><span class="v">+1 de HP no fim de cada turno, até ${Math.round(REGEN_TETO * 100) === 50 ? 'metade' : Math.round(REGEN_TETO * 100) + '%'} do HP máximo na luta: a sobra acaba</span></div>
      <div class="linha"><span class="k">Focus Band</span><span class="v">uma vez por combate, fica com 1 de HP em vez de cair de um golpe só</span></div>
      <div class="linha"><span class="k">Muscle Band</span><span class="v">+1 dado de dano em golpe físico</span></div>
      <div class="linha"><span class="k">Wise Glasses</span><span class="v">+1 dado de dano em golpe especial</span></div>
      <div class="linha"><span class="k">Eviolite</span><span class="v">+1 de Vitalidade e de Instinto contra dano · só em quem ainda evolui, por nível, pedra, troca ou amizade</span></div>
      <div class="linha"><span class="k">Quick Claw</span><span class="v">+2 na iniciativa</span></div>
      <div class="linha"><span class="k">Soothe Bell</span><span class="v">+3 de moral no fim de cada vitória, pra quem termina de pé</span></div>
      <div class="linha"><span class="k">Amulet Coin</span><span class="v">+50% de dinheiro em vitória contra treinador, se quem segura termina a luta em campo</span></div>
      <div class="linha"><span class="k">Exp. Share</span><span class="v">quem segura divide metade da experiência de cada nocaute, mesmo sem entrar na luta</span></div>
      <div class="linha"><span class="k">King's Rock</span><span class="v">golpe de dano que acerta rola 1 dado de chance (o 6 pega) de fazer o outro se encolher, se o golpe já não faz isso</span></div>
      <div class="linha"><span class="k">Metal Coat</span><span class="v">+1 dado de dano em golpe Metálico</span></div>
      <div class="linha"><span class="k">Dragon Scale</span><span class="v">+1 dado de dano em golpe de Dragão</span></div>
      <div class="linha"><span class="k">Up-Grade</span><span class="v">nada na luta</span></div>
      <div class="linha"><span class="k">Esses quatro</span><span class="v">são os que vão segurados na troca que evolui (ver Trocas) · só aparecem na loja com a Pokédex Nacional</span></div>
      <p class="sussurro">Trocar devolve o anterior à mochila. O efeito de cada um também está na ficha técnica do item, em letra de máquina.</p>

      <h3>Dados</h3>
      <p class="sussurro">Toda rolagem do combate aparece na tela como dado de verdade, com o motivo embaixo. Dá pra clicar em qualquer um pra ver ele girar de novo — o resultado não muda, já está registrado. A bandeja embaixo é só pra girar por girar: não afeta nada.</p>

      <h3>Salvar e carregar</h3>
      <div class="linha"><span class="k">No navegador</span><span class="v">sozinho, a cada passo, por cima do anterior · não tem botão e não tem volta</span></div>
      <div class="linha"><span class="k">Jornadas</span><span class="v">três por navegador, cada uma no seu lugar · a aba no alto do cartão da abertura escolhe qual o Continuar abre, e o navegador lembra a última · Nova jornada e a tela de fim só apagam a do lugar escolhido</span></div>
      <div class="linha"><span class="k">Salvar</span><span class="v">no alto da tela e nos Ajustes · baixa a jornada inteira num arquivo .json: ficha, time, PC, cemitério, mochila, Pokédex, PokéNav, relógio, quem você conhece e a luta, se você estiver numa · e o códice de finais junto</span></div>
      <div class="linha"><span class="k">Carregar jogo</span><span class="v">na abertura · escolhe o arquivo, arrasta ele pra tela ou cola o texto · mostra de quem é a jornada e pergunta em qual dos três lugares ela entra (o vazio vem marcado)</span></div>
      <div class="linha"><span class="k">O que sai</span><span class="v">a jornada que estava no lugar escolhido, se tinha uma · o arquivo entra no lugar dela, e as outras duas ficam</span></div>
      <div class="linha"><span class="k">Tamanho da letra</span><span class="v">nos Ajustes · Pequena, Normal, Grande ou Maior · cresce a história, as falas, as opções e os avisos; o alto da tela, a luta e as fichas ficam do tamanho delas · fica neste navegador, valendo pras três jornadas</span></div>
      <div class="linha"><span class="k">Códice de finais</span><span class="v">não sai: os finais do arquivo somam com os do navegador, e nenhum some</span></div>
      <div class="linha"><span class="k">Arquivo antigo</span><span class="v">passa pelas mesmas conversões de quem recarrega a página</span></div>
      <div class="linha"><span class="k">Arquivo recusado</span><span class="v">JSON quebrado · sem treinador, time ou mochila · Pokémon danificado · código no meio do texto · feito numa versão mais nova do jogo</span></div>
      <p class="sussurro">O arquivo é uma cópia do momento em que foi baixado. Carregar ele volta a jornada inteira àquele momento: o que veio depois — a insígnia, a escolha, a morte — não estava no arquivo.</p>`, false, 'regras');
  }
};

/* Teclas 1 a 9 escolhem a opção com o mesmo número, como o menu dos
   jogos. A tela inteira conta junto (na cidade, "O que fazer" e "Para
   onde ir" seguem a mesma numeração), e o número que aparece no botão
   é o da tecla: quem passa do nono fica com o marcador sem número.
   Não age com modal aberto nem enquanto se escreve. */
const Teclas = {
  opcoes(){
    const app = document.getElementById('app');
    return app ? [...app.querySelectorAll('.escolhas > .escolha')].filter(b => !b.disabled) : [];
  },
  numerar(){
    this.opcoes().forEach((b, i) => {
      const t = i < 9 ? String(i + 1) : '';
      if ((b.dataset.tecla || '') !== t){ if (t) b.dataset.tecla = t; else delete b.dataset.tecla; }
    });
  },
  ligar(){
    const app = document.getElementById('app');
    if (!app || this._obs || typeof MutationObserver === 'undefined') return;
    let pendente = false;
    this._obs = new MutationObserver(() => {
      if (pendente) return;
      pendente = true;
      requestAnimationFrame(() => { pendente = false; this.numerar(); });
    });
    this._obs.observe(app, {childList:true, subtree:true});
    this.numerar();
  }
};
if (typeof document !== 'undefined' && document.readyState && document.readyState !== 'loading') Teclas.ligar();
else document.addEventListener('DOMContentLoaded', () => Teclas.ligar());
document.addEventListener('keydown', ev => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || !/^[1-9]$/.test(ev.key)) return;
  const alvo = ev.target;
  if (alvo && (/^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName) || alvo.isContentEditable)) return;
  if (document.getElementById('modal')) return;
  const b = Teclas.opcoes().find(x => x.dataset.tecla === ev.key);
  if (b && b.offsetParent){ ev.preventDefault(); b.focus({preventScroll:true}); b.click(); }
});
