/* chk-lutas — toda luta com gente do outro lado, de ponta a ponta.

   Abre o jogo no navegador e, pra cada luta que existe, nas duas fichas
   (Homem e Mulher):
     ginásios, Elite e Campeão, torneio, o Ezra e os rivais extras, os
     treinadores de estrada nos quatro escalões e no de depois do fim, os veteranos, a
     Conferência, as provas e as brigas de serviço da rede, as
     barreiras, as revanches do PokéNav e toda luta marcada nas cenas
     dos capítulos;
   começa a luta pela função de verdade e confere:
     - a luta começou, o adversário tem rosto (arquivo no disco) e o
       time existe (espécie no DEX, golpes que existem em GOLPES);
     - dois turnos rodam sem erro;
     - vencendo e perdendo: a fala do resumo, a tela seguinte, e a cena
       pra onde a luta manda existe (o motor avisa "Cena inexistente");
     - nenhum texto quebrado na tela: undefined, NaN, [object, ${,
       marca de gênero sem resolver ({o|a}, {casa:…}).
   Gating (insígnia, ordem dos ginásios) é desligado de propósito: aqui
   se testa a fala e o time, não a porta.
   DIFICULDADE=facil|dificil roda tudo na outra dificuldade da jornada
   (dificuldade.js): o nível da apresentação tem que bater com o do
   Pokémon, e o item que o ás do Difícil segura tem que existir.
   SO=texto roda só as lutas com esse texto no nome (SO=defesa).
   Precisa do playwright: NODE_PATH=<onde ele está> node ferramentas/chk-lutas.js */
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '..');

(async () => {
  const b = await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
  const p = await b.newPage();
  const errosPagina = [], cenaInexistente = [];
  p.on('pageerror', e => errosPagina.push(e.message));
  p.on('console', m => { if (/Cena inexistente/.test(m.text())) cenaInexistente.push(m.text()); });
  await p.goto('file://' + path.join(raiz, 'index.html'));
  await p.waitForTimeout(800);
  await p.evaluate(x => { window.__DIF = x.dif; window.__SO = x.so; }, {dif:process.env.DIFICULDADE || '', so:process.env.SO || ''});

  const r = await p.evaluate(() => {
    const out = {casos:0, problemas:[], rostos:{}, falas:0};
    const prob = (caso, m) => out.problemas.push(`${caso}: ${m}`);
    /* sem animação: o teste não espera a encenação */
    if (typeof Efeitos !== 'undefined'){ Efeitos.encenar = async () => {}; Efeitos.abertura = async () => {}; Efeitos.entrada = async () => {}; }
    UI.rolarTopo = () => {};
    /* gating fora */
    statusGinasio = () => ({estado:'disponivel'});
    if (typeof statusElite4 === 'function') statusElite4 = () => ({estado:'disponivel'});
    if (typeof statusTorneio === 'function') statusTorneio = () => ({estado:'disponivel'});
    if (typeof statusConferencia === 'function') statusConferencia = () => ({estado:'disponivel'});

    const QUEBRADO = /undefined|NaN|\[object|\$\{|\{[a-zà-úA-Z ]*\|[^}]*\}|\{casa:|\{pk:|\{pico\}|\{idade|\{saida\}/;
    const textoDaTela = () => [document.getElementById('app'), document.querySelector('.modal'), document.querySelector('.nav-tela')]
      .filter(Boolean).map(e => e.innerText).join('\n');

    const preparar = (gen, ins, cap) => {
      Estado.novo({nome: gen === 'Homem' ? 'Davi' : 'Ana', genero:gen, cidade:'Pallet', casaNome:'Delia', casaQuem:'mãe', nascimento:{dia:3, mes:9}});
      const d = Estado.dados;
      if (window.__DIF) d.config.dificuldade = window.__DIF;
      d.modo = 'mundo'; d.flags.tem_pokedex = true; d.flags.tem_licenca = true;
      d.capitulo = cap; d.insignias = GINASIOS.slice(0, ins).map(g => g.insignia || g.id);
      d.time = [6, 9, 3, 65, 94, 149].map(x => criarPokemon(x, 70));
      d.relogio.hora = 12;
      Mundo.viajar('viridian');
      Jogo.cenaBatalha = Jogo.ginasioAtual = Jogo.eliteAtual = Jogo.torneioAtual = Jogo.rivalAtual = null;
      Jogo.revancheAtual = Jogo.veteranoAtual = Jogo.estradaAtual = Jogo.redeAtual = Jogo.patrulhaAtual = Jogo.defesaAtual = null; Jogo.batalhaLivre = false;
      return d;
    };

    const checarTime = (caso) => {
      const time = [Batalha.inimigo, ...(Batalha.timeInimigo || [])];
      for (const x of time){
        if (!x || !DEX[x.dex]) { prob(caso, `Pokémon inexistente no time (${x && x.dex})`); continue; }
        if (!x.golpes || !x.golpes.length) prob(caso, `${DEX[x.dex].nome} sem golpe`);
        for (const g of (x.golpes || [])) if (!GOLPES[g.nome]) prob(caso, `${DEX[x.dex].nome} com golpe inexistente: ${g.nome}`);
        if (!(x.nivel >= 1 && x.nivel <= 100)) prob(caso, `${DEX[x.dex].nome} com nível ${x.nivel}`);
        if (x.segurando && !ITENS_INFO[x.segurando]) prob(caso, `${DEX[x.dex].nome} segura um item que não existe: ${x.segurando}`);
        if (x.hpMax !== x.stats.hp) prob(caso, `${DEX[x.dex].nome} com HP máximo ${x.hpMax} e atributo ${x.stats.hp}`);
      }
      /* a apresentação diz o nível de quem entra, depois da dificuldade */
      const ini = (Batalha.eventos || []).find(e => e.tipo === 'inicio');
      const nv = ini && /\(Nv (\d+)/.exec(ini.texto || '');
      if (nv && Batalha.inimigo && +nv[1] !== Batalha.inimigo.nivel) prob(caso, `a apresentação diz Nv ${nv[1]} e quem entra é Nv ${Batalha.inimigo.nivel}`);
    };

    const umaLuta = (caso, gen, ins, cap, iniciar, resultado) => {
      const d = preparar(gen, ins, cap);
      out.casos++;
      try { iniciar(d); } catch (e) { prob(caso, `ao começar: ${e.message}`); return; }
      if (!Batalha.ativo) { prob(caso, 'a luta não começou'); return; }
      const tela0 = textoDaTela();
      const nome = Batalha.treinador;
      if (nome){
        const src = retratoDe(nome) || rostoGenerico(nome);
        if (!src) prob(caso, `sem rosto: ${nome}`); else out.rostos[src] = 1;
      }
      checarTime(caso);
      try { for (let i = 0; i < 2 && Batalha.ativo; i++) Batalha.acao({tipo:'golpe', indice:0}); }
      catch (e) { prob(caso, `no turno: ${e.message}`); }
      let fim;
      try { fim = Batalha.ativo ? Batalha.encerrar(resultado).fim : (Batalha.fim || {resultado}); }
      catch (e) { prob(caso, `ao encerrar: ${e.message}`); return; }
      if (fim.resultado !== resultado) fim = Object.assign({}, fim, {resultado});
      let linhas = [];
      try { linhas = Jogo.resumoFimDeBatalha(fim).linhas; } catch (e) { prob(caso, `no resumo: ${e.message}`); }
      try { Jogo.finalizarBatalha(fim); } catch (e) { prob(caso, `depois da luta: ${e.message}`); }
      const tela1 = textoDaTela();
      out.falas += linhas.length;
      for (const [onde, t] of [['entrada', tela0], ['resumo', linhas.map(l => concordaJogador(String(l.texto))).join('\n')], ['depois', tela1]]){
        const m = t.match(QUEBRADO);
        if (m) prob(caso, `texto quebrado na ${onde}: "${t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\n/g, ' ')}"`);
      }
      if (resultado === 'vitoria' && nome && !linhas.some(l => /venceu/i.test(l.texto))) prob(caso, 'resumo da vitória sem a linha de vitória');
    };

    const casos = [];
    const add = (nome, ins, cap, iniciar) => casos.push({nome, ins, cap, iniciar});

    /* ginásios */
    GINASIOS.forEach((g, i) => add(`ginásio ${g.lider}`, i, 6 + i * 2, () => Jogo.desafiarGinasio(g.id)));
    /* Elite e Campeão */
    ELITE4.forEach((e, i) => add(`Elite ${e.nome}`, 8, 22, () => { Jogo.eliteAtual = {indice:i, campeao:false}; Jogo.batalhaElite(); }));
    add('Campeão', 8, 22, () => { Jogo.eliteAtual = {indice:4, campeao:true}; Jogo.batalhaElite(); });
    /* os titulares de volta (titulares.js): cada porta com o dono, a
       Agatha também com raiva, e o Lance com os três de volta */
    Object.values(TITULARES).forEach(t => add(`Elite ${t.nome} (de volta)`, 8, 22, d => {
      d.flags['titular_' + t.id] = 'voltou'; Jogo.eliteAtual = {indice:t.porta, campeao:false}; Jogo.batalhaElite(); }));
    add('Elite Agatha (com raiva)', 8, 22, d => {
      d.flags.titular_agatha = 'voltou'; d.flags.agatha_com_raiva = true; d.flags.usou_escudo = true;
      Jogo.eliteAtual = {indice:2, campeao:false}; Jogo.batalhaElite(); });
    add('Elite Lance (os três de volta)', 8, 22, d => {
      ['lorelei', 'bruno', 'agatha'].forEach(id => { d.flags['titular_' + id] = 'voltou'; });
      Jogo.eliteAtual = {indice:3, campeao:false}; Jogo.batalhaElite(); });
    /* torneio: a chave sorteada, andando até cada rodada pelas funções
       do jogo (as outras quadras se decidem no dado), e a luta daquela
       rodada; vencer a final é o título, perder é a tarde sem você */
    const chaveAte = (rd, quem, qual = 'torneio') => {
      const t = novaChave(qual);
      for (let k = 0; k < rd; k++) fecharRodada(t, k, true);
      t.rodada = rd;
      if (quem){
        /* o inscrito na frente: a vaga do adversário vira a dele */
        const vaga = vagaDoAdversario(t), ja = t.inscritos.findIndex(x => x.id === quem.id);
        if (ja >= 0 && ja !== vaga) t.inscritos[ja] = t.inscritos[vaga];
        t.inscritos[vaga] = {id:quem.id, nome:quem.nome, curto:quem.curto || quem.nome, f:!!quem.f, de:quem.de || '', fala:quem.fala};
      }
      t.adv = adversarioDaVez(t);
      return t;
    };
    PREMIO_TORNEIO.forEach((pr, rd) => add(`torneio ${pr.rodada}`, 8, 22, () => {
      Jogo.torneioAtual = chaveAte(rd); Jogo.lutarRodadaTorneio(); }));
    /* e cada inscrito com time montado, nas quatro rodadas, cedo e tarde:
       o sorteio sozinho podia deixar um sem nunca entrar na arena */
    RIVAIS_TORNEIO.filter(r => r.linhas).forEach(r => [[1, 4], [6, 20]].forEach(([ins, cap]) => PREMIO_TORNEIO.forEach((pr, rd) =>
      add(`torneio ${r.nome} (${pr.rodada}, ${ins} insígnias)`, ins, cap, () => {
        Jogo.torneioAtual = chaveAte(rd, r); Jogo.lutarRodadaTorneio(); }))));
    /* o Ezra em cada arco, e os rivais extras */
    /* o Ezra em cada um dos cinco arcos, cedo e tarde */
    const arcoOriginal = arcoRival, arcoExtraOriginal = arcoRivalExtra;
    Object.keys(ARCOS_RIVAL).forEach(arco => [1, 6].forEach(ins => add(`Ezra ${arco} (${ins} insígnias)`, ins, 4 + ins * 2, () => {
      arcoRival = () => arco;
      try { Jogo.encontroRival = {tipo:'teo'}; Jogo.lutarRival(); } finally { arcoRival = arcoOriginal; }
      /* o resultado lê o arco de novo: deixa ele valendo até a luta acabar */
      arcoRival = () => arco; setTimeout(() => { arcoRival = arcoOriginal; }, 0);
    })));
    /* cada rival extra em cada arco dele */
    RIVAIS_EXTRA.forEach(R => Object.keys(R.arcos || {padrao:1}).forEach(arco => add(`rival ${R.nome} ${arco}`, 4, 14, () => {
      arcoRivalExtra = () => arco;
      registroRivais()[R.id] = registroRivais()[R.id] || {id:R.id, nome:R.nome, vitorias:0, derrotas:0, encontros:0, arco:'novo', ultimoCap:0};
      Jogo.encontroRival = {tipo:'extra', id:R.id}; Jogo.lutarRival(); })));
    RIVAIS_EXTRA.forEach(R => [2, 6].forEach(ins => add(`rival ${R.nome} (${ins})`, ins, 6 + ins * 2, () => {
      arcoRivalExtra = arcoExtraOriginal;
      /* no jogo, a luta só vem depois de ele virar seu rival */
      registroRivais()[R.id] = registroRivais()[R.id] || {id:R.id, nome:R.nome, vitorias:0, derrotas:0, encontros:0, arco:'novo', ultimoCap:0};
      Jogo.encontroRival = {tipo:'extra', id:R.id}; Jogo.lutarRival(); })));
    /* treinadores de estrada, nos quatro escalões */
    TREINADORES_ESTRADA.forEach(t => [0, 2, 4, 7].forEach(ins => add(`estrada ${t.id} (${ins})`, ins, 4 + ins * 2, () => {
      if (t.locais && t.locais[0]) Mundo.viajar(t.locais[0]);
      Estrada.desafiar(t.id, 'procurar'); })));
    /* e o quinto, depois do fim: quem já te parou volta uma vez, com o time
       de cima e um Pokémon a mais (estrada.js, ESCALOES_ESTRADA) */
    TREINADORES_ESTRADA.filter(t => !t.barreira).forEach(t => add(`estrada ${t.id} (depois do fim)`, 8, 28, d => {
      d.depoisDoFim = {final:'chk', dia:d.relogio.dia};
      if (t.locais && t.locais[0]) Mundo.viajar(t.locais[0]);
      Estrada.desafiar(t.id, 'procurar'); }));
    /* veteranos e Conferência */
    VETERANOS.forEach(v => add(`veterano ${v.nome}`, 8, 20, () => Veteranos.lutar(v.id)));
    if (typeof Conferencia !== 'undefined'){
      add('Conferência', 8, 24, d => { d.flags.campeao_de_kanto = true; Conferencia.iniciar(); if (!Batalha.ativo) Conferencia.lutar(); });
      /* cada um que pode cair na chave da Conferência (os veteranos dela
         e os convidados), nas quatro rodadas */
      VETERANOS.filter(v => v.conferencia).concat(CONVIDADOS_DA_CONFERENCIA).forEach(v => PREMIO_CONFERENCIA.forEach((pr, rd) =>
        add(`Conferência ${nomeDeLuta(v)} (${pr.rodada})`, 8, 24, d => {
          d.flags.campeao_de_kanto = true;
          Jogo.conferenciaAtual = chaveAte(rd, {id:v.id, nome:nomeDeLuta(v), curto:v.nome, f:!!v.f, fala:v.torneio}, 'conferencia');
          Conferencia.lutar(); })));
    }
    /* o Torneio das Ilhas (sevii-torneio.js): cada um do elenco nas quatro
       rodadas, na Ilha Sete, com o que a gangue levou fora do time dele */
    if (typeof CopaSevii !== 'undefined'){
      ELENCO_SEVII.forEach(f => PREMIO_COPA.forEach((pr, rd) => add(`Ilhas ${f.nome} (${pr.rodada})`, 8, 38, d => {
        d.flags.campeao_de_kanto = true; d.depoisDoFim = d.depoisDoFim || {final:'teste'};
        Mundo.viajar('ilha_sete');
        Jogo.copaAtual = chaveAte(rd, inscritoDaCopa(f), 'sevii');
        CopaSevii.lutar(); })));
      /* depois que o elenco embarca no Anne: quem atravessa de Kanto, nas
         quatro rodadas, com o time a mais de cada um */
      Object.keys(VIAJANTES_DA_COPA).forEach(id => PREMIO_COPA.forEach((pr, rd) => add(`Ilhas ${quemNaCopa(id).nome} (${pr.rodada})`, 8, 38, d => {
        d.flags.campeao_de_kanto = true; d.depoisDoFim = d.depoisDoFim || {final:'teste'};
        d.capitulosFechados = (d.capitulosFechados || []).concat(SEVII_CAPS);
        Sevii.reg(d).fimDoArco = d.relogio.dia - ESTADIA_DO_ELENCO - 1;
        Mundo.viajar('ilha_sete');
        Jogo.copaAtual = chaveAte(rd, inscritoDaCopa(quemNaCopa(id)), 'sevii');
        CopaSevii.lutar(); })));
      /* a chave da história: a Esme sem a Milotic, com a mochila da Etta de volta */
      add('Ilhas (história)', 8, 38, d => {
        d.flags.campeao_de_kanto = true; d.depoisDoFim = d.depoisDoFim || {final:'teste'}; d.flags.sv_rec_etta = true;
        Mundo.viajar('ilha_sete');
        CopaSevii.daHistoria({vitoria:'c38_campeao', derrota:'c38_caiu'}, CopaSevii.preSelecao());
        CopaSevii.lutar(); });
    }
    /* barreiras */
    (typeof BARREIRAS_DE_ESCOLHA !== 'undefined' ? BARREIRAS_DE_ESCOLHA : []).filter(x => x.luta)
      .forEach(x => add(`barreira ${x.id}`, 4, 14, () => Barreiras.fazer(x.id)));
    /* a rede: as quatro provas e toda briga de serviço, em cada ramo do teste */
    const naRede = (d, escalao, local) => {
      d.reputacao.eixo = 'ruim'; d.reputacao.ruim = 4;
      d.cargos = ['rocket'];
      d.rede = {escalao, pontos:30, servicos:{}, provas:{}, ultimoServico:null, fora:false};
      Mundo.viajar(local);
    };
    /* a lista é de linhas: base e evolução da mesma linha viram um só, e o time sai menor que o prometido */
    const tamanhoCerto = L => {
      const n = 1 + (Batalha.timeInimigo || []).length, quer = Math.min(L.tam, L.times.length);
      if (n !== quer) throw new Error(`time de ${n}, devia ter ${quer} (linha repetida em times?)`);
    };
    Object.entries(PROVAS_DA_REDE).forEach(([id, pv]) => add(`rede prova ${pv.nome}`, 4, ESCALOES[pv.escalao - 1].cap, d => {
      naRede(d, pv.escalao - 1, pv.local); Rede.lutar({tipo:'prova', id}); tamanhoCerto(pv); }));
    SERVICOS_DA_REDE.forEach(s => s.escolhas.forEach((e, i) => [null, 'bom', 'ruim'].forEach(ramo => {
      const L = ramo ? e[ramo] && e[ramo].luta : e.luta;
      if (!L) return;
      add(`rede ${s.id} ${i}${ramo ? ' ' + ramo : ''}`, 4, ESCALOES[s.escalao - 1].cap, d => {
        naRede(d, s.escalao, s.local); Rede.lutar({tipo:'servico', id:s.id, i, ramo}); tamanhoCerto(L); });
    })));
    /* a Patrulha na estrada (patrulha.js): a detenção, com o Zapdos
       visto na Pokébola, no começo e no fim do jogo, e a do fim */
    const naDetencao = (d, doFim) => {
      const z = criarPokemon(145, 50); d.time[5] = z;
      const L = Estado.lend(145); L.estado = 'capturado'; L.disposicao = 'prisioneiro';
      d.flags.captura_vista_145 = true; d.liga.avisos = 3; d.liga.detencao = true;
      if (doFim) d.depoisDoFim = {final:'posse', titulo:'Posse', s:'procurado', fecha:{}, desde:d.relogio.dia, tickDia:d.relogio.dia};
      Mundo.viajar('rota6'); Patrulha.onde = 'rota6';
    };
    [[2, 6], [8, 22]].forEach(([ins, cap]) => add(`Patrulha (${ins} insígnias)`, ins, cap, d => { naDetencao(d); Patrulha.lutar(); }));
    add('Patrulha (procurado do fim)', 8, 28, d => { naDetencao(d, true); Patrulha.lutar(); });
    /* a defesa do posto (defesa.js). Na porta, cada inscrito do torneio,
       cada um num degrau da fama da quadra, e o Ezra com a fama no alto.
       No ginásio, cada tipo de ginásio contra gente da estrada, com zero,
       três e sete insígnias (e a fama andando), descendo com o time do
       tipo que a quadra sugere, do cinto e do PC */
    const naDefesa = (d, tipo, ins, fama) => {
      if (tipo === 'elite') d.flags.venceu_a_elite = true;
      Cargos.conceder(tipo);
      const r = Defesa.estado(tipo);
      r.seguidas = fama;
      r.desafio = {quem:ins.id, nome:ins.nome, curto:ins.curto || ins.nome, f:!!ins.f, de:ins.de || '', fala:'Vim.', fama,
        dia:d.relogio.dia, ate:d.relogio.dia + 3, cap:capNaJornada(d)};
      Mundo.viajar(tipo === 'lider' ? r.ginasio : 'planalto');
      Defesa.lutar(tipo);
    };
    const naQuadra = (d, T, n, fama) => {
      Cargos.conceder('lider');
      const r = Defesa.estado('lider');
      r.tipo = T; r.abre = d.relogio.dia; r.seguidas = fama;
      /* o time do ginásio: o tipo em todo nível, no PC */
      const bases = Object.keys(DEX).map(Number).filter(x => x <= 251 && !DEX[x].preEvo);
      for (let nv = 6; nv <= 56; nv += 5){
        const ok = bases.map(x => formaAteONivel(finalDaLinha(x), nv)).filter(x => (DEX[x].tipos || []).includes(T));
        if (ok.length) d.pc.push(criarPokemon(ok[nv % ok.length], nv));
      }
      const t = Defesa.sortearDaEstrada(r, n);
      r.desafio = {quem:t.id, estrada:true, nome:nomeDeLuta(t), curto:t.nome, f:t.artigo === 'uma', de:'', ins:n, fala:'Vim.', fama,
        dia:d.relogio.dia, ate:d.relogio.dia + 3, cap:capNaJornada(d)};
      Mundo.viajar(r.ginasio);
      Defesa.lutar('lider', Defesa.preSelecao(n));
    };
    const umaVez = l => { const ja = new Set(); return l.filter(x => !ja.has(x.id) && ja.add(x.id)); };
    const graus = FAMA_DA_QUADRA.length;
    umaVez(RIVAIS_TORNEIO.filter(r => !r.cond && (r.linhas || r.veterano))).forEach((ins, i) => {
      const fama = (i + 2) % graus;
      add(`defesa da porta ${ins.curto || ins.nome} (fama ${fama})`, 8, 27, d => naDefesa(d, 'elite', ins, fama));
    });
    TIPOS.forEach((T, i) => [0, 3, 7].forEach((n, j) => {
      const fama = (i + j) % graus;
      add(`defesa do ginásio do tipo ${T} contra ${n} insígnias (fama ${fama})`, 8, 27, d => {
        if (TIPOS_JOHTO.includes(T)) DexNacional.liberar();
        naQuadra(d, T, n, fama); });
    }));
    /* o Ezra só desafia quem já conhece ele (sortearDesafiante): o rival e a opinião */
    add(`defesa da porta Ezra (fama ${graus - 1})`, 8, 27,
      d => { rival(); if (!d.npcs['Ezra']) d.npcs['Ezra'] = {nome:'Ezra', opiniao:1, memorias:[]};
        naDefesa(d, 'elite', inscritoDoTorneio('ezra'), graus - 1); });
    /* revanches */
    CONTATOS.filter(c => c.ginasio || c.rivalExtra || c.revanche).forEach(c => add(`revanche ${c.id}`, 6, 16, d => {
      d.revanches = {[c.id]: {local: Mundo.id()}}; Jogo.lutarRevanche(c.id); }));
    /* lutas de cena */
    for (const cap of CAPITULOS) for (const [id, cena] of Object.entries(cap.cenas)){
      if (!cena.batalha) continue;
      add(`cap ${cap.num} ${id}`, Math.min(8, Math.floor(cap.num / 3)), Math.floor(cap.num), d => {
        Historia.capAtual = cap; d.capitulo = Math.floor(cap.num); d.cena = id;
        Historia.cenaAtual = Object.assign({id}, cena);
        Jogo.iniciarBatalhaDaCena();
      });
    }

    /* SO=texto roda só as lutas com esse texto no nome */
    const lista = window.__SO ? casos.filter(c => c.nome.includes(window.__SO)) : casos;
    out.total = lista.length;
    for (const c of lista) for (const gen of ['Homem', 'Mulher']) for (const res of ['vitoria', 'derrota'])
      umaLuta(`${c.nome} [${gen[0]}/${res}]`, gen, c.ins, c.cap, c.iniciar, res);
    return out;
  });

  const quebrados = Object.keys(r.rostos).filter(s => !s.startsWith('data:') && !fs.existsSync(path.join(raiz, decodeURI(s))));
  /* o mesmo problema nas duas fichas e nos dois resultados aparece uma vez */
  const unicos = [...new Set(r.problemas.map(x => x.replace(/ \[[HM]\/(vitoria|derrota)\]/, '')))];
  console.log(`lutas: ${r.total} · rodadas: ${r.casos} (Homem e Mulher, vencendo e perdendo) · falas de resumo: ${r.falas}`);
  if (unicos.length){ console.log(`\nPROBLEMAS (${unicos.length}):`); unicos.slice(0, 120).forEach(x => console.log('  ' + x)); }
  if (quebrados.length){ console.log('\nROSTO QUE NÃO EXISTE:'); quebrados.forEach(x => console.log('  ' + x)); }
  const cenas = [...new Set(cenaInexistente)];
  if (cenas.length){ console.log('\nCENA INEXISTENTE:'); cenas.forEach(x => console.log('  ' + x)); }
  if (errosPagina.length){ console.log('\nERROS DE PÁGINA:'); [...new Set(errosPagina)].slice(0, 20).forEach(x => console.log('  ' + x)); }
  const ok = !unicos.length && !quebrados.length && !cenas.length && !errosPagina.length;
  if (ok) console.log('todas as lutas começam, rodam e terminam com fala, rosto e time certos.');
  await b.close();
  process.exit(ok ? 0 : 1);
})();
