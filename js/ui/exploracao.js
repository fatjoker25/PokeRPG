/* ============================================================
   EXPLORAÇÃO — a tela onde você decide o que fazer e pra onde ir
   ============================================================ */
/* Treino custa comida e corpo: cada dia de treino gasta uma Ração (o
   time come no fim), e entre um treino e outro tem que passar tempo de
   verdade — dormir no acampamento pula a noite do jogo, não o cansaço. */
const TREINO_RACAO = 1;
const TREINO_ESPERA_MIN = 6;      // minutos reais entre dois treinos
const ACAMPAR_RACAO = 1;

const Exploracao = {

  tela(avisos){
    /* a viagem de ônibus do fim do capítulo 1 aparece na primeira tela
       de mapa, mesmo que o rival tenha aparecido antes dela */
    if (!avisos && typeof Jogo !== 'undefined' && Jogo.avisoOnibus){ avisos = Jogo.avisoOnibus; Jogo.avisoOnibus = null; }
    if (typeof Jogo !== 'undefined' && Jogo.tocarAdiada) Jogo.tocarAdiada();
    /* o aniversário chega na primeira tela de mapa do dia */
    if (typeof Aniversario !== 'undefined' && Aniversario.pendente()) return Aniversario.festejar();
    /* o ovo da mochila choca quando dá a hora, na primeira tela de mapa */
    const nasceu = typeof Creche !== 'undefined' ? Creche.nascer() : null;
    if (nasceu) avisos = (avisos || []).concat(nasceu);
    /* o pedido que passou do prazo fecha, e a pessoa manda mensagem (pedidos.js) */
    if (typeof Pedidos !== 'undefined') Pedidos.conferir();
    /* o desafio marcado no seu ginásio ou na sua porta, e o prazo que passou (defesa.js) */
    if (typeof Defesa !== 'undefined') Defesa.conferir();
    /* o ginásio é seu e a ficha do ginásio está em branco: só sai escolhendo o tipo */
    if (typeof Defesa !== 'undefined' && Defesa.precisaTipo()) return Defesa.telaTipo(null, avisos);
    /* a intuição avisa quando chega a hora, sem dizer qual é a hora */
    const intu = typeof Intuicao !== 'undefined' ? Intuicao.talvez() : null;
    if (intu) avisos = (avisos || []).concat([intu]);
    /* depois do fim: a licença suspensa volta no dia dela (depois.js) */
    const licenca = typeof Depois !== 'undefined' ? Depois.conferir() : [];
    if (licenca.length) avisos = (avisos || []).concat(licenca);
    /* o Mewtwo que te olhava o bastante pra te aceitar: a moral aparece */
    const aceitou = typeof Mewtwo !== 'undefined' ? Mewtwo.conferir() : [];
    if (aceitou.length) avisos = (avisos || []).concat(aceitou);
    Estado.dados.modo = 'mundo';
    UI.limpar();
    UI.add(UI.topo());
    const L = Mundo.atual();
    const d = Estado.dados;
    const arco = Historia.arcoAqui();
    const travaArco = arco ? travaDoCapitulo(arco.num) : null;

    /* Lugar e ação não são a mesma coisa e não merecem o mesmo botão:
       lugar é porta que você abre (na cor da casa), ação é tempo que
       você gasta (linha de menu, com o custo numa etiqueta). */
    const todos = afazeresDoLocal();
    const cor = ic => { const c = corDoIcone(ic); return c ? ` style="--ac:${c}"` : ''; };
    const portas = todos.filter(a => a.lugar);
    const lugares = portas.map(a => {
      const ic = iconeDoAfazer(a);
      /* "Rodoviária — ônibus pra Viridian": o nome na placa, o resto embaixo */
      const [nome, mais] = String(a.titulo).split(' — ');
      /* porta que o final fechou (depois.js): fica na tela, fechada, com o motivo */
      if (a.fechada) return `<button class="porta fechada"${cor(ic)} disabled>
        ${svgIcone('trancado', 'porta-icone')}<span class="porta-nome">${UI.esc(nome)}<small class="porta-trava">${UI.esc(a.fechada)}</small></span></button>`;
      return `<button class="porta"${cor(ic)} onclick="Exploracao.fazer('${a.id}')">
        ${svgIcone(ic, 'porta-icone')}<span class="porta-nome">${UI.esc(nome)}${mais ? `<small>${UI.esc(mais)}</small>` : ''}</span></button>`;
    }).join('');
    /* as portas enchem a linha: três numa, quatro em duas de duas */
    const colunas = portas.length <= 3 ? Math.max(1, portas.length) : portas.length === 4 ? 2 : 3;
    /* as tarefas (tarefas.js): quem pede (depois de topar com a pessoa), o
       passo de fora e a volta, cada uma com o rosto de quem pediu numa moeda e a marca */
    const tarefas = todos.filter(a => a.tarefa).map(a => {
      const moeda = Tarefas.moeda(a.rosto, a.tarefa, null, a.quadro);
      if (a.fechada) return `<button class="escolha menu com-icone tarefa espera" disabled>
        ${moeda}<span class="esc-rot">${UI.esc(a.titulo)}<span class="esc-trava">${UI.esc(a.fechada)}</span></span></button>`;
      return `<button class="escolha menu com-icone tarefa ${UI.esc(a.tarefa)}" onclick="Exploracao.fazer('${a.id}')">
        ${moeda}<span class="esc-rot">${UI.esc(a.titulo)}${a.sub ? `<small class="esc-det">${UI.esc(a.sub)}</small>` : ''}</span></button>`;
    }).join('');
    const afazeres = todos.filter(a => !a.lugar && !a.tarefa).map(a => {
      const ic = iconeDoAfazer(a);
      const [rot, custo] = String(a.titulo).split(' — ');
      if (a.fechada) return `<button class="escolha menu com-icone"${cor(ic)} disabled>
        ${svgIcone('trancado')}<span class="esc-rot">${UI.esc(rot)}<span class="esc-trava">${UI.esc(a.fechada)}</span></span></button>`;
      return `<button class="escolha menu com-icone"${cor(ic)} onclick="Exploracao.fazer('${a.id}')">
        ${svgIcone(ic)}<span class="esc-rot">${UI.esc(rot)}</span>${
          custo ? `<span class="esc-custo">${/Ração/.test(custo) ? svgIcone('tigela') : ''}${UI.esc(custo)}</span>` : ''}</button>`;
    }).join('');

    const vizinhos = Mundo.vizinhos().map(id => {
      const v = LOCAIS[id];
      const conhecido = Mundo.visitado(id);
      /* passagem que cobra insígnia aparece fechada, dizendo o que falta */
      const trava = travaDaPassagem(Mundo.id(), id);
      const rumo = this.rumo(Mundo.id(), id);
      const seta = trava ? svgIcone('trancado') : svgIcone('seta', null, rumo ? `rotate:${rumo.graus}deg` : '');
      return `<button class="escolha menu caminho com-icone" ${trava ? 'disabled' : `onclick="Exploracao.viajar('${id}')"`}>
        ${seta}<span class="esc-rot"><small>${conhecido ? 'Ir para' : 'Seguir o caminho'}${rumo ? ' · ' + rumo.nome : ''}</small><b>${UI.esc(v.nome)}</b>${
          trava ? `<span class="esc-trava">${UI.esc(textoTrava(trava))}</span>` : ''}</span></button>`;
    }).join('');

    UI.add(`<div class="painel">
      <div class="cap-cabecalho">
        <div class="num" data-relogio="placa">${UI.esc(Relogio.cabecalho())}</div>
        <div class="tit">${UI.esc(L.nome)}</div>
        <div class="loc">${UI.esc(L.tipo === 'cidade' ? (L.porte||'cidade') : (L.tipo==='rota'?'rota':'lugar'))}${
          L.tipo !== 'cidade' && L.nivel ? ' · posto ' + UI.esc(nomePosto(L.nivel)) : ''}</div>
      </div>
      <div class="narrativa descricao-lugar">${(L.desc||[]).map(t=>`<p>${UI.esc(txt(t))}</p>`).join('')}${
        (() => { const r = (typeof comoOlugarTeRecebe === 'function') ? comoOlugarTeRecebe() : null;
                 return r ? `<p class="recepcao">${UI.esc(r)}</p>` : ''; })()}</div>
      <div id="avisos" class="avisos"></div>
      ${typeof Recados !== 'undefined' ? Recados.htmlDaNotificacao() : ''}

      ${arco ? `<h3 class="sec sec-aqui">Aqui</h3>
        <div id="escolhas" class="escolhas">
          <button class="escolha chamado com-icone" ${travaArco ? 'disabled' : 'onclick="Exploracao.entrarNoArco()"'}>
            ${svgIcone(travaArco ? 'trancado' : 'exclama')}<span class="esc-rot"><small>${UI.esc(typeof numeroDoCapitulo === 'function' ? numeroDoCapitulo(arco.cap) : 'Capítulo ' + arco.num)}</small>${
              UI.esc(arco.chamada)}${travaArco ? `<span class="esc-trava">${UI.esc(textoTrava(travaArco))}</span>` : ''}</span></button>
        </div>` : ''}

      ${lugares ? `<h3 class="sec sec-portas">Onde entrar</h3>
        <div class="portas" style="--cols:${colunas}">${lugares}</div>` : ''}

      ${tarefas ? `<h3 class="sec sec-tarefas">Tarefas</h3>
        <div class="escolhas">${tarefas}</div>` : ''}

      <h3 class="sec sec-fazer">O que fazer</h3>
      <div class="escolhas">${afazeres}</div>

      <h3 class="sec sec-ir com-mapa">Para onde ir
        ${!Estado.contaItem('Mapa de Kanto') && this.temCentro(L)
          ? `<button class="btn mini abre-mapa" onclick="Exploracao.mapa('parede')">${imgItem('Mapa de Kanto')}Mapa do Centro</button>` : ''}</h3>
      <div class="escolhas">${vizinhos}</div>
    </div>`);

    if (avisos && avisos.length) UI.avisos(avisos);
    UI.rolarTopo();
    UI.talvezApelido();
  },

  /* ---------- o mapa da região ----------
     Desenhado, não fotografado: o town-map.png do roteiro é o ícone
     30×30 do item, não um mapa. As posições seguem o Town Map de
     FireRed/LeafGreen, numa grade de quadras (MAPA_GRADE): Pallet no
     sudoeste, a Rota 22/23 subindo pro Planalto no extremo oeste, o
     Monte da Lua entre Pewter e Cerulean, a Rota 10 descendo pelo leste
     até Lavender, Fuchsia na costa sul e as ilhas no mar de baixo. A
     estrada anda reta e dobra em ângulo, como no mapa dos jogos. */
  MAPA_GRADE: {
    planalto:[1.5,1.4], caminho_vitoria:[1.5,4], rota23:[1.5,6.8], rota22:[2.8,9],
    viridian:[4.5,9], rota1:[4.5,11], pallet:[4.5,13], rota21:[4.5,14.6], cinnabar:[4.5,16.1],
    rota2:[4.5,7.4], floresta:[4.5,5.8], pewter:[4.5,4],
    rota3:[6.8,4], monte_lua:[9,3], rota4:[11.4,3], cerulean:[14,3], rota24:[14,1.2],
    rota9:[17,3], norte:[19.6,1.2], usina:[20.9,4.6], tunel_rocha:[19.6,6], lavender:[19.6,7.6],
    rota5:[14,5.3], saffron:[14,7.6], rota6:[14,9.1], vermilion:[14,10.6],
    rota7:[11.4,7.6], celadon:[8.8,7.6], rota8:[16.8,7.6],
    rota11:[16.8,10.6], rota12:[19.6,10.6], rota13:[17.4,13.3], fuchsia:[12,13.3],
    rota16:[7,10.6], rota19:[12,16.1], seafoam:[8.4,16.1], ilha_sem_nome:[1.3,15]
  },
  /* As Ilhas Sevii são a outra página do mapa (sevii-mundo.js), na
     mesma grade: as três do norte (Um, Dois e Três) juntas, a Quatro e a
     Cinco no meio do mar, a Seis e a Sete no sul, como no mapa das ilhas
     de FireRed/LeafGreen. Cada vila com as áreas dela do lado. */
  MAPA_SEVII: {
    monte_brasa:[2.2,1.4], estrada_brasa:[2.2,3.7], ilha_um:[2.2,6.2],
    ilha_dois:[7.2,5.4], cabo:[9.6,3.6],
    ilha_tres:[12.4,7.2], ponte:[15,7.2], floresta_frutas:[17.8,7.2],
    gruta_gelada:[3.6,10.8], ilha_quatro:[6.4,10.8],
    ilha_cinco:[10.6,12.4], campina:[13.2,12.4],
    ilha_seis:[15.6,14.8], vale_ruinas:[18.2,14.8],
    ilha_sete:[17.8,17.2], canion:[20.6,17.2]
  },
  /* o rótulo curto das áreas das ilhas (o nome inteiro está na ficha) */
  ROTULO_SEVII: {monte_brasa:'Mt. Brasa', estrada_brasa:'Estrada', cabo:'Cabo', ponte:'Ponte', floresta_frutas:'Floresta',
    gruta_gelada:'Gruta', campina:'Campina', vale_ruinas:'Ruínas', canion:'Cânion'},
  ROTULO_MAPA_SEVII: {
    monte_brasa:[6, 2, 'start'], estrada_brasa:[6, 2, 'start'], ilha_um:[0, 13, 'middle'], ilha_dois:[0, -7.5, 'middle'],
    cabo:[6, 2, 'start'], ilha_tres:[0, 13, 'middle'], ponte:[0, -6, 'middle'], floresta_frutas:[0, 13, 'middle'],
    gruta_gelada:[0, 13, 'middle'], ilha_quatro:[0, -7.5, 'middle'], ilha_cinco:[0, -7.5, 'middle'], campina:[0, 12, 'middle'],
    ilha_seis:[-8, 2.4, 'end'], vale_ruinas:[0, -6.5, 'middle'], ilha_sete:[-8, 2.4, 'end'], canion:[-1, -6.5, 'middle']
  },
  /* a região de um lugar no mapa: as ilhas ou Kanto */
  regiaoNoMapa(id){ return (LOCAIS[id] && LOCAIS[id].regiao === 'sevii') ? 'sevii' : 'kanto'; },
  gradeDe(id){ return this.regiaoNoMapa(id) === 'sevii' ? this.MAPA_SEVII[id] : this.MAPA_GRADE[id]; },
  /* uma quadra = 12 unidades do desenho */
  _q(g){ return [g[0] * 12 + 10, g[1] * 12 + 10]; },
  /* Pra que lado fica o vizinho, no mesmo mapa que a parede do Centro
     mostra: a placa de "Para onde ir" aponta pra lá. Oito rumos, de 45
     em 45 graus; 0 é leste e o y do mapa cresce pro sul. */
  RUMOS: ['leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste', 'norte', 'nordeste'],
  rumo(de, para){
    /* de Kanto pras ilhas é o sul, das ilhas pra Kanto é o norte */
    const ra = this.regiaoNoMapa(de), rb = this.regiaoNoMapa(para);
    if (ra !== rb) return rb === 'sevii' ? {graus:90, nome:'sul'} : {graus:270, nome:'norte'};
    const a = this.gradeDe(de), b = this.gradeDe(para);
    if (!a || !b || (a[0] === b[0] && a[1] === b[1])) return null;
    const i = ((Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI / 4)) % 8) + 8) % 8;
    return {graus:i * 45, nome:this.RUMOS[i]};
  },
  get POS_MAPA(){
    if (!this._pos){ this._pos = {}; for (const [id, g] of Object.entries(this.MAPA_GRADE)) this._pos[id] = this._q(g); }
    return this._pos;
  },
  get POS_SEVII(){
    if (!this._posS){ this._posS = {}; for (const [id, g] of Object.entries(this.MAPA_SEVII)) this._posS[id] = this._q(g); }
    return this._posS;
  },
  posDe(reg){ return reg === 'sevii' ? this.POS_SEVII : this.POS_MAPA; },
  /* a estrada dobra: por padrão anda na horizontal e depois na
     vertical, saindo do primeiro da dupla; estas descem primeiro */
  DESCE_PRIMEIRO: new Set(['rota12|rota13', 'norte|rota9']),
  /* trecho de mar: tracejado, sem estrada */
  NO_MAR: new Set(['rota19', 'rota21', 'seafoam', 'cinnabar', 'ilha_sem_nome']),
  /* onde vai o nome, pra nenhum cair em cima de outro: [dx, dy, âncora]
     (padrão: cidade em cima, rota à direita) */
  ROTULO_MAPA: {
    planalto:[-6, -8, 'start'], caminho_vitoria:[-6, 10.5, 'start'], monte_lua:[0, -6, 'middle'], rota23:[5, 2, 'start'], rota22:[0, 9.5, 'middle'],
    pallet:[-8, 2.4, 'end'], rota21:[5, 2, 'start'], cinnabar:[0, 13, 'middle'], seafoam:[0, 12, 'middle'],
    floresta:[-6, 2, 'end'], rota3:[0, 9, 'middle'], rota4:[0, 9, 'middle'], rota24:[5, 2, 'start'],
    rota9:[0, -5, 'middle'], norte:[6, 2, 'start'], usina:[7, -7, 'end'], tunel_rocha:[-6, 2, 'end'],
    rota5:[-5, 2, 'end'], rota6:[-5, 2, 'end'], vermilion:[-8, 2.4, 'end'], fuchsia:[-8, 11.5, 'end'], rota7:[0, -5, 'middle'],
    rota8:[0, -5, 'middle'], rota11:[0, -5, 'middle'], rota12:[-5, -4.5, 'end'], rota13:[0, 9, 'middle'],
    rota16:[-5, 2, 'end'], rota19:[5, 2, 'start'], ilha_sem_nome:[-6, -7, 'start']
  },

  /* o chão de Kanto: costa, baía, lago, serras, mata e as ilhas */
  terrenoKanto(){
    const q = (x, y) => this._q([x, y]).join(' ');
    const terra = [[0.3,0.2],[21.8,0.2],[21.8,8.1],[21,8.6],[20.35,9.2],[20.3,12.3],[20.7,13.4],[21,14.2],[16.2,14.5],[13.4,14.4],[12.7,14.9],[11.2,14.9],[10.5,14.3],
                   [7.8,14.3],[6.2,13.9],[3.4,14],[0.3,13.6]];
    const d = 'M' + terra.map(([x, y]) => q(x, y)).join(' L') + ' Z';
    const pico = (x, y, s) => { const [px, py] = this._q([x, y]); return `<path class="mp-pico" d="M${px - 5 * s} ${py + 3 * s} L${px} ${py - 4.5 * s} L${px + 5 * s} ${py + 3 * s} Z"/><path class="mp-neve" d="M${px - 1.6 * s} ${py - 2.2 * s} L${px} ${py - 4.5 * s} L${px + 1.6 * s} ${py - 2.2 * s} Z"/>`; };
    const arvore = (x, y) => { const [px, py] = this._q([x, y]); return `<circle class="mp-arvore" cx="${px}" cy="${py}" r="2.6"/>`; };
    const serras = [[8,1.9,1],[9.4,1.6,1.2],[10.7,2,.8],[0.7,3.2,1],[2.4,3.1,.9],[3.2,1.2,.8],
                    [20.7,5.4,.8],[18.4,5,.7]].map(([x, y, s]) => pico(x, y, s)).join('');
    const mata = [[3.6,5.2],[5.4,5.2],[3.4,6.2],[5.6,6.3],[3.8,6.9],[5.2,6.9],[11,12.4],[10.4,11.6],
                  [8.2,9.3],[10.4,9.5],[3.2,11.6],[6,12.4]].map(([x, y]) => arvore(x, y)).join('');
    const [bx, by] = this._q([14.6, 11.45]), [lx, ly] = this._q([11.6, 1.5]);
    const [cx, cy] = this._q([4.5, 16.1]), [sx, sy] = this._q([8.4, 16.1]);
    const ilhaSem = this.mapaVisivel('ilha_sem_nome') ? (() => { const [ix, iy] = this._q([1.3, 15]); return `<ellipse class="mp-ilha" cx="${ix}" cy="${iy}" rx="6" ry="4"/>`; })() : '';
    return `<defs>
        <pattern id="mp-ondas" width="16" height="10" patternUnits="userSpaceOnUse">
          <path d="M1 6 q3 -3 6 0 t6 0" fill="none" stroke="rgba(255,255,255,.13)" stroke-width=".8"/>
        </pattern>
        <linearGradient id="mp-mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b8fd0"/><stop offset="1" stop-color="#2e64a8"/></linearGradient>
        <linearGradient id="mp-chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9bd27a"/><stop offset="1" stop-color="#7cbb5e"/></linearGradient>
      </defs>
      <rect width="284" height="226" fill="url(#mp-mar)"/><rect width="284" height="226" fill="url(#mp-ondas)"/>
      <path class="mp-praia" d="${d}"/><path class="mp-terra" d="${d}"/>
      <ellipse class="mp-agua" cx="${bx}" cy="${by}" rx="17" ry="7"/>
      <ellipse class="mp-agua" cx="${lx}" cy="${ly}" rx="12" ry="6"/>
      <path class="mp-rio" d="M${q(14, 3)} C${q(13.2, 2.3)} ${q(12.6, 1.8)} ${q(11.6, 1.5)}"/>
      ${serras}${mata}
      ${(() => { const [px, py] = this._q([20.3, 10.6]); return `<rect class="mp-pier" x="${px}" y="${py - 1.4}" width="12" height="2.8" rx=".6"/><rect class="mp-pier" x="${px + 9}" y="${py - 4}" width="2.8" height="8" rx=".6"/>`; })()}
      <ellipse class="mp-ilha" cx="${cx}" cy="${cy}" rx="15" ry="9"/>
      <path class="mp-pico vulcao" d="M${cx - 4} ${cy - 2} L${cx - 1} ${cy - 9} L${cx + 2} ${cy - 9} L${cx + 6} ${cy - 2} Z"/>
      <ellipse class="mp-ilha" cx="${sx - 5}" cy="${sy}" rx="6" ry="4"/><ellipse class="mp-ilha" cx="${sx + 6}" cy="${sy + 1}" rx="5" ry="3.5"/>
      ${ilhaSem}
      <g class="mp-rosa" transform="translate(262 204)"><circle r="9"/><path d="M0 -8 L2.6 0 L0 8 L-2.6 0 Z"/><text y="-11">N</text></g>`;
  },
  /* o chão das ilhas: mar aberto, sete ilhas, o vulcão da Um, o gelo da
     Quatro, a mata da Três, as pedras velhas da Seis e a arena da Sete */
  terrenoSevii(){
    const q = (x, y) => this._q([x, y]);
    const ilha = (x, y, rx, ry, cls) => { const [px, py] = q(x, y); return `<ellipse class="mp-ilha${cls ? ' ' + cls : ''}" cx="${px}" cy="${py}" rx="${rx}" ry="${ry}"/>`; };
    const [vx, vy] = q(2.2, 1.4), [ax, ay] = q(17.8, 17.2);
    const arvores = [[16.6, 6.5], [17.8, 6.3], [19, 6.7], [17.2, 8], [18.6, 8]].map(([x, y]) => { const [px, py] = q(x, y); return `<circle class="mp-arvore" cx="${px}" cy="${py}" r="2.6"/>`; }).join('');
    const pedras = [[17.6, 14.3], [18.8, 14.5], [18.2, 15.4]].map(([x, y]) => { const [px, py] = q(x, y); return `<rect class="mp-ruina" x="${px - 2}" y="${py - 2}" width="4" height="4"/>`; }).join('');
    return `<defs>
        <pattern id="mp-ondas-s" width="16" height="10" patternUnits="userSpaceOnUse">
          <path d="M1 6 q3 -3 6 0 t6 0" fill="none" stroke="rgba(255,255,255,.13)" stroke-width=".8"/>
        </pattern>
        <linearGradient id="mp-mar-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fc6"/><stop offset="1" stop-color="#235c98"/></linearGradient>
      </defs>
      <rect width="284" height="226" fill="url(#mp-mar-s)"/><rect width="284" height="226" fill="url(#mp-ondas-s)"/>
      ${ilha(2.2, 3.8, 15, 38)}
      <path class="mp-pico vulcao" d="M${vx - 7} ${vy + 4} L${vx - 2} ${vy - 7} L${vx + 2} ${vy - 7} L${vx + 7} ${vy + 4} Z"/>
      ${ilha(8.2, 4.6, 26, 14)}
      ${ilha(15, 7.2, 46, 11)}
      ${arvores}
      ${ilha(5, 10.8, 24, 10, 'gelo')}
      ${ilha(11.9, 12.4, 26, 10)}
      ${ilha(16.9, 14.8, 25, 10)}${pedras}
      ${ilha(19.2, 17.2, 25, 9)}
      <circle class="mp-arena" cx="${ax}" cy="${ay}" r="7"/>
      <g class="mp-rosa" transform="translate(262 22)"><circle r="9"/><path d="M0 -8 L2.6 0 L0 8 L-2.6 0 Z"/><text y="-11">N</text></g>`;
  },
  /* a balsa pra Vermilion sai do cais da Ilha Um pro norte, pra fora do mapa */
  saidaPraKanto(){
    if (!Mundo.conhecido('vermilion')) return '';
    const [x, y] = this._q(this.MAPA_SEVII.ilha_um);
    return `<path d="M${x} ${y} L${x + 40} ${y - 30} L${x + 40} 4" class="mp-mar-via"/>
      <text class="mp-saida" x="${x + 44}" y="12" text-anchor="start">Vermilion ↑</text>`;
  },
  /* e em Kanto, a mesma balsa sai de Vermilion pro sul */
  saidaPrasIlhas(){
    if (!Mundo.conhecido('ilha_um')) return '';
    const [x, y] = this.POS_MAPA.vermilion;
    return `<path d="M${x} ${y} L${x + 6} ${y + 14} L${x + 6} 222" class="mp-mar-via"/>
      <text class="mp-saida" x="${x + 9}" y="214" text-anchor="start">Ilhas Sevii ↓</text>`;
  },
  /* Todo Centro Pokémon tem um mapa da região na parede do saguão: quem
     não comprou o dele olha o de lá. */
  temCentro(L){ return !!(L && (L.lugares || []).includes('centro')); },

  /* O mapa é completo, como o Town Map dos jogos e o da parede do
     Centro: toda cidade e toda rota de Kanto, com nome. O que não está
     em mapa nenhum (a ilha sem nome, o norte da Rota 10, a travessia
     da Rota 21) só aparece depois que você descobre, ou quando a
     história te manda pra lá (Mundo.conhecido). Tocar num lugar
     abre a ficha dele embaixo; ir e voar são botões da ficha. */
  mapaVisivel(id, reg){
    const L = LOCAIS[id];
    reg = reg || this._regiao || 'kanto';
    return !!(L && this.regiaoNoMapa(id) === reg && this.posDe(reg)[id] && Mundo.conhecido(id));
  },

  /* o nome inteiro está na ficha; no desenho vai o que cabe */
  rotuloMapa(L, id){
    if (id && this.ROTULO_SEVII[id]) return this.ROTULO_SEVII[id];
    if (L.regiao === 'sevii') return L.nome;
    if (L.tipo !== 'rota') return L.nome.replace(/^Ilhas? /, '').replace(/^Planalto Indigo$/, 'Planalto')
      .replace(/^Usina Abandonada$/, 'Usina').replace(/^A ilha sem nome$/, 'Ilha').replace(/^Norte da Rota 10$/, 'Norte');
    const n = /^Rota (\d+)/.exec(L.nome);
    return n ? n[1] : L.nome.replace(/^Monte da /, 'Mt. ').replace(/^Túnel da Rocha$/, 'Túnel')
      .replace(/^Caminho da Vitória$/, 'C. Vitória').replace(/^Floresta de Viridian$/, 'Floresta');
  },
  /* foco: o lugar que abre escolhido (o "Ver no mapa" das Missões) */
  mapa(origem, regiao, foco){
    const aqui = Estado.dados.local;
    /* a página: a da região onde você está, ou a que a aba escolheu */
    const reg = regiao || this.regiaoNoMapa(aqui);
    this._regiao = reg; this._origem = origem;
    /* Voar, sem HM: um Voador de porte grande que voe de verdade te leva
       a qualquer cidade onde você já pisou. Sem ele, o mapa diz o que falta. */
    const voo = (typeof Campo !== 'undefined' && Campo.voar) ? Campo.voar() : {pode:false};
    this._voo = voo;
    const pos = this.posDe(reg);
    const mostra = id => this.mapaVisivel(id, reg);

    const linhas = [], feitas = new Set();
    for (const id of Object.keys(LOCAIS)){
      if (!mostra(id)) continue;
      for (const v of (LOCAIS[id].conexoes || [])){
        const k = [id, v].sort().join('|');
        if (feitas.has(k) || !mostra(v)) continue;
        feitas.add(k);
        const [a, b] = k.split('|');
        const [x1, y1] = pos[a], [x2, y2] = pos[b];
        const andada = Mundo.visitado(id) && Mundo.visitado(v);
        /* nas ilhas, de vila pra vila é balsa: mar */
        const mar = reg === 'sevii' ? (LOCAIS[a].tipo === 'cidade' && LOCAIS[b].tipo === 'cidade')
                                    : (this.NO_MAR.has(a) || this.NO_MAR.has(b));
        /* a ilha sem nome fica longe: a linha contorna pelo mar */
        const dd = (a === 'fuchsia' && b === 'ilha_sem_nome')
          ? `M${x1} ${y1} C${x1 + 2} ${y1 + 56} ${x2 + 14} ${y2 + 30} ${x2} ${y2}`
          : (x1 === x2 || y1 === y2) ? `M${x1} ${y1} L${x2} ${y2}`
          : this.DESCE_PRIMEIRO.has(k) ? `M${x1} ${y1} V${y2} H${x2}` : `M${x1} ${y1} H${x2} V${y2}`;
        linhas.push(mar ? `<path d="${dd}" class="mp-mar-via${andada ? ' andada' : ''}"/>`
          : `<path d="${dd}" class="mp-via-borda"/><path d="${dd}" class="mp-via${andada ? ' andada' : ''}"/>`);
      }
    }
    const viz = new Set(Mundo.vizinhos());
    const pontos = Object.keys(LOCAIS).filter(mostra).map(id => {
      const L = LOCAIS[id], [x, y] = pos[id];
      const pisou = Mundo.visitado(id) || id === aqui;
      const ir = viz.has(id);
      /* o voo desce em qualquer cidade já pisada, das duas páginas: por cima do mar também */
      const voa = !ir && voo.pode && pisou && L.tipo === 'cidade' && id !== aqui && !this.vooFechado(id);
      const cls = `mp-no ${L.tipo}${pisou ? '' : ' nao-pisado'}${id === aqui ? ' aqui' : ''}${ir ? ' vizinho' : ''}${voa ? ' voo' : ''}`;
      const forma = L.tipo === 'cidade' ? `<rect x="${x - 5.5}" y="${y - 4.5}" width="11" height="9" rx="1.5"/>`
                  : L.tipo === 'especial' ? `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" transform="rotate(45 ${x} ${y})"/>`
                  : `<circle cx="${x}" cy="${y}" r="3"/>`;
      const rot = this.rotuloMapa(L, id);
      const [dx, dy, ancora] = (reg === 'sevii' ? this.ROTULO_MAPA_SEVII[id] : this.ROTULO_MAPA[id]) || (L.tipo === 'rota' ? [5, 2, 'start'] : [0, -7.5, 'middle']);
      const rotulo = `<text class="${L.tipo === 'rota' ? 'mp-rota' : 'mp-nome'}" x="${x + dx}" y="${y + dy}" text-anchor="${ancora}">${UI.esc(rot)}</text>`;
      const anel = id === aqui ? `<circle class="mp-anel" cx="${x}" cy="${y}" r="9"/>` : '';
      return `<g class="${cls}" data-id="${id}" onclick="Exploracao.mapaInfo('${id}', true)"
        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();Exploracao.mapaInfo('${id}', true)}"
        role="button" tabindex="0" aria-label="${UI.esc(L.nome)}"><title>${UI.esc(L.nome)}</title>${anel}${forma}${rotulo}</g>`;
    });
    const L = Mundo.atual();
    /* o topo é o de aparelho: da mochila volta pra mochila; o da parede
       é do Centro, e volta pro balcão quando foi aberto lá */
    const barra = origem === 'mochila' ? UI.abasMochila('mapa')
      : origem === 'missoes' && typeof Missoes !== 'undefined' ? Missoes.barraDoMapa()
      : UI.barraDoCentro('Mapa da parede', 'mapa', origem === 'centro' && this.temCentro(L));
    /* a aba das duas páginas, pra quem já tem a passagem das ilhas */
    const comIlhas = Mundo.conhecido('ilha_um');
    const nomeReg = reg === 'sevii' ? 'Ilhas Sevii' : 'Kanto';
    const abas = comIlhas ? `<div class="mapa-abas" role="tablist" aria-label="Região do mapa">${['kanto', 'sevii'].map(r =>
      `<button class="mapa-aba${r === reg ? ' ativa' : ''}" role="tab" aria-selected="${r === reg}" ${r === reg ? 'disabled' : `onclick="Exploracao.mapa(Exploracao._origem, '${r}')"`}>${r === 'sevii' ? 'Ilhas Sevii' : 'Kanto'}</button>`).join('')}</div>` : '';
    UI.modal('', barra + `<div class="mapa-kanto${reg === 'sevii' ? ' sevii' : ''}">
      <div class="mapa-topo"><b>${nomeReg}</b><span>${origem === 'mochila' || origem === 'missoes'
        ? `você está ${UI.esc(emLocal(aqui))}` : `Centro Pokémon de ${UI.esc(L.nome)}`}</span></div>
      ${abas}
      <div class="mapa-palco">
        <div class="mapa-rolo"><svg viewBox="0 0 284 226" role="img" aria-label="Mapa de ${nomeReg}">
          ${reg === 'sevii' ? this.terrenoSevii() + this.saidaPraKanto() : this.terrenoKanto() + this.saidaPrasIlhas()}
          ${linhas.join('')}${pontos.join('')}
        </svg></div>
        <button class="mapa-zoom" onclick="Exploracao.mapaZoom()" aria-pressed="false">${svgIcone('aproximar')}<span>Aproximar</span></button>
      </div>
      <div class="mapa-legenda">
        <span><i class="lg cidade"></i>cidade</span><span><i class="lg rota"></i>rota</span>
        <span><i class="lg especial"></i>lugar à parte</span><span><i class="lg nao-pisado"></i>onde você nunca foi</span>
      </div>
      <div id="mapa-info" class="mapa-info" aria-live="polite"></div>
    </div>`, false, 'mapa');
    this.mapaInfo(foco && mostra(foco) ? foco : this.regiaoNoMapa(aqui) === reg ? aqui : (reg === 'sevii' ? 'ilha_um' : 'vermilion'));
  },

  /* No celular o mapa inteiro cabe em 280 px, e o nome de cada lugar
     sai com uns 6 px: tocar num ponto aproxima o mapa em 2× em volta
     dele, e a lupa volta a mostrar tudo (ou aproxima no ponto marcado).
     No computador não tem lupa (o CSS esconde) e o toque só escolhe. */
  mapaEstreito(){ return typeof matchMedia === 'function' && matchMedia('(max-width:560px)').matches; },
  mapaZoom(ligar, id){
    const palco = document.querySelector('.mapa-kanto .mapa-palco');
    if (!palco) return;
    const on = typeof ligar === 'boolean' ? ligar : !palco.classList.contains('zoom');
    palco.classList.toggle('zoom', on);
    const bt = palco.querySelector('.mapa-zoom');
    if (bt){
      bt.setAttribute('aria-pressed', String(on));
      bt.innerHTML = `${svgIcone(on ? 'afastar' : 'aproximar')}<span>${on ? 'Ver tudo' : 'Aproximar'}</span>`;
    }
    const rolo = palco.querySelector('.mapa-rolo');
    if (!rolo) return;
    if (!on){ rolo.scrollTo({left:0, top:0}); return; }
    /* centra no ponto: o tocado, o marcado ou onde você está */
    const marcado = palco.querySelector('.mp-no.sel');
    const alvo = id || (marcado && marcado.dataset.id) || Estado.dados.local;
    const g = palco.querySelector(`.mp-no[data-id="${alvo}"]`);
    if (!g) return;
    const r = g.getBoundingClientRect(), c = rolo.getBoundingClientRect();
    rolo.scrollTo({left:rolo.scrollLeft + r.left + r.width / 2 - c.left - c.width / 2,
                   top:rolo.scrollTop + r.top + r.height / 2 - c.top - c.height / 2});
  },

  /* a ficha do lugar tocado no mapa: o que é, o que liga, se você já
     foi e, quando dá, o botão de ir ou de voar */
  mapaInfo(id, tocou){
    if (tocou && this.mapaEstreito()){
      const palco = document.querySelector('.mapa-kanto .mapa-palco');
      if (palco && !palco.classList.contains('zoom')) this.mapaZoom(true, id);
    }
    const box = document.getElementById('mapa-info');
    const L = LOCAIS[id];
    if (!box || !L) return;
    document.querySelectorAll('.mapa-kanto .mp-no.sel').forEach(g => g.classList.remove('sel'));
    const g = document.querySelector(`.mapa-kanto .mp-no[data-id="${id}"]`);
    if (g) g.classList.add('sel');

    const aqui = Estado.dados.local;
    const pisou = Mundo.visitado(id) || id === aqui;
    const voo = this._voo || {pode:false};
    const ir = Mundo.vizinhos().includes(id);
    const outraRegiao = this.regiaoNoMapa(aqui) !== this.regiaoNoMapa(id);
    const fechado = L.tipo === 'cidade' && pisou && id !== aqui && !ir ? this.vooFechado(id) : null;
    const voa = !ir && voo.pode && pisou && L.tipo === 'cidade' && id !== aqui && !fechado;
    const tipo = L.tipo === 'cidade' ? (L.porte || 'cidade') : L.tipo === 'rota' ? 'rota' : 'lugar à parte';
    const liga = (L.conexoes || []).filter(v => Mundo.conhecido(v) && (this.POS_MAPA[v] || this.POS_SEVII[v])).map(v => LOCAIS[v].nome);
    /* o que o mapa de parede diria: o Centro tem placa. Loja e ginásio
       não têm — só aparecem aqui depois que você acha andando. */
    const tem = [];
    if ((L.lugares || []).includes('centro')) tem.push('Centro Pokémon');
    if ((L.lugares || []).includes('loja') && (L.tipo !== 'cidade' || Mundo.descobriu('loja_' + id))) tem.push('loja');
    if (Mundo.descobriu('ginasio_' + id)) tem.push('ginásio');
    const desc = pisou && L.desc && L.desc.length ? txt(L.desc[0]) : null;
    /* O que dá pra fazer daqui, no idioma do lugar: o vizinho é a placa de
       estrada (seta pro rumo dele, "Ir para · leste"), o voo leva o
       desenho das aves, e o resto diz por que não. */
    const trava = ir ? travaDaPassagem(aqui, id) : null;
    const rumo = ir ? this.rumo(aqui, id) : null;
    const acao = id === aqui
      ? `<div class="mi-aqui">${svgIcone('alfinete')}<span>Você está aqui.</span></div>`
      : ir ? `<button class="escolha menu caminho com-icone" ${trava ? 'disabled' : `onclick="UI.fecharModal(true);Exploracao.viajar('${id}')"`}>
          ${trava ? svgIcone('trancado') : svgIcone('seta', null, rumo ? `rotate:${rumo.graus}deg` : '')}<span class="esc-rot"><small>${pisou ? 'Ir para' : 'Seguir o caminho'}${rumo ? ' · ' + rumo.nome : ''}</small><b>${UI.esc(L.nome)}</b>${
            trava ? `<span class="esc-trava">${UI.esc(textoTrava(trava))}</span>` : ''}</span></button>`
      : voa ? `<button class="escolha menu caminho voo com-icone" onclick="UI.fecharModal(true);Exploracao.voarPara('${id}')">
          ${svgIcone('voar')}<span class="esc-rot"><small>Voar${voo.quem ? ' com ' + UI.esc(nomeExib(voo.quem)) : ''}</small><b>${UI.esc(L.nome)}</b></span></button>`
      : `<div class="mi-longe">${svgIcone(fechado ? 'trancado' : 'info')}<span>${fechado
          ? UI.esc(fechado)
          : outraRegiao
          ? this.doOutroLado(L, pisou, voo)
          : L.tipo === 'cidade' && pisou
          ? `Longe daqui. Voar até lá pede ${UI.esc(voo.falta || 'um Pokémon voador de grande porte')}.`
          : 'Longe daqui: dá pra chegar andando pelas rotas do caminho.'}</span></div>`;
    const linha = (k, v) => `<div class="linha"><span class="k">${k}</span><span class="v">${v}</span></div>`;
    const linhas = [
      liga.length ? linha('Liga com', UI.esc(liga.join(', '))) : '',
      tem.length ? linha('Tem', UI.esc(maiuscula(tem.join(', ')))) : '',
      pisou && id !== aqui ? linha('Você', 'já esteve aqui') : ''
    ].join('');
    box.innerHTML = `
      <div class="mi-cab"><b>${UI.esc(L.nome)}</b><span class="mi-tipo ${L.tipo}">${UI.esc(tipo)}</span>${
        L.perigosa ? '<span class="mi-tipo perigo">dizem que é perigoso</span>' : ''}</div>
      ${desc ? `<p class="mi-desc">${UI.esc(desc)}</p>` : pisou ? '' : '<p class="mi-desc fraco">Você nunca foi lá.</p>'}
      ${linhas ? `<div class="mi-linhas">${linhas}</div>` : ''}
      <div class="mi-acao">${acao}</div>`;
    /* tocou num ponto e a ficha ficou fora da janela (tela baixa, a ficha
       embaixo do mapa): rola só o que falta pra ela aparecer inteira */
    const md = tocou && box.closest('.modal');
    if (md){
      const falta = box.getBoundingClientRect().bottom - Math.min(md.getBoundingClientRect().bottom, innerHeight);
      if (falta > 0) md.scrollBy({top:falta + 10, behavior:Efeitos.reduzido() ? 'auto' : 'smooth'});
    }
  },

  /* onde o voo não desce: o lugar que o final fechou (depois.js) */
  vooFechado(id){ return (typeof Depois !== 'undefined' && Depois.trava(Mundo.id(), id)) || null; },
  /* a ficha do lugar do outro lado do mar: a balsa (ou, antes da
     chegada, o S.S. Anne) e, na cidade já pisada, o que o voo pede */
  doOutroLado(L, pisou, voo){
    const barco = (typeof Sevii !== 'undefined' && Sevii.balsaAberta())
      ? 'Do outro lado do mar. A balsa sai do cais de Vermilion e da vila de cada ilha.'
      : 'Do outro lado do mar. A primeira travessia é a do S.S. Anne, no cais três de Vermilion.';
    return L.tipo === 'cidade' && pisou ? `${barco} Voar até lá pede ${UI.esc(voo.falta || 'um Pokémon voador de grande porte')}.` : barco;
  },

  /* Voo: sai daqui e desce na cidade escolhida, sem atravessar as rotas
     do meio, e por cima do mar também: de Kanto pras ilhas, de ilha em
     ilha e de volta, pra cidade onde você já pisou. Leva um período do
     dia, como qualquer viagem curta. */
  voarPara(id){
    const v = (typeof Campo !== 'undefined') ? Campo.voar() : {pode:false};
    const L = LOCAIS[id];
    if (!v.pode || !L || L.tipo !== 'cidade' || !Mundo.visitado(id) || id === Mundo.id()) return this.tela();
    const fechado = this.vooFechado(id);
    if (fechado) return this.tela([{tipo:'info', texto:fechado}]);
    const mar = this.regiaoNoMapa(id) !== this.regiaoNoMapa(Mundo.id());
    Mundo.viajar(id);
    Estado.registrar(`Voou até ${L.nome} ${v.como || ''}.`.replace(/\s+\./, '.'));
    Estado.salvar('auto');
    this.tela([{tipo:'info', texto:`${nomeExib(v.quem)} pousa ${emLocal(id)}. ${mar ? 'Foi mar o caminho inteiro.' : 'As rotas do caminho passaram lá embaixo.'}`}]);
  },

  /* ---------- entrar no arco que espera neste lugar ---------- */
  entrarNoArco(){
    const arco = Historia.arcoAqui();
    if (!arco || travaDoCapitulo(arco.num)) return this.tela();
    Estado.dados.modo = 'cena';
    /* a virada de capítulo inteira (Jogo.entrarNoCapitulo): o que o
       posto paga, a caixa da Sra. Perla, a cena da sua linha e o
       telefone. O mapa chamava o iniciarCapitulo direto e nada disso
       acontecia: as cenas de linha nunca apareciam pra ninguém */
    Jogo.entrarNoCapitulo(arco.num);
  },

  /* ---------- viagem ---------- */
  viajar(id){
    const de = Mundo.id();
    if (travaDaPassagem(de, id)) return this.tela();
    const velho = Mundo.atual();
    const novo = Mundo.viajar(id);
    Estado.salvar('auto');
    const primeiraVez = !Estado.dados.visitados['__v_'+id];
    Estado.dados.visitados['__v_'+id] = true;
    /* entrar num lugar é uma ação: rola o PokéNav antes da estrada, e
       se vier luta o toque espera ela acabar */
    this.toque();
    /* Andar por rota é estar sujeito a ela: quem treina ali te para, e
       o que vive no mato sai sem pedir licença. Vale entrando numa rota
       e saindo dela — o trecho andado é o mesmo. Quem sabe ler a
       estrada escolhe melhor a hora de passar e topa com menos coisa. */
    const naRota = novo.tipo !== 'cidade' ? id : (velho && velho.tipo !== 'cidade' ? de : null);
    /* a Patrulha também anda pela estrada: com a ficha cobrando, o
       oficial te para no meio do trecho (patrulha.js) */
    if (naRota && typeof Patrulha !== 'undefined' && Patrulha.talvez(naRota)) return;
    if (naRota){
      const L = LOCAIS[naRota];
      const onde = naRota === id ? null : naRota;
      /* saindo de uma rota pra cidade, a luta acontece ainda na rota
         e você chega depois dela */
      const chegar = (avisos) => { if (onde) Estado.dados.local = id; Estado.salvar('auto'); this.tela(avisos); };
      if (onde) Estado.dados.local = onde;
      if (Estrada.talvez('chegar', naRota)){ Jogo.depoisDaEstrada = chegar; return; }
      const t = Dados.teste(Estado.j.status.intelecto, 5, 'Rota');
      const risco = {critico:15, sucesso:25, parcial:35, falha:45}[t.grau];
      if (!this.repelenteAtivo() && Dados.chance(risco)){
        const enc = sortearSelvagem(L.ambiente, L.nivel, naRota);
        Jogo.depoisDaEstrada = chegar;
        return this.encontro(enc, [Estado.conheceu(enc.dex)
          ? `No meio do caminho, um ${enc.nome} sai ${Arenas.terreno(L.ambiente).sai} e não desvia.`
          : `No meio do caminho, um Pokémon sai ${Arenas.terreno(L.ambiente).sai} e não desvia.`]);
      }
      if (onde) Estado.dados.local = id;
    }
    this.tela(primeiraVez ? [{tipo:'info', texto:'Você nunca esteve aqui.'}] : null);
  },

  /* Um selvagem que aparece enquanto você faz outra coisa. Repel
     segura; gente da estrada, não. Devolve true se a tela virou briga. */
  surge(situacao){
    const L = Mundo.atual();
    if (L.tipo === 'cidade') return false;
    if (Estrada.talvez(situacao)) return true;
    const ch = CHANCE_SELVAGEM_SURGE[situacao] || 0;
    if (!ch || this.repelenteAtivo() || !Dados.chance(ch)) return false;
    const p = sortearSelvagem(L.ambiente, L.nivel);
    const intro = {
      vasculhar:'Você levanta uma pedra, afasta um galho, e o que estava debaixo não gosta nada disso.',
      treinar:'O barulho do treino chama atenção de quem mora ali, e um deles vem tirar satisfação.',
      acampar:'No meio da noite, alguma coisa mexe na mochila. Quando você acende a luz, ela não foge.'
    }[situacao] || 'Um Pokémon sai do mato sem ninguém chamar.';
    this.encontro(p, [intro]);
    return true;
  },

  /* ---------- ações ---------- */
  /* cada ação no mapa rola o PokéNav (Jogo.talvezToque): no 6, ele toca */
  toque(){ if (typeof Jogo !== 'undefined' && Jogo.talvezToque) Jogo.talvezToque(); },

  repelenteAtivo(){
    const d = Estado.dados;
    if (!d.repelenteAte) return false;
    sincronizarHora(d.relogio);
    const agora = d.relogio.dia * 24 + d.relogio.hora;
    if (agora >= d.repelenteAte){ d.repelenteAte = 0; return false; }
    return true;
  },

  fazer(acao){
    const L = Mundo.atual();
    const d = Estado.dados;
    /* a porta fechada (pelo final, pela ordem da Patrulha) não abre
       por atalho nenhum (depois.js) */
    {
      const a = afazeresDoLocal().find(x => x.id === acao);
      if (a && a.fechada) return this.tela([{tipo:'info', texto:a.fechada}]);
    }

    if (acao === 'troca'){ return Trocas.tela(); }
    if (acao.startsWith('vet_'))  return Veteranos.abordar(acao.slice(4));
    if (acao.startsWith('conv_')) return Veteranos.abrirConvite(acao.slice(5));
    if (acao.startsWith('rev_'))  return Jogo.lutarRevanche(acao.slice(4));
    if (acao.startsWith('ag_'))   return Agenda.fazer(acao.slice(3));
    if (acao.startsWith('barr_')) return Barreiras.fazer(acao.slice(5));
    if (acao.startsWith('idade_')) return PortasDaIdade.fazer(acao.slice(6));
    if (acao.startsWith('lab_'))  return Laboratorio.fazer(acao.slice(4));
    if (acao === 'creche')        return Creche.tela();
    if (acao.startsWith('intu_')) return Intuicao.fazer(acao.slice(5));
    if (acao.startsWith('tit_'))  return Titulares.fazer(acao.slice(4));
    if (acao === 'dexnac')        return DexNacional.fazer();
    if (acao.startsWith('sevii_')) return Sevii.fazer(acao.slice(6));
    if (acao.startsWith('tf_')) return Tarefas.fazer(acao.slice(3));
    if (acao.startsWith('recado_')) return Recados.encontrar(acao.slice(7));
    if (acao.startsWith('pedido_')) return Pedidos.fazer(acao.slice(7));
    if (acao === 'rede')          return Rede.tela();
    if (acao === 'defesa_elite')  return Defesa.tela('elite');
    if (acao === 'esperar')       return this.esperar();
    if (acao.startsWith('posto_')){
      const x = Cargos.lugaresEm(Mundo.id())[+acao.slice(6)];
      return x ? UI.modalCredenciais(x.lugar) : this.tela();
    }

    if (acao === 'desafiar'){
      const pend = Estrada.pendentes();
      if (!pend.length) return this.tela([{tipo:'info', texto:'Quem treinava por aqui já lutou com você. Com mais insígnias, eles voltam a querer.'}]);
      Mundo.passar(1);
      this.toque();
      return Estrada.desafiar(Dados.escolher(pend).id, 'procurar');
    }

    if (acao === 'procurar'){
      Mundo.passar(1);
      this.toque();
      /* quem pede tarefa: o primeiro encontro é topar com a pessoa (tarefas.js) */
      if (typeof Tarefas !== 'undefined' && Tarefas.talvezTopar('procurar')) return;
      if (Estrada.talvez('procurar')) return;
      if (Exploracao.repelenteAtivo()){
        return this.tela([
          {tipo:'info', texto:'Você procura por um período inteiro e não acha nada. O cheiro do repelente anda com você e tudo que é Pokémon se afasta antes de você chegar.'},
          {tipo:'eco', texto:'Funciona. É esse o problema de funcionar.'}
        ]);
      }
      if (Dados.chance(78)){
        const p = sortearSelvagem(L.ambiente, L.nivel);
        return this.encontro(p, [
          Arenas.terreno(L.ambiente).andar,
          'Leva um tempo. Sempre leva mais tempo do que parece que vai levar.'
        ]);
      }
      Estado.salvar('auto');
      return this.tela([{tipo:'info', texto:'Você procura por um período inteiro e não encontra nada. Acontece.'}]);
    }

    if (acao === 'vasculhar')  return this.vasculhar();
    if (acao === 'treinar')    return this.treinar();
    if (acao === 'pescar')     return this.pescar();
    if (acao === 'acampar')    return this.acampar();
    if (acao === 'andar')      return this.andar();
    if (acao === 'conversar')  return this.conversar();
    if (acao === 'centro')     return Cidade.centro();
    if (acao === 'casa')       return Cidade.casa();
    if (acao === 'onibus')     return Cidade.onibus();
    if (acao === 'pc')         return UI.modalPC();
    if (acao === 'credenciais') return UI.modalCredenciais();
    if (acao === 'doar')       return Cidade.doar();
    if (acao === 'loja')       return Cidade.loja();
    if (acao === 'relembrar')  return Cidade.relembrar();
    if (acao === 'ginasio')    return Cidade.ginasio();
    if (acao === 'liga'){ Jogo.voltarDeGinasio = 'exploracao'; return Jogo.abrirLiga('exploracao'); }
    if (acao === 'torneio'){ Jogo.voltarDeGinasio = 'exploracao'; return Jogo.abrirLiga('exploracao'); }
    this.tela();
  },

  vasculhar(){
    const L = Mundo.atual();
    Mundo.passar(1);
    this.toque();
    if (typeof Tarefas !== 'undefined' && Tarefas.talvezTopar('vasculhar')) return;
    if (this.surge('vasculhar')) return;
    /* estrada também tem situação acontecendo, e nela o temperamento
       do seu time pesa mais do que em cidade */
    if (typeof Eventos !== 'undefined' && Dados.chance(40)){
      const ev = Eventos.sortear(Mundo.id());
      if (ev){ Estado.salvar('auto'); return UI.telaEvento(ev); }
    }
    /* a ferramenta certa pro lugar: +1 dado de Percepção, e gasta (desgaste.js) */
    const ferr = typeof Desgaste !== 'undefined' ? Desgaste.doAmbiente(L.ambiente) : null;
    const t = Dados.teste(Estado.j.status.percepcao + (ferr ? 1 : 0), 5,
      ferr ? `Percepção + ${ferr.toLowerCase()}` : 'Percepção');
    const gasto = ferr ? Desgaste.usarNoVasculhar(ferr) : [];
    const avisos = [];
    let texto;

    if (t.grau === 'critico' || t.grau === 'sucesso'){
      /* Percepção acha o lugar certo; Sorte decide se tinha algo nele. */
      const sorte = Dados.teste(Estado.j.status.sorte, 5, 'Sorte');
      const achado = (sorte.grau === 'falha') ? null : Descobertas.sortear(Mundo.id(), L);
      if (achado){
        texto = achado.texto;
        if (achado.ef) Historia.aplicar(achado.ef);
        if (achado.descobre) Mundo.descobrir(achado.descobre);
      } else {
        Estado.salvar('auto');
        return this.tela(achadoDeVasculhar(L.ambiente, sorte.grau === 'critico', false, Mundo.id()).concat(gasto));
      }
    } else if (t.grau === 'parcial'){
      /* parcial: só o rastro, sem achado */
      const av = achadoDeVasculhar(L.ambiente, false, true, Mundo.id());
      Estado.salvar('auto');
      return this.tela((av.length ? av : [{tipo:'info', texto:'Você acha rastro e pegada, e nada disso vira coisa nenhuma hoje.'}]).concat(gasto));
    } else {
      texto = [falhaDeVasculhar(L.ambiente)];
    }
    Estado.salvar('auto');
    this.tela(texto.map(x => ({tipo:'info', texto:x})).concat(gasto, t.grau === 'falha' ? this.poeiraDoVasculhar(L) : []));
  },

  /* Vasculhar pedra seca levanta pó: a falha em caverna, montanha e
     vulcão custa 1 de HP a quem não tem máscara (nunca o último), e a
     máscara segura (folha de regras, "Ferramenta no vasculhar") */
  poeiraDoVasculhar(L){
    if (!AMBIENTES_DE_POEIRA.includes(L.ambiente) || typeof Campo === 'undefined') return [];
    if (Campo.respirar().pode) return [{tipo:'eco', texto:'A máscara de pó segura a poeira que você levantou.'}];
    if (Estado.j.hp <= 1) return [];
    Estado.ferir(1, 'Poeira de pedra');
    Estado.salvar('auto');
    return [{tipo:'dano', texto:'O pó de pedra que você levantou fica na garganta o resto do dia.'}];
  },

  treinar(){
    const L = Mundo.atual();
    const d = Estado.dados;
    const vivos = Estado.timeVivo();
    if (!vivos.length) return this.tela([{tipo:'dano', texto:'Não tem ninguém em pé pra treinar.'}]);
    /* Um dia de treino por dia: o corpo precisa do resto do dia. */
    if (d.treinoDia === d.relogio.dia)
      return this.tela([{tipo:'info', texto:'O time já treinou hoje. Eles estão deitados na grama, e forçar agora é ensinar a odiar treino.'}]);
    const faltaMin = Math.ceil(((d.treinoReal || 0) + TREINO_ESPERA_MIN * 60000 - Date.now()) / 60000);
    if (faltaMin > 0)
      return this.tela([{tipo:'info', texto:'O relógio diz que é outro dia, mas o corpo deles não acredita. Ainda estão moles do último treino.'},
                        {tipo:'eco', texto:`Mais uns ${faltaMin} minuto${faltaMin > 1 ? 's' : ''} de descanso de verdade.`}]);
    if (Estado.contaItem('Ração') < TREINO_RACAO)
      return this.tela([{tipo:'info', texto:'Treinar o dia inteiro sem ter o que dar de comer no fim é pedir pra ser odiado. Falta Ração na mochila.'}]);
    /* E o lugar ensina até onde ele vai: numa rota de bicho de nível 4
       não se aprende a brigar como nível 30. Treino rende até 5 níveis
       acima da área, e cada nível acima rende menos. */
    const teto = L.nivel + 5;
    const aprendem = vivos.filter(p => p.nivel < teto);
    if (!aprendem.length)
      return this.tela([{tipo:'info', texto:'Não tem mais o que aprender aqui. O que vive neste mato não desafia o seu time: pra render, só lugar mais difícil.'}]);
    this.toque();
    /* treino em rota é barulho, e barulho chama gente e bicho: se
       alguém aparece, a luta é o treino do dia */
    if (this.surge('treinar')){ d.treinoDia = d.relogio.dia; d.treinoReal = Date.now(); Mundo.passar(1); return; }
    d.treinoDia = d.relogio.dia; d.treinoReal = Date.now();
    Estado.usarItem('Ração', TREINO_RACAO);
    Mundo.passar(2);
    Fome.alimentarTime();
    /* Treinar é dar ordem o dia inteiro. Quem sabe mandar rende mais,
       e o time inteiro sai do dia gostando mais ou menos de você. */
    const t = Dados.teste(Estado.j.status.carisma, 6, 'Carisma');
    const fator = {critico:1.6, sucesso:1.25, parcial:1, falha:0.6}[t.grau];
    const ganho = Math.round((40 + L.nivel * 9) * fator);
    const eventos = [];
    /* de onde cada barra de XP sai, pra tela mostrar ela enchendo */
    const xpAntes = aprendem.map(p => ({uid:p.uid, nivel:p.nivel, exp:p.exp, expProx:p.expProx}));
    aprendem.forEach(p => {
      const acima = Math.max(0, p.nivel - L.nivel);
      let q = Math.round(ganho * Math.max(0.2, 1 - acima / 6) * fatorDeAtraso(p) * (typeof Dificuldade !== 'undefined' ? Dificuldade.xp() : 1));
      /* nunca passa do teto num dia só, por maior que seja o ganho */
      let falta = p.expProx - p.exp;
      for (let n = p.nivel + 1; n < teto; n++) falta += expNecessaria(n);
      q = Math.min(q, Math.max(0, falta));
      ganharExp(p, q).forEach(e => { if (e.tipo!=='exp') eventos.push(e); });
    });
    /* treinar devolve 2 de Vontade (é a regra do livro) */
    vivos.forEach(p => recuperarVontade(p, 2));
    Estado.recuperarVontadeJogador(2);
    const dMoral = {critico:4, sucesso:2, parcial:0, falha:-2}[t.grau];
    if (dMoral) vivos.forEach(p => { p.moral = Math.max(0, Math.min(100, p.moral + dMoral)); });
    const abertura = {
      critico:'Sai tudo certo hoje. Você fala pouco e eles entendem na primeira, e num certo momento você percebe que está rindo sozinh{o|a} no meio de um campo.',
      sucesso:'Vocês passam o resto do dia repetindo a mesma coisa até sair certo. É assim que fica bom, e é chato, e ninguém conta isso.',
      parcial:'Metade do dia rende e a outra metade é você explicando a mesma coisa de quatro jeitos diferentes.',
      falha:'Não engata. Você manda, eles fazem quase, você manda de novo, e no fim do dia todo mundo está de mau humor por motivo nenhum.'
    }[t.grau];
    const avisos = [{tipo:'info', texto:abertura}];
    eventos.forEach(e => {
      if (e.tipo === 'nivel') avisos.push({tipo:'info', texto:'Alguma coisa no time endureceu hoje.'});
      if (e.tipo === 'golpe') avisos.push({tipo:'info', texto:`Um deles acertou um movimento novo: ${e.golpe}.`});
    });
    Estado.salvar('auto');
    /* Golpe que não coube e evolução que chegou no treino: pergunta e
       evolui antes de voltar pro mapa, que é quando os jogos fariam. */
    Jogo.resolverPendencias(() => { this.tela(avisos.slice(0,5)); UI.barrasDeXP(xpAntes); });
  },

  pescar(){
    Mundo.passar(1);
    this.toque();
    if (typeof Tarefas !== 'undefined' && Tarefas.talvezTopar('pescar')) return;
    const L = Mundo.atual();
    /* Pescar é sorte com vara na mão. A Sorte decide se fisga e o
       quanto vale o que veio. */
    const t = Dados.teste(Estado.j.status.sorte, 5, 'Sorte');
    const chance = {critico:85, sucesso:70, parcial:50, falha:25}[t.grau];
    if (Dados.chance(chance)){
      /* o que a vara acha é o que vive na água DAQUI; sem água na
         tabela do lugar, vale a água de Kanto (lago, poça, córrego) */
      const daqui = (ENCONTROS[Mundo.id()] || []).map(x => x[0]).filter(d => DEX[d].tipos.includes('Água'));
      const aquaticos = daqui.length ? daqui : [129, 60, 118, 54, 72];
      const bonus = {critico:6, sucesso:2, parcial:0, falha:-2}[t.grau];
      const p = criarPokemon(Dados.escolher(aquaticos), Math.max(3, L.nivel + bonus + Dados.entre(-4,3)), {selvagem:true});
      return this.encontro(p, [t.grau === 'critico'
        ? 'A linha estica de uma vez só e a vara verga de um jeito que você não esperava hoje.'
        : 'A linha fica parada por muito tempo. Depois não fica.']);
    }
    Estado.salvar('auto');
    this.tela([{tipo:'info', texto:'Você pesca um período inteiro e não fisga nada. Pescador de verdade diz que isso também é pescar.'}]);
  },

  /* sentar e esperar um período: na rota, quem passa pode parar */
  esperar(){
    const L = Mundo.atual();
    /* o ginásio daqui abre no meio do período (Cinnabar: quinta, às 14h):
       esperar leva até a porta abrir, não até o fim da tarde. Pulando de
       período em período (0h, 6h, 12h, 18h), a janela das 14h às 18h
       nunca chegava, e quem apertava "Esperar" ao meio-dia de quinta
       achava a porta fechada às seis */
    const r0 = Estado.dados.relogio;
    sincronizarHora(r0);
    const g = typeof GINASIOS !== 'undefined' ? GINASIOS.find(x => x.id === Mundo.id() && x.horario) : null;
    const h = g && g.horario, c = typeof Calendario !== 'undefined' ? Calendario.hoje() : null;
    if (h && c && c.semanaIdx === h.dia && r0.hora < h.de && Math.floor(r0.hora / 6) === Math.floor(h.de / 6)
        && !Estado.dados.insignias.includes(g.insignia))
      Mundo.passarHoras(h.de - r0.hora);
    else Mundo.passar(1);
    this.toque();
    if (typeof Tarefas !== 'undefined' && Tarefas.talvezTopar('esperar')) return;
    if (this.surge('esperar')) return;
    Estado.salvar('auto');
    const r = Estado.dados.relogio;
    const fala = L.tipo === 'cidade'
      ? Dados.escolher(['Você senta num banco da praça e deixa a cidade passar.', 'Você encosta numa parede na sombra e conta quem entra e quem sai do Centro.', 'Você fica olhando a rua até a luz mudar de lado.'])
      : Dados.escolher(['Você senta numa pedra e deixa o tempo andar sozinho.', 'Você deita no chão com a mochila de travesseiro e fica ouvindo o lugar.', 'O time se espalha em volta. Ninguém tem pressa.']);
    this.tela([{tipo:'info', texto:fala}, {tipo:'eco', texto:`Agora é ${r.periodo}.`}]);
  },

  acampar(){
    const L = Mundo.atual();
    if (!ehNoite())
      return this.tela([{tipo:'info', texto:'Ainda está claro. Acampar é pra quando escurece.'}]);
    if (Estado.contaItem('Ração') < ACAMPAR_RACAO)
      return this.tela([{tipo:'info', texto:'Passar a noite fora sem nada pra dar de comer ao time não é acampar, é castigo. Falta Ração na mochila.'}]);
    Estado.usarItem('Ração', ACAMPAR_RACAO);
    Fome.alimentarTime();
    /* dorme até o sol: acorda às seis */
    const r = Estado.dados.relogio;
    Mundo.passarHoras(r.hora >= 18 ? 30 - r.hora : 6 - r.hora);
    this.toque();
    if (this.surge('acampar')) return;
    /* Dormir no chão é um teste de corpo. Resistência decide quanto
       do dia seguinte você recupera de verdade. O cobertor térmico dá
       +1 dado; no frio (montanha e as Seafoam), quem dorme sem ele não
       recupera nada e perde 2 de HP na noite (nunca o último), e o
       time recupera no máximo o do parcial. */
    const cobertor = typeof Campo !== 'undefined' && Campo.aquecer().pode;
    const frio = LUGARES_FRIOS.has(Mundo.id()) || AMBIENTES_FRIOS.includes(L.ambiente);
    const t = Dados.teste(Estado.j.status.resistencia + (cobertor ? 1 : 0), 5, cobertor ? 'Resistência + cobertor' : 'Resistência');
    const grau = frio && !cobertor && (t.grau === 'critico' || t.grau === 'sucesso') ? 'parcial' : t.grau;
    const prop = {critico:0.55, sucesso:0.42, parcial:0.30, falha:0.18}[grau];
    const meu  = {critico:8, sucesso:6, parcial:4, falha:2}[grau];
    Estado.dados.time.forEach(p => { if (!p.morto) p.hp = Math.min(p.hpMax, p.hp + Math.ceil(p.hpMax * prop)); });
    const extra = [];
    if (frio && !cobertor){
      const dano = Math.min(2, Estado.j.hp - 1);
      if (dano > 0) Estado.ferir(dano, 'Noite de frio sem cobertor');
      extra.push({tipo:'dano', texto:'O frio sobe do chão a noite inteira, e você acorda mais cansad{o|a} do que deitou.'});
    } else Estado.curarJogador(meu);
    if (frio && cobertor) extra.push({tipo:'eco', texto:'O cobertor térmico estala a noite inteira com o vento, e dentro dele não entra frio.'});
    Estado.salvar('auto');
    /* monta, a noite, acorda: o lugar muda o acampamento, e o time
       aparece na noite pelo nome */
    const linhas = textoDoAcampamento(L.ambiente, grau);
    this.tela(linhas.map((texto, i) => ({tipo: i === linhas.length - 1 ? 'cura' : 'info', texto})).concat(extra));
  },

  andar(){
    Mundo.passar(1);
    const id = Mundo.id();
    Mundo.descobrir('andou_' + id);
    this.toque();
    if (typeof Tarefas !== 'undefined' && Tarefas.talvezTopar('andar')) return;
    /* Cidade não é cenário: tem gente no meio de alguma coisa. Antes de
       procurar lugar, vê se tem situação acontecendo. */
    if (typeof Eventos !== 'undefined' && Dados.chance(55)){
      const ev = Eventos.sortear(id);
      if (ev){ Estado.salvar('auto'); return UI.telaEvento(ev); }
    }
    /* Andar por uma cidade sem destino só rende para quem lê o
       lugar: placa, horário de porta, que rua tem movimento. */
    const t = Dados.teste(Estado.j.status.intelecto, 5, 'Intelecto');
    const achado = (t.grau === 'falha') ? null : Descobertas.sortear(id, Mundo.atual(), true);
    Estado.salvar('auto');
    if (achado){
      if (achado.ef) Historia.aplicar(achado.ef);
      if (achado.descobre) Mundo.descobrir(achado.descobre);
      return this.tela(achado.texto.map(x => ({tipo:'info', texto:x})));
    }
    this.tela([{tipo:'info', texto:'Você anda pela cidade sem destino por um período. Não acontece nada, e não acontecer nada também é uma informação sobre um lugar.'}]);
  },

  conversar(){
    Mundo.passar(1);
    this.toque();
    if (typeof Tarefas !== 'undefined' && Tarefas.talvezTopar('conversar')) return;
    const falas = Conversas.sortear(Mundo.id());
    /* quem falou com você pode te dar alguma coisa antes de você ir:
       teste de Carisma (recados.js) */
    const presente = typeof Recados !== 'undefined' ? Recados.presenteDaConversa(Mundo.id(), falas) : [];
    Estado.salvar('auto');
    this.tela(falas.map(x => ({tipo:'info', texto:x})).concat(presente));
  },

  /* ---------- encontro selvagem ---------- */
  encontro(selvagem, intro, opts){
    const meu = Estado.primeiroApto();
    if (!meu){
      const aviso = [{tipo:'dano', texto:'Um Pokémon se mexe no mato e você não tem ninguém em pé. Você recua devagar até o barulho ficar para trás.'}];
      /* no meio de uma viagem, recuar é dar a volta e seguir: a viagem
         que esperava a briga termina aqui. Antes ela ficava pendurada
         em Jogo.depoisDaEstrada, você ficava na rota, e a próxima luta
         que acabasse, em qualquer lugar, te levava pro destino velho */
      if (Jogo.depoisDaEstrada) return Jogo.seguirDaEstrada(aviso);
      return this.tela(aviso);
    }
    /* lendário que a história já mostrou ronda alguns lugares: de vez
       em quando é ele que sai do mato (lendarios-errantes.js) */
    let tipo = 'selvagem';
    const errante = !(opts && opts.fixo) && typeof Errantes !== 'undefined' ? Errantes.talvez(Mundo.id()) : null;
    if (errante){ selvagem = errante.p; intro = errante.intro; tipo = 'lendario'; }
    Jogo.cenaBatalha = null; Jogo.ginasioAtual = null; Jogo.eliteAtual = null;
    Jogo.torneioAtual = null; Jogo.rivalAtual = null; Jogo.redeAtual = null; Jogo.patrulhaAtual = null; Jogo.defesaAtual = null;
    Jogo.batalhaLivre = true;
    UI.limparDados();
    /* Um brilhante muda a entrada da cena antes de mudar a batalha. */
    const linhas = (intro || []).slice();
    if (selvagem.shiny) linhas.push('E aí você para, porque tem alguma coisa errada com a cor.');
    /* Kanto instável: a luta pode começar com o tempo virado */
    const clima = typeof Errantes !== 'undefined' ? Errantes.climaDaLuta(Mundo.id()) : null;
    if (clima) linhas.push(clima.linha);
    Batalha.iniciar(meu, selvagem, {tipo, fuga:true, clima:clima && clima.tipo});
    UI.telaBatalha(linhas);
  }
};
