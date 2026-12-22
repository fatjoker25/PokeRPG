/* ============================================================
   O TORNEIO DAS ILHAS — a chave de dezesseis da Ilha Sete
   A terceira competição no motor de chave do Torneio Aberto e da
   Conferência (liga.js): o sorteio, as lutas das outras quadras e a
   chave que anda são os mesmos, e aqui mora só o que é das ilhas.

   - Quem se inscreve é o elenco (sevii-elenco.js): sete de Johto, sete
     de Hoenn, a Noa se estiver livre da gangue (Sevii.noaInscrita) e o
     Magnus quando falta um pra fechar os dezesseis.
   - O formato é o dos torneios dos jogos (foi pedido assim): você
     inscreve até oito Pokémon do cinto e do PC (INSCRITOS_NA_COPA), cada
     luta é seis contra seis (TIME_NA_COPA), e antes de cada luta dá pra
     trocar um dos seis por um dos dois reservas, uma troca por luta. No
     fim, todo mundo volta pro lugar de onde saiu (devolver).
   - O time de quem está do outro lado é a ficha inteira (timeDaFicha),
     menos o que a gangue levou e não voltou (Sevii.semDoDono): a Esme sem
     a Milotic, a Etta sem o Heracross e o Ninjask.
   - O nível deles acompanha o seu Pokémon mais forte (forteDaCopa), com
     a margem de cada rodada (SUBIDA_COPA) e o acerto de cada ficha
     (`ajuste`, medido no sim-sevii).
   - Na história, a primeira chave é a do capítulo 38: a cena entrega a
     vez pra chave (a opção com `copa`, no Jogo.escolher) e a chave
     devolve pra cena quando a tarde acaba, ganhando ou perdendo. Depois
     do arco, a arena abre todo domingo (DIA_DA_COPA), com inscrição.
   ============================================================ */
/* Medido no sim-sevii com três jogadores, nos níveis 60, 66 e 72: o
   ingênuo e o da conta (o inicial e o mato das ilhas) e o preparado
   (JOGADOR=forte). Seis contra seis com a margem e o erro de antes, nem
   o preparado passava de 2% de título; com estes, ele leva de 6% a 17%,
   e quem chega com time do mato, de 0% a 3%. */
const INSCRITOS_NA_COPA = 8;                 // quantos você inscreve, do cinto e do PC
const TIME_NA_COPA = 6;                      // quantos lutam: seis contra seis
/* as duas primeiras rodadas com mais folga e mais erro: com -10/-8 e
   30/22, o time preparado vencia as oitavas de 65% a 77% e quatro robôs
   caíram nelas; com -14/-11 e 38/30, de 75% a 83% (da conta, de 78% a
   87%), e a final como estava (sim-sevii.js, JOGADOR=forte) */
const SUBIDA_COPA = [-14, -11, -7, -4];      // o ás deles, abaixo do seu mais forte, por rodada
const ERRO_IA_COPA = [38, 30, 18, 10];       // a escolha errada de golpe, por rodada
/* a final é com tudo: só nela eles gastam Vontade com a chance cheia e
   seguram o item da ficha. Antes, guardam o melhor pra ela */
const VONTADE_IA_COPA = [false, false, false, true];
const ITENS_NA_COPA = [false, false, false, true];
/* quem atravessa de Kanto traz o time das linhas (liga.js), sem a ficha
   montada do elenco, e cai fácil no mesmo nível: o ás dele vem dez acima
   da margem da rodada (medido no sim-sevii com PARTIU=1) */
const AJUSTE_VIAJANTE = 10;
const DIA_DA_COPA = 6;                       // domingo (0 = segunda, como o Calendario)
const INSCRICAO_COPA = 3000;
const PREMIO_COPA = [
  {rodada:'Oitavas',   dinheiro:4000,  rep:0, itens:{'Hyper Potion':2}},
  {rodada:'Quartas',   dinheiro:8000,  rep:0, itens:{'Full Heal':2, 'Revive':1}},
  {rodada:'Semifinal', dinheiro:15000, rep:1, itens:{'Ultra Ball':3, 'Max Potion':1}},
  {rodada:'Final',     dinheiro:40000, rep:2, itens:{'Full Restore':2, 'Max Revive':1}}
];

/* Depois que quem veio de Johto e de Hoenn embarca no Anne
   (Sevii.partiu), o domingo da Ilha Sete é de quem atravessa de Kanto
   na balsa: os inscritos de sempre do Torneio Aberto (liga.js), com o
   time das linhas deles e as falas daqui, o Magnus e a Noa. `ajuste` é o
   acerto de nível na chave das ilhas, medido no sim-sevii (PARTIU=1). */
const VIAJANTES_DA_COPA = {
  ronan:{torneio:'"Vim de balsa. Dragão não gosta de balsa, e eu não gosto de dragão enjoado. Vamos logo."',
    vence:'"Vou contar isso no Planalto. Vão dizer que eu inventei."', perde:'"Perdi longe de casa. Pelo menos ninguém do Planalto viu."'},
  sabine:{torneio:'"Sonhei com esta arena antes de saber que ela existia. A pedra era desta cor."',
    vence:'"No sonho você ganhava. Sonho também erra."', perde:'"Eu sabia. Vim assim mesmo. É o que eu faço."'},
  ewan:{torneio:'"Atravessei pela pesca: diz que no cabo da Ilha Dois o Mantine sobe na linha. O torneio é pra pagar a balsa."',
    vence:'"Paguei a balsa de volta. E a de ida."', perde:'"Tudo bem. A pesca daqui compensa."'},
  felix:{torneio:'"De Cinnabar até aqui é uma balsa e meia. Faltei na aula de sexta pra chegar a tempo."',
    vence:'"Vou escrever isso na redação de segunda."', perde:'"Anotei tudo. Na próxima eu chego com a lição feita."'},
  kaia:{torneio:'"Dormi três noites na praia da Ilha Quatro pra economizar a pousada. A areia daqui é melhor que a de Kanto."',
    vence:'"Pronto: a pousada desta noite está paga."', perde:'"Volto pra praia, então. Eu gosto da praia."'},
  rocco:{torneio:'"O dojô me mandou ver se o torneio das ilhas é sério. Se eu voltar de mão vazia, varro o tatame um mês."',
    vence:'"Isso eu levo pro dojô. A vassoura fica com outro."', perde:'"Um mês de vassoura. Valeu ver isso de perto."'},
  marina:{torneio:'"Hoje de manhã eu nadei até a pedra do farol e voltei. A água daqui é outra coisa. Agora eu estou quente."',
    vence:'"Amanhã eu nado até a outra pedra. Comemoração."', perde:'"Vou nadar um pouco. Faz bem pra cabeça."'},
  avery:{torneio:'"Vim contar Pokémon voador nas ilhas. Já são onze espécies que Kanto não tem. A arena é o intervalo."',
    vence:'"Dia de sorte: um Noctowl de manhã e uma vitória de tarde."', perde:'"Tudo bem. Na balsa de volta eu conto o que passar voando."'},
  morwen:{torneio:'"O cânion da Ilha Sete é quieto como a Torre de madrugada. Eu gostei daqui."',
    vence:'"A arquibancada fez silêncio na hora certa. Agradeço a quem fez."', perde:'"Foi bonito. Eu vou lembrar do barulho da pedra."'},
  freya:{torneio:'"Lá em casa é gelo. Aqui é pedra quente e sol. Vim ver se o meu time derrete."',
    vence:'"Não derreteu."', perde:'"Derreteu um pouco. Volto no inverno."'},
  odette:{torneio:'"Trouxe chapéu, sombrinha e os meus melhores. Os meus melhores enjoaram na balsa. Eu não."',
    vence:'"Que tarde agradável."', perde:'"Que tarde agradável, mesmo assim. Quase."'},
  willa:{torneio:'"Folga de três dias, e eu passo dois aqui. O meu chefe acha que eu fui pra casa da minha mãe."',
    vence:'"Valeu a folga."', perde:'"Ainda tem um dia de folga. Vou passar na praia."'},
  dax:{torneio:'"O monte da Ilha Um esquenta a sola do sapato. Me senti em casa."',
    vence:'"Isso aquece mais que forno."', perde:'"Volto pro forno. Lá pelo menos eu sei mexer no fogo."'},
  zara:{torneio:'"Eu danço no cais pra quem chega de barco. Dessa vez quem chegou de barco fui eu."',
    vence:'"Agora eu danço pra mim."', perde:'"Dança de despedida, então. Você mereceu."'},
  remy:{torneio:'"Fechei a cozinha no domingo pra vir. Se eu cair cedo, ainda pego a balsa e abro pro jantar."',
    vence:'"Hoje o jantar é por minha conta. Na cozinha, não aqui."', perde:'"Tudo bem. Ainda dá tempo de abrir pro jantar."'},
  ambrose:{torneio:'"Eu atravesso pra cá todo verão desde antes de você nascer. O torneio é novo pra mim; a balsa, não."',
    vence:'"Um velho também ganha uma de vez em quando."', perde:'"Perdi quase todas, a vida inteira. Esta foi das boas de perder."'},
  abel:{torneio:'"Eu crio, não batalho. Mas os meus queriam ver o mar, e o mar é aqui."',
    vence:'"Viu? Os meus batalham."', perde:'"Eles se divertiram. Eu também, um pouco."'},
  quincy:{torneio:'"Vim pela vitrine: aqui tinha time de Johto e de Hoenn. Foram embora, e sobrou você."',
    vence:'"Anotei o seu time inteiro. Pra coleção."', perde:'"Vi de perto. Valeu a balsa."'},
};
/* quem está na chave: a ficha do elenco, ou o viajante de Kanto, com os
   campos que a arena lê (nome, classe, de, f, torneio, vence, perde) */
function quemNaCopa(id){
  const f = fichaSevii(id);
  if (f) return f;
  const v = VIAJANTES_DA_COPA[id], r = v && typeof inscritoDoTorneio === 'function' ? inscritoDoTorneio(id) : null;
  if (!r || !r.linhas) return null;
  const lugar = String(r.de || '').replace(/^(do|da|de|dos|das) /, '');
  return {id, nome:r.nome, classe:r.classe || 'Treinador', f:!!r.f, de:lugar, deDito:r.de || '', regiao:'Kanto',
    torneio:v.torneio, vence:v.vence, perde:v.perde, ajuste:(v.ajuste || 0) + AJUSTE_VIAJANTE, viajante:r};
}
/* o inscrito, pela ficha: a vaga dele no save é o id */
function inscritoDaCopa(f){
  return {id:f.id, nome:f.nome, curto:f.nome, classe:f.classe, f:!!f.f,
    de: f.regiao === 'Ilhas Sevii' ? f.de : `${f.de}, ${f.regiao}`, fala:f.torneio};
}
function inscritosDaCopa(){
  const d = Estado.dados;
  if (Sevii.partiu(d)){
    /* depois do Anne: o Magnus, a Noa se estiver livre, e quem atravessa de Kanto */
    const locais = ELENCO_SEVII.filter(f => f.regiao === 'Ilhas Sevii' && (f.id !== 'noa' || Sevii.noaInscrita(d)));
    const viajantes = _embaralhar(Object.keys(VIAJANTES_DA_COPA).map(quemNaCopa).filter(Boolean));
    return locais.concat(viajantes).slice(0, VAGAS_TORNEIO - 1).map(inscritoDaCopa);
  }
  const gente = ELENCO_SEVII.filter(f => f.id !== 'magnus' && (f.id !== 'noa' || Sevii.noaInscrita(d)));
  /* o Magnus fecha os dezesseis quando falta um */
  if (gente.length < VAGAS_TORNEIO - 1) gente.push(fichaSevii('magnus'));
  return gente.slice(0, VAGAS_TORNEIO - 1).map(inscritoDaCopa);
}
/* o seu mais forte: o maior nível entre quem você inscreveu (a chave
   guarda a inscrição), ou o do cinto, antes dela */
function forteDaCopa(){
  const d = Estado.dados;
  if (!d) return 10;
  const c = d.copaAberta;
  const uids = (typeof CopaSevii !== 'undefined' && CopaSevii._inscrevendo) || (c && c.inscricao) || null;
  const todos = (d.time || []).concat(d.pc || []);
  const lista = (uids ? todos.filter(p => uids.includes(p.uid)) : (d.time || [])).filter(p => !p.morto);
  return lista.length ? Math.max(...lista.map(p => p.nivel)) : 10;
}
function nivelDaCopa(rodada, f){
  return Math.max(5, forteDaCopa() + SUBIDA_COPA[rodada] + ((f && f.ajuste) || 0));
}
function adversarioDaCopa(ins, rodada){
  const f = quemNaCopa(ins.id);
  if (!f) return null;
  if (f.viajante){
    const r = f.viajante;
    const time = timeDeLinhas(r.linhas, nivelDaCopa(rodada, f), TIME_NA_COPA, r.golpes || [], 90);
    if (r.segura && time.length && ITENS_NA_COPA[rodada]) time[time.length - 1].segurando = r.segura;
    return Object.assign(inscritoDaCopa(f), {time});
  }
  const time = timeDaFicha(f, nivelDaCopa(rodada, f), TIME_NA_COPA, Sevii.semDoDono(f.id));
  if (!ITENS_NA_COPA[rodada]) time.forEach(p => { p.segurando = null; });
  return Object.assign(inscritoDaCopa(f), {time});
}
if (typeof CHAVES !== 'undefined') CHAVES.sevii = {
  nome:'Torneio das Ilhas',
  premios: () => PREMIO_COPA,
  inscritos: () => inscritosDaCopa(),
  adversario: (ins, rodada) => adversarioDaCopa(ins, rodada)
};

const CopaSevii = {
  inscrito(id){ return quemNaCopa(id); },

  /* a arena depois do arco: domingo à tarde, uma chave por domingo */
  fechada(){
    const d = Estado.dados;
    if (!d || !Sevii.acabou(d)) return 'A arena só abre na semana do torneio.';
    const tarde = tardeDaArena('sevii', DIA_DA_COPA);
    if (!tarde) return null;
    const hoje = Calendario.hoje();
    if (hoje.semanaIdx !== DIA_DA_COPA) return `O Torneio das Ilhas volta todo domingo, à tarde. Hoje é ${hoje.semana}.`;
    return /já foi/.test(tarde.texto) ? 'O deste domingo já foi. O próximo é no domingo que vem, à uma da tarde.' : tarde.texto;
  },

  /* a entrada da arena: a inscrição, ou a chave de quem já se inscreveu */
  tela(){
    const c = Jogo.copaAtual;
    if (c) return UI.telaDaChave(c, {num:'Torneio das Ilhas', loc:'Arena da Ilha Sete',
      sub: adv => [adv.classe, adv.de].filter(Boolean).join(' · '),
      extra: this.htmlDoTime(c), acaoExtra: this.botaoDaTroca(c),
      lutar:'CopaSevii.lutar()', curar:'CopaSevii.curar()', desistir:'CopaSevii.desistir()', rotDesistir:'Desistir do torneio'});
    const fechada = this.fechada();
    if (fechada) return Exploracao.tela([{tipo:'info', texto:fechada}]);
    const d = Estado.dados;
    const conta = d.copasVencidas ? `O seu nome está no quadro da entrada ${d.copasVencidas === 1 ? 'uma vez' : porExtensoF(d.copasVencidas) + ' vezes'}.` : 'O quadro da entrada tem dois nomes repetidos, e nenhum é o seu.';
    UI.telaConversa({num:'Ilhas Sevii', titulo:'A arena da Ilha Sete', loc:'Ilha Sete',
      falas:[Sevii.partiu(d)
          ? 'A arquibancada de pedra enche devagar, de gente das ilhas e de quem desce da balsa de Kanto com a mochila nas costas.'
          : 'A arquibancada de pedra enche devagar, de gente das ilhas e de quem ficou depois da semana do torneio.', conta,
        fala('Magnus', 'Domingo é domingo. Quem quiser, se inscreve. Quem não quiser, assiste e reclama.')],
      botoes:[
        {texto:`Inscrever-se — ${fmtDin(INSCRICAO_COPA)} ₽`, classe:'luta', acao:'CopaSevii.iniciar()'},
        {texto:'Ficar na arquibancada.', classe:'fim', acao:'Exploracao.tela()'}
      ]});
  },
  /* `uids` é a folha de inscrição (montar); sem ela, a folha abre primeiro */
  iniciar(uids){
    const d = Estado.dados;
    if (this.fechada()) return this.tela();
    if (!this.aptosPraInscricao(d).some(p => p.hp > 0)) return UI.modal('Torneio das Ilhas', '<p class="nada">Nenhum Pokémon em pé. Cure o time antes de se inscrever.</p>');
    if (d.jogador.dinheiro < INSCRICAO_COPA) return Exploracao.tela([{tipo:'info', texto:`A inscrição custa ${fmtDin(INSCRICAO_COPA)} ₽, e você não tem.`}]);
    if (!Array.isArray(uids) || !uids.length) return this.montar({});
    d.jogador.dinheiro -= INSCRICAO_COPA;
    entrarNaArena('sevii');
    this.abrirChave(uids);
    Estado.registrar('Inscreveu-se no Torneio das Ilhas, na Ilha Sete.');
    Estado.salvar('auto');
    this.tela();
  },
  /* a primeira chave, a da história: sem inscrição paga, e a cena espera o
     fim. A opção da cena só conta como feita quando a folha é entregue
     (`marca`): voltar da folha devolve pra cena com a opção ainda lá */
  daHistoria(volta, uids, marca){
    if (!Array.isArray(uids) || !uids.length) return this.montar({historia:volta, marca});
    if (marca && typeof Historia !== 'undefined') Historia.marcarEscolha(marca.cena, marca.i);
    entrarNaArena('sevii');
    const c = this.abrirChave(uids);
    c.historia = {vitoria:volta.vitoria, derrota:volta.derrota};
    Estado.marcar('sv_copa_da_historia');
    Estado.registrar('Entrou na chave do Torneio das Ilhas, na Ilha Sete.');
    Estado.salvar('auto');
    this.tela();
  },

  /* ---------- a folha de inscrição: até oito, do cinto e do PC ---------- */
  aptosPraInscricao(d){
    d = d || Estado.dados;
    return (d.time || []).concat(d.pc || []).filter(p => p && !p.morto);
  },
  /* a sugestão: o cinto como está, e os mais fortes do PC até fechar oito */
  preSelecao(d){
    d = d || Estado.dados;
    const cinto = (d.time || []).filter(p => !p.morto).map(p => p.uid);
    const pc = (d.pc || []).filter(p => !p.morto).slice().sort((a, b) => b.nivel - a.nivel).map(p => p.uid);
    return cinto.concat(pc).slice(0, INSCRITOS_NA_COPA);
  },
  montar(o){
    const d = Estado.dados;
    o = o || {};
    const qual = o.historia ? 'historia' : 'domingo';
    if (!this._montar || this._montar.qual !== qual) this._montar = {qual, sel:this.preSelecao(d)};
    this._montar.o = o;
    const aptos = this.aptosPraInscricao(d);
    this._montar.sel = this._montar.sel.filter(u => aptos.some(p => p.uid === u)).slice(0, INSCRITOS_NA_COPA);
    UI.telaConversa({num:'Torneio das Ilhas', titulo:'A folha de inscrição', loc:'Arena da Ilha Sete',
      falas:['Na mesa da entrada, uma folha de inscrição com oito linhas e um lápis amarrado num barbante.',
        fala('Magnus', `Até ${porExtenso(INSCRITOS_NA_COPA)} nomes. Os ${porExtenso(TIME_NA_COPA)} primeiros entram na arena, os outros esperam no banco, e antes de cada luta um do banco pode entrar no lugar de um dos ${porExtenso(TIME_NA_COPA)}.`)],
      extra:`<div id="copa-lista" class="escolhas quadra-lista copa-lista">${this.listaHTML()}</div>`,
      botoes:[{texto:'Voltar', acao:'CopaSevii.voltarDaFolha()'}]});
  },
  listaHTML(){
    const d = Estado.dados, m = this._montar || {sel:[], o:{}}, sel = m.sel || [];
    const aptos = this.aptosPraInscricao(d);
    const n = sel.length, pago = !(m.o && m.o.historia);
    const ordem = i => i < TIME_NA_COPA ? `${i + 1}º` : 'banco';
    return aptos.map(p => {
      const i = sel.indexOf(p.uid), onde = (d.time || []).includes(p) ? 'no cinto' : 'no PC';
      return `<button class="escolha com-item quadra-pk${i >= 0 ? ' escolhido' : ''}${i >= TIME_NA_COPA ? ' banco' : ''}" data-uid="${UI.esc(p.uid)}" onclick="CopaSevii.alternarInscrito(this.dataset.uid)">
        <span class="creche-pk">${imgSprite(p, 'icone')}<span>${UI.esc(nomeExib(p))} <small>Nv ${p.nivel} · HP ${p.hp}/${p.hpMax} · ${onde}</small></span></span>
        <span class="quadra-ordem">${i >= 0 ? ordem(i) : ''}</span></button>`;
    }).join('') + `<button id="copa-inscrever" class="escolha com-icone luta" onclick="CopaSevii.confirmarInscricao()"${n ? '' : ' disabled'}>${svgIcone('lutar')}<span class="esc-rot">${
      n ? `${pago ? 'Inscrever' : 'Entrar na chave com'} ${n === 1 ? 'um Pokémon' : porExtenso(n) + ' Pokémon'}` : 'Escolha quem entra na folha'}${
      n && pago ? `<small class="esc-det">${fmtDin(INSCRICAO_COPA)} ₽ de inscrição</small>` : ''}</span></button>`;
  },
  alternarInscrito(uid){
    const m = this._montar;
    if (!m) return;
    const i = m.sel.indexOf(uid);
    if (i >= 0) m.sel.splice(i, 1);
    else if (m.sel.length < INSCRITOS_NA_COPA && this.aptosPraInscricao().some(p => p.uid === uid)) m.sel.push(uid);
    const el = document.getElementById('copa-lista');
    if (el) el.innerHTML = this.listaHTML();
  },
  confirmarInscricao(){
    const m = this._montar;
    if (!m || !m.sel.length) return;
    const sel = m.sel.slice(), o = m.o || {};
    this._montar = null;
    if (o.historia) return this.daHistoria(o.historia, sel, o.marca);
    return this.iniciar(sel);
  },
  voltarDaFolha(){
    const m = this._montar, o = (m && m.o) || {};
    this._montar = null;
    if (o.historia && typeof Historia !== 'undefined' && Estado.dados.cena) return UI.telaCena(Historia.ir(Estado.dados.cena, false));
    return this.tela();
  },
  /* a chave nova: o sorteio (que já sabe quem você inscreveu, pro nível
     deles), a folha e onde cada um estava, pra devolver no fim */
  abrirChave(uids){
    const d = Estado.dados;
    const todos = (d.time || []).concat(d.pc || []);
    const sel = uids.map(u => todos.find(p => p.uid === u)).filter(p => p && !p.morto)
      .slice(0, INSCRITOS_NA_COPA).map(p => p.uid);
    this._inscrevendo = sel;
    const c = novaChave('sevii');
    this._inscrevendo = null;
    c.inscricao = sel;
    c.time = sel.slice(0, TIME_NA_COPA);
    c.reservas = sel.slice(TIME_NA_COPA);
    c.emprestimo = {cinto:(d.time || []).map(p => p.uid), pc:(d.pc || []).map(p => p.uid)};
    Jogo.copaAtual = c;
    this.alinhar(c);
    return c;
  },
  /* os seis da vez no cinto, na ordem da folha; o resto espera no PC */
  alinhar(c){
    const d = Estado.dados;
    if (!c || !Array.isArray(c.time)) return;
    const todos = (d.time || []).concat(d.pc || []);
    const time = c.time.map(u => todos.find(p => p.uid === u)).filter(Boolean);
    if (!time.length) return;
    d.time = time;
    d.pc = todos.filter(p => !time.includes(p));
  },
  /* fim da tarde (ganhando, perdendo, desistindo ou largando a chave):
     cada um volta pro lugar de onde saiu. Quem chama é o Jogo.copaAtual
     quando a chave sai do save */
  devolver(d, c){
    const e = c && c.emprestimo;
    if (!d || !e) return;
    const todos = (d.time || []).concat(d.pc || []);
    const acha = u => todos.find(p => p.uid === u);
    const cinto = e.cinto.map(acha).filter(Boolean), pc = e.pc.map(acha).filter(Boolean);
    const resto = todos.filter(p => !cinto.includes(p) && !pc.includes(p));
    if (cinto.length){ d.time = cinto; d.pc = pc.concat(resto); }
    c.emprestimo = null;
  },

  /* ---------- o banco: um reserva entra no lugar de um dos seis, uma vez por luta ---------- */
  trocouNaRodada(c){ return !!(c && c.troca && c.troca.rodada === c.rodada); },
  podeTrocar(c){ return !!(c && Array.isArray(c.reservas) && c.reservas.length && !this.trocouNaRodada(c)); },
  htmlDoTime(c){
    if (!c || !Array.isArray(c.time)) return '';
    const d = Estado.dados, todos = (d.time || []).concat(d.pc || []);
    const acha = u => todos.find(p => p.uid === u);
    const pk = (p, cls) => p ? `<span class="copa-pk${p.hp <= 0 ? ' caido' : ''}${cls ? ' ' + cls : ''}" title="${UI.esc(nomeExib(p))} · Nv ${p.nivel} · HP ${p.hp}/${p.hpMax}">${imgSprite(p, 'icone')}<small>Nv ${p.nivel}</small></span>` : '';
    const t = this.trocouNaRodada(c) ? c.troca : null;
    const time = c.time.map(u => pk(acha(u), t && u === t.entra ? 'entrou' : '')).join('');
    const banco = (c.reservas || []).map(u => pk(acha(u), 'reserva')).join('');
    return `<div class="copa-time">
      <div class="copa-time-cab"><b>Seu time</b><small>${porExtenso(c.time.length)} na arena${(c.reservas || []).length ? ` · ${porExtenso(c.reservas.length)} no banco` : ''}</small></div>
      <div class="copa-time-lista">${time}</div>
      ${banco ? `<div class="copa-time-cab banco"><b>No banco</b></div><div class="copa-time-lista banco">${banco}</div>` : ''}
    </div>`;
  },
  /* a troca mora junto das outras ações do chaveamento, depois da cura:
     a primeira tecla continua sendo entrar na arena */
  botaoDaTroca(c){
    if (!c || !Array.isArray(c.reservas) || !c.reservas.length) return '';
    const d = Estado.dados, todos = (d.time || []).concat(d.pc || []);
    const acha = u => todos.find(p => p.uid === u);
    if (this.trocouNaRodada(c)){
      const e = acha(c.troca.entra), s = acha(c.troca.sai);
      return `<button class="escolha utilitaria com-icone" onclick="CopaSevii.desfazerTroca()">${svgIcone('troca')}<span class="esc-rot">Desfazer a troca<small class="esc-det">${UI.esc(e ? nomeExib(e) : '?')} entrou no lugar de ${UI.esc(s ? nomeExib(s) : '?')}</small></span></button>`;
    }
    return `<button class="escolha menu com-icone" style="--ac:#3ccfb4" onclick="CopaSevii.trocar()">${svgIcone('troca', '', '--ac:#3ccfb4')}<span class="esc-rot">Trocar um do banco<small class="esc-det">um por luta</small></span></button>`;
  },
  trocar(){
    const c = Jogo.copaAtual;
    if (!this.podeTrocar(c)) return this.tela();
    if (!this._troca || this._troca.rodada !== c.rodada) this._troca = {rodada:c.rodada, entra:null, sai:null};
    UI.telaConversa({num:'Torneio das Ilhas', titulo:'Trocar um do banco', loc:PREMIO_COPA[c.rodada].rodada,
      falas:['O juiz da quadra espera com a prancheta, e o lápis parado em cima da sua linha.'],
      extra:`<div id="copa-troca" class="copa-troca">${this.trocaHTML()}</div>`,
      botoes:[{texto:'Voltar ao chaveamento', acao:'CopaSevii.tela()'}]});
  },
  trocaHTML(){
    const c = Jogo.copaAtual, t = this._troca || {};
    if (!c) return '';
    const d = Estado.dados, todos = (d.time || []).concat(d.pc || []);
    const acha = u => todos.find(p => p.uid === u);
    const item = (u, papel) => {
      const p = acha(u);
      if (!p) return '';
      return `<button class="escolha com-item quadra-pk${t[papel] === u ? ' escolhido' : ''}" data-uid="${UI.esc(u)}" onclick="CopaSevii.escolherTroca('${papel}', this.dataset.uid)">
        <span class="creche-pk">${imgSprite(p, 'icone')}<span>${UI.esc(nomeExib(p))} <small>Nv ${p.nivel} · HP ${p.hp}/${p.hpMax}</small></span></span>
        <span class="quadra-ordem">${t[papel] === u ? (papel === 'entra' ? 'entra' : 'sai') : ''}</span></button>`;
    };
    const pronto = t.entra && t.sai;
    return `<h3 class="sec-acao">Quem entra</h3><div class="escolhas quadra-lista">${(c.reservas || []).map(u => item(u, 'entra')).join('')}</div>
      <h3 class="sec-acao">Quem sai</h3><div class="escolhas quadra-lista">${c.time.map(u => item(u, 'sai')).join('')}</div>
      <div class="escolhas"><button id="copa-trocar" class="escolha com-icone luta" onclick="CopaSevii.confirmarTroca()"${pronto ? '' : ' disabled'}>${svgIcone('troca')}<span class="esc-rot">${pronto
        ? `${UI.esc(nomeExib(acha(t.entra)))} entra no lugar de ${UI.esc(nomeExib(acha(t.sai)))}` : 'Escolha quem entra e quem sai'}</span></button></div>`;
  },
  escolherTroca(papel, uid){
    if (!this._troca || (papel !== 'entra' && papel !== 'sai')) return;
    this._troca[papel] = this._troca[papel] === uid ? null : uid;
    const el = document.getElementById('copa-troca');
    if (el) el.innerHTML = this.trocaHTML();
  },
  confirmarTroca(){
    const c = Jogo.copaAtual, t = this._troca;
    if (!this.podeTrocar(c) || !t || !t.entra || !t.sai) return this.tela();
    const i = c.time.indexOf(t.sai), j = c.reservas.indexOf(t.entra);
    if (i < 0 || j < 0) return this.tela();
    c.time[i] = t.entra; c.reservas[j] = t.sai;
    c.troca = {rodada:c.rodada, entra:t.entra, sai:t.sai};
    this._troca = null;
    this.alinhar(c);
    Estado.salvar('auto');
    this.tela();
  },
  /* antes de entrar na arena, a troca ainda se desfaz */
  desfazerTroca(){
    const c = Jogo.copaAtual, t = c && c.troca;
    if (!this.trocouNaRodada(c)) return this.tela();
    const i = c.time.indexOf(t.entra), j = c.reservas.indexOf(t.sai);
    if (i >= 0 && j >= 0){ c.time[i] = t.sai; c.reservas[j] = t.entra; }
    c.troca = null;
    this.alinhar(c);
    Estado.salvar('auto');
    this.tela();
  },

  lutar(){
    const c = Jogo.copaAtual;
    if (!c) return this.tela();
    this.alinhar(c);
    if (!Estado.primeiroApto()) return this.resultado({resultado:'derrota'});
    const adv = c.adv || (c.adv = adversarioDaVez(c));
    const f = quemNaCopa(adv.id);
    Veteranos.iniciarLuta(adv.nome, adv.time, {id:adv.id, tipo:'copa', arena:'ginasio', erroIA:ERRO_IA_COPA[c.rodada], vontadeIA:VONTADE_IA_COPA[c.rodada]});
    const ja = (Estado.dados.npcs[f.nome] || {}).memorias;
    UI.telaBatalha([`${PREMIO_COPA[c.rodada].rodada} — ${adv.nome}`,
      `${f.nome}: ${txt(f.torneio)}`,
      ja ? null : `${f.nome} entra pelo túnel do outro lado, ${f.classe.toLowerCase()} ${f.deDito || 'de ' + f.de}.`].filter(Boolean));
  },

  premio(venceu){
    const c = Jogo.copaAtual;
    if (!c) return 0;
    const pr = PREMIO_COPA[c.rodada];
    return venceu ? pr.dinheiro : Math.round(pr.dinheiro * 0.2);
  },

  /* fim da tarde: quem levou o título fica guardado (o capítulo conta) */
  guardarCampeao(c, quem){
    const d = Estado.dados;
    Sevii.reg(d).campeao = quem && quem.voce ? {voce:true} : {id:quem && quem.id, nome:quem && (quem.curto || quem.nome)};
  },
  botoesDoFim(c){
    return c && c.historia ? [{texto:'Sair da arena.', acao:'CopaSevii.voltarPraHistoria()', classe:'fim'}] : null;
  },
  /* a chave da história devolve pra cena */
  voltarPraHistoria(){
    const d = Estado.dados, v = d.copaVolta;
    delete d.copaVolta;
    if (!v) return Exploracao.tela();
    Jogo.irPara(v);
  },

  resultado(fim){
    const c = Jogo.copaAtual;
    Jogo.veteranoAtual = null;
    Jogo.batalhaLivre = false;
    if (!c) return Exploracao.tela();
    if (fim.resultado === 'gameover'){ Jogo.copaAtual = null; return UI.telaGameOver('Você caiu na arena da Ilha Sete, com a arquibancada de pedra inteira de pé.'); }
    const d = Estado.dados;
    const adv = c.adv || (c.adv = adversarioDaVez(c));
    const f = quemNaCopa(adv.id);
    const R = PREMIO_COPA.length, pr = PREMIO_COPA[c.rodada];
    const diz = t => fala(f.nome, String(txt(t) || '').replace(/^["“]|["”]$/g, ''));
    const venceu = fim.resultado === 'vitoria';
    const avisos = [];
    const valor = this.premio(venceu);
    Estado.j.dinheiro += valor;
    Historia.aplicar({npc:{nome:f.nome, opiniao: venceu ? 1 : 0, memoria: venceu ? `Perdeu pra você ${naRodada(pr.rodada)} do Torneio das Ilhas.` : `Ganhou de você ${naRodada(pr.rodada)} do Torneio das Ilhas.`}});
    const historia = c.historia;

    if (!venceu){
      const rodada = c.rodada;
      const campeao = terminarSemVoce(c, rodada);
      const vice = c.chave[R - 1].map(x => c.inscritos[x]).find(x => x !== campeao && !x.voce) || null;
      const chave = UI.chaveDoTorneio(c);
      this.guardarCampeao(c, campeao);
      Jogo.copaAtual = null;
      sairDaArena();
      if (historia) d.copaVolta = historia.derrota;
      avisos.push({tipo:'item', texto:`Premiação por participação: +${valor.toLocaleString('pt-BR')} ₽`});
      /* perder a final é a prata: o título de Vice das Ilhas (titulos.js) */
      if (rodada === R - 1){
        d.copasVice = (d.copasVice || 0) + 1;
        if (d.copasVice === 1 && typeof Titulos !== 'undefined') avisos.push(Titulos.aviso('vice_ilhas'));
      }
      Estado.registrar(`Eliminad{o|a} do Torneio das Ilhas por ${f.nome} ${naRodada(pr.rodada)}. O título ficou com ${campeao.curto || campeao.nome}.`);
      Estado.salvar('auto');
      const levou = rodada === R - 1
        ? `O título fica com ${f.nome}. O seu nome fica do lado, na lousa da final, até o rapaz da cal apagar.`
        : campeao.id === adv.id
          ? `${f.nome} vai até o fim: o título é ${f.f ? 'dela' : 'dele'}${vice ? `, numa final contra ${vice.curto || vice.nome}` : ''}.`
          : `A tarde segue sem você. O título fica com ${campeao.curto || campeao.nome}${vice ? `, que ganha de ${vice.curto || vice.nome} na final` : ''}.`;
      return Jogo.resolverPendencias(() => UI.telaResultadoLiga({
        titulo:'Eliminad{o|a}', sub:`Torneio das Ilhas · ${pr.rodada}`, loc:'Ilha Sete',
        quem:f.nome, falas:[diz(f.vence), levou,
          historia ? 'A arquibancada de pedra aplaude quem sai, como aplaude quem fica. Aqui ninguém vaia: a ilha é pequena demais pra isso.'
                   : Sevii.partiu(d) ? 'O Torneio das Ilhas é todo domingo, e a balsa de Kanto traz gente nova a cada um.'
                   : 'O Torneio das Ilhas é todo domingo. Quem veio de longe ainda está por aqui.'],
        chave, avisos, venceu:false, botoes:this.botoesDoFim({historia})
      }));
    }

    avisos.push({tipo:'item', texto:`+${valor.toLocaleString('pt-BR')} ₽`});
    for (const [n, q] of Object.entries(pr.itens || {})){ Estado.darItem(n, q); avisos.push({tipo:'item', texto:`Recebeu ${q}× ${n}.`}); }
    const fama = repDaRodada('sevii', c.rodada, pr.rep);
    if (fama){
      const m = Estado.mudarRep('bom', fama, `Avançou ${naRodada(pr.rodada)} do Torneio das Ilhas`, {rep:{notorio:true, peso:3}});
      if (m && m.mudou) avisos.push({tipo:'rep', texto:`Reputação: ${m.de} → ${m.para}`});
    }
    fecharRodada(c, c.rodada, true);
    c.rodada++;
    const ganhos = Object.assign({}, pr.itens || {});
    const festa = () => Vitoria.rodada({
      rodadas: PREMIO_COPA.map(r => r.rodada), feitas: c.rodada,
      adversario: f.nome, nome:'Torneio das Ilhas', f:false, cor:'#2fb5a3', metal:'ouro',
      conta: `${d.copasVencidas || 1}º título`, ganho: valor, itens: ganhos
    });
    if (c.rodada >= R){
      const chave = UI.chaveDoTorneio(c);
      this.guardarCampeao(c, {voce:true});
      Jogo.copaAtual = null;
      sairDaArena();
      d.copasVencidas = (d.copasVencidas || 0) + 1;
      if (d.copasVencidas === 1){
        Estado.darItem('Troféu das Ilhas', 1);
        ganhos['Troféu das Ilhas'] = 1;
        avisos.push({tipo:'item', texto:'Recebeu 1× Troféu das Ilhas.'});
        if (typeof Titulos !== 'undefined') avisos.push(Titulos.aviso('ilhas'));
      }
      Estado.marcar('sv_campeao_das_ilhas');
      Estado.registrar(`Venceu o Torneio das Ilhas, na Ilha Sete (${d.copasVencidas}ª vez).`);
      if (historia) d.copaVolta = historia.vitoria;
      Estado.salvar('auto');
      return Jogo.resolverPendencias(() => { UI.telaResultadoLiga({
        titulo:'{CAMPEÃO|CAMPEÃ} DAS ILHAS', sub:`Torneio das Ilhas · ${d.copasVencidas}º título`, loc:'Ilha Sete',
        quem:f.nome, falas:[diz(f.perde),
          'A arquibancada de pedra levanta inteira, e o barulho desce o morro até o cais.',
          d.copasVencidas === 1 ? 'O rapaz da cal já está na lousa da entrada, com o pincel molhado, esperando você dizer como se escreve o seu nome.' : 'Na lousa da entrada, o seu nome ganha mais um risco do lado.'],
        chave, avisos, venceu:true, botoes:this.botoesDoFim({historia})
      }); Vitoria.mostrar(festa()); });
    }
    c.adv = adversarioDaVez(c);
    if (c.rodada === R - 1) this.ovoDoFlorian(d, avisos);
    const tirou = quemOProximoTirou(c);
    Estado.salvar('auto');
    Jogo.resolverPendencias(() => { UI.telaResultadoLiga({
      titulo:`${f.nome} derrotad${f.f ? 'a' : 'o'}`, sub:`Torneio das Ilhas · ${rodadaVencida(pr.rodada)}`, loc:'Ilha Sete',
      quem:f.nome, falas:[diz(f.perde),
        tirou ? `Na quadra de baixo, ${c.adv.nome} passou por ${tirou.nome}.` : null,
        `Próxima: ${PREMIO_COPA[c.rodada].rodada}, contra ${c.adv.nome}.`,
        'Meia hora entre uma luta e outra. Dá pra curar o time.'],
      avisos, venceu:true, copa:true
    }); Vitoria.mostrar(festa()); });
  },

  /* a tradição do Florian (o jantar do Anne): um ovo da linhagem pra quem
     chega na final, uma vez, se a caixa térmica voltou pra ele. Depois do
     Anne, o ovo espera com a dona da pousada, pra quem o Florian conheceu.
     Quem já tinha o título de antes desta regra ganhou o ovo com ele */
  ovoDoFlorian(d, avisos){
    if (d.flags.sv_ovo_do_florian || (d.copasVencidas || 0) >= 1 || !d.flags.sv_rec_ovos) return;
    const foi = Sevii.partiu(d);
    if (foi && !Sevii.conheceu('florian', d)) return;
    Estado.marcar('sv_ovo_do_florian');
    d.ovos = d.ovos || [];
    d.ovos.push({dex:133, choca:Creche._agora() + HORAS_DO_OVO});
    Creche.sincronizarOvos();
    avisos.push({tipo:'item', texto: foi
      ? `A dona da pousada desce até a arena com uma caixa térmica. Dentro, um ovo e um bilhete na letra do Florian: "Pra quando você chegar na final." Recebeu 1× ${NOME_DO_OVO}.`
      : `O Florian desce da arquibancada com um ovo nas duas mãos, pra quem chegou na final. Recebeu 1× ${NOME_DO_OVO}.`});
  },

  /* os vinte minutos curam quem está na folha: os seis e o banco */
  curar(){
    const d = Estado.dados, c = Jogo.copaAtual;
    const todos = (d.time || []).concat(d.pc || []);
    const quem = c && Array.isArray(c.inscricao) ? todos.filter(p => c.inscricao.includes(p.uid)) : (d.time || []);
    quem.forEach(p => { if (!p.morto) curarTotal(p); });
    Estado.salvar('auto');
    this.tela();
  },
  desistir(){
    const c = Jogo.copaAtual;
    if (c && c.historia){
      /* na história, desistir é perder a vez: a tarde segue sem você */
      const campeao = terminarSemVoce(c, c.rodada);
      this.guardarCampeao(c, campeao);
      Estado.dados.copaVolta = c.historia.derrota;
      Jogo.copaAtual = null;
      sairDaArena();
      Estado.registrar('Desistiu do Torneio das Ilhas.');
      Estado.salvar('auto');
      return this.voltarPraHistoria();
    }
    Jogo.copaAtual = null;
    sairDaArena();
    Estado.salvar('auto');
    Exploracao.tela([{tipo:'info', texto:'Você sai da chave. O rapaz da cal apaga o seu nome da lousa com a manga.'}]);
  }
};
