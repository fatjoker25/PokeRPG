/* ============================================================
   JOGO — controle de fluxo
   ============================================================ */
/* Prêmio de cada batalha, num lugar só. O log de fim de batalha mostra
   o número ANTES de a tela de resultado pagar, e os dois têm que bater:
   se cada lado fizesse a própria conta, um dia um diria 1.200 e o outro
   pagaria 1.260. Mudou prêmio? Muda aqui, e a folha de regras junto. */
function premioGinasio(g, fim){
  const p = (g && g.premio) || {};
  return p.dinheiro ? Math.round(p.dinheiro * ((fim && fim.bonusDinheiro) || 1)) : 0;
}
function premioRevanche(){ return 900 + 420 * numInsignias(); }
function premioTorneio(t, venceu){
  const pr = PREMIO_TORNEIO[t.rodada];
  return venceu ? pr.dinheiro : Math.round(pr.dinheiro * 0.3);
}
/* Batalha de cena contra treinador paga como nos jogos: o valor da
   classe × o nível do último Pokémon dele (× o Amulet Coin). Quando
   a própria cena de vitória já te entrega dinheiro (o Ezra que tira do
   bolso, o envelope do torneio), o prêmio é esse — não paga em dobro. */
function premioCena(b){
  if (!b || b.tipo !== 'treinador') return {valor:0};
  /* a Elite não paga por cadeira, nem na ala nem no poço: o prêmio é o do título */
  if (b.elite !== undefined) return {valor:0};
  const cap = (typeof Historia !== 'undefined') ? Historia.capAtual : null;
  const v = cap && cap.cenas ? cap.cenas[b.vitoria] : null;
  const d = v && v.ef ? v.ef.dinheiro : null;
  if (typeof d === 'number' && d > 0) return {valor:d, pelaCena:true};
  const nivel = (Batalha.inimigo && Batalha.inimigo.nivel) || 1;
  return {valor: Math.round(pagaPorNivel(b.treinador || Batalha.treinador) * nivel * (Batalha.bonusDinheiro || 1))};
}

/* rival de estrada: perder pra ele custa isto */
function perdaRivalExtra(id){ return id === 'vasco' ? 1200 : 700; }

/* A primeira coisa que o adversário DIZ numa lista de falas: fala() com
   dono, ou frase inteira entre aspas numa linha de narração. É o que o
   log do fim de batalha cita, como a frase de derrota dos jogos. */
function primeiraFala(linhas, quem){
  for (const l0 of (linhas || [])){
    const l = (typeof l0 === 'function') ? l0(Estado.dados) : l0;
    if (!l) continue;
    if (typeof l === 'object' && l.diz) return `${l.quem || quem}: "${l.diz}"`;
    const m = /["\u201C]([^"\u201D]{3,}?[.!?\u2026])["\u201D]/.exec(String(l));
    if (m) return `${quem}: "${m[1]}"`;
  }
  return null;
}

const PERDA_RIVAL = 800;
const PREMIO_RIVAL_PARCEIRO = 3000;
const PREMIO_CAMPEAO = 80000;

const Jogo = {
  /* o que já subiu neste capítulo fica no save: recarregar não zera a trava */
  get subidosNoCap(){
    const d = Estado.dados; if (!d) return [];
    if (!d.subidos || d.subidos.cap !== d.capitulo) d.subidos = {cap:d.capitulo, lista:[]};
    return d.subidos.lista;
  },
  cenaBatalha: null,
  ginasioAtual: null,
  voltarDeGinasio: 'exploracao',
  eliteAtual: null,
  /* a defesa do seu ginásio ou da sua porta da Elite (defesa.js) */
  defesaAtual: null,
  revancheAtual: null,
  /* o chaveamento do Torneio Aberto mora no save (d.torneioAberto):
     recarregar entre uma rodada e outra volta pra chave, e luta
     começada noutro lugar tira o torneio de cena junto */
  get torneioAtual(){ const d = Estado.dados; return (d && d.torneioAberto) || null; },
  set torneioAtual(t){
    const d = Estado.dados;
    if (!d) return;
    if (t) d.torneioAberto = torneioDeAntes(t); else delete d.torneioAberto;
  },
  rivalAtual: null,
  encontroRival: null,
  estradaAtual: null,
  veteranoAtual: null,
  /* luta da rede (js/story/rede.js): {tipo:'prova'|'servico', id, i, ramo} */
  redeAtual: null,
  /* briga com a Patrulha na estrada (js/story/patrulha.js): {local} */
  patrulhaAtual: null,
  /* a chave da Conferência, do mesmo jeito: no save (d.conferenciaAberta) */
  get conferenciaAtual(){ const d = Estado.dados; return (d && d.conferenciaAberta) || null; },
  set conferenciaAtual(c){
    const d = Estado.dados;
    if (!d) return;
    if (c) d.conferenciaAberta = conferenciaDeAntes(c); else delete d.conferenciaAberta;
  },
  /* a chave da Copa das Ilhas (sevii-torneio.js), também no save (d.copaAberta) */
  get copaAtual(){ const d = Estado.dados; return (d && d.copaAberta) || null; },
  set copaAtual(c){
    const d = Estado.dados;
    if (!d) return;
    /* a chave saiu do save (fim da tarde, desistência, chave largada):
       quem estava no cinto e no PC antes da inscrição volta pro lugar */
    if (!c && d.copaAberta && typeof CopaSevii !== 'undefined') CopaSevii.devolver(d, d.copaAberta);
    if (c) d.copaAberta = c; else delete d.copaAberta;
  },
  depoisDaEstrada: null,

  /* ---------- início ---------- */
  iniciar(){
    if (typeof Relogio !== 'undefined') Relogio.iniciar();
    UI.init();
    UI.telaInicial();
  },

  novo(){
    const atual = Estado.saveCru('auto');
    if (Estado.existeSave('auto') && !confirm(`Isso apaga a Jornada ${Estado.jornada}${atual && atual.jogador.nome ? ` (${atual.jogador.nome})` : ''} deste navegador. Continuar?`)) return;
    Estado.apagarSave('auto');
    Estado.dados = null;
    UI.telaCriacao();
  },

  /* deArquivo: o save de um .json (ArquivoSave.usar) quando o navegador
     não deixou gravar no lugar do automático — a jornada roda da memória */
  continuar(deArquivo){
    if (!(deArquivo ? Estado.abrir(deArquivo) : Estado.carregar('auto'))) return UI.telaInicial();
    /* o toque guardado era da jornada de antes */
    this.chamadaAdiada = null;
    if (deArquivo) setTimeout(() => UI.avisar([{tipo:'perigo', texto:'Este navegador não deixou guardar a jornada: ela só existe aberta aqui. Use Salvar, no alto da tela, antes de fechar.', dura:9000}]), 600);
    /* recarregou no meio da luta: volta pra ela */
    if (Estado.dados.lutaSalva && typeof LutaSalva !== 'undefined' && LutaSalva.retomar()) return;
    /* recarregou entre duas rodadas do torneio: volta pra chave (quem
       saiu do Planalto sem desistir largou o torneio lá) */
    if (this.torneioAtual){
      if (Mundo.id() === 'planalto') return UI.telaTorneio();
      this.torneioAtual = null;
    }
    if (this.conferenciaAtual){
      if (Mundo.id() === 'planalto') return UI.telaConferencia();
      this.conferenciaAtual = null;
    }
    /* a Copa da história acabou e o recarregar caiu entre o resultado e a cena */
    if (Estado.dados.copaVolta && typeof CopaSevii !== 'undefined') return CopaSevii.voltarPraHistoria();
    if (this.copaAtual && typeof CopaSevii !== 'undefined'){
      if (Mundo.id() === 'ilha_sete') return CopaSevii.tela();
      this.copaAtual = null;
    }
    if (Estado.dados.modo === 'mundo' || !Estado.dados.cena){
      return Exploracao.tela([{tipo:'info', texto:'Você retoma o caminho de onde parou.'}]);
    }
    Historia.capAtual = Historia.capitulo(Estado.dados.capitulo);
    if (!Historia.capAtual) return Exploracao.tela();
    const cena = Historia.ir(Estado.dados.cena, false);
    UI.telaCena(cena, [{tipo:'info', texto:'Você retoma o caminho de onde parou.'}]);
  },

  criar(){
    const f = UI.lerCriacao();
    const erro = document.getElementById('f-erro');
    const falta = msg => { if (erro) erro.textContent = msg; return null; };
    if (!f.nome) return falta('Seu personagem precisa de um nome.');
    /* objetivo escolhido e frase apagada: a frase do rumo volta */
    if (!f.objetivo && f.meta && OBJETIVOS_DA_FICHA[f.meta]) f.objetivo = generoDaFicha(OBJETIVOS_DA_FICHA[f.meta].frase, f.genero);
    if (!f.objetivo) return falta('Escolha o que você quer: o objetivo aparece na história.');
    /* dia que não existe no mês (31 de abril) vira o último dia dele */
    const ult = [31,28,31,30,31,30,31,31,30,31,30,31][f.nascimento.mes - 1];
    if (f.nascimento.dia > ult) f.nascimento.dia = ult;
    f.idade = IDADE_SAIDA;
    if (!f.personalidade) f.personalidade = f.genero === 'Mulher' ? 'reservada' : 'reservado';
    if (!f.aparencia) f.aparencia = 'nada que chame atenção';
    if (!f.vestimenta) f.vestimenta = 'roupa comum e um casaco';

    Estado.novo(f);
    Estado.dados.config.ritmo = f.ritmo;
    Estado.dados.config.dificuldade = ['facil', 'normal', 'dificil'].includes(f.dificuldade) ? f.dificuldade : 'normal';

    Mundo.iniciar(f.cidade);
    Estado.dados.itens = {};                     // a mochila começa vazia

    let inicial;
    if (f.inicial === 'rand'){
      /* O que já estava na casa sai da tabela de inicial (entrega.js):
         a cidade natal ou o seu jeito, 1d6 cada. */
      const sorteio = sortearInicialDaCasa(f.cidade, [f.personalidade, f.objetivo].filter(Boolean).join(' '));
      Estado.registrar(sorteio.conta);
      inicial = criarPokemon(sorteio.dex, 5, {
        moral:100, naturezaVista:true,
        historia:'Já morava na sua casa quando você decidiu sair. Vínculo máximo.'
      });
    } else if (f.cidade !== 'Pallet'){
      /* Quem não nasceu em Pallet não recebe da mão do Professor: o
         laboratório manda alguém, uma vez por mês, com uma caixa
         térmica e um caderno. O bicho ainda não é seu — o capítulo 1
         começa na manhã da entrega. */
      Estado.dados.entrega = {};                 // a espécie se escolhe na frente da caixa
      Estado.marcar('espera_o_assistente');
      Estado.registrar(`${Estado.j.nome} se inscreveu em fevereiro e espera a perua do laboratório em ${Estado.j.cidade}.`);
      Estado.salvar('auto');
      return UI.telaCena(Historia.iniciarCapitulo(1), []);
    } else {
      /* Em Pallet quem entrega é o Professor, na rua, na manhã em que
         você sai de casa. Até lá o bicho não é seu: a manhã em casa
         começa sem ele, como começa pra quem espera a perua. */
      Estado.dados.entrega = {pallet:true};      // a espécie se escolhe na bandeja do Professor
      Estado.marcar('espera_o_professor');
      Estado.registrar(`${Estado.j.nome} vai escolher o primeiro Pokémon na bandeja do Professor, em Pallet.`);
      Estado.salvar('auto');
      return UI.telaCena(Historia.iniciarCapitulo(1), []);
    }
    Estado.adicionar(inicial);
    Estado.j.inicialDex = inicial.dex;          // Blue escolhe o contra do seu inicial
    Estado.j.inicialUid = inicial.uid;          // e é por ele que o jogo acha o seu, mesmo com outro da mesma linha no cinto
    iniciarRival();                             // e o rival escolhe o contra do seu também
    Estado.registrar(`${Estado.j.nome} saiu de ${Estado.j.cidade} com ${inicial.nome}.`);
    Estado.salvar('auto');

    const cena = Historia.iniciarCapitulo(1);
    UI.telaCena(cena, [{tipo:'pokemon', texto:`${inicial.nome} (Nv 5).`}]);
  },

  /* ---------- navegação ---------- */
  irPara(id, avisos){
    /* Experiência dada pela história (treino, semanas no Planalto) pode
       deixar golpe pra decidir ou evolução pendente: resolve antes de
       mostrar a cena, que é quando os jogos fariam. */
    const pendente = (Estado.dados.time || []).some(p => (p.aprenderPendente && p.aprenderPendente.length) || (p.evoPendente && !p.morto));
    if (pendente && !Batalha.ativo && !this._resolvendoCena){
      this._resolvendoCena = true;
      return this.resolverPendencias(() => { this._resolvendoCena = false; this.irPara(id, avisos); });
    }
    const cena = Historia.ir(id, true);
    avisos = (avisos||[]).concat(Historia.avisosCena||[]);
    Estado.salvar('auto');
    if (Estado.j.hp <= 0) return UI.telaGameOver('Você não aguentou os ferimentos.');
    if (this.ecoLivre){
      avisos = [{tipo:'eco', texto:this.ecoLivre}].concat(avisos||[]);
      this.ecoLivre = null;
    }
    UI.telaCena(cena, avisos);
  },

  escolher(i){
    const cena = Historia.cenaAtual;
    const e = (cena.escolhas||[])[i];
    if (!e) return;

    if (e.trocaNPC) return this.trocaComNPC(e);
    if (e.vendaTime) return this.venderDoTime(e);
    /* a Copa das Ilhas tem tela própria: a cena entrega a vez pra chave,
       e a chave devolve pra cena quando a tarde acaba (sevii-torneio.js) */
    if (e.copa && typeof CopaSevii !== 'undefined'){
      return CopaSevii.daHistoria(e.copa, null, {cena:Estado.dados.cena, i});
    }

    /* a opção conta como feita, e o efeito dela também só vale uma vez */
    const idCena = Estado.dados.cena;
    const repetida = !e.repetivel && Historia.jaEscolheu(idCena, i);
    Historia.marcarEscolha(idCena, i);

    /* se a opção escolhida era uma frase entre aspas, era a SUA boca:
       guarda a frase pra próxima cena saber de quem é aquele balão */
    const dito = /^[\u201C\"](.+)[\u201D\"]$/.exec(txt(e.texto).trim());
    UI.falaDoJogador = dito ? dito[1].trim() : null;

    const avisos = repetida ? [] : Historia.aplicar(e.ef);
    if (Estado.j.hp <= 0) return UI.telaGameOver('Você não aguentou os ferimentos.');
    this.irPara(e.vai, avisos);
  },

  /* ---------- AÇÃO LIVRE: o jogador escreve o que faz ---------- */
  acaoLivre(){
    const campo = document.getElementById('acao-livre');
    if (!campo) return;
    const texto = campo.value.trim();
    if (!texto) return;
    campo.value = '';

    const cena = Historia.cenaAtual;
    const disponiveis = (cena.escolhas||[])
      .map((e,i)=>({e,i}))
      .filter(x => Historia.disponivel(x.e, Estado.dados.cena, x.i));

    /* "qual é o seu nome?" é pergunta, não trilha: se tem alguém
       anônimo falando nesta cena, ela vira a ação de perguntar. */
    if (typeof perguntaDeNome === 'function' && perguntaDeNome(texto)){
      const alvos = this.anonimosDaCena();
      if (alvos.length){ this.ecoLivre = null; return this.perguntarNome(alvos[0]); }
    }

    const r = Entrada.interpretar(texto, disponiveis.map(x => x.e));
    if (!r) return;

    if (r.tipo === 'trilha'){
      const alvo = disponiveis[r.indice];
      this.ecoLivre = texto;
      return this.escolher(alvo.i);
    }

    // o jogo improvisa
    const imp = Entrada.improviso(r.intencao, cena);
    const avisos = [{tipo:'eco', texto:texto}];
    imp.texto.forEach(t => avisos.push({tipo:'info', texto:t}));
    if (imp.rep) Historia.aplicar({rep:imp.rep}).forEach(a => avisos.push(a));
    Estado.registrar(`Ação livre: "${texto}"`);
    Estado.salvar('auto');
    if (Estado.j.hp <= 0) return UI.telaGameOver('Você não aguentou.');
    UI.telaCena(Historia.ir(Estado.dados.cena, false), avisos);
  },

  /* Quem está falando nesta cena e ainda não tem nome. O jogo chama
     quase todo mundo pela função; perguntar o nome desfaz isso. */
  anonimosDaCena(){
    const cena = Historia.cenaAtual;
    if (!cena || typeof Nomes === 'undefined') return [];
    const vistos = [];
    for (const linha of (cena.texto || [])){
      const f = falaDe(linha);
      if (!f) continue;
      const rot = f.rotulo || f.quem;
      if (rot === Estado.j.nome) continue;
      if (!Nomes.podePerguntar(rot)) continue;
      if (!vistos.includes(rot)) vistos.push(rot);
    }
    return vistos;
  },

  perguntarNome(rotulo){
    const alvos = this.anonimosDaCena();
    const alvo = rotulo || alvos[0];
    if (!alvo) return;
    const r = Nomes.perguntar(alvo);
    /* avisos() já transforma em balão o que falaDe() reconhecer, então
       a fala vai crua e a narração vai como info. */
    const avisos = [{tipo:'eco', texto:'Como é o seu nome?'}];
    r.linhas.forEach(l => avisos.push(falaDe(l) ? {tipo:'info', texto:l}
                                                : {tipo:'info', texto: txt(l)}));
    Estado.registrar(r.nome
      ? `Perguntou o nome de "${alvo}". É ${r.nome}.`
      : `Perguntou o nome de "${alvo}". Não quis dizer.`);
    Estado.salvar('auto');
    UI.telaCena(Historia.ir(Estado.dados.cena, false), avisos);
  },

  observarCena(){
    Historia.marcarOlhada(Estado.dados.cena);
    const t = Dados.testeComTime(Estado.j.status.percepcao, 5, 'Percepção', 'cuidado');
    const cap = Historia.capAtual;
    const bons = [
      'Você para. Repara numa coisa que estava ali desde o começo e que você não tinha visto — e ela muda um pouco o peso do resto.',
      'Um detalhe que não muda o que dá pra fazer, mas muda o que significa fazer.',
      'Você olha as mãos das pessoas em vez do rosto. Mão mente menos.'
    ];
    const meios = [
      'Você olha mais um pouco e o que aparece é só o tempo passando.',
      'Nada novo. Mas você deixa de ter pressa, e isso vale alguma coisa.'
    ];
    const ruins = [
      'Você fica parad{o|a} tempo demais e perde o fio.',
      'Olhar sem saber o que procurar é só demorar.'
    ];
    const linha = (t.grau==='critico'||t.grau==='sucesso') ? Dados.escolher(bons)
                : t.grau==='parcial' ? Dados.escolher(meios) : Dados.escolher(ruins);
    UI.telaCena(Historia.ir(Estado.dados.cena, false), [{tipo:'info', texto:linha}]);
  },

  /* ---------- teste de perícia ---------- */
  rolarTeste(comVontade){
    const t = Historia.cenaAtual.teste;
    UI.limparDados();
    /* Vontade do treinador: 1 ponto, um sucesso a mais (Forçar o destino) */
    const vont = comVontade && Estado.vontadeJogador() > 0 ? 1 : 0;
    if (vont) Estado.j.vontade = Estado.vontadeJogador() - 1;
    const valor = Estado.j.status[t.status];
    /* o cinto conta: quem está com você pesa no teste, e quem te
       entende pesa mais ainda */
    const eixo = t.eixo || (typeof EIXO_DO_STATUS !== 'undefined' ? EIXO_DO_STATUS[t.status] : null);
    const r = eixo ? Dados.testeComTime(valor, t.dificuldade, t.nomeStatus, eixo, vont)
                   : Dados.teste(valor, t.dificuldade, t.nomeStatus, vont);
    const destino = t[r.grau] || t.falha || t.parcial;
    const aviso = [{tipo: (r.grau==='falha'?'dano':r.grau==='critico'?'rep':'info'),
      texto:`${Dados.contaDoTeste(r)} — ${r.texto}.`}];
    /* uma frase por bicho: se o temperamento já falou dele, a afinidade
       não fala de novo (e não desdiz) */
    const jaFalou = r.linhaTime && r.afinidade && r.afinidade.nome && r.linhaTime.includes(r.afinidade.nome);
    if (r.afinidade && r.afinidade.linha && !jaFalou) aviso.push({tipo:'natureza', texto:r.afinidade.linha});
    if (r.linhaTime) aviso.push({tipo:'natureza', texto:r.linhaTime});
    /* gastou a última: o corpo cobra quando a cena acaba */
    if (vont && Estado.vontadeJogador() === 0){
      const perde = Math.floor(Estado.j.hp / 2);
      Estado.j.hp -= perde;
      aviso.push({tipo:'dano', texto:`Você gastou toda a vontade que tinha. Quando a cena acaba, as pernas não seguram e você senta no chão até o mundo parar de girar. −${perde} HP.`});
    }
    this.irPara(destino, aviso);
  },

  /* ---------- sacrifício ---------- */
  sacrificar(uid){
    const cena = Historia.cenaAtual;
    const avisos = Historia.aplicar({mataEscolhido: cena.sacrificio.causa, uidAlvo: uid});
    this.irPara(cena.sacrificio.vai, avisos);
  },

  /* ---------- batalha ---------- */
  iniciarBatalhaDaCena(){
    const cena = Historia.cenaAtual;
    const b = cena.batalha;
    this.cenaBatalha = b;
    this.redeAtual = null; this.patrulhaAtual = null; this.defesaAtual = null;

    const meu = Estado.primeiroApto();
    if (!meu){
      Estado.dados.ultimaBatalha = {resultado:'semLuta'};
      return this.irPara(b.derrota || b.vitoria,
        [{tipo:'dano', texto:'Você não tem nenhum Pokémon em pé. Não dá para lutar.'}]);
    }

    let inimigo, timeInimigo, daElite = null;
    if (b.elite !== undefined){
      /* uma cadeira da Elite fora da ala (o poço do capítulo 26): quem
         senta nela hoje (o titular que voltou ou o substituto), com o
         time da ala */
      daElite = Titulares.membro(b.elite);
      const time = timeDaElite(daElite);
      inimigo = time[0];
      timeInimigo = time.slice(1);
    } else if (b.sevii && typeof Sevii !== 'undefined'){
      /* gente das ilhas (sevii.js): a ficha do elenco ou a gangue, no
         nível do seu time; `mais` sobe ou desce o nível */
      const quem = txt(b.sevii);
      const time = Sevii.timeDaLuta(quem, Sevii.nivel(Estado.dados, txt(b.mais) || 0), txt(b.tam) || null);
      time.forEach(x => { x.nomeAnunciado = true; });
      inimigo = time[0];
      timeInimigo = time.slice(1);
      if (!b.treinador) b.treinador = Sevii.nomeDaLuta(quem);
    } else if (b.comissao){
      // time de unidades fabricadas da Comissão
      const nvC = txt(b.nivel) || Historia.capAtual.nivelArea;
      const unidades = timeComissao(b.comissao, nvC);
      inimigo = unidades[0];
      /* quem traz Pokémon próprio além das unidades (timeExtra) põe no fim da fila */
      timeInimigo = unidades.slice(1).concat((b.timeExtra || []).map(x => criarPokemon(x.dex,
        x.nivel !== undefined ? txt(x.nivel) : Math.max(2, nvC + (x.mais || 0)), {segurando: x.segura || null})));
    } else {
      /* nível pode ser função: capítulo alcançável com progresso diferente
         não pode ter adversário de nível fixo. */
      const nvBase = txt(b.nivel) || Historia.capAtual.nivelArea;
      if (b.aleatorio) inimigo = sortearSelvagem(b.ambiente || Arenas.doCapitulo(Historia.capAtual), b.nivelBase || Historia.capAtual.nivelArea);
      else inimigo = criarPokemon(txt(b.dex), nvBase, Object.assign({selvagem: b.tipo === 'selvagem' || b.tipo === 'lendario',
        segurando: b.segura || null}, b.genero !== undefined ? {genero: txt(b.genero)} : {}));
      /* quem já caiu na cena e continua ali pra Pokébola (o Mewtwo de
         joelhos no 28) entra ferido: `ferido` é a fração do HP, no mínimo 1 */
      if (typeof b.ferido === 'number' && inimigo) inimigo.hp = Math.max(1, Math.round(inimigo.hpMax * b.ferido));
      /* `segura` é o item que o Pokémon leva na luta (o ás de quem compete) */
      timeInimigo = (b.timeExtra||[]).map(x => criarPokemon(x.dex,
        x.nivel !== undefined ? txt(x.nivel) : Math.max(2, nvBase + (x.mais || 0)), {segurando: x.segura || null}));
    }
    const permiteFuga = (typeof b.fuga === 'boolean') ? b.fuga : true;
    /* lendário visto em cena passa a rondar o mapa (lendarios-errantes.js) */
    if (b.tipo === 'lendario' && inimigo && DEX[inimigo.dex] && DEX[inimigo.dex].lendario) Estado.lend(inimigo.dex).visto = true;

    UI.limparDados();
    Batalha.iniciar(meu, inimigo, {
      tipo: b.tipo || 'selvagem',
      fuga: permiteFuga,
      treinador: daElite ? daElite.nome : b.treinador,
      timeInimigo,
      introducao: daElite ? `${daElite.nome} enviou ${nomeVisivel(inimigo)} (Nv ${inimigo.nivel})!` : b.intro,
      arena: b.arena || null,
      /* quem compete de verdade (as finais de torneio, a Elite) escolhe
         melhor o golpe e gasta Vontade com a chance cheia */
      erroIA: b.erroIA,
      vontadeIA: !!(b.vontadeIA || daElite),
      /* a Elite fala do próprio time, como na ala */
      revelarNatureza: !!daElite
    });
    UI.telaBatalha();
  },

  acaoBatalha(acao){
    /* A leitura da Pokédex tem tela própria: varredura animada e ficha. */
    if (acao.tipo === 'pokedex') return UI.escaneamento();
    /* clique no meio do voo da bola: o turno já foi resolvido, espera */
    if (this.animandoBola || this.encenando) return;
    if (acao.tipo === 'item' && typeof Som !== 'undefined') Som.efeito('item');
    UI.novaRodadaDeDados();
    const r = Batalha.acao(acao);
    /* o turno já está decidido: salva antes de animar, senão recarregar
       no meio da animação devolvia o turno de antes, pra rolar de novo */
    if (r.fim) this.fimPendente = r.fim;
    Estado.salvar('auto');

    /* O turno é tocado um evento por vez (golpe, dano, cura, condição);
       só depois a arena se acerta com o fim do turno. */
    const seguir = async () => {
      this.encenando = true;
      try {
        await Efeitos.encenar(r.eventos);
        const m = UI.atualizarArena();
        if (m && m.trocouA) await Efeitos.entrada(Batalha.aliado);
      } finally { this.encenando = false; }
      /* Golpe que não coube: a pergunta é na hora, na tela de batalha,
         antes de qualquer outra coisa — como nos jogos. */
      this.resolverGolpes('batalha', () => {
        if (r.precisaTrocar){ UI.trocaObrigatoria(r.reservas); return; }
        if (r.fim) return this.fimDeBatalha(r.fim);
        UI.acoesCombate();
        Estado.salvar('auto');
      });
    };

    /* Bola: primeiro a tela mostra o que aconteceu, depois o texto
       explica. O contrário entregaria o desfecho antes da chacoalhada. */
    const arremesso = (acao.tipo === 'bola' && typeof Captura !== 'undefined') ? Captura.ultimo : null;
    if (typeof Captura !== 'undefined') Captura.ultimo = null;
    if (!arremesso) return seguir();
    this.animandoBola = true;
    UI.animarArremesso(arremesso).then(() => { this.animandoBola = false; seguir(); });
  },

  /* ============================================================
     FIM DE BATALHA — a tela não fecha na hora
     O log conta o resultado como nos jogos: quem venceu, a fala do
     treinador, o dinheiro, e se a captura foi pro PC. Só o botão
     Continuar leva adiante — e antes disso rodam as evoluções.
     ============================================================ */
  fimDeBatalha(fim){
    const res = this.resumoFimDeBatalha(fim);
    UI.escreverLog(res.linhas);
    /* até o Continuar, o resultado viaja no save junto com a luta */
    this.fimPendente = fim;
    Estado.salvar('auto');
    UI.atualizarTopo();
    UI.mostrarContinuar(() => this.seguirDoFim(fim));
  },
  /* o que vem depois do Continuar: as evoluções, os apelidos e o
     resultado. Dá pra chamar de novo: quem já evoluiu e quem já ganhou
     nome saíram da fila, e o resultado limpa o fimPendente */
  seguirDoFim(fim){
    if (fim.resultado === 'gameover') return this.finalizarBatalha(fim);
    this.resolverEvolucoes(() => this.resolverApelidos(() => this.finalizarBatalha(fim)));
  },

  resumoFimDeBatalha(fim){
    const linhas = [];
    const nomeTrein = Batalha.treinador;
    const L = (tipo, texto) => linhas.push({tipo, texto});
    /* frase de derrota do treinador: a primeira fala do diálogo que a
       tela seguinte mostraria — e ela passa a começar da segunda */
    this.citacaoMostrada = false;
    const citar = (falas) => {
      const f = (falas || []).filter(Boolean)[0];
      if (!f) return;
      const t = (typeof f === 'string') ? f : (f.diz ? `${f.quem}: "${f.diz}"` : '');
      if (t){ L('citacao', t); this.citacaoMostrada = true; }
    };
    const dinheiro = (v) => {
      if (!v) return;
      L('premio', v > 0 ? `Você recebeu ${v.toLocaleString('pt-BR')} ₽.` : `Você entregou ${(-v).toLocaleString('pt-BR')} ₽.`);
    };
    const venceu = fim.resultado === 'vitoria';

    switch (fim.resultado){
      case 'vitoria':
        L('fim', nomeTrein ? `Você venceu ${nomeTrein}!` : 'Você venceu!');
        break;
      case 'captura': {
        const p = fim.pokemon;
        const noTime = p && (Estado.dados.time || []).some(x => x.uid === p.uid);
        L('fim', 'Captura concluída!');
        if (p && !noTime)
          L('pc', `O seu time já tem seis. ${nomeExib(p)} foi enviado para o PC do Centro Pokémon.`);
        break;
      }
      case 'derrota':
        L('fimRuim', nomeTrein ? `${nomeTrein} venceu.` : 'Você perdeu essa.');
        break;
      case 'gameover':
        L('fimRuim', 'Não sobrou ninguém em pé.');
        break;
      case 'fuga': case 'escapou':
        L('fim', 'Você fugiu em segurança.');
        break;
      case 'encarou':
        L('fim', 'Ele recuou.');
        break;
    }

    /* o que cada tipo de batalha paga — pelas mesmas funções que pagam */
    if (this.ginasioAtual){
      const g = this.ginasioAtual;
      citar(((venceu ? g.vitoria : g.derrota) || (() => []))(Estado.dados));
      if (venceu) dinheiro(premioGinasio(g, fim));
    } else if (this.revancheAtual){
      if (venceu) dinheiro(premioRevanche());
    } else if (this.torneioAtual){
      if (fim.resultado !== 'gameover') dinheiro(premioTorneio(this.torneioAtual, venceu));
    } else if (this.rivalAtual && !this.rivalAtual.extra){
      /* as falas saem ANTES do placar mudar: o texto já soma o resultado
         de agora ("${r.derrotas + 1}"), e a tela de resultado usa esta
         mesma lista */
      this.falasRival = (fim.resultado === 'gameover') ? null : (venceu ? falaVitoriaRival() : falaDerrotaRival());
      const c = primeiraFala(this.falasRival, rival().nome);
      if (c){ L('citacao', c); }
      if (venceu && this.rivalAtual.arco === 'parceiro') dinheiro(PREMIO_RIVAL_PARCEIRO);
      if (fim.resultado === 'derrota') dinheiro(-Math.min(PERDA_RIVAL, Estado.j.dinheiro));
    } else if (this.rivalAtual && this.rivalAtual.extra){
      const R = defRival(this.rivalAtual.extra);
      this.falasRival = (fim.resultado === 'gameover') ? null : (venceu ? falaVitoriaRivalExtra(R) : falaDerrotaRivalExtra(R));
      const c = primeiraFala(this.falasRival, R.nome);
      if (c){ L('citacao', c); }
      if (fim.resultado === 'derrota') dinheiro(-Math.min(perdaRivalExtra(R.id), Estado.j.dinheiro));
    } else if (this.redeAtual){
      const c = Rede.citacao(venceu);
      if (c && fim.resultado !== 'gameover') L('citacao', c);
      if (venceu) dinheiro(Rede.premio());
    } else if (this.veteranoAtual){
      const a = this.veteranoAtual;
      const v = a.tipo === 'conferencia' ? daConferencia(a.id) : a.tipo === 'copa' ? CopaSevii.inscrito(a.id) : veterano(a.id);
      if (a.tipo === 'desafio'){
        const c = Veteranos.citacao(venceu);
        if (c && fim.resultado !== 'gameover') L('citacao', c);
        if (venceu) dinheiro(Veteranos.premioAgora(v));
      } else if (a.tipo === 'conferencia' && fim.resultado !== 'gameover'){
        L('citacao', `${v.nome}: ${txt(venceu ? v.perde : v.vence)}`);
        dinheiro(Conferencia.premio(venceu));
      } else if (a.tipo === 'copa' && v && fim.resultado !== 'gameover'){
        L('citacao', `${v.nome}: ${txt(venceu ? v.perde : v.vence)}`);
        dinheiro(CopaSevii.premio(venceu));
      }
    } else if (this.estradaAtual){
      const c = Estrada.citacao(venceu);
      if (c && fim.resultado !== 'gameover') L('citacao', c);
      if (venceu) dinheiro(Estrada.premio());
      else if (fim.resultado === 'derrota') dinheiro(-Estrada.perda());
    } else if (this.cenaBatalha && Batalha.tipo === 'treinador' && !this.eliteAtual){
      if (venceu) dinheiro(premioCena(this.cenaBatalha).valor);
    } else if (this.eliteAtual){
      const e = this.eliteAtual;
      const alvo = e.campeao ? CAMPEAO : Titulares.membro(e.indice);
      const falas = venceu ? (alvo.vitoria && alvo.vitoria(Estado.dados))
                           : (alvo.derrota && alvo.derrota(Estado.dados));
      /* Red não fala, nunca falou: qualquer aspas no salão é de outra pessoa */
      const c = e.campeao ? null : primeiraFala(falas, alvo.nome);
      if (c){ L('citacao', c); }
      else if (e.campeao && fim.resultado !== 'gameover') L('citacao', `${alvo.nome} não diz nada.`);
      if (e.campeao && venceu) dinheiro(PREMIO_CAMPEAO);
    }
    return {linhas};
  },

  /* ============================================================
     PENDÊNCIAS — golpe que não coube e evolução que chegou
     Ficam marcadas no próprio Pokémon (aprenderPendente, evoPendente)
     por quem deu o XP, e são resolvidas aqui, no lugar certo: golpe
     na hora, evolução depois da luta. Qualquer lugar que dá XP fora
     de batalha passa por resolverPendencias antes da tela seguinte.
     ============================================================ */
  resolverGolpes(onde, aoFim){
    const p = (Estado.dados.time || []).find(x => x.aprenderPendente && x.aprenderPendente.length);
    if (!p) return aoFim();
    const nome = p.aprenderPendente[0];
    UI.perguntarGolpe(p, nome, onde, (i) => {
      const esqueceu = aprenderNoLugar(p, nome, i);
      const quem = nomeExib(p);
      const linhas = esqueceu
        ? [{tipo:'golpeNovo', texto:`1, 2 e… pronto! ${quem} esqueceu ${esqueceu}.`},
           {tipo:'golpeNovo', texto:`E… ${quem} aprendeu ${nome}!`}]
        : [{tipo:'info', texto:`${quem} não aprendeu ${nome}.`}];
      if (onde === 'batalha') UI.escreverLog(linhas);
      else UI.avisar && UI.avisar(linhas);
      this.resolverGolpes(onde, aoFim);
    });
  },

  resolverEvolucoes(aoFim){
    const p = (Estado.dados.time || []).find(x => x.evoPendente && !x.morto);
    if (!p) return aoFim();
    const destino = p.evoPendente;
    UI.telaEvolucao(p, destino, (evoluiu) => {
      if (evoluiu){
        evoluir(p, destino);
        golpesAoEvoluir(p);
        Estado.registrar(`${nomeExib(p)} evoluiu para ${p.nome}.`);
      } else {
        p.evoPendente = null;
        p.evoCanceladaEm = p.nivel;
      }
      Estado.salvar('auto');
      /* a forma nova pode ter golpe no nível atual — pergunta já */
      this.resolverGolpes('modal', () => this.resolverEvolucoes(aoFim));
    });
  },

  resolverPendencias(aoFim){
    this.resolverGolpes('modal', () => this.resolverEvolucoes(() => this.resolverApelidos(aoFim)));
  },

  /* Quem acabou de chegar ganha nome, se você quiser. Um por vez. */
  resolverApelidos(aoFim){
    const d = Estado.dados;
    const todos = [...(d.time || []), ...(d.pc || [])];
    let p = null;
    while ((d.apelidar || []).length && !p){
      const uid = d.apelidar.shift();
      p = todos.find(x => x.uid === uid && !x.morto && !x.apelido) || null;
    }
    if (!p) return aoFim && aoFim();
    p.apelidoPerguntado = true;
    this._depoisDoApelido = aoFim;
    UI.modalApelido(p);
  },
  darApelido(uid, nome){
    const d = Estado.dados;
    const p = [...(d.time || []), ...(d.pc || [])].find(x => x.uid === uid);
    const n = String(nome || '').replace(/[<>{}|"'`]/g, '').trim().slice(0, 12);
    if (p && n && n.toLowerCase() !== p.nome.toLowerCase()){
      p.apelido = n;
      Estado.registrar(`Deu o nome de ${n} pro ${p.nome}.`);
    }
    Estado.salvar('auto');
    UI.fecharModal(true);
    const f = this._depoisDoApelido; this._depoisDoApelido = null;
    this.resolverApelidos(f);
  },

  finalizarBatalha(fim){
    this.fimPendente = null;
    if (this.defesaAtual)   return Defesa.resultado(fim);
    if (this.patrulhaAtual) return Patrulha.resultado(fim);
    if (this.redeAtual)     return Rede.resultado(fim);
    if (this.veteranoAtual){
      if (this.veteranoAtual.tipo === 'copa') return CopaSevii.resultado(fim);
      return this.veteranoAtual.tipo === 'conferencia' ? Conferencia.resultado(fim) : Veteranos.resultado(fim);
    }
    if (this.estradaAtual)  return Estrada.resultado(fim);
    if (this.revancheAtual) return this.resultadoRevanche(fim);
    if (this.ginasioAtual)  return this.resultadoGinasio(fim);
    if (this.eliteAtual)    return this.resultadoElite(fim);
    if (this.torneioAtual)  return this.resultadoTorneio(fim);
    if (this.rivalAtual)    return this.resultadoRival(fim);
    this.registrarBriga(fim);
    const b = this.cenaBatalha || {};
    const rotaFuga = b.fuga2 || (typeof b.fuga === 'string' ? b.fuga : null);
    let destino, aviso;

    switch (fim.resultado){
      case 'gameover':
        return UI.telaGameOver('Um Pokémon selvagem te matou. Não tinha mais ninguém entre você e ele.');
      case 'vitoria': {
        destino = b.vitoria; aviso = {tipo:'info', texto:'Você venceu.'};
        const pr = premioCena(b);
        if (pr.valor && !pr.pelaCena){
          Estado.j.dinheiro += pr.valor;
          aviso = {tipo:'item', texto:`Você venceu. +${pr.valor.toLocaleString('pt-BR')} ₽`};
        }
        break;
      }
      case 'captura':
        destino = b.captura || b.vitoria; aviso = {tipo:'pokemon', texto:'Captura concluída.'}; break;
      case 'derrota':
        destino = b.derrota || b.vitoria; aviso = {tipo:'dano', texto:'Você perdeu essa.'}; break;
      case 'fuga': case 'escapou': case 'encarou':
        destino = rotaFuga || b.derrota || b.vitoria;
        aviso = {tipo:'info', texto: fim.resultado === 'encarou' ? 'Você encarou e ele recuou.' : 'Você escapou.'}; break;
      default:
        destino = b.vitoria || b.derrota;
    }

    // batalha que não pertence a nenhuma cena: veio da exploração
    if (!destino){
      const avisos = [aviso].filter(Boolean);
      Estado.salvar('auto');
      this.batalhaLivre = false;
      this.seguirDaEstrada(avisos);
      return;
    }
    /* cadeira da Elite vencida fora da ala (o poço do 26): a porta dela
       ganha o carimbo na tela da Liga, como se fosse lá */
    const daElite = b.elite !== undefined ? Titulares.membro(b.elite) : null;
    if (daElite && fim.resultado === 'vitoria'){
      Estado.marcar('elite_passou_' + daElite.id);
      Estado.registrar(`Venceu ${daElite.nome} no poço da arena.`);
    }
    /* quem te parou: a cena da derrota diz o nome (a cadeira, de 1 a 4) */
    if (daElite && fim.resultado === 'derrota') Estado.dados.flags.poco_parou = b.elite + 1;
    this.irPara(destino, [aviso].filter(Boolean));
    /* final de torneio da história: a festa por cima da cena de vitória */
    if (fim.resultado === 'vitoria' && b.festa) Vitoria.mostrar(Vitoria.daCena(b.festa, b));
    /* a Elite no poço: a festa da cadeira, e a do título depois do Lance
       (a cena de vitória dele já coroou) */
    if (daElite && fim.resultado === 'vitoria') Vitoria.mostrar(daElite.ordem >= 4
      ? Vitoria.campeao(PREMIO_CAMPEAO, ITENS_DO_CAMPEAO, {quem:daElite.nome, sub:'O poço da arena',
          frase:'A cadeira do Campeão tem dono de novo. <b>É você.</b>'})
      : Vitoria.elite(daElite, {poco:true}));
  },

  /* Depois de uma briga que não é de cena (selvagem que surgiu, gente
     da estrada): volta pro mapa, ou segue a viagem que ela interrompeu. */
  seguirDaEstrada(avisos){
    const depois = this.depoisDaEstrada;
    this.depoisDaEstrada = null;
    if (depois) return depois(avisos);
    Exploracao.tela(avisos);
  },

  /* Como a última briga de cena terminou. A cena seguinte lê isso pra
     contar o que aconteceu de verdade, em vez de um texto só pra quatro
     finais diferentes. */
  registrarBriga(fim){
    const B = Batalha, al = B.aliado, ini = B.inimigo;
    Estado.dados.ultimaBatalha = {
      resultado: fim.resultado,
      dex: ini ? ini.dex : null,
      turnos: B.turno || 0,
      aliadoUid: al ? al.uid : null,
      hpAliado: al && al.hpMax ? Math.max(0, al.hp) / al.hpMax : 0,
      feriuVoce: !!(Estado.j && Estado.j.hp < (B.hpJogadorInicio || 0)),
      capturado: fim.pokemon ? fim.pokemon.uid : null
    };
  },

  /* ---------- fim de capítulo ---------- */
  fecharCapitulo(){
    const avisos = Historia.fecharCapitulo();
    /* o capítulo pode acabar longe de onde começou (o ferry de Cinnabar
       desce em Fuchsia, a ciclovia termina no cais): a cena final diz
       onde você fica (`sai`), e o mapa acompanha o texto */
    const d0 = Estado.dados, capFim = Historia.capitulo(d0.capitulo);
    const cenaFim = capFim && capFim.cenas && capFim.cenas[d0.cena];
    const sai = cenaFim && (typeof cenaFim.sai === 'function' ? cenaFim.sai(d0) : cenaFim.sai);
    if (sai && LOCAIS[sai]){ d0.local = sai; Mundo.marcarVisitado(sai); }
    /* Rede: nenhuma rota do primeiro capítulo termina sem o aparelho.
       Quem saiu por uma porta que não passa por casa recebe do balcão. */
    const pend = [];
    this.avisarNumeros(pend);
    pend.forEach(a => avisos.push(a.texto));
    /* e nenhuma termina sem o inicial: se o Professor ficou esperando
       (rota que não passou pela rua), a bola chega pelo balcão */
    if (Estado.dados.capitulo === 1 && Estado.dados.flags.espera_o_professor && typeof entregarDoProfessor === 'function'){
      entregarDoProfessor(Estado.dados);
      avisos.push('O Professor deixou a Pokébola na porta da sua casa, com o seu nome na etiqueta.');
    }
    if (Estado.dados.capitulo === 1 && Estado.dados.flags.espera_o_assistente && typeof entregarInicial === 'function'){
      entregarInicial(Estado.dados);
      avisos.push('O Célio deixou uma Pokébola no balcão do Centro, com o seu nome na etiqueta.');
    }
    if (Estado.dados.capitulo === 1 && !Estado.temPokenav()){
      Estado.ganharPokenav();
      avisos.push(Estado.j.cidade === 'Pallet'
        ? 'Deixaram um PokéNav na porta da sua casa com o seu nome num papel. O número de casa já está gravado.'
        : 'Deixaram um PokéNav no balcão do Centro com o seu nome num papel. O número de casa já está gravado.');
    }
    /* o que você fez neste capítulo pode ter rendido um rival */
    const novos = (typeof conquistarRivais === 'function') ? conquistarRivais() : [];
    UI.telaFimCapitulo(avisos.concat(novos.map(a => a.texto)));
  },

  gastarPonto(chave){
    const j = Estado.j;
    if (j.pontos <= 0 || this.subidosNoCap.includes(chave)) return;
    if (!Estado.subirStatus(chave)) return;
    j.pontos--;
    this.subidosNoCap.push(chave);
    Estado.salvar('auto');
    UI.telaFimCapitulo();
    // repinta mantendo o estado de travas
  },

  voltarAoMundo(){
    if (Estado.j.pontos > 0 && !confirm('Você ainda tem pontos para distribuir. Seguir mesmo assim? (Eles ficam guardados.)')) return;
    /* Começa de onde nasceu: a jornada sai da sua cidade. Quem nasceu
       longe de Viridian tem, na rodoviária da cidade, o ônibus
       (Cidade.onibus) — pega se quiser, não é obrigado. */
    const d = Estado.dados;
    /* o rival espera no caminho do próximo capítulo de verdade: depois de
       um desvio (12.03), o próximo é o 13, não 13.03 */
    const prox = Historia.proximoCapitulo(false) || Estado.dados.capitulo + 1;
    const enc = rivalDeveAparecer(prox);
    if (enc){
      this.encontroRival = enc;
      return UI.telaRival();
    }
    Estado.salvar('auto');
    const av = this.avisoOnibus; this.avisoOnibus = null;
    Exploracao.tela(av || undefined);
  },

  /* depois do último capítulo: de volta ao mapa, sem capítulo na frente */
  continuarPelaEstrada(){
    /* depois do fim: a situação que o final deixou (depois.js) */
    const cena = Historia.cenaAtual;
    const av = (typeof Depois !== 'undefined' && cena && cena.final) ? Depois.continuar(cena.final) : [];
    Estado.dados.modo = 'mundo';
    Estado.salvar('auto');
    Exploracao.tela(av);
  },

  entrarNoCapitulo(prox){
    const cena = Historia.iniciarCapitulo(prox);
    /* o que os seus postos pagam (ou cobram) na virada do capítulo */
    const daCredencial = (typeof Cargos !== 'undefined') ? Cargos.pagarCapitulo() : [];
    Estado.salvar('auto');
    /* Nada de repetir nome, reputação e time na abertura de cada capítulo:
       isso já está no topo da tela, na Ficha e no Time. A cena abre na cena. */
    const abertura = (typeof avisosDeRumo === 'function' ? avisosDeRumo() : []).concat(daCredencial);
    /* depois de um capítulo pesado, um respiro na frente (respiro.js) */
    const respiro = typeof Respiro !== 'undefined' ? Respiro.talvez(prox) : null;
    if (respiro) abertura.unshift(respiro);
    /* a caixa da Sra. Perla, pra quem saiu com ela: esvazia numa das primeiras noites */
    const caixa = typeof esvaziarCaixaDaPerla === 'function' ? esvaziarCaixaDaPerla(Estado.dados) : null;
    if (caixa) abertura.push(caixa);
    /* quem é do seu lado te acha na virada (js/story/linhas.js) */
    /* o capítulo de caminho já é a cena da sua linha: não chama outra por cima */
    /* e o das ilhas também não: a história de Kanto já fechou cada linha
       no epílogo (sevii.js) */
    if (typeof Linhas !== 'undefined' && !(Historia.capAtual && (Historia.capAtual.caminho || Historia.capAtual.posJogo))
        && Linhas.talvez(cena, abertura)) return;
    /* começar o capítulo também rola o PokéNav, e telefone toca na hora
       errada, que é quando telefone toca */
    this.talvezToque();
    UI.telaCena(cena, abertura);
  },

  /* ---------- BALCÃO DE CREDENCIAIS ---------- */
  assumirCargo(id){
    const r = Cargos.assumir(id);
    if (!r.ok) return UI.modal('Credenciais', `<p class="nada">${UI.esc(r.motivo)}</p>`, false, 'credencial');
    Estado.salvar('auto');
    UI.telaCargo(r.cargo, r.avisos);
  },
  largarCargo(id){
    const c = Cargos.porId(id);
    if (!c) return;
    /* o diálogo do navegador não passa pelo UI.esc: a marca de gênero se resolve aqui */
    if (!confirm(concordaJogador(`Largar o posto de ${c.nome}? Você perde o que ele te dá.`))) return;
    Cargos.largar(id);
    Estado.salvar('auto');
    UI.modalCredenciais();
  },

  mostrarFinal(){
    const cena = Historia.cenaAtual;
    Estado.registrar('FIM: ' + cena.final.titulo);
    Estado.salvar('auto');
    UI.telaFinal(cena.final);
  },

  /* ---------- HUB ---------- */
  /* O atalho pro balcão das telas que têm o botão (derrota no ginásio e
     na Liga, o rival na saída do capítulo). É o Centro da cidade onde
     você está, com a licença, a conta e a hora dele (Cidade.atender);
     onde não tem Centro o botão não aparece. O rival espera: a tela
     volta pra ele. */
  hubCentro(depois){
    const av = Cidade.atender();
    Estado.salvar('auto');
    if (depois === 'rival') return UI.telaRival(av);
    if (Estado.dados.modo === 'cena' && Historia.cenaAtual) return UI.telaCena(Historia.cenaAtual, av);
    Exploracao.tela(av);
  },

  comprar(nome, preco){ return Cidade.comprar(nome, preco); },

  /* ---------- GINÁSIOS ---------- */
  voltarDosGinasios(){
    if (this.voltarDeGinasio === 'exploracao') return Exploracao.tela();
    if (this.voltarDeGinasio === 'cena' && Historia.cenaAtual){
      UI.telaCena(Historia.ir(Estado.dados.cena));
    } else if (this.voltarDeGinasio === 'fimCapitulo'){
      UI.telaFimCapitulo();
    } else {
      Exploracao.tela();
    }
  },

  desafiarGinasio(id){
    const g = ginasioPorId(id);
    if (!g) return;
    const st = statusGinasio(g);
    if (st.estado !== 'disponivel') return this.voltarDosGinasios();

    const meu = Estado.primeiroApto();
    if (!meu) return UI.modal('Ginásio', '<p class="nada">Nenhum Pokémon em pé. Cure o time antes de desafiar um líder.</p>');

    const time = timeGinasio(g).map(x => criarPokemon(x.dex, x.nivel, {}));
    /* o líder grita o nome ao soltar a bola — a entrada já sai com o nome certo */
    time.forEach(x => { x.nomeAnunciado = true; });
    this.ginasioAtual = g;
    this.cenaBatalha = null; this.redeAtual = null; this.patrulhaAtual = null; this.defesaAtual = null;
    /* entrou uma vez, viu o time: a ficha do ginásio abre daqui pra frente */
    Estado.marcar('enfrentou_' + g.id);
    Estado.registrar(`Desafiou ${g.lider} no Ginásio de ${g.cidade}.`);
    UI.limparDados();
    Batalha.iniciar(meu, time[0], {
      tipo:'treinador', fuga:false, treinador:`Líder ${g.lider}`, vontadeIA:true,
      timeInimigo: time.slice(1),
      revelarNatureza: true,   // líder e nome grande falam do próprio time
      introducao: `${g.lider} enviou ${nomeVisivel(time[0])} (Nv ${time[0].nivel})!`
    });
    UI.telaBatalha(g.intro ? g.intro(Estado.dados).filter(Boolean) : null);
  },

  resultadoGinasio(fim){
    const g = this.ginasioAtual;
    this.ginasioAtual = null;
    if (fim.resultado === 'gameover'){
      return UI.telaGameOver('Você caiu num ginásio. Não devia ser possível, e foi.');
    }
    const venceu = fim.resultado === 'vitoria';
    const avisos = [];
    let festa = null;

    if (venceu){
      Estado.dados.insignias.push(g.insignia);
      avisos.push({tipo:'insignia', texto:`Insígnia conquistada: ${g.insignia} (${Estado.dados.insignias.length}/8)`});
      const p = g.premio || {};
      let ganho = 0;
      if (p.dinheiro){
        const mult = (fim && fim.bonusDinheiro) || 1;
        const val = premioGinasio(g, fim);
        Estado.j.dinheiro += val;
        ganho = val;
        avisos.push({tipo:'item', texto:`+${fmtDin(val)} ₽${mult > 1 ? ' (Amulet Coin)' : ''}`});
      }
      festa = Vitoria.ginasio(g, ganho, p.itens);
      if (p.itens) for (const [n,q] of Object.entries(p.itens)){ Estado.darItem(n,q); avisos.push({tipo:'item', texto:`Recebeu ${q}× ${n}.`}); }
      if (p.rep){
        const r = Estado.mudarRep('bom', p.rep, `Venceu o Ginásio de ${g.cidade}`, {rep:{notorio:true, peso:10}});
        if (r && r.mudou) avisos.push({tipo:'rep', texto:`Reputação: ${r.de} → ${r.para}`});
      }
      if (p.status && Estado.subirStatus(p.status)){
        avisos.push({tipo:'rep', texto:`${p.status.toUpperCase()} +1 — ${g.efeito}`});
      } else if (g.efeito){
        avisos.push({tipo:'info', texto:g.efeito});
      }
      Estado.registrar(`Venceu ${g.lider} e conquistou a ${g.insignia}.`);
      this.avisarNumeros(avisos);
      if (Estado.dados.insignias.length === 8){
        avisos.push({tipo:'rep', texto:'Oito insígnias. Kanto inteira está aberta para você.'});
        Estado.marcar('oito_insignias');
        const r = Estado.mudarRep('bom', 2, 'Conquistou as oito insígnias de Kanto', {rep:{notorio:true, peso:4}});
        if (r && r.mudou) avisos.push({tipo:'rep', texto:`Reputação: ${r.de} → ${r.para}`});
      }
    } else {
      Estado.registrar(`Perdeu para ${g.lider} no Ginásio de ${g.cidade}.`);
    }
    Estado.salvar('auto');
    UI.telaResultadoGinasio(g, venceu, avisos);
    /* a festa (vitoria.js) por cima da tela de resultado já desenhada */
    if (festa) Vitoria.mostrar(festa);
  },

  /* ============================================================
     POKÉNAV — ligar para alguém
     Revanche cai em combate. Favor, missão e notícia caem numa
     tela de conversa, que é onde a fala com dono aparece.
     ============================================================ */
  responderChamada(id, i){
    const r = Chamadas.atender(id, i);
    if (!r) return this.voltarDaLigacao();
    UI.telaResultadoChamada(r);
  },
  recusarChamada(id){
    const r = Chamadas.recusar(id);
    if (!r) return this.voltarDaLigacao();
    UI.telaResultadoChamada(r);
  },

  /* O telefone: cada ação no mapa (entrar num lugar, andar pela cidade,
     conversar, vasculhar, procurar, desafiar, treinar, pescar, esperar,
     acampar) e cada começo de capítulo rola DADOS_DO_TOQUE dados de
     chance, e no 6 o PokéNav toca. Toca a chamada escrita que estiver
     esperando; sem ela, quem tem o seu número liga à toa ou manda recado
     (recados.js). Sem ninguém que possa ligar, nem rola. O aparelho abre
     por cima da tela, depois que ela desenha: quem chamou segue o
     próprio caminho, e desligar volta pra ela. */
  talvezToque(){
    if (typeof Chamadas === 'undefined' || !Estado.temPokenav()) return false;
    /* um toque esperando a luta acabar já é o telefone tocando */
    if (this.chamadaAdiada) return false;
    /* de madrugada ninguém liga à toa: só a chamada escrita, e a casa com
       notícia que não espera (recados.js) */
    const madrugada = Estado.dados.relogio.periodo === 'madrugada';
    const escrita = Chamadas.disponiveis().length > 0;
    const aToa = typeof Recados !== 'undefined' && Recados.candidatos(madrugada).length > 0;
    if (!escrita && !aToa) return false;
    if (!Dados.chanceDados(DADOS_DO_TOQUE, 'PokéNav')) return false;
    const toque = (escrita && Chamadas.sortear()) || (aToa ? Recados.escolherToque(madrugada) : null);
    if (!toque) return false;
    setTimeout(() => this.tocarOuGuardar(toque), 80);
    return true;
  },
  /* abre o aparelho agora, ou guarda pra próxima tela de mapa ou de cena
     (tocarAdiada): no meio da luta, ou com janela aberta — a pergunta do
     golpe novo, a do apelido, a Mochila —, o aparelho abriria fechando a
     janela de baixo. O toque ({recados, de}) é a ligação à toa ou o
     recado; o resto é chamada escrita, que confere se ainda vale. */
  tocarOuGuardar(toque){
    if (!toque || !Estado.temPokenav()) return false;
    /* no silencioso nada toca: a ligação vira chamada perdida, e o recado
       mensagem por ler (recados.js) */
    if (typeof Recados !== 'undefined' && Recados.silencioso()){
      if (!toque.recados){
        if (Chamadas.jaAtendeu(toque.id)) return false;
        try { if (toque.cond && !toque.cond(Estado.dados)) return false; } catch(e){ return false; }
      }
      Recados.guardarNoSilencio(toque);
      return false;
    }
    if (emLuta() || document.getElementById('modal')){ this.chamadaAdiada = toque; return false; }
    if (toque.recados) return typeof Recados !== 'undefined' && Recados.mostrar(toque.de, toque.recados, toque);
    if (Chamadas.jaAtendeu(toque.id)) return false;
    try { if (toque.cond && !toque.cond(Estado.dados)) return false; } catch(e){ return false; }
    UI.telaChamada(toque);
    return true;
  },

  resolverEvento(eid, i){
    const r = Eventos.resolver(eid, i);
    if (!r) return Exploracao.tela();
    UI.telaResultadoEvento(r);
  },

  /* de onde a ligação saiu: cena, exploração ou hub */
  /* acrescenta aos avisos da tela quem passou o número agora */
  avisarNumeros(avisos){
    (Estado.numerosNovos() || []).forEach(c => avisos.push({tipo:'item',
      texto:`${textoContato(c,'nome')} te passou o número. Está esperando no PokéNav.`}));
    return avisos;
  },

  /* desligar: fecha o aparelho e a tela de baixo continua onde estava */
  voltarDaLigacao(){
    UI.fecharModal();
    UI.atualizarTopo();
  },

  /* o toque que esperou a luta (ou a janela) toca agora, por cima da tela */
  tocarAdiada(){
    const c = this.chamadaAdiada;
    if (!c || emLuta()) return;
    this.chamadaAdiada = null;
    setTimeout(() => this.tocarOuGuardar(c), 120);
  },

  ligarPara(id, servico){
    const c = contatoPorId(id);
    if (!c) return;
    if (emLuta()) return UI.modal('PokéNav', '<p class="nada">No meio da luta não dá pra ligar.</p>');
    const r = Estado.podeLigar(id, servico);
    if (!r.ok) return UI.modal('PokéNav', `<p class="nada">${UI.esc(r.motivo)}</p>`);

    if (servico === 'revanche') return this.revanche(c);
    if (servico === 'missao')   return this.missao(c);

    const def = c[servico] || {};
    const falas = (typeof def.texto === 'function' ? def.texto(Estado.dados) : def.texto) || [];
    let avisos = [];
    if (typeof def.efeito === 'function'){
      try { avisos = def.efeito(Estado.dados) || []; } catch(e){ avisos = []; }
    }
    if (def.rep){
      const m = Estado.mudarRep(def.rep.eixo, def.rep.delta, def.rep.motivo, {rep:def.rep});
      if (m && m.mudou) avisos.push({tipo:'rep', texto:`Reputação: ${m.de} → ${m.para}`});
    }
    if (def.marca) Estado.marcar(def.marca);
    Estado.marcarLigacao(id, servico);
    Estado.salvar('auto');
    UI.telaLigacao(c, falas, avisos);
  },

  /* missão: pedir numa ligação, cumprir no mundo, voltar pra entregar */
  missao(c){
    const fase = Estado.faseDaMissao(c.id);
    const m = c.missao || {};
    if (fase === 'pedir'){
      Estado.aceitarMissao(c.id);
      if (typeof m.aoAceitar === 'function'){ try { m.aoAceitar(Estado.dados); } catch(e){} }
      Estado.marcarLigacao(c.id, 'missao');
      Estado.salvar('auto');
      return UI.telaLigacao(c, txt(m.pedido) || [], []);
    }
    if (fase === 'entregar'){
      let avisos = [];
      if (typeof m.recompensa === 'function'){
        try { avisos = m.recompensa(Estado.dados) || []; } catch(e){ avisos = []; }
      }
      if (m.rep){
        const r = Estado.mudarRep(m.rep.eixo, m.rep.delta, m.rep.motivo, {rep:m.rep});
        if (r && r.mudou) avisos.push({tipo:'rep', texto:`Reputação: ${r.de} → ${r.para}`});
      }
      if (m.marca) Estado.marcar(m.marca);
      Estado.fecharMissao(c.id);
      Estado.marcarLigacao(c.id, 'missao');
      Estado.salvar('auto');
      return UI.telaLigacao(c, txt(m.entregue) || [], avisos);
    }
    return UI.modal('PokéNav', `<p class="nada">${UI.esc(txt(m.dica) || 'Ainda não.')}</p>`);
  },

  /* revanche: ninguém luta pelo telefone. A ligação marca o lugar —
     a rota, a cidade ou o ginásio onde a pessoa está — e a luta
     acontece quando você chega lá e procura por ela. */
  revanche(c){
    const d = Estado.dados;
    d.revanches = d.revanches || {};
    const nome = nomeDaRevanche(c);
    const local = localDaRevanche(c);
    d.revanches[c.id] = {local, dia:d.relogio.dia};
    Estado.marcarLigacao(c.id, 'revanche');
    Estado.registrar(`Marcou revanche com ${nome} ${emLocal(local)}.`);
    Estado.salvar('auto');
    UI.telaLigacao(c, falasDeMarcarRevanche(c, local), [
      {tipo:'info', texto:`Revanche marcada ${emLocal(local)}.`}]);
  },

  /* chegou no lugar e procurou: agora sim */
  lutarRevanche(id){
    const c = contatoPorId(id);
    const d = Estado.dados;
    if (!c || !(d.revanches || {})[id]) return Exploracao.tela();
    const meu = Estado.primeiroApto();
    if (!meu) return Exploracao.tela([{tipo:'dano', texto:'Nenhum Pokémon em pé. Cure o time antes.'}]);

    let time = null, nome = nomeDaRevanche(c);
    if (c.ginasio){
      const g = ginasioPorId(c.ginasio);
      if (!g) return;
      /* na revanche o líder vem com o escalão de quem já tem tudo */
      time = timeGinasio(g, Math.min(8, numInsignias() + 2)).map(x => criarPokemon(x.dex, x.nivel + 2, {}));
    } else if (c.rivalExtra){
      const R = defRival(c.rivalExtra);
      if (!R) return;
      time = timeRivalExtra(R).map(p => renivelar(p, p.nivel + 2));
    } else if (c.rival === 'teo'){
      time = timeRival().map(p => renivelar(p, p.nivel + 2));
    } else if (c.id === 'nadia' && typeof timeDaNadia === 'function'){
      time = timeDaNadia();
    } else if (c.estrada){
      const t = treinadorEstrada(c.estrada);
      if (!t) return;
      time = timeEstrada(t, Math.min(8, numInsignias() + 2), 2);
    } else if (typeof c.timeRevanche === 'function'){
      time = c.timeRevanche(Estado.dados);
    }
    if (!time || !time.length) return Exploracao.tela();
    time.forEach(x => { x.nomeAnunciado = true; });
    delete d.revanches[id];

    this.revancheAtual = {id:c.id, nome};
    this.ginasioAtual = null; this.eliteAtual = null; this.torneioAtual = null;
    this.rivalAtual = null; this.cenaBatalha = null; this.veteranoAtual = null; this.estradaAtual = null; this.redeAtual = null; this.patrulhaAtual = null; this.defesaAtual = null;
    Mundo.passar(1);
    UI.limparDados();
    Batalha.iniciar(meu, time[0], {
      tipo:'treinador', fuga:false, treinador:nome,
      timeInimigo: time.slice(1), revelarNatureza:true,
      erroIA: c.veterano ? ERRO_IA_VETERANO : undefined,
      vontadeIA: !!(c.veterano || c.ginasio),
      arena: c.ginasio ? 'ginasio' : undefined,
      introducao:`${nome} enviou ${nomeVisivel(time[0])} (Nv ${time[0].nivel})!`
    });
    UI.telaBatalha([`${nome} estava onde disse que ia estar, e o time veio subido — quem marca revanche não vem pra repetir o resultado.`]);
  },

  resultadoRevanche(fim){
    const rev = this.revancheAtual;
    this.revancheAtual = null;
    if (fim.resultado === 'gameover') return UI.telaGameOver('Você caiu numa revanche que você mesm{o|a} marcou.');
    const venceu = fim.resultado === 'vitoria';
    const avisos = [];
    if (venceu){
      const premio = premioRevanche();
      Estado.j.dinheiro += premio;
      avisos.push({tipo:'item', texto:`+${fmtDin(premio)} ₽`});
      const m = Estado.mudarRep('bom', 1, `Venceu a revanche contra ${rev.nome}`, {rep:{notorio:true, peso:2}});
      if (m && m.mudou) avisos.push({tipo:'rep', texto:`Reputação: ${m.de} → ${m.para}`});
      Estado.registrar(`Venceu a revanche contra ${rev.nome}.`);
    } else {
      avisos.push({tipo:'dano', texto:'Você marcou, você perdeu. O número continua na agenda.'});
      Estado.registrar(`Perdeu a revanche contra ${rev.nome}.`);
    }
    Estado.salvar('auto');
    const c = contatoPorId(rev.id);
    this.resolverPendencias(() => UI.telaConversa({
      num:(LOCAIS[Mundo.id()] || {}).nome || '', titulo:rev.nome, loc:'revanche', quem:rev.nome, monologo:true,
      falas: Dados.escolher(venceu ? FALAS_REVANCHE.venceu : FALAS_REVANCHE.perdeu).map(t => `"${t}"`),
      avisos,
      botoes:[{texto:'Seguir', acao:'Exploracao.tela()'}]
    }));
  },

  /* ---------- O RIVAL ---------- */
  lutarRival(){
    const enc = this.encontroRival || {tipo:'teo'};
    const R = enc.tipo === 'extra' ? defRival(enc.id) : null;
    const nome = R ? R.nome : 'Ezra';
    const meu = Estado.primeiroApto();
    if (!meu) return UI.modal(nome, `<p class="nada">Nenhum Pokémon em pé. ${R && R.f ? 'Ela' : 'Ele'} espera — mas cure o time antes.</p>`);
    if (R) apresentarRival(R);
    const time = R ? timeRivalExtra(R) : timeRival();
    this.rivalAtual = R ? {extra:R.id} : {arco: arcoRival()};
    this.cenaBatalha = null; this.ginasioAtual = null; this.eliteAtual = null; this.torneioAtual = null;
    this.redeAtual = null; this.patrulhaAtual = null; this.defesaAtual = null;
    UI.limparDados();
    Batalha.iniciar(meu, time[0], {
      tipo:'treinador', fuga:false, treinador:nome, vontadeIA:true,
      timeInimigo: time.slice(1),
      introducao: `${nome} enviou ${nomeVisivel(time[0])} (Nv ${time[0].nivel})!`
    });
    UI.telaBatalha(R ? falaRivalExtra(R) : falaRival());
  },

  resultadoRival(fim){
    /* rival conquistado tem caminho próprio */
    if (this.rivalAtual && this.rivalAtual.extra) return this.resultadoRivalExtra(fim, this.rivalAtual.extra);
    const arco = this.rivalAtual ? this.rivalAtual.arco : arcoRival();
    this.rivalAtual = null;
    if (fim.resultado === 'gameover') return UI.telaGameOver('Você caiu numa batalha contra alguém que te conhece desde a Rota 1.');

    const venceu = fim.resultado === 'vitoria';
    const falas = this.falasRival || (venceu ? falaVitoriaRival() : falaDerrotaRival());
    this.falasRival = null;
    registrarResultadoRival(venceu);
    const avisos = [];
    const npc = Estado.dados.npcs['Ezra'];

    if (venceu){
      if (arco === 'parceiro'){ Estado.j.dinheiro += PREMIO_RIVAL_PARCEIRO; avisos.push({tipo:'item', texto:`+${PREMIO_RIVAL_PARCEIRO.toLocaleString('pt-BR')} ₽ — ele dividiu o que tinha no bolso.`}); }
      if (arco === 'perseguidor'){
        Estado.lembrarNPC('Ezra', {opiniao:(npc?npc.opiniao:0)-1, memoria:'Tentou te parar e perdeu. Ajoelhou no chão e pediu para você parar.'});
        avisos.push({tipo:'dano', texto:'Ele pediu para você parar. Você venceu a batalha.'});
      } else {
        Estado.lembrarNPC('Ezra', {memoria:'Perdeu para você de novo.'});
      }
      const evs = ganharExp(Estado.primeiroApto() || Estado.dados.time[0], 400);
    } else {
      if (arco === 'perseguidor'){
        Estado.lembrarNPC('Ezra', {opiniao:(npc?npc.opiniao:0)+1, memoria:'Te venceu e mandou você voltar para casa.'});
        avisos.push({tipo:'info', texto:'Ele ficou entre você e o caminho.'});
      }
      Estado.j.dinheiro = Math.max(0, Estado.j.dinheiro - PERDA_RIVAL);
      avisos.push({tipo:'item', texto:`−${fmtDin(PERDA_RIVAL)} ₽`});
    }
    Estado.salvar('auto');
    this.resolverPendencias(() => UI.telaResultadoRival(venceu, avisos, null, falas));
  },

  resultadoRivalExtra(fim, id){
    this.rivalAtual = null;
    const R = defRival(id);
    if (fim.resultado === 'gameover')
      return UI.telaGameOver(R.gameover || `Você caiu numa batalha contra ${R.nome}, que virou seu rival por causa de uma escolha sua.`);

    const venceu = fim.resultado === 'vitoria';
    const falas = this.falasRival || (venceu ? falaVitoriaRivalExtra(R) : falaDerrotaRivalExtra(R));
    this.falasRival = null;
    registrarResultadoRivalExtra(id, venceu);
    const avisos = [];
    const npc = Estado.dados.npcs[R.npc];
    const op = npc ? npc.opiniao : 0;

    if (venceu){
      const reg = registroRival(id) || {derrotas:0};
      Estado.lembrarNPC(R.npc, {memoria: reg.derrotas > 1
        ? `Perdeu para você de novo. ${R.nome} continua vindo.` : 'Perdeu para você na estrada.'});
      ganharExp(Estado.primeiroApto() || Estado.dados.time[0], 380);
      if (id === 'vasco'){
        Estado.lembrarNPC(R.npc, {opiniao: op - 1, memoria:'Perdeu de novo e não pareceu se importar com isso.'});
        avisos.push({tipo:'dano', texto:'Ele vai voltar. Ele disse isso de um jeito que não é ameaça e é pior.'});
      }
    } else {
      Estado.lembrarNPC(R.npc, {opiniao: op + 1, memoria:'Te venceu na estrada.'});
      const perda = perdaRivalExtra(id);
      Estado.j.dinheiro = Math.max(0, Estado.j.dinheiro - perda);
      avisos.push({tipo:'item', texto:`−${fmtDin(perda)} ₽`});
    }
    Estado.salvar('auto');
    this.resolverPendencias(() => UI.telaResultadoRival(venceu, avisos, id, falas));
  },

  /* o rival te para na saída do capítulo (voltarAoMundo); depois dele,
     o mapa. O capítulo seguinte começa na âncora dele, pelo mapa
     (Exploracao.entrarNoArco) */
  seguirDepoisDoRival(){
    this.encontroRival = null;
    Exploracao.tela();
  },

  evitarRival(){
    const enc = this.encontroRival || {tipo:'teo'};
    const cap = Estado.dados.capitulo;
    if (enc.tipo === 'extra'){
      const R = defRival(enc.id);
      const reg = registroRival(enc.id);
      apresentarRival(R);
      if (reg){ reg.ultimoCap = cap; reg.evitou = (reg.evitou || 0) + 1; }
      const npc = Estado.dados.npcs[R.npc];
      Estado.lembrarNPC(R.npc, {opiniao:(npc?npc.opiniao:0)-1, memoria:`Você passou por ${proRival(R)} sem parar.`});
      Estado.registrar(`Evitou o encontro com ${R.nome}.`);
    } else {
      const r = rival();
      r.ultimoCap = cap;
      const npc = Estado.dados.npcs['Ezra'];
      Estado.lembrarNPC('Ezra', {opiniao:(npc?npc.opiniao:0)-1, memoria:'Você passou por ele sem parar.'});
      Estado.registrar('Evitou o encontro com Ezra.');
    }
    Estado.salvar('auto');
    this.seguirDepoisDoRival();
  },

  /* ---------- LIGA: ELITE 4, CAMPEÃO E TORNEIO ---------- */
  abrirLiga(de){
    this.voltarDeGinasio = de || 'exploracao';
    UI.telaLiga();
  },

  /* ── Elite 4 ── */
  iniciarElite4(){
    if (statusElite4().estado !== 'disponivel') return UI.telaLiga();
    const meu = Estado.primeiroApto();
    if (!meu) return UI.modal('Elite 4', '<p class="nada">Nenhum Pokémon em pé. A ala não tem Centro Pokémon — cure antes de entrar.</p>');
    this.eliteAtual = {indice:0, campeao:false};
    this.pularMinhaPorta();
    Estado.marcar('entrou_na_ala');
    Estado.registrar('Entrou na ala da Elite 4.');
    this.batalhaElite();
  },

  /* a sua porta da ala (defesa.js) se atravessa sem luta: ninguém
     desafia a própria sala */
  pularMinhaPorta(){
    const e = this.eliteAtual, p = typeof Defesa !== 'undefined' ? Defesa.minhaPorta() : null;
    if (!e || e.campeao || p == null || e.indice !== p) return false;
    e.indice++;
    e.pulou = true;
    if (e.indice >= ELITE4.length) e.campeao = true;
    return true;
  },

  batalhaElite(){
    const e = this.eliteAtual;
    const meu = Estado.primeiroApto();
    if (!meu) return this.resultadoElite({resultado:'derrota'});
    this.pularMinhaPorta();

    /* quem senta atrás da porta hoje: o titular que voltou, ou o substituto */
    const alvo = e.campeao ? CAMPEAO : Titulares.membro(e.indice);
    const time = timeDaElite(alvo);

    this.cenaBatalha = null; this.ginasioAtual = null; this.torneioAtual = null; this.redeAtual = null; this.patrulhaAtual = null; this.defesaAtual = null;
    UI.limparDados();
    Batalha.iniciar(meu, time[0], {
      tipo:'treinador', fuga:false, vontadeIA:true,
      treinador: e.campeao ? 'Red' : alvo.nome,
      timeInimigo: time.slice(1),
      revelarNatureza: true,   // líder e nome grande falam do próprio time
      introducao: `${alvo.nome} enviou ${nomeVisivel(time[0])} (Nv ${time[0].nivel})!`
    });
    const intro = alvo.intro(Estado.dados).filter(Boolean);
    if (e.pulou){
      intro.unshift('A sua porta fica aberta. Você atravessa a sua própria sala com a chave no bolso.');
      e.pulou = false;
    }
    UI.telaBatalha(intro);
  },

  resultadoElite(fim){
    const e = this.eliteAtual;
    if (fim.resultado === 'gameover'){ this.eliteAtual = null; return UI.telaGameOver('Você caiu dentro do Planalto Indigo.'); }

    const venceu = fim.resultado === 'vitoria';
    const alvo = e.campeao ? CAMPEAO : Titulares.membro(e.indice);
    /* quem senta no lugar do titular conta onde ele está, ganhando ou perdendo */
    if (!e.campeao && alvo.pista) Estado.marcar(alvo.pista);

    if (!venceu){
      this.eliteAtual = null;
      Estado.registrar(`Perdeu para ${alvo.nome} na Elite 4.`);
      Estado.salvar('auto');
      return UI.telaResultadoLiga({
        titulo: e.campeao ? 'O Campeão' : `${alvo.nome} venceu`,
        sub: e.campeao ? 'Salão do Campeão' : `Elite 4 · ${alvo.ordem} de 4`,
        falas: e.campeao ? CAMPEAO.derrota(Estado.dados) : [
          ...(alvo.derrota ? alvo.derrota(Estado.dados) : [`Você perde para ${alvo.nome}.`]),
          'A ala da Elite 4 tem uma regra só e a regra é essa: perdeu, sai. Do começo.',
          'Alguém do staff te acompanha até o corredor principal com uma educação que dói mais que deboche.'
        ],
        quem: e.campeao ? null : alvo.nome,
        avisos: [], venceu:false
      });
    }

    const avisos = [];
    if (e.campeao){
      // CAMPEÃO DE KANTO
      this.eliteAtual = null;
      coroarCampeao('Venceu Red e assumiu a cadeira de Campeão de Kanto').forEach(a => avisos.push(a));
      Estado.registrar('Venceu Red. Tornou-se {Campeão|Campeã} de Kanto.');
      Estado.salvar('auto');
      UI.telaResultadoLiga({
        titulo:'{CAMPEÃO|CAMPEÃ} DE KANTO', sub:'Salão do Campeão',
        falas: CAMPEAO.vitoria(Estado.dados), avisos, venceu:true, campeao:true
      });
      return Vitoria.mostrar(Vitoria.campeao(PREMIO_CAMPEAO, ITENS_DO_CAMPEAO));
    }

    // próximo membro da Elite 4
    /* a fala sai antes do carimbo: quem já foi vencido noutra vez
       (elite_passou_<id>) fala diferente da primeira */
    const falas = alvo.vitoria(Estado.dados);
    e.indice++;
    Estado.registrar(`Venceu ${alvo.nome} na Elite 4.`);
    /* a porta ganha o carimbo na tela da Liga, mesmo que a ala recomece */
    Estado.marcar('elite_passou_' + alvo.id);
    const acabou = e.indice >= ELITE4.length;
    /* o intervalo entre as portas (levantarNoCorredor, em liga.js) */
    if (acabou){
      curarAntesDoCampeao();
      avisos.push({tipo:'cura', texto:'O time inteiro sai curado da máquina da sala do Lance.'});
    } else {
      const n = levantarNoCorredor();
      avisos.push({tipo:'cura', texto: n
        ? `No corredor, a máquina da ala levanta ${n === 1 ? 'quem caiu' : 'os ' + porExtenso(n) + ' que caíram'} com metade do HP e devolve o fôlego de todo mundo. Quem ficou de pé continua como está.`
        : 'No corredor, a máquina da ala devolve o fôlego de todo mundo. O HP continua como está.'});
    }
    if (acabou){
      e.campeao = true;
      /* as quatro portas numa ala só é ter vencido a Elite dos Quatro,
         que é o que o posto da Elite pede (cargos.js), ganhando ou
         perdendo do Campeão depois. Só o poço do 26 marcava, e quem
         passava as quatro e caía no Red ficava sem a cadeira */
      if (!Estado.dados.flags.venceu_a_elite){
        Estado.marcar('venceu_a_elite');
        Estado.registrar('Venceu as quatro portas da Elite dos Quatro.');
      }
    }
    Estado.salvar('auto');
    UI.telaResultadoLiga({
      titulo: `${alvo.nome} derrotad${alvo.f ? 'a' : 'o'}`,
      sub: acabou ? 'A porta do fundo está aberta' : `Elite 4 · ${alvo.ordem} de 4`,
      falas, quem: alvo.nome,
      avisos, venceu:true, continuar:true
    });
    Vitoria.mostrar(Vitoria.elite(alvo));
  },

  continuarElite(){
    if (!this.eliteAtual) return UI.telaLiga();
    this.batalhaElite();
  },

  sairDaElite(){
    this.eliteAtual = null;
    UI.telaLiga();
  },

  /* ── Torneio ── */
  iniciarTorneio(){
    const st = statusTorneio();
    if (st.estado !== 'disponivel') return UI.telaLiga();
    const meu = Estado.primeiroApto();
    if (!meu) return UI.modal('Torneio', '<p class="nada">Nenhum Pokémon em pé. Cure o time antes de se inscrever.</p>');
    Estado.j.dinheiro -= INSCRICAO_TORNEIO;
    entrarNaArena('torneio');
    this.torneioAtual = sortearChaveamento();
    Estado.registrar('Inscreveu-se no Torneio Aberto do Planalto.');
    Estado.salvar('auto');
    UI.telaTorneio();
  },

  lutarRodadaTorneio(){
    const t = this.torneioAtual;
    if (!t) return UI.telaLiga();
    const meu = Estado.primeiroApto();
    if (!meu) return this.resultadoTorneio({resultado:'derrota'});
    const adv = t.adv || (t.adv = adversarioDaVez(t));
    adv.time.forEach(x => { x.nomeAnunciado = true; });
    this.cenaBatalha = null; this.ginasioAtual = null; this.eliteAtual = null; this.redeAtual = null; this.patrulhaAtual = null; this.defesaAtual = null;
    UI.limparDados();
    Batalha.iniciar(meu, adv.time[0], {
      tipo:'treinador', fuga:false, treinador: adv.nome, vontadeIA:true, erroIA: ERRO_IA_TORNEIO[t.rodada],
      timeInimigo: adv.time.slice(1),
      revelarNatureza: true,   // líder e nome grande falam do próprio time
      introducao: `${adv.nome} enviou ${nomeVisivel(adv.time[0])} (Nv ${adv.time[0].nivel})!`
    });
    UI.telaBatalha([`${PREMIO_TORNEIO[t.rodada].rodada} — ${adv.nome}`, adv.fala]);
  },

  resultadoTorneio(fim){
    const t = this.torneioAtual;
    if (!t) return UI.telaLiga();
    if (fim.resultado === 'gameover'){ this.torneioAtual = null; return UI.telaGameOver('Você caiu numa arena de torneio, na frente de todo mundo.'); }

    const adv = t.adv || (t.adv = adversarioDaVez(t));
    const premio = PREMIO_TORNEIO[t.rodada];
    const venceu = fim.resultado === 'vitoria';
    const avisos = [];
    const pron = x => x && x.f ? 'dela' : 'dele';

    if (!venceu){
      /* a tarde segue sem você: as outras quadras jogam até o título */
      const rodada = t.rodada;
      const campeao = terminarSemVoce(t, rodada);
      const final = t.chave[PREMIO_TORNEIO.length - 1].map(v => t.inscritos[v]);
      const vice = final.find(x => x !== campeao && !x.voce) || null;
      const naFinal = rodada === PREMIO_TORNEIO.length - 1;
      const chave = UI.chaveDoTorneio(t);
      this.torneioAtual = null;
      sairDaArena();
      const consolo = premioTorneio({rodada}, false);
      Estado.j.dinheiro += consolo;
      avisos.push({tipo:'item', texto:`Premiação por participação: +${fmtDin(consolo)} ₽`});
      Estado.registrar(`Eliminado do torneio por ${adv.nome} ${naRodada(premio.rodada)}. O título ficou com ${campeao.nome}.`);
      Estado.salvar('auto');
      /* a final era a sua: o título é de quem te ganhou */
      const levou = naFinal
        ? `O título do dia fica com ${adv.nome}. O seu nome fica do lado, no quadro da final.`
        : campeao.id === adv.id
          ? `${adv.nome} vai até o fim: o título do dia é ${pron(adv)}${vice ? `, numa final contra ${vice.nome}` : ''}.`
          : `A tarde segue sem você. O título fica com ${campeao.nome}${vice ? `, que ganha de ${vice.nome} na final` : ''}.`;
      return UI.telaResultadoLiga({
        titulo:'Eliminad{o|a}', sub:`${premio.rodada} · ${adv.nome}`,
        falas:[
          `${adv.nome} vence e a arena bate palma pelo nome ${pron(adv)}, não pelo seu.`,
          levou,
          'Torneio é assim: o chaveamento não tem memória. Amanhã tem outro.',
          'Você recebe a premiação por participação num envelope com o logotipo do torneio e o seu nome escrito errado.'
        ],
        chave, avisos, venceu:false
      });
    }

    const ganhoTorneio = premioTorneio(t, true);
    Estado.j.dinheiro += ganhoTorneio;
    avisos.push({tipo:'item', texto:`+${fmtDin(ganhoTorneio)} ₽`});
    for (const [n,q] of Object.entries(premio.itens||{})){ Estado.darItem(n,q); avisos.push({tipo:'item', texto:`Recebeu ${q}× ${n}.`}); }
    const fama = repDaRodada('torneio', t.rodada, premio.rep);
    if (fama){
      const r = Estado.mudarRep('bom', fama, `Avançou ${naRodada(premio.rodada)} do Torneio Aberto`, {rep:{notorio:true, peso:3}});
      if (r && r.mudou) avisos.push({tipo:'rep', texto:`Reputação: ${r.de} → ${r.para}`});
    }

    /* a sua quadra fecha; as outras também, e a chave anda */
    fecharRodada(t, t.rodada, true);
    t.rodada++;
    const campeao = t.rodada >= PREMIO_TORNEIO.length;
    const festa = () => Vitoria.rodada({
      rodadas: PREMIO_TORNEIO.map(r => r.rodada), feitas: t.rodada,
      adversario: adv.nome, nome:'Torneio Aberto', cor:'#ff8a3d', metal:'prata',
      conta: `${Estado.dados.torneiosVencidos || 1}º título`, ganho: ganhoTorneio, itens: premio.itens
    });
    if (campeao){
      const chave = UI.chaveDoTorneio(t);
      this.torneioAtual = null;
      sairDaArena();
      Estado.dados.torneiosVencidos = (Estado.dados.torneiosVencidos||0) + 1;
      if (Estado.dados.torneiosVencidos === 1 && typeof Titulos !== 'undefined') avisos.push(Titulos.aviso('aberto'));
      Estado.marcar('venceu_torneio');
      Estado.registrar(`Venceu o Torneio Aberto (${Estado.dados.torneiosVencidos}ª vez).`);
      Estado.salvar('auto');
      UI.telaResultadoLiga({
        titulo:'{CAMPEÃO|CAMPEÃ} DO TORNEIO', sub:`${Estado.dados.torneiosVencidos}º título`,
        falas:[
          `${adv.nome} aperta a sua mão antes do juiz anunciar, o que é o maior elogio possível.`,
          'A arena do Planalto tem quatrocentos lugares e hoje tinha umas oitenta pessoas. Torneio aberto é assim.',
          'Mesmo assim, quando anunciam o seu nome, oitenta pessoas fazem barulho de quatrocentas.',
          Estado.rep.eixo==='bom' && Estado.rep.bom>=5
            ? 'Três delas te esperam na saída pra pedir foto. Você não sabe o que fazer com as mãos.'
            : 'Você sai pela porta lateral antes da premiação terminar.'
        ],
        chave, avisos, venceu:true
      });
      return Vitoria.mostrar(festa());
    }

    t.adv = adversarioDaVez(t);
    const tirou = quemOProximoTirou(t);
    Estado.salvar('auto');
    UI.telaResultadoLiga({
      titulo:`${adv.nome} derrotad${adv.f ? 'a' : 'o'}`, sub:rodadaVencida(premio.rodada),
      falas:[
        `${adv.nome} sai da arena sem drama. Torneio tem essa elegância que rota não tem.`,
        tirou ? `Na quadra ao lado, ${t.adv.nome} passou por ${tirou.nome}.` : null,
        `Próxima: ${PREMIO_TORNEIO[t.rodada].rodada}, contra ${t.adv.nome}.`,
        'Você tem vinte minutos entre as lutas. Dá pra curar o time.'
      ],
      avisos, venceu:true, torneio:true
    });
    Vitoria.mostrar(festa());
  },

  curarNoTorneio(){
    Estado.dados.time.forEach(curarTotal);
    Estado.salvar('auto');
    UI.telaTorneio();
  },

  desistirTorneio(){
    this.torneioAtual = null;
    sairDaArena();
    Estado.salvar('auto');
    UI.telaLiga();
  },

  /* ---------- trocas e vendas com NPC ---------- */
  trocaComNPC(escolha){
    const time = Estado.dados.time;
    if (!time.length) return this.irPara(escolha.vai, [{tipo:'info', texto:'Você não tem nada para trocar.'}]);
    UI.modal('Quem você entrega?', time.map(p =>
      `<button class="escolha" onclick="Jogo.efetuarTroca('${p.uid}','${escolha.vai}')">
        ${UI.esc(nomeExib(p))} — Nv ${p.nivel}${p.naturezaVista ? ', ' + UI.esc(p.natureza) : ''}, moral ${p.moral}</button>`).join('') +
      '<p class="sussurro" style="margin-top:12px">Você não sabe o que vai receber.</p>');
  },

  efetuarTroca(uid, destino){
    const saiu = Estado.removerDoTime(uid);
    const dex = Dados.escolher(poolSelvagem());
    const nivel = Math.max(3, (saiu ? saiu.nivel : 8) + Dados.entre(-4, 7));
    const recebido = criarPokemon(dex, nivel, {
      moral:35,
      historia:'Recebid{o} numa troca. Teve outro treinador antes de você.'
    });
    recebido.trocado = true;
    Estado.adicionar(recebido);
    Estado.registrar(`Trocou ${saiu ? nomeExib(saiu) : '?'} por ${recebido.nome} Nv${recebido.nivel}.`);
    UI.fecharModal();
    this.irPara(destino, [
      {tipo:'item', texto:`Você entregou ${saiu ? nomeExib(saiu) : '?'}.`},
      {tipo:'pokemon', texto:`Recebeu ${recebido.nome} (Nv ${recebido.nivel}) — moral 35. ${pron(recebido).Ele} não te conhece.`}
    ]);
  },

  venderDoTime(escolha){
    const time = Estado.dados.time;
    if (!time.length) return this.irPara(escolha.vai, [{tipo:'info', texto:'Você não tem nada para vender.'}]);
    UI.modal('Vender quem?', time.map(p => {
      const preco = Math.round((DEX[p.dex].total * p.nivel) / 6);
      return `<button class="escolha" onclick="Jogo.efetuarVenda('${p.uid}',${preco},'${escolha.vai}')">
        ${UI.esc(nomeExib(p))} — Nv ${p.nivel} · <b>${fmtDin(preco)} ₽</b></button>`;
    }).join('') + '<p class="sussurro" style="margin-top:12px">Quem for vendido vai para a caixa de veludo. Isso é permanente.</p>');
  },

  efetuarVenda(uid, preco, destino){
    const p = Estado.dados.time.find(x => x.uid === uid);
    if (!p) return;
    const lendario = p.lendario;
    Estado.removerDoTime(uid);
    Estado.j.dinheiro += preco;
    Estado.registrar(`Vendeu ${nomeExib(p)} por ${fmtDin(preco)} ₽.`);
    const avisos = Historia.aplicar({
      rep:{eixo:'ruim', delta: lendario ? 4 : 2, motivo:`Vendeu ${nomeExib(p)} numa banca de rua`},
      moral:-15
    });
    avisos.unshift({tipo:'item', texto:`+${fmtDin(preco)} ₽`});
    UI.fecharModal();
    this.irPara(destino, avisos);
  }
};

window.addEventListener('DOMContentLoaded', () => Jogo.iniciar());
