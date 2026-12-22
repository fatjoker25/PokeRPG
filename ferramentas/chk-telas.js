/* chk-telas — abre cada tela e cada janela do jogo num navegador de verdade
   e acusa erro de JavaScript e texto quebrado.

   Monta um save cheio (time de seis com shiny, PC, cemitério, mochila com
   tudo, TMs, ferramenta quebrada, insígnias, aparelhos, todo lugar
   visitado) e passa por:
     - a inscrição (a criação de personagem): cada passo e cada opção,
       nos dois gêneros, até sair de casa;
     - todo lugar do mapa: a tela do lugar e cada afazer da lista dele
       (Centro, loja, casa, ginásio, veteranos, vasculhar, treinar…),
       cada um a partir do mesmo save;
     - as janelas: os cinco bolsos da mochila, time, sumário de cada
       Pokémon, Pokédex e as 251 fichas, PokéNav e cada contato, cartão,
       ficha (as cinco abas), diário, rota, códice de finais, credenciais,
       PC (com cada Pokémon selecionado e a ficha aberta de lá), ajustes
       (com as três velocidades da luta),
       as abas do tutorial, o tutorial da luta (cada passo, contra
       selvagem e contra treinador), a folha de regras, o mapa e a ficha de cada
       lugar nele, e o mapa da parede do Centro;
     - salvar e carregar: o recibo do Salvar (do alto e dos Ajustes), a
       abertura com o Carregar jogo, o arquivo bom (com a etiqueta e o
       save cru), o ruim, e a volta pro jogo pelo arquivo;
     - toda loja, comprando e vendendo;
     - a rede: cada degrau em cada ponto, cada serviço e cada escolha
       dele, e a chegada de cada prova;
     - a tela de cada posto assumido e cada causa de doação paga (a do
       caderno do Célio é ligação, no PokéNav);
     - o rival que te para na saída do capítulo, numa cidade com Centro
       e numa rota sem, e a volta do balcão pra ele.

   Texto quebrado é o mesmo que o bot-jogador procura: marca de gênero
   sem resolver, "undefined", "NaN", "[object", HTML vazando. E todo
   balão de fala que aparecer tem que ter nome em cima e rosto com
   arquivo no disco, como o chk-baloes confere nas cenas.
   Precisa de Playwright (como o chk-baloes). */
const { chromium } = require('playwright');
const path = require('path');
const RAIZ = 'file://' + path.resolve(__dirname, '..', 'index.html');

const SUSPEITO = [
  [/\{[^{}]*\|[^{}]*\}/, 'marca sem resolver'],
  [/\{(o|a|ele|dele|um|do|pro|ao|casa|pk|pico|idade[^}]*)\}/, 'marca sem resolver'],
  [/\bundefined\b/, 'undefined'],
  [/\bNaN\b/, 'NaN'],
  [/\[object /, '[object]'],
  [/<\/?(p|div|span|b|button)\b/, 'HTML vazando'],
  [/\bnull\b/, 'null']
];

(async () => {
  const b = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium', args:['--no-sandbox'] });
  const page = await b.newPage({ viewport:{width:1100, height:1000} });
  const achados = new Map();
  let onde = 'carga';
  const anota = (tipo, txt) => {
    const k = `${tipo} :: ${txt}`;
    const a = achados.get(k) || {n:0, onde:new Set()};
    a.n++; if (a.onde.size < 4) a.onde.add(onde);
    achados.set(k, a);
  };
  page.on('pageerror', e => anota('ERRO JS', e.message + ' @ ' + ((e.stack || '').split('\n')[1] || '').trim()));
  page.on('dialog', d => d.dismiss());
  await page.goto(RAIZ);
  await page.waitForTimeout(500);
  /* topar com quem pede tarefa é sorteio em toda ação do mapa (tarefas.js):
     aqui ele fica desligado, pra cada tela ser a que o teste pede, e o
     teste do encontro liga na mão */
  await page.evaluate(() => { if (typeof CHANCE_DE_TOPAR !== 'undefined') Object.keys(CHANCE_DE_TOPAR).forEach(k => CHANCE_DE_TOPAR[k] = 0); });

  /* o save cheio */
  const snap = await page.evaluate(() => {
    Estado.novo({nome:'Lia', genero:'Mulher', cidade:'Pallet', casaNome:'Delia', casaQuem:'mãe', nascimento:{dia:3, mes:9}});
    const d = Estado.dados;
    Object.assign(d.flags, {tem_pokedex:true, tem_cartao:true, tem_licenca:true});
    Estado.ganharPokenav();
    d.capitulo = 12;
    d.jogador.dinheiro = 90000;
    d.insignias = ['Insígnia Pedra', 'Insígnia Cascata', 'Insígnia Trovão', 'Insígnia Arco-Íris'];
    const sh = criarPokemon(6, 36); sh.shiny = true;
    d.time = [criarPokemon(25, 30), sh, criarPokemon(130, 32), criarPokemon(94, 31), criarPokemon(143, 33), criarPokemon(65, 34)];
    d.time[3].segurando = 'Leftovers';
    d.pc = [criarPokemon(19, 10), criarPokemon(129, 20), criarPokemon(1, 15)];
    /* a Unidade 01, que ainda não aceitou ninguém: a moral não aparece */
    if (typeof unidadeComissao === 'function'){ const u = unidadeComissao(150, 63, '01'); u.moral = 37; u.desdeCap = 12; d.pc.push(u); }
    const m = criarPokemon(16, 12); m.morto = true; m.causaMorte = 'Rota 2, contra um Spearow'; d.cemiterio = [m];
    for (const [n, q] of [['Poké Ball', 10], ['Great Ball', 5], ['Ultra Ball', 3], ['Potion', 5], ['Super Potion', 2], ['Revive', 2],
      ['Antidote', 2], ['Full Heal', 1], ['Ether', 1], ['PP Up', 1], ['Bandagem', 2], ['Ração', 6], ['Repel', 2], ['Moon Stone', 1],
      ['Fire Stone', 1], ['Fóssil de Hélice', 1], ['Exp. Share', 1], ['Machado', 2], ['Picareta', 1], ['Lanterna', 1], ['Pilha', 3],
      ['Corda', 1], ['Mapa de Kanto', 1], ['Relógio', 1], ['Mochila escolar', 1], ['TM24 Thunderbolt', 1], ['TM11 Sunny Day', 1], ['Isca', 2]])
      Estado.darItem(n, q);
    d.itens['Bilhete do Célio'] = 1;
    if (typeof Desgaste !== 'undefined'){ for (let i = 0; i < 15; i++) Desgaste.usar('Machado'); }
    for (const id of Object.keys(LOCAIS)){ Mundo.marcarVisitado(id); Mundo.descobrir('local_' + id); }
    const pd = Estado.pdex();
    for (let i = 1; i <= 251; i++){ pd.vistos[i] = true; if (i % 2) pd.catalogados[i] = true; }
    d.local = 'celadon';
    /* respondeu a figura de capuz: com quatro insígnias, a intuição chama
       de volta a Lavender (o aviso no mapa e a ação no lugar) */
    d.flags.a_pergunta_do_curador = true;
    return JSON.stringify(Estado.dados);
  });

  const restaurar = async () => page.evaluate(s => {
    if (typeof Batalha !== 'undefined') Batalha.ativo = false;
    if (typeof Jogo !== 'undefined'){ Jogo.encenando = false; Jogo.animandoBola = false; Jogo.fimPendente = null; }
    UI.fecharModal && UI.fecharModal(true);
    Estado.dados = JSON.parse(s);
  }, snap);

  /* balão de fala: nome em cima e rosto, como o chk-baloes confere nas cenas */
  const rostos = new Set();
  const olhar = async (rotulo) => {
    onde = rotulo;
    await page.waitForTimeout(120);
    const baloes = await page.evaluate(() => {
      /* na inscrição ainda não tem jogo: Estado.dados é null */
      const meu = Estado.dados && Estado.dados.jogador ? Estado.dados.jogador.nome : null, out = [];
      document.querySelectorAll('#app .fala, #modal .fala').forEach(e => {
        if (e.classList.contains('voce') || e.classList.contains('minha') || e.classList.contains('jogador')) return;
        /* a mesma pessoa de novo, logo em seguida: o rosto fica guardado (.fala-retrato.vazio) de propósito */
        if (e.classList.contains('segue')) return;
        const q = e.querySelector('.fala-quem');
        if (!q){ out.push({sem:'dono', t:e.innerText.slice(0, 60)}); return; }
        const n = q.innerText.trim();
        if (!n || n === meu || /^você$/i.test(n)) return;
        if (/^\?+$/.test(n)){ out.push({sem:'dono', t:e.innerText.slice(0, 60)}); return; }
        const img = e.querySelector('img.fala-retrato');
        out.push(img ? {src:img.getAttribute('src')} : {sem:'rosto', t:n});
      });
      return out;
    });
    for (const x of baloes){
      if (x.src){ rostos.add(x.src); continue; }
      anota(x.sem === 'dono' ? 'balão sem dono' : 'balão sem rosto', x.t);
    }
    const txt = await page.evaluate(() =>
      ((document.querySelector('#app') || {}).innerText || '') + '\n' + ((document.querySelector('#modal') || {}).innerText || ''));
    for (const [re, nome] of SUSPEITO){
      const m = re.exec(txt);
      if (m){ const i = txt.indexOf(m[0]); anota(nome, txt.slice(Math.max(0, i - 50), i + 50).replace(/\s+/g, ' ')); }
    }
  };
  const tentar = async (rotulo, fn, arg) => {
    onde = rotulo;
    try { await page.evaluate(fn, arg); } catch (e){ anota('ERRO JS', e.message.split('\n')[0]); }
    await olhar(rotulo);
  };

  /* o save do começo: um Pokémon, mochila quase vazia, nada visto —
     é onde aparece janela que não sabe lidar com lista vazia */
  const vazio = await page.evaluate(() => {
    Estado.novo({nome:'Téo', genero:'Homem', cidade:'Viridian', nascimento:{dia:1, mes:1}});
    Estado.dados.time = [criarPokemon(4, 5)];
    Estado.dados.local = 'viridian';
    return JSON.stringify(Estado.dados);
  });
  onde = 'começo';
  await page.evaluate(s => { Estado.dados = JSON.parse(s); Exploracao.tela(); }, vazio);
  await olhar('começo');
  for (const bolso of ['itens', 'remedios', 'pokebolas', 'tms', 'chave'])
    await tentar('começo/mochila/' + bolso, x => UI.modalItens(null, x), bolso);
  for (const [r, f] of [['time', 'modalTime'], ['pokédex', 'modalPokedex'], ['pokénav', 'modalNav'], ['cartão', 'modalCartao'],
    ['ficha', 'modalFicha'], ['diário', 'modalDiario'], ['rota', 'modalRota'], ['finais', 'modalFinais'],
    ['credenciais', 'modalCredenciais'], ['pc', 'modalPC']])
    await tentar('começo/' + r, x => UI[x](), f);
  for (const aba of ['perfil', 'status', 'jornada', 'pessoas', 'mundo'])
    await tentar('começo/ficha/' + aba, x => UI.modalFicha(x), aba);
  for (const a of await page.evaluate(() => afazeresDoLocal().map(a => a.id).filter(Boolean))){
    await page.evaluate(s => { Batalha.ativo = false; UI.fecharModal && UI.fecharModal(true); Estado.dados = JSON.parse(s); Exploracao.tela(); }, vazio);
    await tentar('começo/viridian/' + a, x => Exploracao.fazer(x), a);
  }

  /* quem saiu de casa sem cadastro (o save do começo não tem licença) faz
     no balcão de qualquer Centro, de dia e de noite: o botão no Centro e
     no balcão de credenciais, a conversa, o que vem com a licença — uma
     vez só, mesmo apertando duas — e o Centro de graça depois */
  const temCadastro = () => page.evaluate(() => {
    const ha = () => [...document.querySelectorAll('#modal .escolha, #modal .btn')].some(b => /cadastro/i.test(b.textContent));
    Cidade.centro(); const noCentro = ha(); UI.fecharModal(true);
    UI.modalCredenciais(); const noBalcao = ha(); UI.fecharModal(true);
    return {noCentro, noBalcao, bolas:Estado.contaItem('Poké Ball'), potion:Estado.contaItem('Potion')};
  });
  for (const hora of [10, 23]){
    await page.evaluate(([s, h]) => { Batalha.ativo = false; UI.fecharModal && UI.fecharModal(true); Estado.dados = JSON.parse(s);
      /* quem recusou o cadastro já está no capítulo 1 (o save do começo é o de antes dele) */
      const r = Estado.dados.relogio; r.hora = h; r.periodo = periodoDaHora(h);
      Estado.dados.capitulo = Math.max(1, Estado.dados.capitulo); Exploracao.tela(); }, [vazio, hora]);
    const antes = await temCadastro();
    if (!antes.noCentro) anota('CADASTRO', 'sem licença, o Centro não mostra o cadastro');
    if (!antes.noBalcao) anota('CADASTRO', 'sem licença, o balcão de credenciais não mostra o cadastro');
    await tentar(`começo/cadastro às ${hora}h`, () => Cidade.cadastro());
    if (await page.evaluate(n => ehNoite() !== (n >= 18 || n < 6) || !/a atendente da noite/.test(document.querySelector('#app').innerText) === ehNoite(), hora))
      anota('CADASTRO', `às ${hora}h o balcão não fala da hora certa`);
    await tentar(`começo/cadastro às ${hora}h/guardou`, () => Cidade.receberLicenca());
    await page.evaluate(() => Cidade.receberLicenca());
    await page.waitForTimeout(120);
    const depois = await temCadastro();
    const f = await page.evaluate(() => {
      const fl = Estado.dados.flags;
      return {lic:!!fl.tem_licenca, dex:!!fl.tem_pokedex, cartao:!!fl.tem_cartao,
        cobra:(Cidade.atender().find(a => a.tipo === 'dano') || {}).texto || ''};
    });
    if (!f.lic || !f.dex || !f.cartao) anota('CADASTRO', 'faltou: ' + JSON.stringify(f));
    if (depois.bolas - antes.bolas !== 5 || depois.potion - antes.potion !== 2)
      anota('CADASTRO', `o kit deu ${depois.bolas - antes.bolas} Poké Balls e ${depois.potion - antes.potion} Potions`);
    if (depois.noCentro || depois.noBalcao) anota('CADASTRO', 'com licença, ainda aparece o cadastro');
    if (f.cobra) anota('CADASTRO', 'com licença, o Centro ainda cobra: ' + f.cobra);
  }

  /* ---------- a inscrição: cada passo e cada opção, nos dois gêneros, até sair de casa ---------- */
  for (const g of ['Homem', 'Mulher']){
    await tentar(`inscrição/${g}`, x => { UI.fecharModal && UI.fecharModal(true); Estado.dados = null; UI.telaCriacao(); UI.crAcao('genero', {v:x}); }, g);
    for (let i = 1; i < 6; i++)
      await tentar(`inscrição/${g}/passo ${i + 1}`, x => { UI._cr.alcancado = 5; UI.crAcao('passo', {v:String(x)}); }, i);
    await tentar(`inscrição/${g}/sorteada`, () => { UI.crAcao('passo', {v:'0'}); UI.crAcao('sortear', {}); });
    await tentar(`inscrição/${g}/cada opção`, () => {
      const c = UI._cr;
      for (const cid of CIDADES) UI.crAcao('cidade', {v:cid});
      for (const k of Object.keys(OBJETIVOS_DA_FICHA)) UI.crAcao('meta', {v:k});
      for (const grupo of TRACOS_DA_FICHA) for (const par of grupo.tracos){ UI.crAcao('traco', {v:par[0]}); UI.crAcao('traco', {v:par[0]}); }
      for (const t of TIPOS_KANTO) UI.crAcao('gosto', {lista:'desgostos', cat:'tipos', v:t});
      for (const [k] of LUGARES_DA_FICHA) UI.crAcao('gosto', {lista:'gostos', cat:'lugares', v:k});
      for (const k of MOCHILAS_DA_FICHA) UI.crAcao('mochila', {v:k});
      /* cada foto, e nela cada aba, cada cor de cada parte e a volta pra Padrão */
      for (const r of RETRATOS_DA_FICHA[c.genero]){
        UI.crAcao('retrato', {v:r});
        for (const [parte] of PARTES_DA_FOTO){
          UI.crAcao('aba', {v:parte});
          for (const k of coresDaParte(parte)) UI.crAcao('cor', {parte, v:k.id});
          UI.crAcao('cor', {parte, v:''});
        }
      }
      /* os outros rostos do mesmo gênero, a um toque: abre, escolhe um de lá e fecha */
      UI.crAcao('maisRostos', {});
      UI.crAcao('retrato', {v:RETRATOS_DA_FICHA[c.genero][RETRATOS_A_VISTA]});
      UI.crAcao('maisRostos', {});
      for (const k of Object.keys(CORES_CARTAO)) UI.crAcao('cartao', {v:k});
      for (const q of PARENTESCOS) UI.crAcao('casaQuem', {v:q});
      for (const k of STATUS_DO_TREINADOR.map(s => s[0])) UI.crAcao('forte', {v:k});
      UI.crAcao('inicial', {v:'rand'}); UI.crAcao('ritmo', {v:'longo'});
      for (const k of ORDEM_DAS_DIFICULDADES) UI.crAcao('dificuldade', {v:k});
      UI.crAcao('dificuldade', {v:'normal'});
      for (const f of ['nome', 'cores', 'casaNome', 'tracos']) UI.crAcao('dado', {v:f});
      if (!c.forte) UI.crAcao('forte', {v:'sorte'});
      UI.crAcao('passo', {v:'5'});
    });
    /* o "Mais rostos" só abre fotos do gênero da ficha, e o que está marcado
       numa lista de gosto fica trancado na outra */
    const regras = await page.evaluate(() => {
      const c = UI._cr, falhas = [];
      UI.crAcao('passo', {v:'3'}); UI.crAcao('maisRostos', {});
      const outro = RETRATOS_DA_FICHA[c.genero === 'Homem' ? 'Mulher' : 'Homem'];
      const vistas = [...document.querySelectorAll('.cr-retrato[data-v]')].map(b => b.dataset.v).filter(Boolean);
      if (vistas.some(v => outro.includes(v))) falhas.push('o "Mais rostos" mostra foto do outro gênero');
      if (vistas.length !== RETRATOS_DA_FICHA[c.genero].length) falhas.push(`o "Mais rostos" aberto mostra ${vistas.length} fotos, e o gênero tem ${RETRATOS_DA_FICHA[c.genero].length}`);
      UI.crAcao('maisRostos', {});
      UI.crAcao('passo', {v:'2'});
      const t = c.desgostos.tipos[0] || TIPOS_KANTO[0];
      if (!c.desgostos.tipos.includes(t)) UI.crAcao('gosto', {lista:'desgostos', cat:'tipos', v:t});
      UI.crAcao('gosto', {lista:'gostos', cat:'tipos', v:t});
      if (c.gostos.tipos.includes(t)) falhas.push(`o tipo ${t} entrou no gosto estando no desgosto`);
      const chip = document.querySelector(`.cr-gosto-gostos .cr-chip[data-cat="tipos"][data-v="${t}"]`);
      if (!chip || !chip.disabled) falhas.push(`o tipo ${t} do desgosto não fica trancado no gosto`);
      for (const cat of ['lugares', 'tipos', 'dex'])
        for (const v of c.gostos[cat]) if (c.desgostos[cat].includes(v)) falhas.push(`${v} está nas duas listas`);
      return falhas;
    });
    for (const f of regras){ onde = `inscrição/${g}`; anota('inscrição', f); }
    /* a customização: uma aba por parte, a Padrão primeiro; parte que a
       foto não tem diz por quê e não oferece cor; a grade de fotos fica
       como o desenho tem; cada parte, sozinha, muda só pixel da cor dela,
       e todas juntas dão o mesmo que cada uma separada; a descrição sai
       das cores, peça por peça */
    const pintura = await page.evaluate(async () => {
      const c = UI._cr, falhas = [];
      UI.crAcao('passo', {v:'3'});
      const doGenero = RETRATOS_DA_FICHA[c.genero];
      const incompleta = doGenero.find(a => PARTES_DA_FOTO.some(([p]) => !FOTOS_DO_JOGADOR[a][p]));
      const inteira = doGenero.find(a => PARTES_DA_FOTO.every(([p]) => FOTOS_DO_JOGADOR[a][p]));
      if (!inteira) return ['nenhuma foto do gênero tem as sete partes'];
      if (incompleta){
        const falta = PARTES_DA_FOTO.map(([p]) => p).find(p => !FOTOS_DO_JOGADOR[incompleta][p]);
        UI.crAcao('retrato', {v:incompleta}); UI.crAcao('aba', {v:falta});
        if (document.querySelector(`.cr-tinta[data-parte="${falta}"]`)) falhas.push(`a foto ${incompleta} oferece cor de ${falta}, que ela não mostra`);
        const nota = document.querySelector('.cr-painel .cr-parte-sem');
        if (!nota || nota.textContent !== SEM_PARTE_DO_RETRATO[incompleta][falta]) falhas.push(`a aba ${falta} da foto ${incompleta} não diz por que não tem cor`);
        if (!document.querySelector(`#cr-aba-${falta}.sem`)) falhas.push(`a aba ${falta} da foto ${incompleta} não aparece como parte que falta`);
      }
      UI.crAcao('retrato', {v:inteira});
      const titulo = document.querySelector('.cr-provador .cr-rot');
      if (!titulo || !/^Customização/.test(titulo.textContent.trim())) falhas.push('a customização não se chama "Customização"');
      const abas = [...document.querySelectorAll('.cr-provador .cr-aba')].map(b => b.dataset.v);
      if (abas.join() !== PARTES_DA_FOTO.map(([p]) => p).join()) falhas.push(`as abas da customização são ${abas.join(', ')}`);
      for (const [parte] of PARTES_DA_FOTO){
        UI.crAcao('aba', {v:parte});
        const pad = document.querySelector('.cr-painel .cr-tinta.padrao');
        if (!pad || pad.textContent.trim() !== 'Padrão' || pad.dataset.parte !== parte) falhas.push(`a aba ${parte} não começa pela cor Padrão`);
        if (document.querySelectorAll(`.cr-painel .cr-tinta[data-parte="${parte}"]`).length !== coresDaParte(parte).length + 1)
          falhas.push(`a aba ${parte} não mostra as ${coresDaParte(parte).length} cores e a Padrão`);
      }
      const alvo = {cabelo:'rosa', olhos:'verde', pele:'escura', camisa:'verde', calca:'vermelho', sapatos:'azul', detalhes:'amarelo'};
      for (const [parte, v] of Object.entries(alvo)) UI.crAcao('cor', {parte, v});
      /* a seção inteira redesenhada (escolher a mesma foto de novo): a
         grade tem que continuar como o desenho tem */
      UI.crAcao('retrato', {v:inteira});
      const img = document.querySelector('.cr-prov-sprite');
      const mini = document.querySelector(`.cr-retrato[data-v="${inteira}"] img`);
      if (!img || !/^data:image\/png/.test(img.src)) return falhas.concat('a foto grande não saiu nas cores escolhidas');
      if (!mini || /^data:/.test(mini.src)) falhas.push('a foto da grade mudou de cor junto com a grande');
      const abrir = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
      const ler = i => { const cv = document.createElement('canvas'); cv.width = cv.height = 80; const x = cv.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, 80, 80).data; };
      const antes = ler(await abrir('data:image/png;base64,' + FOTOS_DO_JOGADOR[inteira].png));
      const tudo = await abrir(img.src);
      if (!tudo || tudo.naturalWidth !== 80) return falhas.concat('a foto recolorida não abre no navegador');
      const junto = ler(tudo);
      const matiz = (r, g, bl) => { const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl); if (mx - mn < 8) return null;
        const d = mx - mn; const h = mx === r ? ((g - bl) / d) % 6 : mx === g ? (bl - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
      const separado = new Uint8ClampedArray(antes);
      for (const [parte, v] of Object.entries(alvo)){
        const so = ler(await abrir(FotoJogador.url(inteira, {[parte]: v})));
        const h0 = corDaFoto(parte, v).h;
        let mudou = 0, fora = 0;
        for (let i = 0; i < so.length; i += 4){
          if (so[i + 3] !== antes[i + 3]){ fora++; continue; }
          if (so[i] === antes[i] && so[i + 1] === antes[i + 1] && so[i + 2] === antes[i + 2]) continue;
          mudou++;
          separado[i] = so[i]; separado[i + 1] = so[i + 1]; separado[i + 2] = so[i + 2];
          const h = matiz(so[i], so[i + 1], so[i + 2]);
          if (h != null && Math.min(Math.abs(h - h0), 360 - Math.abs(h - h0)) > 22) fora++;
        }
        if (!mudou) falhas.push(`a foto ${inteira} não muda quando ${parte} vira ${v}`);
        if (fora) falhas.push(`a foto ${inteira}, com ${parte} ${v}, tem ${fora} pixels que saíram de outra cor`);
      }
      /* a mochila nas costas não tem aba: vem da cor da mochila da inscrição,
         que a foto grande já usa */
      if (FOTOS_DO_JOGADOR[inteira].mochila && c.mochila){
        const so = ler(await abrir(FotoJogador.url(inteira, {mochila:c.mochila})));
        for (let i = 0; i < so.length; i += 4)
          if (so[i] !== antes[i] || so[i + 1] !== antes[i + 1] || so[i + 2] !== antes[i + 2]){
            separado[i] = so[i]; separado[i + 1] = so[i + 1]; separado[i + 2] = so[i + 2];
          }
      }
      let diferente = 0;
      for (let i = 0; i < junto.length; i++) if (junto[i] !== separado[i]) diferente++;
      if (diferente) falhas.push(`a foto ${inteira} com tudo trocado não é a soma das partes trocadas uma por uma (${diferente} canais)`);
      /* a mochila que a foto carrega sai na cor da mochila da inscrição, e só ela muda */
      const comMochila = doGenero.find(a => FOTOS_DO_JOGADOR[a].mochila);
      if (!comMochila) falhas.push('nenhuma foto do gênero carrega mochila');
      else {
        const base = ler(await abrir('data:image/png;base64,' + FOTOS_DO_JOGADOR[comMochila].png));
        const verde = ler(await abrir(FotoJogador.url(comMochila, {mochila:'verde'})));
        const hm = FotoJogador.escalaDeHex(CORES_MOCHILA.verde).h;
        let mudou = 0, fora = 0;
        for (let i = 0; i < verde.length; i += 4){
          if (verde[i] === base[i] && verde[i + 1] === base[i + 1] && verde[i + 2] === base[i + 2]) continue;
          mudou++;
          const h = matiz(verde[i], verde[i + 1], verde[i + 2]);
          if (h == null || Math.min(Math.abs(h - hm), 360 - Math.abs(h - hm)) > 22) fora++;
        }
        if (!mudou) falhas.push(`a mochila da foto ${comMochila} não muda com a cor da mochila da inscrição`);
        if (fora) falhas.push(`a foto ${comMochila}, com a mochila verde, tem ${fora} pixels que saíram de outra cor`);
        UI.crAcao('retrato', {v:comMochila});
        if (c.mochila !== 'verde') UI.crAcao('mochila', {v:'verde'});
        const grande = document.querySelector('.cr-prov-sprite');
        if (!grande || grande.src !== FotoJogador.url(comMochila, Object.assign({}, c.cores, {mochila:'verde'})))
          falhas.push(`a foto grande da ${comMochila} não sai com a mochila na cor escolhida`);
        const diz = document.querySelector('.cr-provador .cr-nota b');
        if (!diz || !diz.textContent.endsWith('de mochila verde')) falhas.push(`quem te descreve não diz a mochila: "${diz && diz.textContent}"`);
        UI.crAcao('retrato', {v:inteira});
      }
      /* as setas andam pelas abas, como abas */
      UI.crAcao('aba', {v:'cabelo'});
      document.getElementById('cr-aba-cabelo').focus();
      for (const [tecla, esperado] of [['ArrowRight', 'olhos'], ['End', 'detalhes'], ['ArrowRight', 'cabelo'], ['ArrowLeft', 'detalhes'], ['Home', 'cabelo']]){
        document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {key:tecla, bubbles:true}));
        const foco = document.activeElement && document.activeElement.id;
        if (c.aba !== esperado || foco !== 'cr-aba-' + esperado)
          falhas.push(`a tecla ${tecla} levou pra aba ${c.aba} (foco em ${foco}), e devia ir pra ${esperado}`);
      }
      const pecas = PECAS_DO_RETRATO[inteira];
      const d = descricaoDaFoto(inteira, alvo);
      if (d.aparencia !== 'cabelo rosa e olhos verdes') falhas.push(`a aparência saiu "${d.aparencia}"`);
      for (const p of ['camisa', 'calca', 'sapatos', 'detalhes']){
        const esperado = pecaComCor(pecas[p][0], nomeDaCorDaFoto(p, alvo[p], pecas[p][1]));
        if (!d.vestimenta.includes(esperado)) falhas.push(`a roupa saiu "${d.vestimenta}", sem "${esperado}"`);
      }
      const nota = document.querySelector('.cr-provador .cr-nota b');
      if (!nota || !nota.textContent.includes('cabelo rosa') || !nota.textContent.includes('olhos verdes'))
        falhas.push('o "quem precisar te descrever" não diz o cabelo e os olhos escolhidos');
      return falhas;
    });
    for (const f of pintura){ onde = `inscrição/${g}/cores`; anota('inscrição', f); }
    await tentar(`inscrição/${g}/saiu de casa`, () => { UI.crAcao('passo', {v:'5'}); UI.crAcao('proximo', {}); });
    const pintado = await page.evaluate(() => {
      const j = Estado.j, falhas = [];
      const alvo = {cabelo:'rosa', olhos:'verde', pele:'escura', camisa:'verde', calca:'vermelho', sapatos:'azul', detalhes:'amarelo'};
      if (!j.retratoCores || Object.entries(alvo).some(([p, v]) => j.retratoCores[p] !== v))
        falhas.push(`as cores da foto não chegaram no Estado: ${JSON.stringify(j.retratoCores)}`);
      if (j.aparencia !== 'cabelo rosa e olhos verdes') falhas.push(`a aparência saiu "${j.aparencia}"`);
      if (!/vermelh/.test(j.vestimenta || '')) falhas.push(`a roupa saiu "${j.vestimenta}"`);
      if (!Estado.descricaoFisica().includes('olhos verdes')) falhas.push(`quem te descreve diz "${Estado.descricaoFisica()}"`);
      if (!/^data:image\/png/.test(retratoDoJogador() || '')) falhas.push('o rosto do jogador não sai nas cores escolhidas');
      const topo = document.querySelector('.topo-rosto img');
      if (topo && !/^data:image\/png/.test(topo.src)) falhas.push('o rosto do alto da tela não está nas cores escolhidas');
      return falhas;
    });
    for (const f of pintado){ onde = `inscrição/${g}/saiu de casa`; anota('inscrição', f); }
    /* save de antes das sete partes, aberto no navegador: a cor da roupa vai
       pra peça que ela pintava, a descrição que a foto escreveu é refeita, e
       a escrita à mão fica */
    const conversao = await page.evaluate(() => {
      const falhas = [], atual = JSON.stringify(Estado.dados);
      const velho = JSON.parse(atual), j = velho.jogador;
      j.retrato = PASTA_DOS_RETRATOS + 'viajante';
      j.retratoCores = {cabelo:'ruivo', pele:'escura', roupa:'verde'};
      j.aparencia = 'cabelo ruivo'; j.vestimenta = 'calça verde'; delete j.fotoPartes;
      const aMao = JSON.parse(JSON.stringify(velho));
      aMao.jogador.aparencia = 'alto, de cicatriz na mão'; aMao.jogador.vestimenta = 'casaco velho';
      Estado.abrir(JSON.stringify(velho));
      const n = Estado.j;
      if (JSON.stringify(n.retratoCores) !== JSON.stringify({cabelo:'ruivo', pele:'escura', calca:'verde'}))
        falhas.push(`a cor da roupa de antes foi pra ${JSON.stringify(n.retratoCores)}`);
      if (n.aparencia !== descricaoDaFoto('viajante', n.retratoCores).aparencia || !n.vestimenta.includes('calça jeans verde'))
        falhas.push(`a descrição de antes virou "${n.aparencia}" / "${n.vestimenta}"`);
      if (!n.fotoPartes) falhas.push('o save convertido não ficou marcado');
      if (!/^data:image\/png/.test(retratoDoJogador() || '')) falhas.push('a foto do save convertido não sai nas cores dele');
      Estado.abrir(JSON.stringify(aMao));
      if (Estado.j.aparencia !== 'alto, de cicatriz na mão' || Estado.j.vestimenta !== 'casaco velho')
        falhas.push(`a descrição escrita à mão virou "${Estado.j.aparencia}" / "${Estado.j.vestimenta}"`);
      Estado.abrir(atual);
      return falhas;
    });
    for (const f of conversao){ onde = `inscrição/${g}/save de antes`; anota('inscrição', f); }
    /* a bolsa que você carrega: a da inscrição até comprar outra, e daí a
       comprada (no balcão, que repinta o alto da tela) ou a escolhida na
       mochila — na descrição, na linha da Ficha e na mochila da foto (a do
       alto da tela e a do cartão da abertura, que lê o save cru) */
    const bolsa = await page.evaluate(() => {
      const falhas = [], d = Estado.dados, j = Estado.j;
      const guardado = JSON.stringify({itens:d.itens, bolsa:j.bolsa, dinheiro:j.dinheiro});
      const arq = j.retrato.slice(PASTA_DOS_RETRATOS.length);
      const comMochila = !!(FOTOS_DO_JOGADOR[arq] && FOTOS_DO_JOGADOR[arq].mochila);
      const fotoNa = cor => FotoJogador.url(arq, Object.assign({}, j.retratoCores, {mochila:cor}));
      const topo = () => document.querySelector('.topo-rosto img');
      const grana = () => (document.querySelector('.topo-chip.grana') || {}).textContent || '';
      const inscricao = bolsaPorExtenso('Mochila', j.corMochila);
      if (inscricao && !Estado.descricaoFisica().endsWith('de ' + inscricao))
        falhas.push(`sem bolsa comprada, a descrição não termina na mochila da inscrição: "${Estado.descricaoFisica()}"`);
      /* comprada no balcão: passa a ser a que você carrega */
      j.dinheiro += 5000; UI.atualizarTopo();
      Cidade._compra = {nome:'Bolsa de festa', preco:100, max:1, qtd:1};
      Cidade.confirmarCompra('Bolsa de festa', 100);
      UI.fecharModal(true);
      if (!grana().includes(fmtDin(j.dinheiro))) falhas.push(`depois da compra, o alto da tela diz "${grana()}" e o dinheiro é ${j.dinheiro}`);
      if (!Estado.descricaoFisica().endsWith('de bolsa dourada de festa'))
        falhas.push(`com a Bolsa de festa comprada, quem te descreve diz "${Estado.descricaoFisica()}"`);
      if (comMochila){
        if (retratoDoJogador() !== fotoNa('dourada')) falhas.push(`a mochila da foto ${arq} não segue a bolsa comprada`);
        if (topo() && topo().src !== fotoNa('dourada')) falhas.push('a foto do alto da tela não muda com a bolsa comprada');
      }
      /* escolhida na mochila */
      d.itens['Mochila escolar'] = 1;
      UI.modalItens(); UI.usarBolsa('Mochila escolar'); UI.fecharModal(true);
      if (!Estado.descricaoFisica().endsWith('de mochila escolar azul'))
        falhas.push(`com a Mochila escolar em uso, quem te descreve diz "${Estado.descricaoFisica()}"`);
      if (comMochila){
        if (topo() && topo().src !== fotoNa('azul')) falhas.push('a foto do alto da tela não muda quando se troca de bolsa');
        const cru = JSON.parse(JSON.stringify(d));
        if (FotoJogador.doSave(cru.jogador, cru) !== fotoNa('azul')) falhas.push('o cartão da abertura não mostra a bolsa em uso na foto');
      }
      UI.modalFicha('perfil');
      const dt = [...document.querySelectorAll('.modal dt')].find(x => x.textContent.trim() === 'Bolsa');
      const diz = dt && dt.nextElementSibling ? dt.nextElementSibling.textContent.trim() : null;
      if (diz !== 'Mochila escolar azul') falhas.push(`a Ficha diz a bolsa "${diz}"`);
      UI.fecharModal(true);
      const g = JSON.parse(guardado);
      d.itens = g.itens; j.dinheiro = g.dinheiro;
      if (g.bolsa === undefined) delete j.bolsa; else j.bolsa = g.bolsa;
      UI.atualizarTopo();
      return falhas;
    });
    for (const f of bolsa){ onde = `inscrição/${g}/bolsa em uso`; anota('inscrição', f); }
    await tentar(`inscrição/${g}/cartão`, () => { Object.assign(Estado.dados.flags, {tem_pokedex:true, tem_cartao:true}); UI.modalCartao(); });
    await tentar(`inscrição/${g}/ficha`, () => UI.modalFicha('perfil'));
    const ok = await page.evaluate(() => !!(Estado.dados && Estado.j && Estado.j.meta && Estado.j.forte && Estado.j.status[Estado.j.forte] === 2));
    if (!ok){ onde = `inscrição/${g}`; anota('inscrição', 'a ficha não chegou inteira no Estado (meta, forte ou status)'); }
    /* a foto sai da pasta do jogador, nunca de rosto de NPC */
    const foto = await page.evaluate(() => Estado.j && Estado.j.retrato);
    if (foto && !/^jogador\//.test(foto)){ onde = `inscrição/${g}`; anota('inscrição', `a foto da ficha saiu de ${foto}, fora de npcs/jogador/`); }
  }

  /* ---------- janelas ---------- */
  await restaurar();
  await page.evaluate(() => Exploracao.tela());
  for (const bolso of ['itens', 'remedios', 'pokebolas', 'tms', 'chave'])
    await tentar('mochila/' + bolso, x => UI.modalItens(null, x), bolso);
  await tentar('time', () => UI.modalTime());
  const uids = await page.evaluate(() => Estado.dados.time.concat(Estado.dados.pc).map(p => p.uid));
  for (const u of uids) await tentar('sumário', x => UI.sumario(x), u);
  await tentar('pokédex', () => UI.modalPokedex());
  for (let i = 1; i <= 251; i++) await tentar('pokédex/' + i, x => UI.dexEntrada(x), i);
  await tentar('pokénav', () => UI.modalNav());
  const contatos = await page.evaluate(() => Estado.contatosNaAgenda().map(c => c.id));
  for (const c of contatos) await tentar('pokénav/' + c, x => UI.modalNav(x), c);
  for (const [r, f] of [['cartão', 'modalCartao'], ['ficha', 'modalFicha'], ['diário', 'modalDiario'], ['rota', 'modalRota'],
    ['finais', 'modalFinais'], ['credenciais', 'modalCredenciais'], ['pc', 'modalPC'], ['ajustes', 'modalAjustes'], ['regras', 'modalRegras']])
    await tentar(r, x => UI[x](), f);
  /* os títulos do cartão (titulos.js): a aba lista o que você tem, o que
     falta fica fechado, e o escolhido vai pro cartão; a escolha que deixou
     de valer cai no de sempre */
  await tentar('cartão/títulos', () => {
    const d = Estado.dados;
    /* o teste mexe no save que os outros usam: guarda e devolve no fim */
    const antes = {flags:Object.assign({}, d.flags), copas:d.copasVencidas, titulo:d.jogador.titulo};
    try {
    Object.assign(d.flags, {tem_pokedex:true, tem_cartao:true, campeao_de_kanto:true});
    d.copasVencidas = 1; d.jogador.titulo = null;
    UI.modalCartao('titulos');
    const t = document.querySelector('#modal .cartao-titulos');
    if (!t) throw new Error('a aba Títulos não abre');
    if (!/Campe(ão|ã) das Ilhas/.test(t.innerText)) throw new Error('o título das ilhas não aparece na aba');
    if (!t.querySelector('.titulo-linha.bloqueado')) throw new Error('o título que falta não aparece fechado');
    if (/Torneio Aberto|Conferência/.test(t.innerText)) throw new Error('a aba mostra o nome de um título que você não tem');
    Titulos.escolher('ilhas');
    if (d.jogador.titulo !== 'ilhas') throw new Error('escolher o título não guardou a escolha');
    UI.modalCartao();
    if (!/Campe(ão|ã) das Ilhas/i.test((document.querySelector('#modal .cartao-titulo') || {}).innerText || '')) throw new Error('o cartão não mostra o título escolhido');
    d.jogador.titulo = 'conferencia';
    if (Titulos.idAtual(d) === 'conferencia') throw new Error('o cartão mostra um título que você não tem');
    UI.modalCartao('titulos');
    } finally {
      d.flags = antes.flags; d.jogador.titulo = antes.titulo;
      if (antes.copas == null) delete d.copasVencidas; else d.copasVencidas = antes.copas;
      UI.fecharModal && UI.fecharModal(true);
    }
  });
  /* o PC com cada um selecionado (do cinto e da caixa), e a ficha
     aberta de lá, que volta pro PC */
  for (const u of uids) await tentar('pc/' + u, x => UI.modalPC(x), u);
  for (const u of uids.slice(0, 2).concat(uids.slice(-1)))
    await tentar('pc/ver ficha', x => { UI.pcVerFicha(x); UI.sumario(x, 'golpes'); }, u);
  /* o Mewtwo que ainda não te aceitou: a moral não aparece no Sumário
     nem no PC; aceitou, aparece (js/story/mewtwo.js) */
  {
    const r = await page.evaluate(() => {
      const u = Estado.dados.pc.find(p => p.dex === 150);
      if (!u) return null;
      const ler = () => ((document.querySelector('#modal') || {}).innerText || '');
      const olha = () => { UI.sumario(u.uid, 'vinculo'); const sm = ler(); UI.fecharModal(true); UI.modalPC(u.uid); const pc = ler(); UI.fecharModal(true); return {sm, pc}; };
      const antes = olha();
      u.aceitou = true;
      const depois = olha();
      delete u.aceitou;
      /* o rótulo vem em caixa alta na tela (o innerText lê o text-transform) */
      return {antesSm:/\?\/100/.test(antes.sm) && !/\b37\/100/.test(antes.sm), antesPc:/moral\s*\?/i.test(antes.pc),
              depoisSm:/\b37\/100/.test(depois.sm), depoisPc:/moral\s*37/i.test(depois.pc)};
    });
    onde = 'mewtwo/moral';
    if (!r) anota('mewtwo', 'a Unidade 01 não entrou no save de teste');
    else {
      if (!r.antesSm) anota('mewtwo', 'o Sumário mostra a moral do Mewtwo que ainda não aceitou');
      if (!r.antesPc) anota('mewtwo', 'o PC mostra a moral do Mewtwo que ainda não aceitou');
      if (!r.depoisSm || !r.depoisPc) anota('mewtwo', 'o Mewtwo aceitou e a moral continua escondida');
    }
  }
  /* a velocidade da luta nos Ajustes: as três, e volta pra 1× */
  for (const v of [2, 3, 1]) await tentar('ajustes/velocidade ' + v, x => { UI.modalAjustes(); Velocidade.definir(x); }, v);
  /* o tutorial da luta (tutorial-luta.js), contra selvagem e contra
     treinador: robô não vê sozinho; cada passo com o alvo na tela, o
     foco em cima dele, o balão dentro da tela sem tapar o alvo, o texto
     inteiro e o Smeargle; os golpes abertos só no passo deles; no fim,
     o menu, a ficha e o resto como estavam. E o rever dos Ajustes: na
     luta abre na hora, fora dela fica pra próxima. */
  {
    const snapTut = await page.evaluate(() => JSON.stringify(Estado.dados));
    await page.emulateMedia({reducedMotion:'reduce'});
    const lutaDoTutorial = tipo => page.evaluate(([s, tipo]) => {
      Batalha.ativo = false; UI.fecharModal(true); Estado.dados = JSON.parse(s);
      try { localStorage.removeItem('jc-tutorial-luta'); } catch (e) {}
      if (tipo === 'selvagem') Exploracao.encontro(sortearSelvagem('campo', 20), ['Um Pokémon sai do mato.'], {fixo:true});
      else {
        const t = [criarPokemon(36, 20), criarPokemon(124, 21)];
        Jogo.batalhaLivre = true;
        Batalha.iniciar(Estado.dados.time[0], t[0], {tipo:'treinador', fuga:false, treinador:'Treinadora Ás Giselle', timeInimigo:t.slice(1)});
        UI.telaBatalha(['A Giselle quer lutar!']);
      }
    }, [snapTut, tipo]);
    const menuPronto = async () => {
      for (let i = 0; i < 60; i++){
        if (await page.evaluate(() => TutorialLuta.menuPronto())) return true;
        await page.waitForTimeout(150);
      }
      return false;
    };
    for (const tipo of ['selvagem', 'treinador']){
      onde = 'tutorial da luta/' + tipo;
      await lutaDoTutorial(tipo);
      if (!(await menuPronto())){ anota('tutorial', 'o menu da luta não ficou pronto contra ' + tipo); continue; }
      const antes = await page.evaluate(() => {
        TutorialLuta.talvez();
        return {sozinho:TutorialLuta.ativo, ficha:!!(UI._fichaAberta || {}).aliado};
      });
      if (antes.sozinho) anota('tutorial', 'o tutorial abriu sozinho com o navegador automatizado (o robô ficaria preso)');
      const n = await page.evaluate(() => TutorialLuta.comecar() ? TutorialLuta._passos.length : 0);
      if (!n){ anota('tutorial', 'o tutorial não começou contra ' + tipo); continue; }
      const vistos = [];
      for (let k = 0; k < n; k++){
        await page.waitForTimeout(80);
        const r = await page.evaluate(() => {
          const raiz = document.getElementById('tutorial-luta');
          if (!raiz) return null;
          const p = TutorialLuta._passos[TutorialLuta.i], falhas = [];
          const vw = document.documentElement.clientWidth, vh = innerHeight;
          const g = raiz.querySelector('.tl-guia').getBoundingClientRect();
          if (g.left < -1 || g.top < -1 || g.right > vw + 1 || g.bottom > vh + 1) falhas.push('o balão sai da tela');
          if (p.alvo){
            const c = TutorialLuta.caixa();
            if (!c) falhas.push('o alvo não está na tela');
            else {
              const b = raiz.querySelector('.tl-balao').getBoundingClientRect();
              const f = raiz.querySelector('.tl-foco').getBoundingClientRect();
              if (!(b.bottom <= c.top + 1 || b.top >= c.bottom - 1)) falhas.push('o balão tapa o alvo');
              if (c.top < -1 || c.bottom > vh + 1) falhas.push('o alvo ficou fora da tela');
              else if (c.top < TutorialLuta.medidas().topo - 1) falhas.push('o alvo ficou embaixo do topo grudado');
              if (Math.abs(f.left - c.left) > 12 || Math.abs(f.top - c.top) > 12) falhas.push('o foco não está em cima do alvo');
            }
          }
          if ((p.modo || 'menu') !== UI.modoBatalha) falhas.push(`o menu está em "${UI.modoBatalha}" e o passo pede "${p.modo || 'menu'}"`);
          const img = raiz.querySelector('.tl-arte img');
          if (!img || !img.getAttribute('src')) falhas.push('o Smeargle sumiu');
          return {id:p.id, falhas, texto:raiz.querySelector('.tl-titulo').textContent + ' · ' + raiz.querySelector('.tl-texto').textContent,
            conta:raiz.querySelector('.tl-conta').textContent};
        });
        if (!r){ anota('tutorial', `o tutorial fechou no passo ${k + 1} de ${n} contra ${tipo}`); break; }
        vistos.push(r.id);
        r.falhas.forEach(f => anota('tutorial', `${tipo}, passo ${r.id}: ${f}`));
        for (const [re, nome] of SUSPEITO) if (re.test(r.texto)) anota(nome, `tutorial da luta, passo ${r.id}: ${r.texto}`);
        if (r.conta !== `${k + 1} de ${n}`) anota('tutorial', `${tipo}, passo ${r.id}: a conta diz "${r.conta}"`);
        await page.evaluate(() => TutorialLuta.proximo());
      }
      const quer = tipo === 'treinador' ? 'desistir' : 'fugir', nao = tipo === 'treinador' ? 'fugir' : 'desistir';
      if (!vistos.includes(quer) || vistos.includes(nao)) anota('tutorial', `contra ${tipo} o tutorial mostrou ${vistos.join(', ')}`);
      const depois = await page.evaluate(() => ({raiz:!!document.getElementById('tutorial-luta'), ativo:TutorialLuta.ativo,
        modo:UI.modoBatalha, ficha:!!(UI._fichaAberta || {}).aliado, visto:TutorialLuta.visto(),
        lutar:!!document.querySelector('#acoes .mb-btn.lutar')}));
      if (depois.raiz || depois.ativo) anota('tutorial', 'o tutorial não fechou no fim contra ' + tipo);
      if (depois.modo !== 'menu' || !depois.lutar) anota('tutorial', 'o menu da luta não voltou pro começo depois do tutorial');
      if (depois.ficha !== antes.ficha) anota('tutorial', 'a ficha do seu Pokémon não voltou como estava');
      if (!depois.visto) anota('tutorial', 'terminar o tutorial não marcou como visto');
    }
    /* o rever dos Ajustes, no meio da luta: abre na hora, e o Pular fecha */
    onde = 'tutorial da luta/rever';
    await page.evaluate(() => { UI.modalAjustes(); document.getElementById('tl-rever').click(); });
    await page.waitForTimeout(250);
    const rev = await page.evaluate(() => {
      const r = {ativo:TutorialLuta.ativo, janela:!!document.querySelector('.modal-fundo')};
      const pular = document.querySelector('#tutorial-luta .tl-pular');
      if (pular) pular.click();
      return Object.assign(r, {fechou:!TutorialLuta.ativo && !document.getElementById('tutorial-luta'), visto:TutorialLuta.visto()});
    });
    if (!rev.ativo || rev.janela) anota('tutorial', 'o rever dos Ajustes, no meio da luta, não abriu o tutorial');
    if (!rev.fechou || !rev.visto) anota('tutorial', 'o Pular não fechou o tutorial (ou não marcou como visto)');
    /* fora da luta: fica pra próxima, e a aba Combate do Tutorial tem o mesmo botão */
    const fora = await page.evaluate(s => {
      Batalha.ativo = false; UI.fecharModal(true); Estado.dados = JSON.parse(s); Exploracao.tela();
      UI.modalAjustes();
      const b = document.getElementById('tl-rever');
      b.click();
      const r = {visto:TutorialLuta.visto(), ativo:TutorialLuta.ativo, desligou:b.disabled, nota:(b.querySelector('.esc-det') || {}).textContent};
      UI.fecharModal(true);
      UI.modalTutorial('combate');
      r.naAba = !!document.getElementById('tl-rever-tut');
      UI.fecharModal(true);
      TutorialLuta.marcar(true);
      return r;
    }, snapTut);
    if (fora.visto || fora.ativo || !fora.desligou) anota('tutorial', 'o rever fora da luta não ficou pra próxima: ' + JSON.stringify(fora));
    if (!fora.naAba) anota('tutorial', 'a aba Combate do Tutorial não tem o botão do tutorial da luta');
    await page.emulateMedia({reducedMotion:null});
    await page.evaluate(s => { Batalha.ativo = false; UI.fecharModal(true); Estado.dados = JSON.parse(s); Exploracao.tela(); }, snapTut);
  }
  /* o posto que se defende (defesa.js): o ginásio vago sorteado e a
     porta sem dono, a mensagem da secretaria, a quadra e a porta, a
     luta na quadra com a faixa do ginásio, ganhar (o bônus e a
     advertência que sai), perder até a Liga tirar o posto, faltar, o
     silencioso, o ex-líder que não fala mais de desafiante, a ala que
     pula a sua porta, o titular dela que não volta, a oferta do 26, o
     ginásio do final de Viridian, a fama da quadra (a lousa, o degrau
     guardado no desafio, o time e o item de cada degrau, a fala de quem
     ouviu falar, perder e faltar zerando, o recorde) e a folha de regras */
  {
    const snapDef = await page.evaluate(() => JSON.stringify(Estado.dados));
    onde = 'defesa';
    const r = await page.evaluate(async () => {
      const falhas = [], dorme = ms => new Promise(x => setTimeout(x, ms));
      const fim = res => { Jogo.finalizarBatalha({resultado:res}); Batalha.ativo = false; Jogo.chamadaAdiada = null; };
      const d = Estado.dados;
      Object.assign(d.flags, {tem_pokedex:true, tem_licenca:true, venceu_a_elite:true});
      Estado.ganharPokenav();
      d.capitulo = 27; d.capitulosFechados = Array.from({length:26}, (_, i) => i + 1);
      d.insignias = GINASIOS.map(g => g.insignia); d.reputacao.eixo = 'bom'; d.reputacao.bom = 6;
      d.relogio.periodo = 'manha'; d.relogio.hora = 10; d.local = 'planalto';
      GINASIOS.forEach(g => Mundo.descobrir('ginasio_' + g.id));
      GINASIOS.forEach(g => { const c = todosContatos().find(x => x.ginasio === g.id); if (c) Estado.registrarNumero(c.id); });
      Jogo.chamadaAdiada = null; Batalha.ativo = false;
      const txt = () => document.querySelector('#app').innerText;
      /* o time do ginásio: Normal em todo nível, no PC */
      for (let nv = 8; nv <= 56; nv += 3) d.pc.push(criarPokemon(nv < 20 ? 19 : 20, nv));
      Jogo.assumirCargo('lider');
      const g = Defesa.meuGinasio();
      if (!g) return ['o posto de líder não sorteou ginásio'];
      if (!/A vaga é em/.test(txt())) falhas.push('a secretária não diz qual é a vaga');
      /* a ficha do ginásio: a tela do mapa abre, com os tipos livres */
      UI.fecharModal(true); Exploracao.tela(); await dorme(150);
      if (!/TIPO DO GINÁSIO/.test(txt())) falhas.push('a ficha do ginásio não abriu na tela do mapa');
      const livres = Defesa.tiposLivres(), presos = Defesa.tiposDosOutros(g), antigo = (ginasioPorId(g) || {}).tipo;
      if (livres.some(t => presos.includes(t))) falhas.push('a ficha oferece o tipo de outro ginásio');
      if (TIPOS.includes(antigo) && !livres.includes(antigo)) falhas.push('o tipo de quem saiu não ficou livre');
      if (!dexNacional() && livres.some(t => TIPOS_JOHTO.includes(t))) falhas.push('Sombrio ou Metálico antes da Pokédex Nacional');
      if (document.querySelectorAll('.ficha-tipo .escolha').length !== livres.length) falhas.push('a ficha não tem um botão por tipo livre');
      Defesa.telaTipo('Normal');
      if (!/Assinar a ficha/.test(txt())) falhas.push('a ficha não pede a assinatura');
      Defesa.escolherTipo('Normal'); await dorme(100);
      const R0 = Defesa.reg().lider;
      if (R0.tipo !== 'Normal' || R0.abre !== d.relogio.dia + REABRE_EM_DIAS) falhas.push('a ficha assinada não guardou o tipo e a reabertura');
      if (/TIPO DO GINÁSIO/.test(txt())) falhas.push('a ficha continua aberta depois de assinada');
      Defesa.conferir();
      if (R0.desafio) falhas.push('a casa fechada pra reforma recebeu desafio');
      if (!/Reabre daqui a/.test((Defesa.afazerDoGinasio(g) || {}).sub || '')) falhas.push('a porta do ginásio não diz quando o ginásio reabre');
      /* reabriu: alguém da estrada marca, com as insígnias dele */
      R0.abre = d.relogio.dia; R0.proximo = d.relogio.dia; Exploracao.tela(); await dorme(250);
      const msg = (document.querySelector('#modal') || {}).innerText || '';
      if (!/marcou desafio/.test(msg) || !/insígnia/.test(msg)) falhas.push('o desafio marcado não chegou pelo PokéNav com as insígnias');
      UI.fecharModal(true); Jogo.chamadaAdiada = null;
      if (!R0.desafio || !R0.desafio.estrada || !(R0.desafio.ins >= 0 && R0.desafio.ins <= 7)) falhas.push('quem desafia o ginásio não veio da estrada com zero a sete insígnias');
      d.local = g; Exploracao.tela();
      const afz = afazeresDoLocal().find(x => x.id === 'ginasio');
      if (!afz || afz.titulo !== 'Seu ginásio' || afz.fechada) falhas.push('a porta do seu ginásio não é a sua quadra');
      Exploracao.fazer('ginasio');
      if (!/Montar o time/.test(txt())) falhas.push('a quadra não tem o botão de montar o time');
      if (document.querySelectorAll('.quadro-quadra tbody tr').length !== 8) falhas.push('o regulamento da quadra não tem as oito linhas');
      /* montar: a sugestão, o toque que tira e põe, o limite do escalão */
      Defesa.montar();
      const n0 = R0.desafio.ins, Rg = Defesa.regra(g, n0);
      if (Defesa._sel.length !== Math.min(Rg.tam, Defesa.aptos(n0).length)) falhas.push('a quadra não sugeriu o time do escalão');
      if (Defesa.aptos(n0).some(p => p.nivel > Rg.nivel || !p.tipos.includes('Normal'))) falhas.push('o ginásio deixa batalhar quem não serve');
      { const u = Defesa._sel[0]; Defesa.alternar(u); if (Defesa._sel.includes(u)) falhas.push('o toque não tira do time'); Defesa.alternar(u); }
      { const fora = Defesa.aptos(n0).find(p => !Defesa._sel.includes(p.uid));
        if (fora){ Defesa.alternar(fora.uid); if (Defesa._sel.length > Rg.tam) falhas.push('o time passou do tamanho do escalão'); } }
      if (!document.querySelector('#quadra-batalhar')) falhas.push('a escolha do time não tem o botão de batalhar');
      const antesT = d.time.map(p => p.uid).join(), antesP = d.pc.map(p => p.uid).join();
      const din = Estado.j.dinheiro, escolhidos = Defesa._sel.join();
      R0.adv = 1;
      Defesa.batalhar();
      if (!Batalha.ativo) falhas.push('a defesa do ginásio não começou a luta');
      if (!Batalha.semExp) falhas.push('a luta da quadra dá experiência');
      if (d.time.map(p => p.uid).join() !== escolhidos) falhas.push('quem batalha não é o time escolhido');
      if (Som.tipoDeLuta() !== 'lider:' + g) falhas.push('a defesa não toca a faixa do ginásio');
      if (Arenas.atual().arena !== 'ginasio') falhas.push('a defesa não é na quadra');
      if (1 + Batalha.timeInimigo.length !== Rg.tam) falhas.push('o desafiante do ginásio veio com time de outro tamanho');
      fim('vitoria');
      if (d.time.map(p => p.uid).join() !== antesT || d.pc.map(p => p.uid).join() !== antesP) falhas.push('o time da quadra não voltou pro cinto e pro PC');
      if (Estado.j.dinheiro - din !== DEFESAS.lider.bonus) falhas.push('ganhar não pagou o bônus');
      if (R0.adv !== 0) falhas.push('ganhar não tirou a advertência');
      const desce = () => Defesa.lutar('lider', Defesa.preSelecao(Defesa.reg().lider.desafio.ins));
      /* a fama da quadra: a lousa conta, quem marca depois vem mais
         preparado (o degrau fica no desafio), perder apaga e o recorde fica */
      if (R0.seguidas !== 1) falhas.push('ganhar não subiu a fama da quadra');
      if (!/o primeiro traço na lousa/.test(txt())) falhas.push('o resultado não risca a lousa');
      Defesa.tela('lider');
      if (!/um traço: as suas defesas seguidas/.test(txt())) falhas.push('a quadra não mostra a lousa');
      Defesa.marcar('lider'); await dorme(150); UI.fecharModal(true); Jogo.chamadaAdiada = null;
      desce(); fim('vitoria');
      if (!/mais um traço na lousa/.test(txt())) falhas.push('a segunda defesa não risca mais um traço');
      Defesa.marcar('lider'); await dorme(150); UI.fecharModal(true); Jogo.chamadaAdiada = null;
      if (R0.desafio.fama !== 2) falhas.push('o desafio marcado não guardou o degrau da fama');
      desce();
      { const adv = [Batalha.inimigo].concat(Batalha.timeInimigo), F = FAMA_DA_QUADRA[2];
        const com = adv.slice(0, -1).filter(p => p.segurando === ITEM_DA_FAMA).length;
        if (adv.length !== Defesa.tamDaQuadra(R0, R0.desafio.ins, 2)) falhas.push('o desafiante do degrau 2 veio com time de outro tamanho');
        if (com < Math.min(F.itens, adv.length - 1)) falhas.push(`o desafiante do degrau 2 veio com ${com} ${ITEM_DA_FAMA} em vez de ${F.itens}`); }
      /* no ginásio, perder não é advertência no Normal */
      fim('derrota');
      if (R0.seguidas !== 0 || R0.recorde !== 2) falhas.push('perder não zerou a fama ou perdeu o recorde');
      if (R0.adv !== 0) falhas.push('perder no ginásio deu advertência no Normal');
      if (!/passa a manga na lousa/.test(txt())) falhas.push('perder não apaga a lousa');
      Defesa.tela('lider');
      if (!/o recorde: duas/.test(txt())) falhas.push('a quadra não mostra o recorde');
      /* cada degrau, montado direto: o tamanho e os itens, no ginásio pela
         estrada (nas duas pontas das insígnias) e na porta pelo torneio */
      { const ins = RIVAIS_TORNEIO.find(x => x.linhas && !x.cond);
        for (let k = 0; k <= Defesa.famaTeto(); k++){
          const F = FAMA_DA_QUADRA[k];
          for (const n of [0, 7]){
            const t = Defesa.sortearDaEstrada(R0, n);
            if (!t){ falhas.push(`ninguém da estrada pra desafiar com ${n} insígnias`); continue; }
            const tm = Defesa.desafianteDaQuadra({quem:t.id, nome:nomeDeLuta(t), curto:t.nome, ins:n}, k).time;
            const com = tm.slice(0, -1).filter(p => p.segurando === ITEM_DA_FAMA).length;
            if (tm.length !== Defesa.tamDaQuadra(R0, n, k)) falhas.push(`ginásio no degrau ${k} com ${n} insígnias: ${tm.length} Pokémon`);
            if (com !== Math.min(F.itens, tm.length - 1)) falhas.push(`ginásio no degrau ${k}: ${com} com ${ITEM_DA_FAMA}`);
            const R = Defesa.regra(g, n);
            if (Math.max(...tm.map(p => p.nivel)) !== R.base + tm.length + 1) falhas.push(`o ás de quem desafia com ${n} insígnias não está no nível do ás do líder`);
          }
          const te = Defesa.desafiante(ins, 'elite', k).time;
          const ce = te.slice(0, -1).filter(p => p.segurando === ITEM_DA_FAMA).length;
          if (te.length !== Math.min(6, DEFESAS.elite.tam + F.tam)) falhas.push(`porta no degrau ${k}: ${te.length} Pokémon`);
          if (ce !== Math.min(F.itens, te.length - 1)) falhas.push(`porta no degrau ${k}: ${ce} com ${ITEM_DA_FAMA}`);
        }
        if (d.rival && inscritoDoTorneio('ezra')){
          const t = Defesa.desafiante(inscritoDoTorneio('ezra'), 'elite', Defesa.famaTeto()).time;
          if (t.slice(0, -1).filter(p => p.segurando === ITEM_DA_FAMA).length < FAMA_DA_QUADRA[Defesa.famaTeto()].itens) falhas.push('o Ezra não vem mais preparado com a fama');
        }
        /* quem ouviu falar diz, de duas seguidas em diante */
        R0.seguidas = 1;
        if (Array.from({length:30}, () => Defesa.falaDoDesafiante('lider', ins, 3)).some(f => /seguidas/.test(f))) falhas.push('o desafiante fala da sequência com uma só');
        R0.seguidas = 3;
        const ditas = Array.from({length:40}, () => Defesa.falaDoDesafiante('lider', ins, 3));
        if (!ditas.some(f => /três seguidas|Três defesas seguidas/i.test(f))) falhas.push('o desafiante não fala da sequência de três');
        if (ditas.some(f => /undefined|NaN/.test(f))) falhas.push('a fala da fama saiu quebrada');
        R0.seguidas = 0;
        const sem = Array.from({length:40}, () => Defesa.falaDoDesafiante('lider', ins, 0));
        if (sem.some(f => /Tenho nenhuma|undefined|NaN/.test(f))) falhas.push('a fala de quem não tem insígnia saiu quebrada'); }
      /* sem ninguém que sirva: descer é desistir, e é advertência */
      Defesa.marcar('lider'); await dorme(150); UI.fecharModal(true); Jogo.chamadaAdiada = null;
      R0.desafio.ins = 0;
      { const sobe = Defesa.aptos(0); sobe.forEach(p => { p._nv = p.nivel; p.nivel = 99; });
        Defesa.montar();
        if (!/não tem nenhum Pokémon do tipo Normal/.test(txt())) falhas.push('a quadra sem ninguém que sirva não diz o que falta');
        Defesa.desistirSemTime();
        if (R0.adv !== 1 || !/Sem ninguém pra batalhar/.test(txt())) falhas.push('entregar a insígnia sem batalhar não foi advertência');
        sobe.forEach(p => { p.nivel = p._nv; delete p._nv; }); }
      /* a luta que não chegou ao fim: o time da quadra volta no mapa */
      { const tt = d.time.map(p => p.uid).join();
        Defesa.emprestar(Defesa.preSelecao(5)); Batalha.ativo = false; Jogo.defesaAtual = null;
        Defesa.conferir();
        if (d.time.map(p => p.uid).join() !== tt || R0.emprestimo) falhas.push('o time da quadra não voltou depois da luta interrompida'); }
      /* no Difícil, perder é advertência, e a Liga tira o posto */
      R0.adv = 0; d.config.dificuldade = 'dificil';
      for (let i = 0; i < ADVERTENCIAS_PRA_PERDER; i++){ Defesa.marcar('lider'); desce(); fim('derrota'); }
      d.config.dificuldade = 'normal';
      if (Cargos.tem('lider') || Defesa.meuGinasio()) falhas.push('no Difícil, perder até as advertências não tirou o posto');
      await dorme(150); UI.fecharModal(true); Jogo.chamadaAdiada = null;
      /* de novo: outra vaga, a ficha nova, e a falta */
      Jogo.assumirCargo('lider');
      const g2 = Defesa.meuGinasio();
      if (g2 === g) falhas.push('assumir de novo sorteou o ginásio perdido');
      if (!Defesa.precisaTipo()) falhas.push('o ginásio novo não pediu a ficha do ginásio');
      Defesa.escolherTipo('Normal'); Defesa.reg().lider.abre = d.relogio.dia;
      Defesa.marcar('lider'); await dorme(150); UI.fecharModal(true); Jogo.chamadaAdiada = null;
      Defesa.reg().lider.seguidas = 2;
      Defesa.reg().lider.desafio.ate = d.relogio.dia - 1; Exploracao.tela(); await dorme(250);
      if (!/prazo inteiro/.test((document.querySelector('#modal') || {}).innerText || '') || Defesa.reg().lider.faltas !== 1)
        falhas.push('a falta não virou mensagem e advertência');
      if (Defesa.reg().lider.seguidas) falhas.push('faltar não zerou a fama da quadra');
      UI.fecharModal(true); Jogo.chamadaAdiada = null;
      /* o silencioso guarda o aviso, e ele se lê depois */
      Estado.nav().silencioso = true; Defesa.marcar('lider'); await dorme(150); Estado.nav().silencioso = false;
      if (!Recados.ler('secretaria')) falhas.push('o aviso guardado no silencioso não se lê');
      await dorme(150); UI.fecharModal(true); Jogo.chamadaAdiada = null;
      /* o ex-líder do seu ginásio */
      const ex = todosContatos().find(x => x.ginasio === g2);
      if (ex && Recados.contexto(ex).lider) falhas.push('o ex-líder ainda fala como líder');
      if (ex && Estado.podeLigar(ex.id, 'revanche').ok) falhas.push('a revanche no ginásio que é seu não fechou');
      const sec = contatoPorId('secretaria');
      if (Recados.candidatos(false).includes(sec) || Recados.linhaDeConversa(sec) || Pedidos.podePedir(sec)) falhas.push('a secretaria liga à toa, conversa ou pede favor');
      /* a porta */
      Jogo.assumirCargo('elite');
      const p = Defesa.minhaPorta();
      if (p == null) return falhas.concat('o posto da Elite não sorteou porta');
      const t = Titulares.todos().find(x => x.porta === p);
      Estado.marcar(t.pista);
      if (Titulares.visitavel(t.id)) falhas.push('o titular da sua porta ainda pode voltar');
      d.local = 'planalto'; Jogo.abrirLiga();
      if (!document.querySelector('.liga-porta.sua')) falhas.push('o corredor não mostra a sua porta');
      Jogo.iniciarElite4();
      for (let k = 0; k < 4 && Jogo.eliteAtual && !Jogo.eliteAtual.campeao; k++){
        if (Jogo.eliteAtual.indice === p) falhas.push('a ala parou na sua porta');
        fim('vitoria'); Jogo.continuarElite();
      }
      Batalha.ativo = false; Jogo.eliteAtual = null; document.querySelectorAll('.vitoria, .vt').forEach(e => e.remove());
      Defesa.marcar('elite'); await dorme(150); UI.fecharModal(true); Jogo.chamadaAdiada = null;
      if (!afazeresDoLocal().some(x => x.id === 'defesa_elite')) falhas.push('o Planalto não tem a sua porta na lista');
      Exploracao.fazer('defesa_elite');
      Defesa.lutar('elite');
      if (Som.tipoDeLuta() !== 'elite') falhas.push('a defesa da porta não toca a faixa da Elite');
      fim('derrota');
      if (Defesa.reg().elite.adv !== 1) falhas.push('perder na porta não deu advertência');
      /* um desafio de cada vez: com o ginásio desafiado, a porta espera
         o prazo dele, e o robô vai ao que vence antes */
      if (!Defesa.reg().lider.desafio){ Defesa.marcar('lider'); await dorme(150); UI.fecharModal(true); Jogo.chamadaAdiada = null; }
      Defesa.reg().elite.desafio = null; Defesa.reg().elite.proximo = d.relogio.dia;
      d.relogio.periodo = 'manha'; Exploracao.tela(); await dorme(250); UI.fecharModal(true); Jogo.chamadaAdiada = null;
      if (Defesa.reg().elite.desafio) falhas.push('a porta foi desafiada com o ginásio já desafiado');
      else if (Defesa.reg().elite.proximo <= Defesa.reg().lider.desafio.ate) falhas.push('a porta não ficou pra depois do prazo do ginásio');
      if ((Defesa.pendente() || {}).tipo !== 'lider') falhas.push('o pendente não é o desafio marcado');
      /* a oferta do 26 dá a porta de verdade */
      Cargos.largar('elite'); d.defesa.portasPerdidas = []; d.flags.c26_oferta = 'elite';
      Historia.capitulo(26).cenas.c21_cargo.ef.executar(d);
      if (!Cargos.tem('elite') || Defesa.minhaPorta() == null) falhas.push('a cadeira do 26 não deu a porta');
      /* o ginásio do final de Viridian */
      Cargos.largar('lider'); d.defesa.lider = null; d.defesa.perdidos = [];
      d.depoisDoFim = {final:'assumiu_viridian', titulo:'TITULAR', s:'livre', cargo:'Titular do ginásio de Viridian', ginasio:'viridian', fecha:{}, desde:d.relogio.dia};
      d.local = 'viridian';
      const av = afazeresDoLocal().find(x => x.id === 'ginasio');
      if (Defesa.meuGinasio() !== 'viridian' || !av || av.fechada || av.titulo !== 'Seu ginásio') falhas.push('o ginásio do final não virou a sua quadra');
      if (!Defesa.precisaTipo()) falhas.push('o ginásio do final não pede a ficha do ginásio');
      UI.modalCredenciais(); const cred = (document.querySelector('#modal') || {}).innerText || ''; UI.fecharModal(true);
      if (!/porta da ala/.test(cred)) falhas.push('o cartão do posto da Elite não diz a porta');
      UI.modalRegras(); const regras = (document.querySelector('#modal') || {}).innerText || ''; UI.fecharModal(true);
      if (!/O seu ginásio e a sua porta/.test(regras)) falhas.push('a folha de regras não tem a defesa do posto');
      if (!/Fama da quadra/.test(regras) || !new RegExp(ITEM_DA_FAMA).test(regras)) falhas.push('a folha de regras não tem a fama da quadra');
      if (!/O tipo do ginásio/.test(regras) || !/A batalha no ginásio/.test(regras) || !/ninguém ganha experiência/.test(regras)) falhas.push('a folha de regras não tem o tipo do ginásio e a batalha no ginásio');
      return falhas;
    });
    r.forEach(f => anota('defesa', f));
    await olhar('defesa');
    await page.evaluate(s => { Batalha.ativo = false; UI.fecharModal(true); Jogo.chamadaAdiada = null; Estado.dados = JSON.parse(s); Exploracao.tela(); }, snapDef);
  }
  /* o fio dos capítulos grandes nas Missões: cada cena da lista existe e
     escreveu no diário, e o cartão do capítulo em andamento abre com
     nenhuma ponta e com todas */
  {
    const r = await page.evaluate(() => {
      const falhas = [], d = Estado.dados, antes = {cap:d.capitulo, cenas:d.cenasAplicadas, modo:d.modo, cena:d.cena, fechados:d.capitulosFechados};
      for (const [n, F] of Object.entries(FIO_DOS_CAPITULOS)){
        const cap = Historia.capitulo(+n);
        if (!cap){ falhas.push('o fio fala do capítulo ' + n + ', que não existe'); continue; }
        for (const p of F.pontas) for (const id of p.cenas){
          if (!cap.cenas[id]) falhas.push(`fio do ${n}: a ponta "${p.nome}" cita a cena ${id}, que não existe`);
          else if (!(cap.cenas[id].ef || {}).registrar) falhas.push(`fio do ${n}: a cena ${id} não escreve no diário`);
        }
        d.capitulo = +n; d.cenasAplicadas = {}; d.modo = 'cena'; d.cena = F.pontas[0].cenas[0];
        d.capitulosFechados = (antes.fechados || []).filter(x => x !== +n);
        UI.modalMissoes();
        if (!document.querySelector('#modal .ms-fio')) falhas.push('as Missões do capítulo ' + n + ' não mostram o fio');
        UI.fecharModal(true);
        F.pontas.forEach(p => p.cenas.forEach(id => { d.cenasAplicadas[n + ':' + id] = 1; }));
        UI.modalMissoes();
        const linhas = document.querySelectorAll('#modal .ms-fio .ms-pontas li').length;
        if (linhas !== F.pontas.length) falhas.push(`as Missões do capítulo ${n} mostram ${linhas} pontas de ${F.pontas.length}`);
        UI.fecharModal(true);
      }
      d.capitulo = antes.cap; d.cenasAplicadas = antes.cenas; d.modo = antes.modo; d.cena = antes.cena; d.capitulosFechados = antes.fechados;
      return falhas;
    });
    r.forEach(f => anota('fio', f));
  }
  /* depois do fim (depois.js): cada final mostra o bloco e o botão,
     continua pela estrada sem capítulo pela frente, e a casa fecha pra
     quem saiu procurado ou jurado */
  {
    const r = await page.evaluate(() => {
      const falhas = [], guardado = JSON.stringify(Estado.dados);
      const QUEBRA = /undefined|NaN|\[object|\{[a-zà-úA-Z ]*\|[^}]*\}|\{IDADE|\{idade/;
      for (const c of CAPITULOS) for (const [id, ce] of Object.entries(c.cenas || {})){
        if (!ce.final) continue;
        Estado.dados = JSON.parse(guardado);
        const d = Estado.dados;
        delete d.depoisDoFim; d.capitulo = c.num; d.modo = 'cena';
        Historia.capAtual = c;
        try {
          Historia.ir(id, false); Jogo.mostrarFinal();
          const t = document.getElementById('app').innerText;
          if (!/Depois do fim/.test(t) || !/Continuar pela estrada/.test(t)) falhas.push(`o final ${ce.final.id} não mostra o depois do fim`);
          const m = t.match(QUEBRA); if (m) falhas.push(`o final ${ce.final.id}: texto quebrado "${m[0]}"`);
          Jogo.continuarPelaEstrada();
          if (!d.depoisDoFim || d.modo !== 'mundo') falhas.push(`o final ${ce.final.id} não continua pela estrada`);
          if (Historia.proximoCapitulo(false) !== null) falhas.push(`depois do final ${ce.final.id} ainda tem capítulo`);
          /* o final que dá o ginásio: a ficha do ginásio vem antes do mapa (defesa.js) */
          if (d.depoisDoFim && d.depoisDoFim.ginasio){
            if (!Defesa.precisaTipo() || !/TIPO DO GINÁSIO/.test(document.getElementById('app').innerText))
              falhas.push(`depois do final ${ce.final.id}, o ginásio não pediu a ficha do ginásio`);
            Defesa.escolherTipo(Defesa.tiposLivres()[0]);
          }
          Mundo.viajar(Mundo.idDaCidade(d.jogador.cidade)); Exploracao.tela();
          const porta = [...document.querySelectorAll('#app .porta')].find(p => /Sua casa/.test(p.textContent));
          if (!porta) falhas.push(`depois do final ${ce.final.id}, a cidade natal não tem a porta de casa`);
          else if (!!d.depoisDoFim.semCasa !== porta.disabled) falhas.push(`depois do final ${ce.final.id}, a casa está ${porta.disabled ? 'fechada' : 'aberta'}`);
          const m2 = document.getElementById('app').innerText.match(QUEBRA);
          if (m2) falhas.push(`depois do final ${ce.final.id}: texto quebrado "${m2[0]}" no mapa`);
        } catch (e){ falhas.push(`o final ${ce.final.id}: ${e.message}`); }
      }
      Estado.dados = JSON.parse(guardado);
      return falhas;
    });
    r.forEach(f => anota('depois do fim', f));
  }
  /* o lendário preso cobra (patrulha.js, lendarios-errantes.js): a
     Patrulha para na estrada em cada degrau, devolve, recusa, se
     entrega, briga, vence e perde; a casa fecha com a detenção e abre
     com a custódia; depois do fim a custódia é a do fim e o lendário
     preso pesa por dias; quem te caça vem, o clima entra na luta, e a
     folha de regras e a Ficha dizem tudo isso */
  {
    const antes = await page.evaluate(() => JSON.stringify(Estado.dados));
    const comZapdos = await page.evaluate(s => {
      Estado.dados = JSON.parse(s);
      const d = Estado.dados;
      d.time[5] = criarPokemon(145, 50);
      const L = Estado.lend(145); L.estado = 'capturado'; L.disposicao = 'prisioneiro'; L.visto = true;
      Object.values(d.lendarios).forEach(x => { x.caçandoVoce = false; });
      Estado.marcar('captura_vista_145');
      Object.assign(d.liga, {avisos:1, detencao:false, ordemDevolucao:false});
      delete d.depoisDoFim;
      d.mundo.clima = 'normal'; d.modo = 'mundo'; d.local = 'rota6'; d.jogador.dinheiro = 9000; d.relogio.hora = 12;
      return JSON.stringify(d);
    }, snap);
    const comDetencao = await page.evaluate(s => {
      const d = JSON.parse(s); Object.assign(d.liga, {avisos:3, ordemDevolucao:true, detencao:true}); return JSON.stringify(d);
    }, comZapdos);
    const falhas = [];
    const volta = x => page.evaluate(s => {
      Batalha.ativo = false; Jogo.patrulhaAtual = null; Jogo.fimPendente = null;
      UI.fecharModal && UI.fecharModal(true); Estado.dados = JSON.parse(s);
    }, x);
    const passo = async (rotulo, fn, arg, teste) => {
      await tentar('patrulha/' + rotulo, fn, arg);
      const r = teste ? await page.evaluate(teste, arg) : null;
      if (r) falhas.push(`${rotulo}: ${r}`);
    };
    const parar = t => {
      const d = Estado.dados;
      d.liga.ordemDevolucao = t !== 'conversa'; d.liga.detencao = t === 'detencao'; d.liga.paradaDia = -1;
      const ch = Dados.chance; Dados.chance = () => true;
      try { if (!Patrulha.talvez('rota6')) throw new Error('a Patrulha não parou'); } finally { Dados.chance = ch; }
    };
    const portaDeCasa = () => {
      Mundo.viajar(Mundo.idDaCidade(Estado.j.cidade)); Exploracao.tela();
      const p = [...document.querySelectorAll('#app .porta')].find(x => /Sua casa/.test(x.textContent));
      return p ? (p.disabled ? 'fechada' : 'aberta') : 'sem porta';
    };
    for (const t of ['conversa', 'devolucao', 'detencao']){
      await volta(comZapdos);
      await passo('parada/' + t, parar, t, x => {
        const app = document.getElementById('app').innerText;
        const quer = x === 'detencao' ? [/Se entregar/, /Lutar pra passar/, /Devolver o Zapdos e se entregar/] : [/Devolver o Zapdos/, /Não devolver/];
        const falta = quer.filter(re => !re.test(app));
        return falta.length ? `a tela não tem ${falta.join(', ')}` : null;
      });
    }
    await volta(comZapdos);
    await passo('devolver', () => { Patrulha.tela('conversa'); Patrulha.devolver('conversa'); }, null, () =>
      Estado.dados.time.some(p => p.dex === 145) || Estado.dados.lendarios[145].estado !== 'solto' ? 'o Zapdos não foi devolvido'
      : Patrulha.tipo() ? 'a Patrulha continua cobrando depois de devolver' : null);
    await volta(comZapdos);
    await passo('recusar a conversa', () => { Patrulha.tela('conversa'); Patrulha.recusar(); }, null, () =>
      !Estado.dados.liga.ordemDevolucao || Estado.dados.liga.detencao ? 'recusar a conversa não deu (só) a ordem de devolução' : null);
    await passo('recusar a ordem', () => { Patrulha.tela('devolucao'); Patrulha.recusar(); }, null, () =>
      !Estado.dados.liga.detencao ? 'recusar a ordem de devolução não deu detenção' : null);
    await passo('casa com detenção', portaDeCasa, null, () => {
      const p = [...document.querySelectorAll('#app .porta')].find(x => /Sua casa/.test(x.textContent));
      return !p ? 'a cidade natal não tem a porta de casa' : !p.disabled ? 'a casa abre com ordem de detenção' : null; });
    await passo('atalho de casa', () => Exploracao.fazer('casa'), null, () =>
      /vigia a sua rua/.test(document.getElementById('app').innerText) ? null : 'o atalho abriu a casa com ordem de detenção');
    for (const [como, dias, multa] of [['devolveu', 1, 1000], ['entregou', 3, 2000]]){
      await volta(comDetencao);
      await passo('custódia ' + como, c => { window.__antes = {dia:Estado.dados.relogio.dia, din:Estado.dados.jogador.dinheiro}; Patrulha.custodia(c); }, como, c => {
        const d = Estado.dados, a = window.__antes, quer = c === 'devolveu' ? [1, 1000] : [3, 2000];
        if (d.liga.detencao || d.liga.ordemDevolucao) return 'a custódia não fechou a ordem';
        if (d.relogio.dia - a.dia !== quer[0]) return `a custódia durou ${d.relogio.dia - a.dia} dias, não ${quer[0]}`;
        if (a.din - d.jogador.dinheiro !== quer[1]) return `a multa foi ${a.din - d.jogador.dinheiro}, não ${quer[1]}`;
        if (d.time.some(p => p.dex === 145) || d.lendarios[145].estado !== 'solto') return 'o Zapdos continua no cinto';
        return null; });
      await passo('casa depois da custódia ' + como, portaDeCasa, null, () => {
        const p = [...document.querySelectorAll('#app .porta')].find(x => /Sua casa/.test(x.textContent));
        return p && p.disabled ? 'a casa continua fechada depois da custódia' : null; });
    }
    for (const res of ['vitoria', 'derrota']){
      await volta(comDetencao);
      await passo('briga', () => Patrulha.lutar(), null, () =>
        !Batalha.ativo ? 'a briga não começou' : Batalha.treinador !== 'Oficial da Patrulha' ? 'outro treinador: ' + Batalha.treinador
        : Batalha.totalInimigo !== 3 ? `o oficial veio com ${Batalha.totalInimigo}` : !Jogo.patrulhaAtual ? 'a briga começou sem o contexto' : null);
      await passo('briga/' + res, r => { window.__dia = Estado.dados.relogio.dia; Batalha.ativo = false; Jogo.finalizarBatalha({resultado:r}); }, res, r => {
        const d = Estado.dados;
        if (Jogo.patrulhaAtual) return 'o contexto da briga ficou depois dela';
        if (r === 'vitoria') return d.liga.detencao ? null : 'vencer a Patrulha fechou a ordem';
        return d.liga.detencao ? 'perder pra Patrulha não levou à custódia' : d.relogio.dia - window.__dia !== 3 ? 'a custódia de quem perde não durou três dias' : null; });
    }
    /* depois do fim: a custódia de quem saiu procurado */
    await volta(comDetencao);
    await passo('custódia do fim', () => {
      const d = Estado.dados;
      d.depoisDoFim = {final:'posse', titulo:'Posse', s:'procurado', fecha:{}, desde:d.relogio.dia, tickDia:d.relogio.dia};
      window.__dia = d.relogio.dia; Patrulha.custodia('entregou');
    }, null, () => {
      const d = Estado.dados;
      if (d.relogio.dia - window.__dia !== DIAS_DE_CUSTODIA_DO_FIM) return `a custódia do fim durou ${d.relogio.dia - window.__dia} dias`;
      if (Depois.situacaoAgora() !== 'cumpriu') return 'a situação não virou "cumpriu a custódia"';
      if (Depois.casaFechada()) return 'a casa continua fechada depois da custódia do fim';
      return null; });
    await tentar('patrulha/ficha depois da custódia', () => UI.modalFicha('mundo'));
    /* o lendário preso pesa por dias depois do fim */
    await volta(comZapdos);
    await passo('tick depois do fim', () => {
      const d = Estado.dados;
      d.depoisDoFim = {final:'posse', titulo:'Posse', s:'livre', fecha:{}, desde:d.relogio.dia - 20, tickDia:d.relogio.dia - 16};
      Exploracao.tela();
    }, null, () => (Estado.dados.lendarios[145].turnosPreso || 0) === 1 ? null : 'depois do fim o lendário preso não pesou com os dias');
    /* quem te caça vem, em qualquer rota, no nível do seu time */
    await volta(comZapdos);
    await passo('caçador', () => {
      const d = Estado.dados;
      [144, 146].forEach(x => { const L = Estado.lend(x); L.caçandoVoce = true; L.disposicao = 'hostil'; });
      const ch = Dados.chance; Dados.chance = () => true;
      try { Exploracao.encontro(sortearSelvagem('campo', 20), ['Um Pokémon sai do mato.']); } finally { Dados.chance = ch; }
    }, null, () => !Batalha.ativo || ![144, 146].includes(Batalha.inimigo.dex) ? 'quem te caça não veio'
      : Batalha.tipo !== 'lendario' ? 'quem te caça veio sem ser luta de lendário'
      : Batalha.inimigo.nivel > LENDARIOS_ERRANTES[Batalha.inimigo.dex].nivel ? 'quem te caça veio acima do nível dele' : null);
    /* o clima quebrado entra na luta */
    await volta(comZapdos);
    await passo('clima na luta', () => {
      Estado.dados.mundo.clima = 'instavel';
      const ch = Dados.chance; Dados.chance = () => true;
      try { Exploracao.encontro(sortearSelvagem('campo', 20), ['Um Pokémon sai do mato.']); } finally { Dados.chance = ch; }
    }, null, () => !Batalha.clima ? 'a luta não começou com o clima' : !document.querySelector('.arena > .clima-camada') ? 'a arena não desenhou o clima' : null);
    await volta(comZapdos);
    await passo('regras', () => UI.modalRegras(), null, () => {
      const t = (document.querySelector('#modal') || {}).innerText || '';
      const falta = ['A Patrulha na estrada', 'Detenção', 'Quem te caça', 'Clima de Kanto', 'A custódia do fim'].filter(x => !t.includes(x));
      return falta.length ? 'a folha de regras não tem ' + falta.join(', ') : null; });
    await passo('ficha/clima', () => { Estado.dados.mundo.clima = 'instavel'; UI.modalFicha('mundo'); }, null, () =>
      /Instável/.test((document.querySelector('#modal') || {}).innerText || '') ? null : 'a Ficha não diz o clima com acento');
    falhas.forEach(f => anota('patrulha', f));
    await page.evaluate(s => { Batalha.ativo = false; Jogo.patrulhaAtual = null; UI.fecharModal && UI.fecharModal(true); Estado.dados = JSON.parse(s); }, antes);
  }
  /* a Pokédex Nacional pelo Professor (dex-nacional.js): antes do
     Planalto não tem afazer; com a história lá e 59 catalogadas ele fica
     fechado com o que o Professor pede; com 60 abre, a tela fala e o
     registro vem; e quem vira Campeão depois não recebe de novo */
  {
    const antes = await page.evaluate(() => JSON.stringify(Estado.dados));
    const falhas = [];
    const base = await page.evaluate(s => {
      Estado.dados = JSON.parse(s);
      const d = Estado.dados;
      ['dex_nacional', 'johto_liberado', 'campeao_de_kanto', 'oito_insignias'].forEach(f => { delete d.flags[f]; });
      delete d.depoisDoFim;
      d.capitulo = 12; d.modo = 'mundo'; d.local = 'pallet'; d.flags.tem_pokedex = true;
      const pd = Estado.pdex(); pd.catalogados = {};
      for (let i = 1; i <= 59; i++) pd.catalogados[i] = true;
      pd.catalogados[151] = true; pd.catalogados[243] = true;   /* Mew e o Raikou não contam */
      return JSON.stringify(d);
    }, snap);
    const botao = () => { const b = [...document.querySelectorAll('#app .escolha')].find(x => /Mostrar a Pokédex ao Professor/.test(x.textContent));
      return b ? (b.disabled ? 'fechado' : 'aberto') : 'sem'; };
    const passo = async (rotulo, fn, teste) => {
      await tentar('nacional/' + rotulo, fn);
      const r = await page.evaluate(teste);
      if (r) falhas.push(`${rotulo}: ${r}`);
    };
    await page.evaluate(s => { UI.fecharModal && UI.fecharModal(true); Estado.dados = JSON.parse(s); }, base);
    await passo('antes do Planalto', () => Exploracao.tela(), new Function('return (' + botao.toString() + ')() === "sem" ? null : "o Professor oferece a Nacional antes do Planalto"'));
    await passo('pouca Pokédex', () => { Estado.dados.capitulo = 22; Exploracao.tela(); },
      new Function('return (' + botao.toString() + ')() === "fechado" ? (/sessenta espécies de Kanto/.test(document.getElementById("app").innerText) ? null : "a porta fechada não diz o que o Professor pede") : "com 59 de Kanto o Professor não fica fechado"'));
    await passo('sessenta', () => { Estado.pdex().catalogados[60] = true; Exploracao.tela(); },
      new Function('return (' + botao.toString() + ')() === "aberto" ? null : "com 60 de Kanto o Professor não abre"'));
    await passo('o laboratório', () => Exploracao.fazer('dexnac'), () => {
      const d = Estado.dados;
      if (!d.flags.dex_nacional || !d.flags.johto_liberado) return 'o Professor não liberou a Nacional';
      return /A Pokédex Nacional/.test(document.getElementById('app').innerText) ? null : 'a tela do laboratório não abriu';
    });
    await passo('depois', () => Exploracao.tela(), new Function('return (' + botao.toString() + ')() === "sem" ? null : "o Professor continua oferecendo a Nacional"'));
    await passo('Campeão depois', () => { window.__av = coroarCampeao('teste'); }, () =>
      (window.__av || []).some(a => /reinicia sozinha/.test(a.texto)) ? 'a coroação liberou a Nacional de novo' : null);
    falhas.forEach(f => anota('pokédex nacional', f));
    await page.evaluate(s => { UI.fecharModal && UI.fecharModal(true); Estado.dados = JSON.parse(s); }, antes);
  }
  /* a dificuldade nos Ajustes: as três, a folha de regras com cada uma, e volta pro Normal */
  for (const k of ['facil', 'dificil', 'normal']){
    await tentar('ajustes/dificuldade ' + k, x => { UI.modalAjustes(); Dificuldade.definir(x); }, k);
    await tentar('regras/dificuldade ' + k, () => UI.modalRegras());
  }
  {
    const r = await page.evaluate(() => {
      const falhas = [];
      UI.modalAjustes();
      for (const k of ORDEM_DAS_DIFICULDADES){
        const b = document.querySelector(`#modal [data-dif="${k}"]`);
        if (!b){ falhas.push('os Ajustes não têm o botão ' + k); continue; }
        b.click();
        if (Estado.dados.config.dificuldade !== k) falhas.push('o botão ' + k + ' dos Ajustes não troca a dificuldade');
        const sel = [...document.querySelectorAll('#modal [data-dif].sel')].map(x => x.dataset.dif);
        if (sel.length !== 1 || sel[0] !== k) falhas.push('os Ajustes marcam ' + sel.join(',') + ' com ' + k + ' escolhida');
      }
      Dificuldade.definir('normal');
      UI.fecharModal(true);
      return falhas;
    });
    r.forEach(f => anota('dificuldade', f));
  }
  for (const aba of ['perfil', 'status', 'jornada', 'pessoas', 'mundo'])
    await tentar('ficha/' + aba, x => UI.modalFicha(x), aba);
  for (const t of ['passos', 'comeco', 'ficha', 'combate', 'natureza', 'vinculo', 'mundo', 'pokenav', 'risco'])
    await tentar('tutorial/' + t, x => UI.modalTutorial(x), t);
  await tentar('mapa', () => Exploracao.mapa('mochila'));
  for (const id of await page.evaluate(() => Object.keys(LOCAIS)))
    await tentar('mapa/' + id, x => Exploracao.mapaInfo(x), id);
  /* o da parede: pelo balcão do Centro (com a volta) e pela tela do lugar */
  for (const o of ['centro', 'parede']) await tentar('mapa da parede/' + o, x => Exploracao.mapa(x), o);

  /* ---------- salvar e carregar ---------- */
  await restaurar();
  await page.evaluate(() => Exploracao.tela());
  await tentar('salvar', () => UI.modalSalvar());
  await tentar('ajustes/salvar', () => { UI.modalAjustes(); UI.modalSalvar(); });
  /* na página publicada quem entrega o arquivo é a publicação (o
     downloads, por window.claude.use), que pergunta antes: aceitar salva
     o save inteiro com o nome dele, recusar diz que não salvou */
  const naPagina = await page.evaluate(async () => {
    const falhas = [], tinha = 'claude' in window, antes = window.claude;
    for (const [caso, save, espera] of [
      ['aceitando', async r => { window.__entregue = r; return {status:'saved'}; }, /^Salvo: pokerpg-.*\.json\.$/],
      ['recusando', async () => { throw {code:'declined', message:'não'}; }, /não foi salvo/]]){
      window.__entregue = null;
      window.claude = {use: async n => n === 'downloads' ? Object.freeze({save}) : null};
      ArquivoSave._entrega = null;
      UI.modalSalvar();
      await new Promise(ok => setTimeout(ok, 80));
      const diz = ((document.getElementById('save-status') || {}).textContent || '').trim();
      if (!espera.test(diz)) falhas.push(`na página publicada, ${caso}, o Salvar diz "${diz}"`);
      const r = window.__entregue;
      if (caso === 'aceitando'){
        let ok = false;
        try { ok = !!r && /\.json$/.test(r.filename) && JSON.parse(r.data).jogo === 'PokéRPG'; } catch(e){}
        if (!ok) falhas.push('na página publicada, o arquivo entregue não é o save com o nome dele');
      }
      UI.fecharModal(true);
    }
    if (tinha) window.claude = antes; else delete window.claude;
    ArquivoSave._entrega = null;
    return falhas;
  });
  for (const f of naPagina){ onde = 'salvar/página publicada'; anota('salvar', f); }
  const arquivo = await page.evaluate(() => ArquivoSave.texto());
  /* a abertura com a jornada salva (o cartão diz de quem é) e sem ela */
  await tentar('abertura', () => { UI.fecharModal(true); Estado.salvar('auto'); UI.telaInicial(); });
  /* a foto da jornada sai nas cores dela, com a mochila na cor da bolsa
     que aquele save carrega, e cor ou bolsa que não existe (save de
     arquivo de outra pessoa) não passa */
  if (!(await page.evaluate(() => {
    const d = Estado.dados, j = Estado.j, antes = j.retratoCores, bolsa = j.bolsa, falsa = '"><img src=x onerror=alert(1)>';
    j.retrato = 'jogador/viajante'; j.retratoCores = {cabelo:'rosa', roupa:falsa, pele:'escura'};
    j.bolsa = falsa; d.itens[falsa] = 1;
    Estado.salvar('auto'); UI.telaInicial();
    const img = document.querySelector('.tt-j-rosto img');
    const carrega = mochilaAtual(d).corNome;
    const ok = !!carrega && img && /^data:image\/png/.test(img.src)
      && img.src === FotoJogador.url('viajante', {cabelo:'rosa', pele:'escura', mochila:carrega});
    delete d.itens[falsa]; if (bolsa === undefined) delete j.bolsa; else j.bolsa = bolsa;
    j.retratoCores = antes; Estado.salvar('auto'); UI.telaInicial();
    return ok;
  }))){ onde = 'abertura'; anota('abertura', 'o cartão da jornada não mostra a foto nas cores dela e na bolsa em uso, ou deixou passar cor ou bolsa que não existe'); }
  if (!(await page.evaluate(() => [...document.querySelectorAll('.tela-titulo button')].some(b => /Carregar jogo/.test(b.textContent))))){
    onde = 'abertura'; anota('carregar', 'a abertura não tem o Carregar jogo');
  }
  if (!(await page.evaluate(() => /Lia/.test((document.querySelector('.tt-jornada') || {}).textContent || '')))){
    onde = 'abertura'; anota('abertura', 'o cartão da jornada salva não diz de quem ela é');
  }
  await tentar('abertura/sem jornada', () => { try { localStorage.removeItem('pokerpg_save_auto'); } catch (e) {} UI.telaInicial(); });
  if (!(await page.evaluate(() => [...document.querySelectorAll('.tela-titulo button')].some(b => /Começar/.test(b.textContent))))){
    onde = 'abertura/sem jornada'; anota('abertura', 'sem jornada salva, a abertura não tem o Começar');
  }
  /* quem acabou de abrir o jogo: nada carregado ainda (Estado.dados nulo),
     e cada janela do menu da abertura tem que abrir assim */
  for (const f of ['modalRegras', 'modalTutorial', 'modalFinais', 'modalAjustes'])
    await tentar('abertura/sem jogo/' + f, x => { UI.fecharModal && UI.fecharModal(true); Estado.dados = null; UI.telaInicial(); UI[x](); }, f);
  await tentar('carregar', () => UI.modalCarregar(false));
  for (const [r, t] of [['quebrado', '{"jogo":"PokéRPG","save":{'], ['outro json', '{"a":1}'], ['save cru', snap], ['arquivo', arquivo]])
    await tentar('carregar/' + r, x => UI.lerTextoDeSave(x), t);
  await tentar('carregar/usar', () => UI.usarSaveLido());
  if (!(await page.evaluate(() => !!(Estado.dados && Estado.dados.jogador.nome === 'Lia' && document.querySelector('.topo'))))){
    onde = 'carregar/usar'; anota('carregar', 'o arquivo carregado não voltou pro jogo');
  }
  /* as três jornadas: a aba vazia tem o Começar, e o arquivo carregado
     noutro lugar não apaga a que já estava */
  await tentar('abertura/jornada 2', () => { UI.fecharModal && UI.fecharModal(true); UI.telaInicial(); UI.escolherJornada(2); });
  if (!(await page.evaluate(() => Estado.jornada === 2 && [...document.querySelectorAll('.tela-titulo button')].some(b => /Começar/.test(b.textContent))
      && /Lia/.test((document.querySelector('.tt-slot[data-n="1"]') || {}).textContent || '')))){
    onde = 'abertura/jornada 2'; anota('jornadas', 'a aba da jornada vazia não tem o Começar, ou a aba da 1 não diz de quem ela é');
  }
  await tentar('carregar/noutro lugar', a => { UI.modalCarregar(false); UI.lerTextoDeSave(a); UI.alvoDoCarregar(3); UI.usarSaveLido(); }, arquivo);
  if (!(await page.evaluate(() => Estado.jornada === 3 && Estado.existeSave(1) && Estado.existeSave(3) && !Estado.existeSave(2)))){
    onde = 'carregar/noutro lugar'; anota('jornadas', 'carregar na Jornada 3 não ficou na 3, ou apagou a 1');
  }
  await tentar('abertura/três abas', () => { Estado.apagarSave(3); Estado.usarJornada(1); UI.telaInicial(); });
  /* a letra maior na história, no PokéNav e nos Ajustes, e de volta ao normal */
  await restaurar();
  await tentar('letra/maior', () => { Letra.definir('maior'); Exploracao.tela([{tipo:'info', texto:fala('a enfermeira', 'Pronto.')}]); UI.modalAjustes(); });
  await tentar('letra/maior/pokénav', () => UI.modalNav());
  await page.evaluate(() => { UI.fecharModal && UI.fecharModal(true); Letra.definir('normal'); });

  /* ---------- lojas ---------- */
  for (const id of await page.evaluate(() => Object.keys(LOJAS))){
    await restaurar();
    await tentar('loja/' + id, x => { Estado.dados.local = x; Cidade.loja(undefined, undefined, undefined); }, id);
    await tentar('loja/' + id + '/vender', x => Cidade.loja(0, undefined, 'vender'), id);
  }

  /* ---------- quem tem o seu número procura você (recados.js) ----------
     um contato de cada tipo (casa, líder, gente da história, estrada,
     veterano, troca, rival) com cada tópico de ligação, cada resposta e
     o não atender; o recado em cada degrau de afinidade, o "Encontrar"
     na cidade, o encontro e o ficar conversando; o telefone tocando pela
     rolagem de cada ação do mapa; e o presente de quem mora na cidade em
     cada degrau de Carisma, comum e crítico */
  const comAgenda = async () => page.evaluate(s => {
    if (typeof Batalha !== 'undefined') Batalha.ativo = false;
    UI.fecharModal && UI.fecharModal(true);
    Estado.dados = JSON.parse(s);
    const ids = ['brock', 'zelador'];
    for (const re of [/^rt_/, /^vt_/, /^tr_/, /^rival_/]){ const c = todosContatos().find(x => re.test(x.id)); if (c) ids.push(c.id); }
    ids.forEach(id => { Estado.nav().contatos[id] = {id, desdeCap:Estado.dados.capitulo, usos:{}}; });
    Estado.lembrarNPC('Zelador da Torre', {opiniao:5});
    return ['casa'].concat(ids);
  }, snap);
  for (const id of await comAgenda()){
    const tops = await page.evaluate(x => Recados.topicosDe(contatoPorId(x)).map(t => t.id), id);
    for (const t of tops) for (const i of [0, 1, 2, -1]){
      await comAgenda();
      await tentar(`recado/${id}/${t}`, ([x, y]) => UI.telaChamada(Recados.montarLigacao(contatoPorId(x), y)), [id, t]);
      await tentar(`recado/${id}/${t}/${i < 0 ? 'não atendeu' : i}`, i0 => {
        const ch = Recados.atual;
        if (!ch) throw new Error('a ligação à toa sumiu antes da resposta');
        if (i0 < 0) Jogo.recusarChamada(ch.id); else Jogo.responderChamada(ch.id, i0);
      }, i);
    }
    for (const af of [1, 3, 5, 8]){
      await comAgenda();
      await tentar(`recado/${id}/recado ${af}`, ([x, a]) => {
        const c = contatoPorId(x), r = Recados.rotuloNPC(c);
        if (r) Estado.lembrarNPC(r, {opiniao:a});
        else Recados.doContato(x).laco = a - (x === 'casa' ? AFINIDADE_DE_CASA : AFINIDADE_DA_ESTRADA);
        if (Recados.afinidade(c) !== a) throw new Error(`afinidade ${Recados.afinidade(c)} em vez de ${a}`);
        if (!Recados.separarPresente(c)) throw new Error('não separou presente');
        UI.telaRecado(c);
      }, [id, af]);
      await tentar(`recado/${id}/encontro ${af}`, x => {
        UI.fecharModal(true);
        const p = Recados.reg().presentes[x];
        Estado.dados.local = p.onde;
        Exploracao.tela();
        if (!afazeresDoLocal().some(a => a.id === 'recado_' + x)) throw new Error('sem "Encontrar" em ' + p.onde);
        const antes = Estado.contaItem(p.item);
        Exploracao.fazer('recado_' + x);
        if (Estado.contaItem(p.item) !== antes + p.qtd) throw new Error('o presente não chegou na mochila');
        if (afazeresDoLocal().some(a => a.id === 'recado_' + x)) throw new Error('o "Encontrar" ficou depois do encontro');
      }, id);
      await tentar(`recado/${id}/ficar ${af}`, x => Recados.ficar(x), id);
    }
  }
  /* o telefone pela rolagem de verdade: cada ação do mapa rola o dado do
     PokéNav uma vez (aqui forçado no 6), e o aparelho abre por cima da
     tela, ou espera a luta (ou a janela) que a ação abriu e toca depois.
     Sem chamada escrita esperando, liga quem tem o seu número; com uma,
     toca a escrita. E toda chamada deixa não atender. */
  const ACOES_QUE_TOCAM = [['andar', 'celadon'], ['conversar', 'celadon'], ['esperar', 'celadon'], ['viajar', 'celadon'],
    ['vasculhar', 'rota7'], ['procurar', 'rota7'], ['pescar', 'rota7'], ['acampar', 'rota7'], ['treinar', 'rota7']];
  const aparelho = () => page.evaluate(() => {
    const r = document.querySelector('#modal .nav-respostas');
    return {nav:!!r, aToa:!!(r && r.querySelector('[onclick*="rec_"]')), recado:!!(r && /Mensage/.test((document.querySelector('#modal .nav-marca') || {}).textContent || '')),
      adiada:!!Jogo.chamadaAdiada, luta:emLuta()};
  });
  let tocouEscrita = 0;
  for (const [acao, local] of ACOES_QUE_TOCAM) for (const escrita of [false, true]){
    await comAgenda();
    const rot = `telefone/${acao}${escrita ? '/chamada escrita' : ''}`;
    onde = rot;
    const r0 = await page.evaluate(([a, l, esc]) => {
      const d = Estado.dados;
      d.local = l; Jogo.chamadaAdiada = null;
      if (!esc) CHAMADAS.forEach(c => { Chamadas.atendidas()[c.id] = {cap:d.capitulo, escolha:0}; });
      else if (!Chamadas.disponiveis().length) return {semEscrita:true};
      if (a === 'acampar') Relogio.ate(20);
      if (a === 'treinar'){ d.treinoDia = null; d.treinoReal = 0; d.time.forEach(p => { p.nivel = Math.min(p.nivel, 12); }); }
      Exploracao.tela();
      const orig = Dados.chanceDados; let rolou = 0;
      Dados.chanceDados = function(n, m){ if (m === 'PokéNav'){ rolou++; return true; } return orig.call(this, n, m); };
      try {
        if (a === 'viajar') Exploracao.viajar(LOCAIS[l].conexoes.find(x => !travaDaPassagem(l, x)));
        else Exploracao.fazer(a);
      } finally { Dados.chanceDados = orig; }
      return {rolou};
    }, [acao, local, escrita]);
    if (r0.semEscrita) continue;
    if (r0.rolou !== 1) anota('telefone', `${acao}: rolou o PokéNav ${r0.rolou} vez(es) numa ação só`);
    await page.waitForTimeout(250);
    let r = await aparelho();
    /* a ação começou uma luta ou abriu janela: o toque esperou. Acaba a
       luta, fecha a janela e volta pro mapa, que é quando ele toca */
    if (!r.nav && r.adiada){
      await page.evaluate(() => { Batalha.ativo = false; UI.fecharModal(true); Exploracao.tela(); });
      await page.waitForTimeout(300);
      r = await aparelho();
    }
    if (!r.nav){ anota('telefone', `${acao}: o PokéNav não tocou`); continue; }
    if (!escrita && !r.aToa && !r.recado) anota('telefone', `${acao}: sem chamada escrita esperando, tocou uma escrita`);
    if (escrita && (r.aToa || r.recado)) anota('telefone', `${acao}: com chamada escrita esperando, tocou a ligação à toa`);
    if (escrita) tocouEscrita++;
    await olhar(rot);
    await tentar(rot + (r.recado ? '/guardar o aparelho' : '/não atender'), rec => {
      const b = document.querySelector(rec ? '#modal .nav-respostas .nav-fim' : '#modal .nav-respostas .recusar');
      if (!b) throw new Error(rec ? 'sem "Guardar o aparelho" no recado' : 'sem "Não atender"');
      b.click();
    }, r.recado);
  }
  if (!tocouEscrita) anota('telefone', 'nenhuma chamada escrita esperando no save cheio: a escrita não foi tocada pela rolagem');
  /* quem tem o seu número procura você uma vez por dia: depois do
     primeiro toque à toa ninguém mais rola no mesmo dia, e no seguinte sim */
  await comAgenda();
  await tentar('telefone/uma vez por dia', () => {
    const d = Estado.dados;
    if (d.relogio.periodo === 'madrugada') Relogio.ate(9);
    CHAMADAS.forEach(c => { Chamadas.atendidas()[c.id] = {cap:d.capitulo, escolha:0}; });
    Estado.contatosNaAgenda().forEach(c => Recados.emDia(c));
    Jogo.chamadaAdiada = null;
    if (!Recados.candidatos(false).length) throw new Error('ninguém pode ligar no save cheio');
    if (!Recados.escolherToque(false)) throw new Error('o primeiro toque do dia não saiu');
    if (Recados.candidatos(false).length) throw new Error('depois do primeiro toque do dia ainda tem quem ligue: ' + Recados.candidatos(false).map(c => c.id).join(', '));
    const orig = Dados.chanceDados; let rolou = 0;
    Dados.chanceDados = function(n, m){ if (m === 'PokéNav'){ rolou++; return true; } return orig.call(this, n, m); };
    try { if (Jogo.talvezToque()) throw new Error('tocou duas vezes no mesmo dia'); } finally { Dados.chanceDados = orig; }
    if (rolou) throw new Error('rolou o PokéNav depois do toque do dia');
    d.relogio.dia += 1;
    if (!Recados.candidatos(false).length) throw new Error('no dia seguinte ninguém pode ligar');
  });
  /* com uma janela aberta, o toque espera: abrir por cima fechava ela */
  await comAgenda();
  await tentar('telefone/com a mochila aberta', () => {
    Jogo.chamadaAdiada = null;
    Exploracao.tela(); UI.modalItens();
    Jogo.tocarOuGuardar({recados:'ligacao', de:'casa'});
    if (!Jogo.chamadaAdiada) throw new Error('o toque não esperou a mochila');
    if (document.querySelector('#modal .nav-respostas')) throw new Error('o PokéNav abriu por cima da mochila');
  });
  await tentar('telefone/depois da mochila', () => { UI.fecharModal(true); Exploracao.tela(); });
  await page.waitForTimeout(300);
  if (!(await aparelho()).nav) anota('telefone', 'o toque que esperou a mochila não tocou depois');
  /* o recado que chega no meio da luta espera ela acabar */
  await comAgenda();
  await tentar('telefone/recado na luta', () => {
    Jogo.chamadaAdiada = null; Exploracao.tela();
    Batalha.ativo = true;
    const c = contatoPorId('brock');
    if (!Recados.separarPresente(c)) throw new Error('não separou presente');
    UI.telaRecado(c);
    if (!Jogo.chamadaAdiada || Jogo.chamadaAdiada.recados !== 'recado') throw new Error('o recado da luta não esperou');
    Batalha.ativo = false; Exploracao.tela();
  });
  await page.waitForTimeout(300);
  if (!(await aparelho()).recado) anota('telefone', 'o recado que esperou a luta não chegou depois');
  await olhar('telefone/recado depois da luta');

  /* ---------- o pedido de favor (pedidos.js) ----------
     cada jeito com cada tipo de contato: a ligação, aceitar, cada passo
     no lugar dele (o afazer tem que estar lá), a ficha com a bolinha e
     o contar; a procura nos quatro graus; e com um contato só, não
     aceitar, não atender, largar, o prazo que vence (a mensagem chega)
     e o que trava com a encomenda na mochila */
  const comPedidos = async () => { const ids = await comAgenda(); await page.evaluate(lista => {
    const d = Estado.dados;
    d.estrada = d.estrada || {}; d.veteranos = d.veteranos || {}; d.trocasFeitas = d.trocasFeitas || {};
    for (const id of lista){
      const c = contatoPorId(id);
      if (c.estrada) d.estrada[c.estrada] = Object.assign({vencidos:[]}, d.estrada[c.estrada] || {}, {numero:true});
      if (c.rivalExtra) d.rivaisExtra = (d.rivaisExtra || []).concat(c.rivalExtra);
      if (c.veterano) d.veteranos[c.veterano] = Object.assign(d.veteranos[c.veterano] || {}, {vitorias:1});
      if (/^tr_/.test(id)) d.trocasFeitas[id.slice(3)] = {cidade:'viridian', deu:16, recebeu:19};
    }
    /* o save cheio viu as 251: sem espécie nunca vista, o avistar não
       tem o que pedir (e não pede). Um terço volta a não ser visto */
    const pd = Estado.pdex();
    for (let i = 3; i <= 151; i += 3){ delete pd.vistos[i]; delete pd.catalogados[i]; }
    Jogo.chamadaAdiada = null; d.local = 'celadon';
  }, ids); return ids; };
  const quemPede = await comPedidos();
  const semRequer = await page.evaluate(lista => lista.filter(id => { const c = contatoPorId(id); try { return c.requer && !c.requer(Estado.dados); } catch(e){ return true; } }), quemPede);
  if (semRequer.length) anota('pedido', 'contato do teste sem requer: ' + semRequer.join(', '));
  for (const id of quemPede) for (const tipo of ['perdido', 'entrega', 'avistar']){
    await comPedidos();
    const rot = `pedido/${id}/${tipo}`;
    await tentar(rot, ([x, t]) => { const ch = Pedidos.montar(contatoPorId(x), t); if (!ch) throw new Error('sem plano'); UI.telaChamada(ch); }, [id, tipo]);
    await tentar(rot + '/aceitar', () => {
      if (!Recados.atual || !Recados.atual.pedido) throw new Error('a ligação do pedido sumiu');
      Jogo.responderChamada(Recados.atual.id, 0);
      if (!Pedidos.atual()) throw new Error('aceitar não abriu o pedido');
    });
    for (let k = 0; k < 3; k++){
      const passo = await page.evaluate(() => { UI.fecharModal(true); return Pedidos.passoNoMapa(Pedidos.atual()); });
      if (!passo) break;
      await tentar(`${rot}/${passo.id}`, ps => {
        Estado.dados.local = ps.lugar; Exploracao.tela();
        if (!afazeresDoLocal().some(a => a.id === 'pedido_' + ps.id)) throw new Error(`sem o afazer ${ps.id} em ${ps.lugar}`);
        Pedidos.fazer(ps.id, 'sucesso');
      }, passo);
    }
    await tentar(rot + '/ficha', t => {
      UI.fecharModal(true);
      const p = Pedidos.atual();
      if (t === 'avistar') Estado.pdex().vistos[p.dex] = true;
      if (!Pedidos.pronto(p)) throw new Error('os passos não deixaram o pedido pronto');
      UI.modalNav(p.quem);
      if (!document.querySelector('#modal .nav-ponto')) throw new Error('sem a bolinha na agenda');
      if (![...document.querySelectorAll('#modal .nav-acao')].some(b => /^Contar/.test(b.innerText.trim()) && !b.disabled)) throw new Error('sem a linha de contar ligada');
    }, tipo);
    await tentar(rot + '/contar', x => {
      const c = contatoPorId(x), af = Recados.afinidade(c), itens = Object.values(Estado.dados.itens).reduce((a, b) => a + b, 0);
      UI.navLigarPedido(x, 'contar');
      if (Pedidos.atual()) throw new Error('o pedido continuou aberto depois de contar');
      if (Recados.afinidade(c) <= af && af < AFINIDADE_TETO_PEDIDO) throw new Error('a afinidade não subiu');
      if (Object.values(Estado.dados.itens).reduce((a, b) => a + b, 0) <= itens) throw new Error('o presente não chegou');
      if (Pedidos.podePedir(c)) throw new Error('a mesma pessoa pode pedir de novo no mesmo dia');
    }, id);
  }
  /* a procura em cada grau, e uma de verdade (o dado e a estrada) */
  for (const g of ['critico', 'parcial', 'falha', null]){
    await comPedidos();
    await tentar('pedido/procurar/' + (g || 'dado'), gr => {
      Recados.atual = null;
      const ch = Pedidos.montar(contatoPorId('zelador'), 'perdido');
      Jogo.responderChamada(ch.id, 0); UI.fecharModal(true);
      const p = Pedidos.atual();
      Estado.dados.local = p.onde; Exploracao.tela();
      if (gr) Pedidos.fazer('procurar', gr); else Exploracao.fazer('pedido_procurar');
      if (gr === 'parcial' && !p.rastro) throw new Error('o rastro não ficou');
      if (gr === 'falha' && (p.achou || p.rastro)) throw new Error('a falha achou alguma coisa');
      if (gr === 'critico' && !p.achou) throw new Error('o crítico não achou');
    }, g);
    await page.evaluate(() => { if (typeof Batalha !== 'undefined') Batalha.ativo = false; });
  }
  /* não aceitar, não atender e largar: com o zelador */
  await comPedidos();
  await tentar('pedido/não aceitar', () => {
    const c = contatoPorId('zelador'), ch = Pedidos.montar(c, 'entrega'), af = Recados.afinidade(c);
    UI.telaChamada(ch); Jogo.responderChamada(ch.id, 1);
    if (Pedidos.atual()) throw new Error('não aceitar abriu o pedido');
    if (Recados.afinidade(c) !== af) throw new Error('não aceitar mexeu na afinidade');
    if (Pedidos.podePedir(c)) throw new Error('quem ouviu não pode pedir de novo no mesmo dia');
  });
  await comPedidos();
  await tentar('pedido/não atender', () => {
    const c = contatoPorId('zelador'), ch = Pedidos.montar(c, 'perdido'), af = Recados.afinidade(c);
    UI.telaChamada(ch); Jogo.recusarChamada(ch.id);
    if (Pedidos.atual()) throw new Error('não atender abriu o pedido');
    if (Recados.afinidade(c) !== af - 1) throw new Error('não atender não custou 1');
  });
  await comPedidos();
  await tentar('pedido/largar', () => {
    const c = contatoPorId('zelador'), ch = Pedidos.montar(c, 'avistar');
    Jogo.responderChamada(ch.id, 0); UI.fecharModal(true);
    const af = Recados.afinidade(c);
    UI.modalNav('zelador');
    if (![...document.querySelectorAll('#modal .nav-acao')].some(b => /não vai dar/.test(b.innerText))) throw new Error('sem a linha de largar');
    UI.navLigarPedido('zelador', 'desistir');
    if (Pedidos.atual()) throw new Error('largar não fechou');
    if (Recados.afinidade(c) !== af - 1) throw new Error('largar não custou 1');
  });
  /* o prazo: vence, fecha com −1 e a pessoa manda mensagem */
  await comPedidos();
  await tentar('pedido/prazo', () => {
    const c = contatoPorId('zelador'), ch = Pedidos.montar(c, 'perdido');
    Jogo.responderChamada(ch.id, 0); UI.fecharModal(true);
    window.__afPrazo = Recados.afinidade(c);
    Estado.dados.relogio.dia += PRAZO_DO_PEDIDO.perdido + 1;
    /* de madrugada ninguém manda mensagem: o prazo espera amanhecer */
    Relogio.ate(2);
    Exploracao.tela();
    if (!Pedidos.atual()) throw new Error('o prazo fechou de madrugada');
    Relogio.ate(9);
    Exploracao.tela();
    if (Pedidos.atual()) throw new Error('o prazo não fechou o pedido');
  });
  await page.waitForTimeout(300);
  if (!(await aparelho()).recado) anota('pedido', 'o prazo vencido não mandou mensagem');
  await olhar('pedido/prazo/mensagem');
  await tentar('pedido/prazo/afinidade', () => { if (Recados.afinidade(contatoPorId('zelador')) !== window.__afPrazo - 1) throw new Error('o prazo não custou 1'); });
  /* com a encomenda na mochila: não vence e não se larga */
  await comPedidos();
  await tentar('pedido/com a encomenda', () => {
    const c = contatoPorId('zelador'), ch = Pedidos.montar(c, 'entrega');
    Jogo.responderChamada(ch.id, 0); UI.fecharModal(true);
    const p = Pedidos.atual();
    Estado.dados.local = p.pega; Exploracao.tela(); Pedidos.fazer('pegar');
    if (Estado.contaItem(p.item) < 1) throw new Error('a encomenda não entrou na mochila');
    Estado.dados.relogio.dia += PRAZO_DO_PEDIDO.entrega + 5;
    UI.fecharModal(true); Exploracao.tela();
    if (!Pedidos.atual()) throw new Error('o pedido venceu com a encomenda na mochila');
    UI.modalNav('zelador');
    if ([...document.querySelectorAll('#modal .nav-acao')].some(b => /não vai dar/.test(b.innerText))) throw new Error('deu pra largar com a encomenda na mochila');
    UI.modalItens(null, 'chave');
  });
  /* o pedido pelo toque: o aparelho abre a ligação que pede */
  await comPedidos();
  await tentar('pedido/pelo toque', () => {
    Recados.atual = null;
    Exploracao.tela();
    Recados.mostrar('brock', 'pedido');
    if (!Recados.atual || !Recados.atual.pedido) throw new Error('o toque do pedido não montou o pedido');
  });

  /* ---------- a chamada perdida, a madrugada, o silencioso e a notícia (recados.js) ----------
     não atender deixa a chamada perdida (a marca na agenda, a linha na
     ficha e a linha no mapa); retornar no mesmo dia devolve o −1 e abre
     já em linha, sem "Não atender"; virou o dia, ela some e o −1 fica.
     A escrita recusada e o pedido também voltam. De madrugada só liga a
     casa com notícia; no silencioso nada toca (a ligação fica perdida sem
     custo, o recado fica por ler, a escrita não se gasta). E cada notícia
     com cada tipo de contato. */
  await comAgenda();
  await tentar('perdida/não atender', () => {
    const c = contatoPorId('zelador'); window.__af = Recados.afinidade(c);
    const ch = Recados.montarLigacao(c); UI.telaChamada(ch); Jogo.recusarChamada(ch.id);
    if (!Recados.temPerdida('zelador')) throw new Error('não atender não deixou chamada perdida');
    if (Recados.afinidade(c) !== window.__af - 1) throw new Error('não atender não custou 1');
    UI.fecharModal(true); Exploracao.tela();
    if (!document.querySelector('#nav-aviso.nav-aviso-mapa')) throw new Error('sem a linha do PokéNav no mapa');
    UI.modalNav('zelador');
    if (!document.querySelector('#modal .nav-marca-linha.perdida')) throw new Error('sem a marca da chamada perdida na agenda');
    if (![...document.querySelectorAll('#modal .nav-acao')].some(b => /Retornar a ligação/.test(b.innerText) && !b.disabled)) throw new Error('sem "Retornar a ligação" na ficha');
  });
  await tentar('perdida/mapa', () => { UI.fecharModal(true); Exploracao.tela(); });
  await tentar('perdida/retornar', () => {
    UI.modalNav('zelador');
    UI.navRecado('zelador', 'retornar');
    const c = contatoPorId('zelador');
    if (Recados.afinidade(c) !== window.__af) throw new Error('retornar não devolveu o −1');
    if (Recados.temPerdida('zelador')) throw new Error('a chamada perdida ficou depois de retornar');
    if (!document.querySelector('#modal .nav-respostas .nav-acao')) throw new Error('o retorno não abriu a ligação');
    if (document.querySelector('#modal .nav-respostas .recusar')) throw new Error('o retorno tem "Não atender"');
    if (document.querySelector('#modal .modal.nav.chamando')) throw new Error('o retorno ficou tocando');
  });
  await tentar('perdida/retornar/responder', () => {
    Jogo.responderChamada(Recados.atual.id, 0);
    if (!document.querySelector('#modal .nav-resposta')) throw new Error('a resposta do retorno não entrou na conversa');
  });
  await comAgenda();
  await tentar('perdida/outro dia', () => {
    const c = contatoPorId('zelador'), af = Recados.afinidade(c);
    const ch = Recados.montarLigacao(c); UI.telaChamada(ch); Jogo.recusarChamada(ch.id);
    UI.fecharModal(true);
    Estado.dados.relogio.dia += 1; Exploracao.tela();
    if (Recados.temPerdida('zelador') || Recados.reg().perdidas.zelador) throw new Error('a chamada perdida passou da meia-noite');
    if (document.querySelector('#nav-aviso.nav-aviso-mapa')) throw new Error('a linha do mapa ficou depois da meia-noite');
    if (Recados.afinidade(c) !== af - 1) throw new Error('o −1 não ficou');
  });
  /* a chamada escrita recusada: a recusa se desfaz no retorno */
  await comAgenda();
  await tentar('perdida/chamada escrita', () => {
    const d = Estado.dados;
    const ch = CHAMADAS.find(c => { if (Chamadas.jaAtendeu(c.id) || !contatoPorId(c.de)) return false; try { return !c.cond || c.cond(d); } catch(e){ return false; } });
    if (!ch) throw new Error('nenhuma chamada escrita esperando no save cheio');
    if (!Estado.nav().contatos[ch.de]) Estado.nav().contatos[ch.de] = {id:ch.de, desdeCap:d.capitulo, usos:{}};
    window.__esc = ch.id;
    UI.telaChamada(ch); Jogo.recusarChamada(ch.id);
    if (!Recados.temPerdida(ch.de)) throw new Error('a escrita recusada não deixou chamada perdida');
    UI.fecharModal(true);
    if (!Recados.retornar(ch.de)) throw new Error('o retorno da escrita não abriu');
    if (Chamadas.jaAtendeu(ch.id)) throw new Error('o retorno não desfez a recusa');
    if (document.querySelector('#modal .nav-respostas .recusar')) throw new Error('o retorno da escrita tem "Não atender"');
  });
  await tentar('perdida/chamada escrita/responder', () => {
    const b = document.querySelector('#modal .nav-respostas .nav-acao');
    if (!b) throw new Error('o retorno da escrita não tem resposta');
    b.click();
    if (!Chamadas.jaAtendeu(window.__esc)) throw new Error('responder no retorno não gastou a escrita');
  });
  /* o pedido: o retorno pede a mesma coisa */
  await comPedidos();
  await tentar('perdida/pedido', () => {
    const c = contatoPorId('zelador'), ch = Pedidos.montar(c, 'entrega');
    UI.telaChamada(ch); Jogo.recusarChamada(ch.id); UI.fecharModal(true);
    if (!Recados.retornar('zelador')) throw new Error('o retorno do pedido não abriu');
    const novo = Recados.atual;
    if (!novo || !novo.pedido) throw new Error('o retorno do pedido não pediu de novo');
    if (novo.pedido.pega !== ch.pedido.pega || novo.pedido.leva !== ch.pedido.leva || novo.pedido.item !== ch.pedido.item) throw new Error('o retorno pediu outra coisa');
    Jogo.responderChamada(novo.id, 0);
    if (!Pedidos.atual()) throw new Error('aceitar no retorno não abriu o pedido');
  });

  /* de madrugada ninguém liga à toa; a casa liga com a morte, e só uma vez no dia */
  await comAgenda();
  await tentar('madrugada/ninguém liga à toa', () => {
    const d = Estado.dados;
    Relogio.ate(2);
    if (d.relogio.periodo !== 'madrugada') throw new Error('o relógio não chegou na madrugada: ' + d.relogio.periodo);
    CHAMADAS.forEach(c => { Chamadas.atendidas()[c.id] = {cap:d.capitulo, escolha:0}; });
    /* o save cheio mata o Pidgey depois de gravar a casa: com a agenda em dia, ninguém tem notícia */
    Estado.contatosNaAgenda().forEach(c => Recados.emDia(c));
    if (Recados.candidatos(true).length) throw new Error('de madrugada tem quem ligue à toa: ' + Recados.candidatos(true).map(c => c.id).join(', '));
    Jogo.chamadaAdiada = null;
    const orig = Dados.chanceDados;
    Dados.chanceDados = function(n, m){ return m === 'PokéNav' ? true : orig.call(this, n, m); };
    try { if (Jogo.talvezToque()) throw new Error('de madrugada o PokéNav tocou'); } finally { Dados.chanceDados = orig; }
  });
  await tentar('madrugada/a casa com a morte', () => {
    const d = Estado.dados, casa = contatoPorId('casa');
    Recados.sabeDe(casa);
    Recados.doContato('casa').ultimoDia = d.relogio.dia - 1;
    Estado.matar(d.time[d.time.length - 1], 'teste da madrugada');
    const cs = Recados.candidatos(true);
    if (cs.length !== 1 || cs[0].id !== 'casa') throw new Error('de madrugada, quem pode ligar: ' + cs.map(c => c.id).join(', '));
    const t = Recados.escolherToque(true);
    if (!t || t.de !== 'casa' || t.recados !== 'ligacao') throw new Error('o toque da madrugada não foi a ligação da casa');
    Recados.mostrar('casa', 'ligacao', t);
    if (!Recados.atual || Recados.atual.topico !== 'noticia_morte') throw new Error('a casa não falou da morte: ' + (Recados.atual && Recados.atual.topico));
  });
  await tentar('madrugada/a casa com a morte/atender', () => {
    Jogo.responderChamada(Recados.atual.id, 0);
    if (Recados.eventoPara(contatoPorId('casa'))) throw new Error('atender não deixou a casa em dia');
    if (Recados.candidatos(true).length) throw new Error('a casa ligou de novo de madrugada');
  });

  /* o silencioso: o sino da agenda, o toque que não toca, a mensagem por ler */
  await comAgenda();
  await tentar('silencioso/ligar', () => {
    UI.modalNav();
    const b = document.querySelector('#modal .nav-silencio');
    if (!b) throw new Error('sem o sino na agenda');
    b.click();
    if (!Recados.silencioso()) throw new Error('o sino não ligou o silencioso');
    if (!document.querySelector('#modal .nav-silencio.on')) throw new Error('o sino não acendeu');
  });
  await tentar('silencioso/a ligação', () => {
    UI.fecharModal(true); Exploracao.tela();
    const c = contatoPorId('zelador'); window.__af = Recados.afinidade(c);
    Jogo.tocarOuGuardar({recados:'ligacao', de:'zelador'});
    if (document.querySelector('#modal .nav-respostas')) throw new Error('o silencioso tocou');
    const pe = Recados.reg().perdidas.zelador;
    if (!pe) throw new Error('a ligação do silencioso não ficou como chamada perdida');
    if (pe.custou) throw new Error('a chamada perdida do silencioso custou');
    if (Recados.afinidade(c) !== window.__af) throw new Error('o silencioso mexeu na afinidade');
    if (!document.querySelector('#nav-aviso.nav-aviso-mapa')) throw new Error('a linha do mapa não apareceu no lugar');
  });
  await tentar('silencioso/o recado', () => {
    const c = contatoPorId('brock');
    if (!Recados.separarPresente(c)) throw new Error('não separou presente');
    Jogo.tocarOuGuardar({recados:'recado', de:'brock'});
    if (document.querySelector('#modal .nav-respostas')) throw new Error('o recado abriu no silencioso');
    if (!Recados.temMensagem('brock')) throw new Error('o recado não ficou por ler');
    if (!/mensage/i.test((document.querySelector('#nav-aviso') || {}).textContent || '')) throw new Error('a linha do mapa não fala da mensagem');
    UI.modalNav('brock');
    if (!document.querySelector('#modal .nav-marca-linha.msg')) throw new Error('sem a marca da mensagem na agenda');
    if (![...document.querySelectorAll('#modal .nav-acao')].some(b => /Ler a mensagem/.test(b.innerText) && !b.disabled)) throw new Error('sem "Ler a mensagem" na ficha');
  });
  await tentar('silencioso/ler', () => {
    UI.navRecado('brock', 'ler');
    if (Recados.temMensagem('brock')) throw new Error('a mensagem continuou por ler');
    if (!/Mensage/.test((document.querySelector('#modal .nav-marca') || {}).textContent || '')) throw new Error('ler não abriu a mensagem');
  });
  await tentar('silencioso/a escrita não se gasta', () => {
    UI.fecharModal(true);
    const d = Estado.dados;
    const ch = CHAMADAS.find(c => { if (Chamadas.jaAtendeu(c.id) || !contatoPorId(c.de)) return false; try { return !c.cond || c.cond(d); } catch(e){ return false; } });
    if (!ch) throw new Error('nenhuma chamada escrita esperando no save cheio');
    if (!Estado.nav().contatos[ch.de]) Estado.nav().contatos[ch.de] = {id:ch.de, desdeCap:d.capitulo, usos:{}};
    Jogo.tocarOuGuardar(ch);
    if (document.querySelector('#modal .nav-respostas')) throw new Error('a escrita tocou no silencioso');
    if (Chamadas.jaAtendeu(ch.id)) throw new Error('a escrita se gastou no silencioso');
    if (!Recados.temPerdida(ch.de)) throw new Error('a escrita do silencioso não ficou como chamada perdida');
  });
  await tentar('silencioso/pela rolagem', () => {
    const d = Estado.dados; Relogio.ate(9);
    CHAMADAS.forEach(c => { Chamadas.atendidas()[c.id] = {cap:d.capitulo, escolha:0}; });
    Recados.reg().perdidas = {}; Recados.reg().naoLidas = {};
    Object.values(Recados.reg().contatos).forEach(x => { x.ultimoDia = null; });
    Jogo.chamadaAdiada = null; Exploracao.tela();
    const orig = Dados.chanceDados;
    Dados.chanceDados = function(n, m){ return m === 'PokéNav' ? true : orig.call(this, n, m); };
    try { if (!Jogo.talvezToque()) throw new Error('a rolagem não tocou'); } finally { Dados.chanceDados = orig; }
  });
  await page.waitForTimeout(300);
  await tentar('silencioso/pela rolagem/depois', () => {
    if (document.querySelector('#modal .nav-respostas')) throw new Error('o silencioso tocou pela rolagem');
    if (!Recados.notificacao()) throw new Error('o toque do silencioso não deixou nada');
    if (!document.querySelector('#nav-aviso.nav-aviso-mapa')) throw new Error('a linha do mapa não apareceu');
  });
  await tentar('silencioso/desligar', () => {
    UI.modalNav();
    document.querySelector('#modal .nav-silencio').click();
    if (Recados.silencioso()) throw new Error('o sino não desligou o silencioso');
  });

  /* a ligação que você faz ("Só conversar"): a linha na ficha de cada
     tipo de contato, a ligação já em linha (sem "Não atender") com quem
     atende falando primeiro, cada resposta mexendo na afinidade, uma vez
     por dia (no dia seguinte volta), nunca de madrugada (a casa com
     notícia atende), a chamada perdida no lugar dela, e quem falou com
     você hoje não liga de novo no mesmo dia */
  for (const id of await comAgenda()) for (const i of [0, 1, 2]){
    await comAgenda();
    await tentar(`conversar/${id}/${i}`, ([x, i0]) => {
      const d = Estado.dados;
      if (d.relogio.periodo === 'madrugada') Relogio.ate(9);
      CHAMADAS.forEach(c => { Chamadas.atendidas()[c.id] = {cap:d.capitulo, escolha:0}; });
      /* o save grava o número à força: quem só tem número depois de te
         dar (estrada, veterano, troca, rival) primeiro não atende, e
         depois de dar o número atende */
      const vale = () => { const c = contatoPorId(x); try { return !c.requer || c.requer(d); } catch(e){ return false; } };
      if (!vale()){
        UI.modalNav(x);
        const b0 = document.querySelector('#modal .nav-acao.conversar');
        if (!b0 || !b0.disabled || !/Ninguém atende/.test(b0.innerText)) throw new Error('quem não te deu o número atendeu');
        UI.fecharModal(true);
        const c0 = contatoPorId(x);
        if (/^rt_/.test(x)){ d.estrada = d.estrada || {}; d.estrada[c0.estrada] = Object.assign(d.estrada[c0.estrada] || {}, {numero:true}); }
        else if (/^vt_/.test(x)){ d.veteranos = d.veteranos || {}; d.veteranos[x.slice(3)] = Object.assign(d.veteranos[x.slice(3)] || {}, {vitorias:1}); }
        else if (/^tr_/.test(x)){ d.trocasFeitas = d.trocasFeitas || {}; d.trocasFeitas[x.slice(3)] = d.trocasFeitas[x.slice(3)] || {cidade:'celadon'}; }
        else if (/^rival_/.test(x)) d.rivaisExtra = (d.rivaisExtra || []).concat(c0.rivalExtra);
        if (!vale()) throw new Error('o teste não conseguiu pôr o contato no mundo');
      }
      const c = contatoPorId(x), af = Recados.afinidade(c);
      UI.modalNav(x);
      const b = document.querySelector('#modal .nav-acao.conversar');
      if (!b || b.disabled) throw new Error('sem "Só conversar" na ficha' + (b ? ': ' + b.innerText.replace(/\s+/g, ' ') : ''));
      b.click();
      const ch = Recados.atual;
      if (!ch) throw new Error('a ligação não abriu');
      if (!document.querySelector('#modal .nav-respostas .nav-acao')) throw new Error('a ligação abriu sem resposta');
      if (document.querySelector('#modal .nav-respostas .recusar')) throw new Error('quem liga tem "Não atender"');
      if (document.querySelector('#modal .modal.nav.chamando')) throw new Error('a ligação que você faz ficou tocando');
      const conv = document.querySelector('#modal .nav-conversa');
      if (!conv || !conv.querySelector('.fala')) throw new Error('quem atende não falou');
      if (/[Ll]iguei (assim|por nada|pra)|[Vv]ocê ligou pra falar|Depois eu ligo/.test(conv.innerText + ' ' + document.querySelector('#modal .nav-respostas').innerText))
        throw new Error('fala de quem ligou numa ligação que você fez');
      const esc = ch.escolhas[i0];
      if (!esc) return;
      Jogo.responderChamada(ch.id, i0);
      if (!document.querySelector('#modal .nav-resposta')) throw new Error('a resposta não entrou na conversa');
      const quer = Math.max(AFINIDADE_PISO_LIGACAO, Math.min(Math.max(af, AFINIDADE_TETO_LIGACAO), af + (esc.afeto || 0)));
      if (esc.afeto > 0 && af < AFINIDADE_TETO_LIGACAO && Recados.afinidade(c) !== quer) throw new Error(`afinidade ${Recados.afinidade(c)} em vez de ${quer}`);
      if (esc.afeto < 0 && Recados.afinidade(c) !== quer) throw new Error(`afinidade ${Recados.afinidade(c)} em vez de ${quer}`);
      /* de novo no mesmo dia: apagado, com o motivo */
      UI.fecharModal(true); UI.modalNav(x);
      const b2 = document.querySelector('#modal .nav-acao.conversar');
      if (!b2 || !b2.disabled || !/já se falaram hoje/.test(b2.innerText)) throw new Error('deu pra ligar duas vezes no mesmo dia');
      if (Recados.candidatos(false).some(z => z.id === x)) throw new Error('quem falou com você hoje ainda pode ligar hoje');
    }, [id, i]);
  }
  await comAgenda();
  await tentar('conversar/no dia seguinte', () => {
    const d = Estado.dados;
    if (d.relogio.periodo === 'madrugada') Relogio.ate(9);
    Recados.conversar('zelador');
    Jogo.responderChamada(Recados.atual.id, 0);
    UI.fecharModal(true);
    d.relogio.dia += 1;
    UI.modalNav('zelador');
    const b = document.querySelector('#modal .nav-acao.conversar');
    if (!b || b.disabled) throw new Error('no dia seguinte a linha continuou apagada');
  });
  await comAgenda();
  await tentar('conversar/de madrugada', () => {
    const d = Estado.dados;
    Relogio.ate(2);
    if (d.relogio.periodo !== 'madrugada') throw new Error('o relógio não chegou na madrugada');
    Estado.contatosNaAgenda().forEach(c => Recados.emDia(c));
    UI.modalNav('zelador');
    const b = document.querySelector('#modal .nav-acao.conversar');
    if (!b || !b.disabled || !/madrugada/.test(b.innerText)) throw new Error('de madrugada deu pra ligar');
    if (Recados.conversar('zelador')) throw new Error('de madrugada a ligação abriu');
  });
  await tentar('conversar/de madrugada/a casa com a morte', () => {
    const d = Estado.dados;
    Estado.matar(d.time[d.time.length - 1], 'teste da ligação que você faz');
    UI.modalNav('casa');
    const b = document.querySelector('#modal .nav-acao.conversar');
    if (!b || b.disabled) throw new Error('a casa com notícia não atendeu de madrugada');
    b.click();
    if (!Recados.atual || Recados.atual.topico !== 'noticia_morte') throw new Error('a casa não falou da morte: ' + (Recados.atual && Recados.atual.topico));
    if (/Desculpa a hora/.test(document.querySelector('#modal .nav-conversa').innerText)) throw new Error('a casa pediu desculpa pela hora numa ligação que você fez');
  });
  await tentar('conversar/de madrugada/a casa com a morte/atender', () => {
    Jogo.responderChamada(Recados.atual.id, 0);
    if (Recados.eventoPara(contatoPorId('casa'))) throw new Error('a conversa não deixou a casa em dia');
  });
  await comAgenda();
  await tentar('conversar/com chamada perdida', () => {
    const d = Estado.dados;
    if (d.relogio.periodo === 'madrugada') Relogio.ate(9);
    const c = contatoPorId('zelador'), ch = Recados.montarLigacao(c);
    UI.telaChamada(ch); Jogo.recusarChamada(ch.id); UI.fecharModal(true);
    UI.modalNav('zelador');
    if (document.querySelector('#modal .nav-acao.conversar')) throw new Error('"Só conversar" junto com "Retornar a ligação"');
  });
  await comAgenda();
  await tentar('conversar/na luta', () => {
    const d = Estado.dados;
    if (d.relogio.periodo === 'madrugada') Relogio.ate(9);
    Batalha.ativo = true;
    try {
      UI.modalNav('zelador');
      const b = document.querySelector('#modal .nav-acao.conversar');
      if (!b || !b.disabled || !/luta/.test(b.innerText)) throw new Error('no meio da luta deu pra ligar');
    } finally { Batalha.ativo = false; UI.fecharModal(true); }
  });

  /* cada notícia com cada tipo de contato: quem fala dela, e a notícia não volta depois de atender */
  for (const id of await comAgenda()) for (const ev of ['morte', 'custodia', 'insignia']){
    await comAgenda();
    await tentar(`notícia/${id}/${ev}`, ([x, e]) => {
      const d = Estado.dados, c = contatoPorId(x);
      const r = Recados.rotuloNPC(c);
      if (r) Estado.lembrarNPC(r, {opiniao:AFINIDADE_DA_NOTICIA + 1});
      else Recados.doContato(x).laco = AFINIDADE_DA_NOTICIA + 1 - (x === 'casa' ? AFINIDADE_DE_CASA : AFINIDADE_DA_ESTRADA);
      const lista = Recados.insigniasDe(d), ult = lista[lista.length - 1];
      if (e === 'insignia') d.insignias = d.insignias.filter(i => i !== ult);
      Recados.emDia(c);
      if (e === 'morte') Estado.matar(d.time[d.time.length - 1], 'teste da notícia');
      if (e === 'custodia'){ d.liga = d.liga || {}; d.liga.custodias = (d.liga.custodias || 0) + 1; }
      if (e === 'insignia') d.insignias.push(ult);
      const g = c.ginasio ? GINASIOS.find(z => z.id === c.ginasio) : null;
      const espera = e === 'morte' ? true : e === 'custodia' ? (x === 'casa' || c.tipo !== 'treinador') : !(g && g.insignia === ult);
      const ch = Recados.montarLigacao(c);
      if (!ch) throw new Error('sem ligação');
      if (espera && ch.topico !== 'noticia_' + e) throw new Error(`não falou da notícia (${ch.topico})`);
      if (!espera && /^noticia_/.test(ch.topico)) throw new Error(`falou de notícia que não é dela (${ch.topico})`);
      UI.telaChamada(ch);
      window.__espera = espera;
    }, [id, ev]);
    await tentar(`notícia/${id}/${ev}/atender`, x => {
      Jogo.responderChamada(Recados.atual.id, 0);
      const ch = Recados.montarLigacao(contatoPorId(x));
      if (ch && /^noticia_/.test(ch.topico)) throw new Error('a notícia voltou depois de atender');
      Recados.atual = null;
    }, id);
  }
  /* o líder não liga pra dar a notícia da insígnia que ele mesmo deu */
  await comAgenda();
  await tentar('notícia/brock/a insígnia dele', () => {
    const d = Estado.dados, c = contatoPorId('brock'), g = GINASIOS.find(z => z.id === c.ginasio);
    if (!g) throw new Error('o Brock sem ginásio na agenda');
    d.insignias = d.insignias.filter(i => i !== g.insignia);
    Recados.emDia(c);
    d.insignias.push(g.insignia);
    if (Recados.eventoPara(c)) throw new Error('o líder tem notícia da insígnia dele');
  });
  for (const car of [1, 2, 3, 4, 5]) for (const g of ['sucesso', 'critico']){
    await restaurar();
    await tentar(`presente da cidade/${car}/${g}`, ([c, gr]) => {
      Estado.j.status.carisma = c; Estado.dados.local = 'celadon';
      const conversa = CONVERSAS.celadon.map(x => Array.isArray(x) ? x : x.texto)
        .find(l => l.some(y => y && typeof y === 'object' && y.quem && y.diz));
      const av = Recados.presenteDaConversa('celadon', conversa, gr);
      if (!av.length) throw new Error('sem presente');
      Exploracao.tela(conversa.map(x => ({tipo:'info', texto:x})).concat(av));
    }, [car, g]);
  }
  await restaurar();
  await tentar('presente da cidade/conversar', () => { Estado.dados.local = 'celadon'; Exploracao.conversar(); });

  /* ---------- a rede: cada degrau, cada ponto, cada serviço e escolha ---------- */
  const naRede = async (n, local) => page.evaluate(([n, local, s]) => {
    if (typeof Batalha !== 'undefined') Batalha.ativo = false;
    UI.fecharModal && UI.fecharModal(true);
    Estado.dados = JSON.parse(s);
    const d = Estado.dados;
    d.reputacao.eixo = 'ruim'; d.reputacao.ruim = 4; d.capitulo = 24;
    d.cargos = ['rocket'];
    d.rede = {escalao:n, pontos:30, servicos:{}, provas:{brant:{venceu:true}}, ultimoServico:null, fora:false};
    d.local = local;
  }, [n, local, snap]);
  const pontos = await page.evaluate(() => Object.entries(PONTOS_DA_REDE).map(([k, v]) => [k, v.desde]));
  for (let n = 1; n <= 5; n++) for (const [local, desde] of pontos){
    if (n < desde) continue;
    await naRede(n, local);
    await tentar(`rede/${n}/${local}`, () => { Exploracao.tela(); Exploracao.fazer('rede'); });
    const servs = await page.evaluate(() => Rede.servicosAqui(Mundo.id()).map(s => [s.id, s.escolhas.length]));
    for (const [sid, k] of servs){
      await naRede(n, local);
      await tentar(`rede/${n}/${local}/${sid}`, x => Rede.servico(x), sid);
      for (let i = 0; i < k; i++){
        await naRede(n, local);
        await tentar(`rede/${n}/${local}/${sid}/${i}`, ([x, j]) => { Rede.servico(x); Rede.escolher(x, j); }, [sid, i]);
      }
    }
  }
  for (const id of await page.evaluate(() => Object.keys(PROVAS_DA_REDE))){
    const [n, local] = await page.evaluate(x => [PROVAS_DA_REDE[x].escalao - 1, PROVAS_DA_REDE[x].local], id);
    await naRede(n, local);
    await tentar(`rede/prova/${id}`, x => { Rede.tela(); Rede.abordarProva(x); }, id);
  }
  /* o cartão e a folha de regras com o nome do degrau */
  await naRede(3, 'celadon');
  await tentar('rede/cartão', () => UI.modalCartao());

  /* ---------- postos e doações ---------- */
  for (const id of await page.evaluate(() => CARGOS.map(c => c.id))){
    await restaurar();
    await tentar('posto/' + id, x => UI.telaCargo(Cargos.porId(x), []), id);
  }
  for (const [causa, local] of [['museu', 'pewter'], ['abrigo', 'lavender'], ['bolsa', 'celadon']]){
    await restaurar();
    await tentar('doação/' + causa, ([c, l]) => {
      const d = Estado.dados;
      d.local = l; d.flags.sabe_da_lona_do_museu = true;
      Mundo.descobrir('andou_' + l); Estado.registrarNumero('goro');
      Exploracao.tela(); Exploracao.fazer('doar'); Cidade.doarPara(c);
    }, [causa, local]);
  }

  /* ---------- o rival na saída do capítulo ---------- */
  for (const local of ['celadon', 'rota12']){
    await restaurar();
    await tentar('rival/' + local, x => {
      Estado.dados.local = x; Estado.dados.npcs['Ezra'] = {nome:'Ezra', opiniao:2, memorias:[]};
      Jogo.encontroRival = {tipo:'teo', nome:'Ezra'}; UI.telaRival();
    }, local);
  }
  await tentar('rival/celadon/centro', () => { Estado.dados.local = 'celadon'; Jogo.hubCentro('rival'); });

  /* os rivais extras em cada arco: a estreia na cidade, a volta depois
     de passar reto (na água, onde a Diana chega de Lapras) e o placar
     na rota, com o resultado da luta pros dois lados e a Ficha */
  const extras = await page.evaluate(() => RIVAIS_EXTRA.map(R => [R.id, Object.keys(R.arcos || {padrao:1})]));
  for (const [id, arcos] of extras) for (const arco of arcos)
    for (const [local, enc, evitou] of [['celadon', 0, 0], ['seafoam', 0, 1], ['rota8', 3, 0]]){
      await restaurar();
      await tentar(`rival/${id}/${arco}/${local}${evitou ? '/passou' : ''}`, ([id, arco, local, enc, evitou]) => {
        const R = defRival(id);
        Estado.dados.local = local;
        registroRivais()[id] = {id, nome:R.nome, vitorias:enc ? 2 : 0, derrotas:enc ? 1 : 0, encontros:enc,
                                ultimoCap:0, desdeCap:9, evitou, apresentado:!!(enc || evitou)};
        const orig = arcoRivalExtra;
        arcoRivalExtra = () => arco;
        try {
          /* as três telas uma depois da outra: o que cada uma desenhou
             volta pro fim do #app, pra ser olhado junto com a Ficha */
          const app = () => document.getElementById('app').innerHTML;
          Jogo.encontroRival = {tipo:'extra', id, nome:R.nome}; UI.telaRival();
          const telas = [app()];
          UI.telaResultadoRival(true, [], id); telas.push(app());
          UI.telaResultadoRival(false, [], id); telas.push(app());
          UI.modalFicha('jornada');
          telas.forEach(t => document.getElementById('app').insertAdjacentHTML('beforeend', t));
        } finally { arcoRivalExtra = orig; }
      }, [id, arco, local, enc, evitou]);
    }

  /* ---------- o chaveamento do torneio e da Conferência, e o menu de Pokébola ----------
     o torneio é a chave de dezesseis: cada rodada (a chave andada pelas
     funções do jogo), a tela de quem caiu nela e a do título, com a
     chave inteira jogada até o fim */
  for (const qual of ['torneio', 'conferencia']) for (const rodada of [0, 1, 2, 3]){
    await restaurar();
    await tentar(`${qual}/${rodada}`, ([q, r]) => {
      const d = Estado.dados;
      d.local = 'planalto'; d.npcs['Ezra'] = {nome:'Ezra', opiniao:2, memorias:[]}; d.flags.campeao_de_kanto = true;
      const t = chaveAteARodada(novaChave(q), r);
      if (q === 'torneio'){ Jogo.torneioAtual = t; UI.telaTorneio(); } else { Jogo.conferenciaAtual = t; UI.telaConferencia(); }
      const app = document.getElementById('app');
      const oitavas = app.querySelectorAll('.c16-col[data-rodada="0"] .c16-quem').length;
      if (oitavas !== VAGAS_TORNEIO) throw new Error(`a chave tem ${oitavas} nomes nas oitavas, e são ${VAGAS_TORNEIO}`);
      const eu = app.querySelectorAll('.c16-quem.voce').length;
      if (eu !== r + 1) throw new Error(`na rodada ${r + 1} a sua vaga aparece ${eu} vezes na chave, e eram ${r + 1}`);
      if (app.querySelectorAll('.c16-jogo.agora').length !== 1) throw new Error('a chave não acende o seu confronto de agora');
    }, [qual, rodada]);
    await restaurar();
    await tentar(`${qual}/eliminado na rodada ${rodada}`, ([q, r]) => {
      const d = Estado.dados;
      d.local = 'planalto'; d.flags.campeao_de_kanto = true;
      const t = chaveAteARodada(novaChave(q), r);
      if (q === 'torneio'){ Jogo.torneioAtual = t; Jogo.resultadoTorneio({resultado:'derrota'}); }
      else { Jogo.conferenciaAtual = t; Jogo.veteranoAtual = {id:t.adv.id, tipo:'conferencia', conferencia:true}; Conferencia.resultado({resultado:'derrota'}); }
      const app = document.getElementById('app');
      if (!app.querySelector('.chave16 .c16-titulo.tem')) throw new Error('quem caiu não vê a chave jogada até o título');
      if (!/o título fica com|o título do (dia|sábado) (é|fica com)/i.test(app.innerText)) throw new Error('quem caiu não fica sabendo quem levou o título');
      if (/undefined|contra\s*\./.test(app.innerText)) throw new Error('o texto de quem caiu ficou sem o nome de alguém');
      if (Jogo.torneioAtual || Jogo.conferenciaAtual) throw new Error('a chave continua aberta depois da derrota');
    }, [qual, rodada]);
  }
  await page.evaluate(() => { Jogo.torneioAtual = null; Jogo.conferenciaAtual = null; });

  /* o sorteio: dezesseis vagas, ninguém repetido, você numa só, e a
     final do outro lado sai das outras lutas, não de quem está marcado
     (o Ezra caía sempre na final) */
  await restaurar();
  const sorteio = await page.evaluate(() => {
    const d = Estado.dados, falhas = [];
    d.local = 'planalto'; d.npcs['Ezra'] = {nome:'Ezra', opiniao:2, memorias:[]};
    if (!d.rival) iniciarRival();
    const finalistas = new Set(), vagasDoEzra = new Set();
    for (let i = 0; i < 80; i++){
      const t = sortearChaveamento();
      if (t.inscritos.length !== VAGAS_TORNEIO) falhas.push(`o chaveamento saiu com ${t.inscritos.length} vagas`);
      if (t.inscritos.filter(x => x.voce).length !== 1) falhas.push('você não está numa vaga só');
      const ids = t.inscritos.filter(x => !x.voce).map(x => x.id);
      if (new Set(ids).size !== ids.length) falhas.push('alguém se inscreveu duas vezes no mesmo chaveamento: ' + ids.join(', '));
      const ez = t.inscritos.findIndex(x => x.id === 'ezra');
      if (ez >= 0) vagasDoEzra.add(ez);
      for (let k = 0; k < PREMIO_TORNEIO.length - 1; k++) fecharRodada(t, k, true);
      t.rodada = PREMIO_TORNEIO.length - 1;
      finalistas.add(t.inscritos[vagaDoAdversario(t)].id);
    }
    if (finalistas.size < 4) falhas.push(`em 80 chaveamentos a final teve só ${finalistas.size} adversários diferentes: ${[...finalistas].join(', ')}`);
    if (vagasDoEzra.size && vagasDoEzra.size < 4) falhas.push('o Ezra cai sempre nas mesmas vagas: ' + [...vagasDoEzra].join(', '));
    /* a Conferência: a Greer sempre na chave, e nunca marcada pra final */
    d.flags.campeao_de_kanto = true;
    const finaisConf = new Set();
    let greerNaFinal = 0;
    for (let i = 0; i < 80; i++){
      const c = novaChave('conferencia');
      if (c.inscritos.length !== VAGAS_TORNEIO) falhas.push(`a Conferência saiu com ${c.inscritos.length} vagas`);
      const ids = c.inscritos.filter(x => !x.voce).map(x => x.id);
      if (new Set(ids).size !== ids.length) falhas.push('alguém entrou duas vezes na mesma Conferência: ' + ids.join(', '));
      if (!ids.includes('greer')) falhas.push('a Greer ficou fora da Conferência');
      chaveAteARodada(c, PREMIO_CONFERENCIA.length - 1);
      const f = c.inscritos[vagaDoAdversario(c)].id;
      finaisConf.add(f); if (f === 'greer') greerNaFinal++;
    }
    if (finaisConf.size < 4) falhas.push(`em 80 Conferências a final teve só ${finaisConf.size} adversários diferentes`);
    if (greerNaFinal === 80) falhas.push('a Greer continua marcada pra final da Conferência');
    return falhas;
  });
  for (const f of sorteio){ onde = 'torneio/sorteio'; anota('torneio', f); }

  /* recarregar entre duas rodadas volta pra chave, não pro mapa */
  await restaurar();
  await tentar('torneio/recarregar entre rodadas', () => {
    const d = Estado.dados;
    d.local = 'planalto'; d.capitulo = 22; d.jogador.dinheiro = 90000; d.relogio.hora = 14; d.relogio.periodo = 'tarde'; d.arena = {};
    Jogo.iniciarTorneio();
    if (!Jogo.torneioAtual) throw new Error('a inscrição não abriu o torneio');
    Estado.salvar('auto');
    Jogo.continuar();
    if (!document.querySelector('#app .chave16')) throw new Error('recarregou entre rodadas e a chave sumiu');
    Jogo.desistirTorneio();
    if (Jogo.torneioAtual || Estado.dados.torneioAberto) throw new Error('desistiu e o torneio ficou no save');
  });
  await restaurar();
  await tentar('conferência/recarregar entre rodadas', () => {
    const d = Estado.dados;
    d.local = 'planalto'; d.capitulo = 26; d.jogador.dinheiro = 90000; d.flags.campeao_de_kanto = true; d.arena = {};
    Relogio.ateODia(DIA_DA_CONFERENCIA, 10, true);
    Conferencia.iniciar();
    if (!Jogo.conferenciaAtual) throw new Error('a inscrição não abriu a Conferência');
    Estado.salvar('auto');
    Jogo.continuar();
    if (!document.querySelector('#app .chave16.conf')) throw new Error('recarregou entre rodadas e a chave da Conferência sumiu');
    Conferencia.desistir();
    if (Jogo.conferenciaAtual || Estado.dados.conferenciaAberta) throw new Error('desistiu e a Conferência ficou no save');
  });

  /* ---------- viajar com o time inteiro desmaiado ----------
     o selvagem que sai no caminho faz você recuar, e a viagem termina:
     nada fica pendurado pra próxima luta te levar pro destino velho */
  await restaurar();
  const desmaiado = await page.evaluate(() => {
    const d = Estado.dados, falhas = [], chance = Dados.chance;
    d.time.forEach(p => { p.hp = 0; }); d.local = 'rota1'; Jogo.depoisDaEstrada = null;
    Dados.chance = () => true;
    try { Exploracao.viajar('viridian'); } finally { Dados.chance = chance; }
    if (d.local !== 'viridian') falhas.push(`com o time desmaiado, a viagem da Rota 1 pra Viridian parou em ${d.local}`);
    if (Jogo.depoisDaEstrada) falhas.push('a viagem ficou pendurada esperando a próxima luta');
    return falhas;
  });
  for (const f of desmaiado){ onde = 'viagem/time desmaiado'; anota('viagem', f); }

  /* ---------- a tarde da arena: um torneio por dia, a Conferência no sábado ----------
     a inscrição de manhã leva o relógio à uma, o fim leva às seis, o
     mesmo dia fecha a porta com o porquê, e o segundo título não dá
     reputação de novo */
  await restaurar();
  const arena = await page.evaluate(() => {
    const d = Estado.dados, falhas = [];
    d.local = 'planalto'; d.capitulo = 22; d.jogador.dinheiro = 90000; d.flags.campeao_de_kanto = true;
    d.relogio.hora = 9; d.relogio.periodo = 'manhã'; d.arena = {};
    if (statusTorneio().estado !== 'disponivel') falhas.push('de manhã, a inscrição do torneio não abre: ' + statusTorneio().texto);
    Jogo.iniciarTorneio();
    if (d.relogio.hora !== ARENA_COMECA) falhas.push(`inscrito de manhã, o relógio foi pra ${d.relogio.hora}h, e o chaveamento sai à ${ARENA_COMECA}`);
    if (statusTorneio().estado === 'disponivel') falhas.push('dá pra se inscrever duas vezes no mesmo dia');
    { const t = Jogo.torneioAtual, R = PREMIO_TORNEIO.length - 1;
      for (let k = 0; k < R; k++) fecharRodada(t, k, true);
      t.rodada = R; t.adv = adversarioDaVez(t); }
    const rep = () => d.reputacao.pontosBom;
    d.flags['rep_torneio_' + (PREMIO_TORNEIO.length - 1)] = true; const antes = rep();
    Jogo.resultadoTorneio({resultado:'vitoria'});
    if (rep() !== antes) falhas.push('a final vencida de novo deu reputação de novo');
    if (d.relogio.hora !== ARENA_FECHA) falhas.push(`o torneio acabou e o relógio ficou em ${d.relogio.hora}h, não nas ${ARENA_FECHA}`);
    UI.telaLiga();
    if (!/hoje já foi/.test(document.querySelector('.painel.liga') ? document.querySelector('.painel.liga').innerText : ''))
      falhas.push('a Liga não diz que o chaveamento de hoje já foi');
    Relogio.ateODia((DIA_DA_CONFERENCIA + 1) % 7, 10, true);
    if (statusConferencia().estado !== 'fechado' || !/sábado/.test(statusConferencia().texto)) falhas.push('a Conferência abre fora do sábado');
    Relogio.ateODia(DIA_DA_CONFERENCIA, 10, true);
    if (statusConferencia().estado !== 'disponivel') falhas.push('no sábado de manhã a Conferência não abre: ' + statusConferencia().texto);
    UI.telaLiga();
    return falhas;
  });
  for (const f of arena){ onde = 'liga/arena'; anota('arena', f); }
  await tentar('liga/arena fechada à noite', () => {
    const d = Estado.dados; d.relogio.hora = 21; d.relogio.periodo = 'noite'; d.arena = {}; UI.telaLiga();
  });
  await page.evaluate(() => { Jogo.torneioAtual = null; Jogo.conferenciaAtual = null; });

  /* ---------- a festa da vitória (vitoria.js), adiantada até o fim ---------- */
  const FESTAS = [
    ...['pewter', 'cerulean', 'vermilion', 'celadon', 'fuchsia', 'saffron', 'cinnabar', 'viridian'].map(id =>
      ['ginásio/' + id, `Jogo.ginasioAtual = GINASIOS.find(g => g.id === '${id}'); Jogo.resultadoGinasio({resultado:'vitoria'})`]),
    ...[0, 1, 2, 3].map(i => ['elite/' + i, `Estado.dados.local = 'planalto'; Jogo.eliteAtual = {indice:${i}, campeao:false}; Jogo.resultadoElite({resultado:'vitoria'})`]),
    ['campeão', `Estado.dados.local = 'planalto'; Jogo.eliteAtual = {indice:4, campeao:true}; Jogo.resultadoElite({resultado:'vitoria'})`],
    ...[0, 1, 2, 3].map(r => ['torneio/' + r, `Estado.dados.local = 'planalto'; Jogo.torneioAtual = chaveAteARodada(novaChave('torneio'), ${r}); Jogo.resultadoTorneio({resultado:'vitoria'})`]),
    ...[0, 1, 2, 3].map(r => ['conferência/' + r, `Estado.dados.local = 'planalto'; Estado.dados.flags.campeao_de_kanto = true; Jogo.conferenciaAtual = chaveAteARodada(novaChave('conferencia'), ${r}); Jogo.veteranoAtual = {tipo:'conferencia'}; Conferencia.resultado({resultado:'vitoria'})`])
  ];
  for (const [rot, codigo] of FESTAS){
    await restaurar();
    await tentar('festa/' + rot, c => {
      Estado.dados.insignias = ['Insígnia Pedra', 'Insígnia Cascata'];
      (0, eval)(c);
      const b = document.querySelector('#modal .vt-seguir');
      if (!b) throw new Error('a festa não abriu');
      b.click();   /* o primeiro toque adianta tudo: a tela é a do fim */
    }, codigo);
    await page.evaluate(() => { const b = document.querySelector('#modal .vt-seguir'); if (b) b.click(); });
  }
  /* as finais de torneio da história: a festa vem do batalha da cena */
  for (const cap of [8, 22]){
    await restaurar();
    await tentar(`festa/final do capítulo ${cap}`, n => {
      const C = CAPITULOS.find(c => c.num === n);
      const b = Object.values(C.cenas).map(x => x.batalha).find(x => x && x.festa);
      if (!b) throw new Error('capítulo ' + n + ' sem final com festa');
      Vitoria.mostrar(Vitoria.daCena(b.festa, b));
      document.querySelector('#modal .vt-seguir').click();
    }, cap);
    await page.evaluate(() => { const b = document.querySelector('#modal .vt-seguir'); if (b) b.click(); });
  }
  await page.evaluate(() => { Jogo.torneioAtual = null; Jogo.conferenciaAtual = null; Jogo.eliteAtual = null; Jogo.veteranoAtual = null; });
  await restaurar();
  await tentar('pokébolas', () => { Estado.darItem('Master Ball', 1); Exploracao.tela(); UI.menuBolas(); });

  /* ---------- os titulares da Elite: a pista, cada jeito e cada escolha da visita ---------- */
  const JEITOS = {
    lorelei:{volta:{devolveu_o_filhote:true}, fecha:{capturou_articuno:true}, fecha_traiu:{traiu_articuno:true},
             talvez:{achou_o_filhote:true, prometeu_a_articuno:true}, talvez_sem_saber:{}},
    bruno:{volta:{sugeriu_a_sirene:true, protegeu_o_rapaz:true}, volta_moleque:{pagou_o_rapaz:true}, fecha:{entregou_o_rapaz:true}, talvez:{}},
    agatha:{volta:{acalmou_marowak:true}, volta_olhou:{entendeu_a_cena:true}, raiva:{usou_escudo:true}, raiva_bateu:{bateu_no_marowak:true},
            talvez:{bateu_no_marowak:true, contou_a_verdade_ao_hideo:true}}
  };
  const naPorta = async (id, flags) => { await restaurar(); await page.evaluate(([id, flags]) => {
    const d = Estado.dados, t = TITULARES[id];
    d.capitulo = 20; d.capitulosFechados = (d.capitulosFechados || []).concat([17]);
    Object.assign(d.flags, flags); d.flags[t.pista] = true; d.local = t.local;
    Exploracao.tela();
  }, [id, flags]); };
  for (const [id, jeitos] of Object.entries(JEITOS)){
    /* a pista: o que a cidade mostra andando e o que ela conta conversando */
    await restaurar();
    await tentar(`titular/${id}/pista`, x => {
      const d = Estado.dados, t = TITULARES[x];
      d.capitulo = 20; d.local = t.local;
      const desc = DESCOBERTAS[t.local].find(a => a.ef && a.ef.flag === t.pista);
      const conv = CONVERSAS[t.local].find(c => c.ef && c.ef.flag === t.pista);
      if (!desc || !conv) throw new Error('sem pista de ' + x + ' na cidade');
      if (!desc.cond(d) || !conv.cond(d)) throw new Error('pista de ' + x + ' fechada depois do 17');
      Exploracao.tela(desc.texto.concat(conv.texto).map(l => ({tipo:'info', texto:l})));
    }, id);
    for (const [j, flags] of Object.entries(jeitos)){
      await naPorta(id, flags);
      await tentar(`titular/${id}/${j}`, x => Exploracao.fazer('tit_' + x), id);
      const escolhas = await page.evaluate(x => (Eventos.porId('tit_' + x).escolhas || [])
        .map((o, i) => { try { return !o.cond || o.cond(Estado.dados) ? [i, !!o.teste] : null; } catch(e){ return null; } })
        .filter(Boolean), id);
      for (const [i, teste] of escolhas) for (const passa of (teste ? [true, false] : [true])){
        await naPorta(id, flags);
        await tentar(`titular/${id}/${j}/${i}${passa ? '' : '/ruim'}`, ([x, i, passa]) => {
          const orig = Eventos.rolar;
          Eventos.rolar = function(esc){ const r = orig.call(this, esc); if (r) r.passou = passa; return r; };
          try { Exploracao.fazer('tit_' + x); Jogo.resolverEvento('tit_' + x, i); } finally { Eventos.rolar = orig; }
        }, [id, i, passa]);
      }
    }
  }
  /* a Liga com os três de volta, com dois, e a Conselheira contando quem falta */
  for (const quem of [['lorelei', 'bruno', 'agatha'], ['bruno']]){
    await restaurar();
    await tentar('liga/titulares/' + quem.join('+'), q => {
      const d = Estado.dados;
      d.insignias = GINASIOS.map(g => g.insignia || g.id); d.flags.sabe_da_elite = true; d.local = 'planalto';
      q.forEach(id => { d.flags['titular_' + id] = 'voltou'; });
      UI.telaLiga();
    }, quem);
  }

  /* ---------- a creche da Rota 5: deixar, o ovo, buscar e o ovo chocando ---------- */
  for (const [rot, nacional, dexA, dexB] of [['par', false, 25, 26], ['ditto', false, 132, 81], ['bebê de Johto', true, 25, 25]]){
    await restaurar();
    await tentar(`creche/${rot}/deixar`, ([nac, x, y]) => {
      const d = Estado.dados; d.local = LUGAR_DA_CRECHE; d.flags.dex_nacional = nac;
      const a = criarPokemon(x, 20), b = criarPokemon(y, 20);
      a.genero = x === 132 ? null : 'm'; b.genero = y === 81 ? null : 'f';
      d.time = d.time.slice(0, 4).concat([a, b]);
      Exploracao.tela(); Creche.tela(); Creche.deixar(a.uid); Creche.tela(); Creche.deixar(b.uid); Creche.tela();
      if (!Creche.par(d.creche.pk[0], d.creche.pk[1])) throw new Error('a creche não viu o par');
      /* com a Pokédex Nacional, a primeira visita entrega o ovo sem dono (o Togepi) */
      if (nac !== d.ovos.some(o => o.dex === OVO_GUARDADO)) throw new Error('o ovo sem dono ' + (nac ? 'não veio' : 'veio sem a Pokédex Nacional'));
    }, [nacional, dexA, dexB]);
    /* o ovo sem esperar o dado: a senhora entrega, e a mochila mostra quanto falta */
    await tentar(`creche/${rot}/o ovo`, () => {
      const d = Estado.dados, c = d.creche, antes = Estado.contaItem(NOME_DO_OVO);
      c.ovo = {dex:Creche.especieDoOvo(c.pk[0], c.pk[1])};
      Creche.tela();
      if (Estado.contaItem(NOME_DO_OVO) !== antes + 1) throw new Error('o ovo não foi pra mochila');
    });
    await tentar(`creche/${rot}/ficha do ovo`, () => { UI._mochSel = {n:NOME_DO_OVO, quebrado:false}; UI.modalItens(null, 'chave'); });
    await tentar(`creche/${rot}/buscar`, () => {
      UI.fecharModal && UI.fecharModal(true);
      Estado.j.dinheiro = 50;                       /* sem o bastante: eles ficam com o que tem */
      Creche.tela(); Creche.buscar(0); Creche.tela(); Creche.buscar(0); Creche.tela();
    });
    await tentar(`creche/${rot}/nasceu`, () => {
      const d = Estado.dados, antes = d.time.length + d.pc.length, ovos = d.ovos.length;
      UI.fecharModal && UI.fecharModal(true);
      Relogio.avancar(HORAS_DO_OVO + 1); Exploracao.tela();
      if (d.time.length + d.pc.length !== antes + ovos || Estado.contaItem(NOME_DO_OVO)) throw new Error('o ovo não chocou');
    });
  }

  /* ---------- as Ilhas Sevii (sevii.js, sevii-torneio.js) ----------
     O pós-jogo: depois do fim, com o título de Campeão. Cada fase (os
     capítulos das ilhas fechados) abre uma balsa; entre um capítulo e
     outro a ilha do meio tem uma pista; depois do arco, a arena aos
     domingos, a pousada e a Noa no cais. O mapa tem a outra página. */
  /* o estado das ilhas, montado dentro da página (os testes rodam lá) */
  await page.evaluate(() => {
    window.nasIlhas = (fase, local) => {
      const d = Estado.dados;
      d.depoisDoFim = d.depoisDoFim || {final:'teste'};
      d.flags.campeao_de_kanto = true; d.flags.dex_nacional = true; d.flags.johto_liberado = true;
      d.flags.sv_passagem = true; d.flags.sv_chegou = fase >= 2;
      d.capitulosFechados = (d.capitulosFechados || []).filter(n => !SEVII_CAPS.includes(n)).concat(SEVII_CAPS.slice(0, fase));
      d.capitulo = fase ? SEVII_CAPS[fase - 1] : 28; d.modo = 'mundo';
      d.local = local; Mundo.marcarVisitado(local);
    };
  });
  /* quem parou de competir no final não ganha a passagem; com a
     licença suspensa, só depois que ela volta; quem já começou o arco
     segue nele */
  await restaurar();
  await tentar('ilhas/final sem Liga', () => {
    nasIlhas(0, 'pallet');
    const d = Estado.dados;
    d.depoisDoFim = {final:'ficou_em_casa', s:'em_casa', semLiga:'O cartão de treinador ficou na caixa de sapato.', fecha:{}, desde:d.relogio.dia};
    if (Sevii.proximo(d) !== null) throw new Error('quem parou de competir no final ganhou o chamado das ilhas');
    d.depoisDoFim = {final:'teste', s:'livre', fecha:{}, desde:d.relogio.dia, licencaVolta:d.relogio.dia + 30};
    if (Sevii.proximo(d) !== null) throw new Error('com a licença suspensa o chamado das ilhas apareceu');
    d.depoisDoFim.licencaVolta = d.relogio.dia;
    if (Sevii.proximo(d) !== SEVII_CAPS[0]) throw new Error('com a licença de volta o chamado das ilhas não apareceu');
    nasIlhas(2, 'ilha_um');
    d.depoisDoFim = {final:'ficou_em_casa', s:'em_casa', semLiga:'O cartão de treinador ficou na caixa de sapato.', fecha:{}, desde:d.relogio.dia};
    if (Sevii.proximo(d) !== SEVII_CAPS[2]) throw new Error('quem já estava no meio do arco ficou preso nele');
  });
  /* o relógio anda com o texto: o Anne sai às cinco da tarde, o 35 é de
     manhã e nunca no dia em que o Anne encostou, cada pergunta leva duas
     horas, o farol é de noite, o armazém na madrugada de quarta pra quinta
     e o livro do Magnus fecha ao meio-dia */
  await restaurar();
  await tentar('ilhas/o relógio dos capítulos', () => {
    nasIlhas(1, 'vermilion');
    const d = Estado.dados, r = d.relogio;
    const ir = (cap, id) => { Historia.capAtual = Historia.capitulo(cap); d.capitulo = cap; d.modo = 'cena'; d.cena = id; Historia.ir(id, true); };
    const texto = (cap, id) => (Historia.capitulo(cap).cenas[id].texto || []).map(t => typeof t === 'function' ? t(d) : t)
      .map(t => typeof t === 'string' ? t : (t && t.diz) || '').join(' ');
    const hora = () => { sincronizarHora(r); return r.hora; };
    const conf = (onde, h, dia) => {
      if (hora() !== h) throw new Error(`${onde}: o relógio está em ${r.hora}h, e o texto diz ${h}h`);
      if (dia != null && Calendario.hoje().semanaIdx !== dia) throw new Error(`${onde}: é ${Calendario.hoje().semana}, e o texto diz ${Calendario.SEMANA[dia]}`);
    };
    r.hora = 9; Estado.darItem('Passagem', 1);
    ir(34, 'c34_o_cais'); ir(34, 'c34_a_prancha'); conf('a prancha do Anne', 17);
    if (!/sol baixo/.test(texto(34, 'c34_o_salao'))) throw new Error('o navio saiu às cinco e o salão não fala do sol baixo');
    ir(34, 'c34_a_noite'); ir(34, 'c34_a_chegada'); conf('a chegada à Ilha Um', 8);
    ir(34, 'c34_o_fim');
    const chegou = Sevii.reg(d).chegouDia;
    if (chegou !== r.dia) throw new Error('o fim do 34 não guardou o dia da chegada');
    ir(35, 'c35_a_manha'); conf('a manhã do 35', 7);
    if (r.dia !== chegou + 1) throw new Error('o 35 começou no dia em que o Anne encostou');
    if (!/Ontem de manhã/.test(texto(35, 'c35_a_manha'))) throw new Error('o Ziggy não diz que a Milotic foi ontem');
    r.dia += 2;
    if (!/Faz três dias/.test(texto(35, 'c35_a_manha'))) throw new Error('três dias depois, o Ziggy ainda diz ontem');
    r.dia -= 2;
    ir(35, 'c35_o_pescador'); ir(35, 'c35_o_sargento'); ir(35, 'c35_a_pousada'); conf('três perguntas no 35', 13);
    ir(35, 'c35_o_fim_do_cais'); conf('o fim do cais', 2);
    ir(35, 'c35_o_fim'); conf('a balsa da manhã', 6);
    d.flags.sv_brody_esperou = true; ir(36, 'c36_o_farol'); conf('o farol com o Brody', 20);
    d.flags.sv_noa_guiou = true; ir(36, 'c36_as_pedras'); conf('as pedras na maré baixa', 23);
    ir(36, 'c36_o_fim'); conf('a manhã da Ilha Três', 7);
    ir(37, 'c37_a_praca'); ir(37, 'c37_a_espera'); conf('a espera do armazém', 23, 2);
    ir(37, 'c37_dentro'); conf('o barco sem luz', 2, 3);
    ir(37, 'c37_o_amanhecer'); conf('o amanhecer da campina', 6);
    r.hora = 20; ir(38, 'c38_a_chegada'); conf('o livro do Magnus', 12);
  });
  /* a carona do Pidgeot: o Blue leva você de Pallet ao cais três de
     Vermilion, duas horas de voo, e o capítulo 2 das ilhas espera ali
     mesmo; quem sai a pé fica em Pallet */
  await restaurar();
  await tentar('ilhas/a carona do Pidgeot', () => {
    const fazer = (opcao) => {
      nasIlhas(0, 'pallet');
      const d = Estado.dados;
      delete d.flags.sv_foi_de_pidgeot;
      Historia.iniciarCapitulo(33); d.modo = 'cena';
      Historia.ir('c33_a_passagem', true); UI.telaCena(Historia.cenaAtual);
      sincronizarHora(d.relogio); const antes = d.relogio.hora + 24 * d.relogio.dia;
      const b = [...document.querySelectorAll('#app .escolha')].find(x => opcao.test(x.innerText));
      if (!b) throw new Error(`a passagem do Blue não tem a opção ${opcao}`);
      b.click();
      sincronizarHora(d.relogio);
      const passou = d.relogio.hora + 24 * d.relogio.dia - antes;
      Jogo.fecharCapitulo();
      return {d, passou};
    };
    let {d, passou} = fazer(/Pidgeot/);
    if (!d.flags.sv_foi_de_pidgeot) throw new Error('a carona não marcou sv_foi_de_pidgeot');
    if (d.local !== 'vermilion') throw new Error(`o Pidgeot deixou você em ${d.local}, não no cais de Vermilion`);
    if (passou !== 2) throw new Error(`o voo levou ${passou} horas, e o texto conta duas`);
    if (!(d.capitulosFechados || []).includes(SEVII_CAPS[0])) throw new Error('o capítulo 1 das ilhas não fechou com a carona');
    if (Sevii.proximo(d) !== SEVII_CAPS[1]) throw new Error('depois da carona o capítulo 2 das ilhas não é o próximo');
    const dest = Historia.proximoDestino && Historia.proximoDestino();
    if (dest && dest.local && dest.local !== 'vermilion') throw new Error(`o capítulo 2 das ilhas espera em ${dest.local}`);
    ({d} = fazer(/porta da frente/));
    if (d.local !== 'pallet') throw new Error(`quem saiu a pé apareceu em ${d.local}`);
    if (d.flags.sv_foi_de_pidgeot) throw new Error('quem saiu a pé ficou com a marca da carona');
  });
  /* a contagem das ilhas é nova e começa do 1: nenhuma tela diz 33 a 38 */
  await restaurar();
  await tentar('ilhas/a contagem do 1', () => {
    nasIlhas(2, 'ilha_um');
    const d = Estado.dados;
    /* o innerText vem com o text-transform da tela (o rótulo em caixa alta) */
    const cru = /\b(cap|capítulo)\s*3[3-8]\b/i;
    const confere = (onde, quer) => {
      const t = document.body.innerText, m = cru.exec(t);
      if (m) throw new Error(`${onde} mostra "${m[0]}"`);
      if (quer && !t.toLowerCase().includes(quer.toLowerCase())) throw new Error(`${onde} não diz "${quer}"`);
    };
    Exploracao.tela(); confere('o chamado do mapa', 'Ilhas Sevii · Capítulo 3');
    d.modo = 'cena'; Historia.iniciarCapitulo(35); UI.telaCena(Historia.cenaAtual);
    confere('a cena do capítulo', 'Ilhas Sevii · Capítulo 3');
    UI.modalMissoes(); confere('as Missões', 'Ilhas Sevii · Capítulo 3');
    const med = document.querySelector('#modal .ms-medalha b');
    if (!med || med.textContent.trim() !== '3') throw new Error(`a medalha das Missões mostra "${med && med.textContent}"`);
    UI.fecharModal(true);
    UI.modalDiario(); confere('o Diário', 'Ilhas · 3'); UI.fecharModal(true);
    UI.modalRota(); confere('a Rota', 'Ilhas · 3'); UI.fecharModal(true);
    if (UI.navCapitulo(35) !== 'capítulo 3 das Ilhas Sevii') throw new Error('o PokéNav diz ' + UI.navCapitulo(35));
    if (UI.capituloDoSave(d, true) !== 'Ilhas Sevii · Capítulo 3') throw new Error('o cartão da jornada diz ' + UI.capituloDoSave(d, true));
    if (capituloCurto(12) !== 'Cap 12' || numeroDoCapitulo(Historia.capitulo(12)) !== 'Capítulo 12') throw new Error('a história de Kanto mudou de conta');
  });
  /* o chamado de cada capítulo no lugar dele, e a balsa de cada fase */
  for (let fase = 0; fase <= 6; fase++){
    await restaurar();
    await tentar(`ilhas/fase ${fase}/chamado`, f => {
      nasIlhas(f, f >= 2 ? 'ilha_um' : 'pallet');
      const prox = Sevii.proximo(Estado.dados);
      if (f < 6 && prox !== SEVII_CAPS[f]) throw new Error(`na fase ${f} o próximo capítulo é ${prox}, e devia ser ${SEVII_CAPS[f]}`);
      if (f === 6 && prox !== null) throw new Error('depois do torneio ainda tem capítulo das ilhas');
      const dest = Historia.proximoDestino();
      if (f < 6 && (!dest || !LOCAIS[dest.local])) throw new Error('o capítulo das ilhas não tem lugar no mapa');
      Estado.dados.local = f < 6 ? dest.local : 'ilha_sete'; Exploracao.tela();
      if (f < 6 && !document.querySelector('#app .escolha.chamado')) throw new Error(`o chamado do capítulo ${SEVII_CAPS[f]} não aparece em ${dest.local}`);
    }, fase);
    await tentar(`ilhas/fase ${fase}/balsa`, f => {
      nasIlhas(f, 'ilha_dois');
      const t3 = travaDaPassagem('ilha_dois', 'ilha_tres');
      if (f < 3 && !t3) throw new Error(`na fase ${f} a balsa já leva pra Ilha Três`);
      if (f >= 3 && t3) throw new Error(`na fase ${f} a balsa da Ilha Três continua fechada: ${textoTrava(t3)}`);
      const v = travaDaPassagem('ilha_um', 'vermilion');
      if (f >= 2 && v) throw new Error('depois da chegada a balsa não volta pra Vermilion');
      Exploracao.tela();
    }, fase);
  }
  /* o mapa: a aba das duas páginas, as ilhas desenhadas, e o voo que não atravessa o mar */
  for (const [rot, local, reg] of [['de Kanto', 'vermilion', 'kanto'], ['das ilhas', 'ilha_tres', 'sevii'], ['de Kanto, a página das ilhas', 'vermilion', 'sevii']]){
    await restaurar();
    await tentar(`ilhas/mapa ${rot}`, ([l, r]) => {
      nasIlhas(6, l);
      Object.keys(LOCAIS).filter(ehSevii).forEach(id => Mundo.marcarVisitado(id));
      Exploracao.mapa('mochila', r);
      const m = document.querySelector('.modal .mapa-kanto');
      if (!m) throw new Error('o mapa não abriu');
      if (document.querySelectorAll('.modal .mapa-aba').length !== 2) throw new Error('o mapa não tem as duas abas, Kanto e Ilhas Sevii');
      const pontos = [...m.querySelectorAll('.mp-no')].map(g => g.dataset.id);
      const sevii = pontos.filter(ehSevii).length;
      if (r === 'sevii' && sevii !== Object.keys(Exploracao.MAPA_SEVII).length) throw new Error(`a página das ilhas mostra ${sevii} lugares das ilhas`);
      if (r === 'kanto' && sevii) throw new Error('a página de Kanto mostra lugar das ilhas');
      if (r === 'kanto' && !/Ilhas Sevii/.test(m.querySelector('svg').innerHTML)) throw new Error('a página de Kanto não mostra a saída pras ilhas');
      for (const id of pontos) Exploracao.mapaInfo(id);
      Exploracao.mapaInfo(r === 'sevii' ? 'ilha_sete' : 'cerulean');
    }, [local, reg]);
  }
  /* o voo atravessa o mar: de Kanto pra vila já pisada das ilhas, de ilha
     em ilha e de volta; pra onde nunca pisou, não */
  await restaurar();
  await tentar('ilhas/voo por cima do mar', () => {
    nasIlhas(6, 'vermilion');
    const t = Estado.dados.time;
    if (!Campo.voar().pode) t[t.length - 1] = criarPokemon(18, 50, {moral:80});
    if (!Campo.voar().pode) throw new Error('o time de teste não voa');
    Estado.dados.visitados = Object.fromEntries(Object.entries(Estado.dados.visitados || {}).filter(([k]) => !ehSevii(k.replace(/^__v_/, ''))));
    Exploracao.voarPara('ilha_cinco');
    if (Mundo.id() !== 'vermilion') throw new Error('voou pra uma ilha onde nunca pisou');
    Mundo.marcarVisitado('ilha_sete'); Mundo.marcarVisitado('ilha_dois');
    Exploracao.mapa('mochila', 'sevii');
    if (!document.querySelector('.modal .mp-no.voo[data-id="ilha_sete"]')) throw new Error('a página das ilhas não marca o voo pra Ilha Sete');
    if (document.querySelector('.modal .mp-no.voo[data-id="ilha_cinco"]')) throw new Error('a página das ilhas marca o voo pra ilha onde nunca pisou');
    Exploracao.mapaInfo('ilha_sete');
    if (!document.querySelector('#mapa-info .voo')) throw new Error('a ficha da Ilha Sete não tem o botão de voar');
    Exploracao.mapaInfo('ilha_cinco');
    if (!/balsa/.test(document.querySelector('#mapa-info').innerText)) throw new Error('a ficha da ilha onde nunca pisou não fala da balsa');
    UI.fecharModal(true);
    Exploracao.voarPara('ilha_sete');
    if (Mundo.id() !== 'ilha_sete') throw new Error('não voou de Kanto pra Ilha Sete');
    Exploracao.voarPara('ilha_dois');
    if (Mundo.id() !== 'ilha_dois') throw new Error('não voou de ilha em ilha');
    Exploracao.mapa('mochila', 'kanto');
    Exploracao.mapaInfo('celadon');
    if (!document.querySelector('#mapa-info .voo')) throw new Error('das ilhas, a ficha de Celadon não tem o botão de voar');
    UI.fecharModal(true);
    Exploracao.voarPara('celadon');
    if (Mundo.id() !== 'celadon') throw new Error('não voou das ilhas pra Kanto');
  });
  /* o voo não desce onde o final fechou, de Kanto ou das ilhas */
  await restaurar();
  await tentar('ilhas/voo pro lugar fechado', () => {
    nasIlhas(6, 'ilha_sete');
    const t = Estado.dados.time;
    if (!Campo.voar().pode) t[t.length - 1] = criarPokemon(18, 50, {moral:80});
    const id = Object.keys(DEPOIS_DO_FIM).find(k => DEPOIS_DO_FIM[k].fecha && DEPOIS_DO_FIM[k].fecha.celadon);
    if (!id) throw new Error('nenhum final fecha Celadon');
    Estado.dados.depoisDoFim = Object.assign({}, Estado.dados.depoisDoFim, {final:id, fecha:Object.assign({}, DEPOIS_DO_FIM[id].fecha)});
    if (!Exploracao.vooFechado('celadon')) throw new Error('o final fecha Celadon e o voo não sabe');
    Exploracao.voarPara('celadon');
    if (Mundo.id() === 'celadon') throw new Error('voou pra Celadon, que o final fechou');
    Exploracao.mapa('mochila', 'kanto'); Exploracao.mapaInfo('celadon');
    if (document.querySelector('#mapa-info .voo')) throw new Error('a ficha de Celadon oferece o voo pro lugar fechado');
  });
  /* a balsa direta: o cais de Vermilion e de cada vila leva a qualquer cais
     aberto; o fechado fica na tela com o motivo, e depois do torneio nada fecha */
  await restaurar();
  await tentar('ilhas/balsa antes da chegada', () => {
    nasIlhas(1, 'vermilion');
    if (afazeresDoLocal().some(a => a.id === 'sevii_balsa')) throw new Error('o cais da balsa aparece antes da travessia do S.S. Anne');
    Exploracao.tela();
  });
  for (const [fase, local] of [[2, 'vermilion'], [2, 'ilha_dois'], [3, 'ilha_um'], [4, 'ilha_tres'], [5, 'ilha_seis'], [6, 'ilha_sete'], [6, 'vermilion']]){
    await restaurar();
    await tentar(`ilhas/balsa do cais/fase ${fase} ${local}`, ([f, l]) => {
      nasIlhas(f, l);
      Exploracao.tela();
      if (!afazeresDoLocal().some(a => a.id === 'sevii_balsa')) throw new Error(`o cais da balsa não aparece em ${l}`);
      if (!document.querySelector('#app .porta[onclick*="sevii_balsa"]')) throw new Error('a porta do cais não está na tela');
      Exploracao.fazer('sevii_balsa');
      const bts = [...document.querySelectorAll('#escolhas .escolha')];
      const abertos = PORTOS_DA_BALSA.filter(id => id !== l && !Sevii.portoFechado(id));
      const fechados = bts.filter(b => b.disabled);
      if (bts.length !== PORTOS_DA_BALSA.length) throw new Error(`o cais mostra ${bts.length} botões, e devia mostrar ${PORTOS_DA_BALSA.length - 1} cais e o de ficar`);
      if (bts.length - fechados.length !== abertos.length + 1) throw new Error(`o cais abre ${bts.length - fechados.length - 1} destinos, e devia abrir ${abertos.length}`);
      if (f >= 6 && fechados.length) throw new Error('depois do torneio ainda tem cais fechado');
      if (f < 5 && !fechados.length) throw new Error(`na fase ${f} a balsa leva pra todo lado`);
      if (fechados.some(b => !b.querySelector('.esc-trava'))) throw new Error('o cais fechado não diz por quê');
      const fechada = PORTOS_DA_BALSA.find(id => id !== l && Sevii.portoFechado(id));
      if (fechada){ Sevii.fazer('balsa_' + fechada); if (Mundo.id() === fechada) throw new Error(`a balsa levou pra ${fechada}, que está fechada`); }
      const destino = abertos[abertos.length - 1];
      const antes = Estado.dados.relogio.dia * 24 + Estado.dados.relogio.hora;
      Sevii.fazer('balsa_' + destino);
      if (Mundo.id() !== destino) throw new Error(`a balsa não levou pra ${destino}`);
      if (Estado.dados.relogio.dia * 24 + Estado.dados.relogio.hora <= antes) throw new Error('a balsa não passou o tempo');
      if (!document.querySelector('#avisos .aviso')) throw new Error('a chegada da balsa não diz nada');
      Sevii.fazer('balsa'); Sevii.fazer('balsa_' + l);
      if (Mundo.id() !== l) throw new Error(`a balsa não voltou pra ${l}`);
    }, [fase, local]);
  }
  /* as pistas do caminho */
  for (const [rot, fase, local, fn] of [['pista da Ilha Quatro', 4, 'ilha_quatro', 'pista_quatro'], ['pista da Ilha Seis', 5, 'ilha_seis', 'pista_seis']])
    for (const variante of [0, 1]){
      await restaurar();
      await tentar(`ilhas/${rot}/${variante}`, ([f, l, x, v]) => {
        nasIlhas(f, l);
        if (v) { Estado.dados.flags.sv_conheceu_gideon = true; Estado.dados.itens['Ração'] = 2; }
        Exploracao.tela();
        if (!afazeresDoLocal().some(a => a.id === 'sevii_' + x)) throw new Error(`a pista não aparece em ${l}`);
        Exploracao.fazer('sevii_' + x);
        if (x === 'pista_quatro') Sevii.fimPistaQuatro(!!v); else Sevii.fimPistaSeis(!!v);
        if (afazeresDoLocal().some(a => a.id === 'sevii_' + x)) throw new Error('a pista continua aparecendo depois de feita');
      }, [fase, local, fn, variante]);
    }
  /* a pousada: cada um do elenco, nas três conversas */
  await restaurar();
  await tentar('ilhas/pousada', () => {
    nasIlhas(6, 'ilha_sete');
    Exploracao.fazer('sevii_pousada');
    for (let dia = 0; dia < 3; dia++){
      for (const f of Sevii.presentes(Estado.dados)){ Sevii.sentar(f.id); Sevii.pousada(); }
      Estado.dados.relogio.dia++;
    }
    const r = Sevii.reg(Estado.dados);
    if (Sevii.presentes(Estado.dados).some(f => r.conversas[f.id] !== 3)) throw new Error('alguém do elenco não chegou na terceira conversa');
  });
  for (const id of await page.evaluate(() => ELENCO_SEVII.filter(f => f.id !== 'magnus').map(f => f.id)))
    for (const n of [1, 2, 3]){
      await restaurar();
      await tentar(`ilhas/pousada/${id}/${n}`, ([x, k]) => {
        nasIlhas(6, 'ilha_sete');
        Estado.dados.flags.sv_noa_rival = true; Estado.dados.flags.sv_noa_ajudou = true;
        const r = Sevii.reg(Estado.dados); r.conversas[x] = k - 1;
        Sevii.sentar(x);
      }, [id, n]);
    }
  /* a arena: fechada fora do domingo, a inscrição no domingo, cada rodada e quem caiu */
  await restaurar();
  await tentar('ilhas/arena fora do domingo', () => {
    nasIlhas(6, 'ilha_sete');
    while (Calendario.hoje().semanaIdx === DIA_DA_COPA) Estado.dados.relogio.dia++;
    Estado.dados.relogio.hora = 10;
    const f = CopaSevii.fechada();
    if (!f || !/domingo/.test(f)) throw new Error('a arena abre fora do domingo: ' + f);
    Exploracao.tela(); Exploracao.fazer('sevii_arena');
  });
  await restaurar();
  await tentar('ilhas/arena no domingo', () => {
    nasIlhas(6, 'ilha_sete');
    while (Calendario.hoje().semanaIdx !== DIA_DA_COPA) Estado.dados.relogio.dia++;
    Estado.dados.relogio.hora = 9; Estado.j.dinheiro = 50000;
    if (CopaSevii.fechada()) throw new Error('a arena não abre no domingo de manhã: ' + CopaSevii.fechada());
    Exploracao.fazer('sevii_arena'); CopaSevii.iniciar();
    if (Jogo.copaAtual) throw new Error('a inscrição abriu a chave sem a folha');
    if (!document.querySelector('#copa-lista #copa-inscrever')) throw new Error('a inscrição não mostra a folha dos oito');
    CopaSevii.confirmarInscricao();
    if (!Jogo.copaAtual) throw new Error('a folha entregue não abriu a chave');
    if (Jogo.copaAtual.inscritos.length !== VAGAS_TORNEIO) throw new Error('a chave das ilhas não tem dezesseis vagas');
    CopaSevii.desistir();
    if (Jogo.copaAtual || Estado.dados.copaAberta) throw new Error('desistiu e a chave ficou no save');
  });
  /* a folha dos oito: seis na arena e dois no banco, uma troca por luta,
     a cura da folha inteira, o nível pelo mais forte dela e, no fim, cada
     um de volta pro lugar */
  await restaurar();
  await tentar('ilhas/a folha dos oito', () => {
    nasIlhas(6, 'ilha_sete');
    const d = Estado.dados;
    while (Calendario.hoje().semanaIdx !== DIA_DA_COPA) d.relogio.dia++;
    d.relogio.hora = 9; Estado.j.dinheiro = 50000;
    while ((d.pc || []).length < 3) d.pc.push(criarPokemon(25, 30 + d.pc.length));
    const antes = {cinto:d.time.map(p => p.uid), pc:d.pc.map(p => p.uid)};
    CopaSevii.iniciar();
    const sug = CopaSevii._montar.sel.slice();
    if (sug.length !== INSCRITOS_NA_COPA) throw new Error(`a folha sugere ${sug.length}, e cabem ${INSCRITOS_NA_COPA}`);
    if (sug.slice(0, d.time.length).join() !== antes.cinto.slice(0, TIME_NA_COPA).join()) throw new Error('a folha não começa pelo cinto');
    /* tirar e pôr de volta: o último vai pro fim da fila */
    const u = sug[1]; CopaSevii.alternarInscrito(u);
    if (CopaSevii._montar.sel.includes(u)) throw new Error('o toque não tirou da folha');
    CopaSevii.alternarInscrito(u);
    if (CopaSevii._montar.sel[CopaSevii._montar.sel.length - 1] !== u) throw new Error('quem volta pra folha não vai pro fim');
    /* o mais forte da folha manda no nível, mesmo no banco */
    const forte = d.pc.find(p => CopaSevii._montar.sel.slice(TIME_NA_COPA).includes(p.uid)) || d.pc[0];
    forte.nivel = 95;
    CopaSevii.confirmarInscricao();
    const c = Jogo.copaAtual;
    if (!c || c.time.length !== TIME_NA_COPA || c.reservas.length !== INSCRITOS_NA_COPA - TIME_NA_COPA) throw new Error('a chave não guardou os seis e o banco');
    if (d.time.map(p => p.uid).join() !== c.time.join()) throw new Error('o cinto não é o dos seis da folha');
    if (!c.reservas.every(r => d.pc.some(p => p.uid === r))) throw new Error('o banco não espera no PC');
    if (forteDaCopa() !== 95) throw new Error(`o nível olha ${forteDaCopa()}, e o mais forte da folha é 95`);
    if (c.adv.time.length !== TIME_NA_COPA && !Sevii.semDoDono(c.adv.id).length) throw new Error(`quem está do outro lado traz ${c.adv.time.length}, e a luta é seis contra seis`);
    CopaSevii.tela();
    if (!document.querySelector('#app .copa-time')) throw new Error('o chaveamento não mostra o seu time e o banco');
    /* a troca: um do banco entra no lugar de um dos seis, uma vez */
    CopaSevii.trocar();
    if (!document.querySelector('#copa-troca')) throw new Error('a troca não abre');
    const entra = c.reservas[0], sai = c.time[2];
    CopaSevii.escolherTroca('entra', entra); CopaSevii.escolherTroca('sai', sai);
    if (document.querySelector('#copa-trocar').disabled) throw new Error('com quem entra e quem sai escolhidos, a troca continua apagada');
    CopaSevii.confirmarTroca();
    if (c.time[2] !== entra || !c.reservas.includes(sai)) throw new Error('a troca não trocou');
    if (d.time.map(p => p.uid).join() !== c.time.join()) throw new Error('o cinto não acompanhou a troca');
    if (CopaSevii.podeTrocar(c)) throw new Error('deu pra trocar duas vezes na mesma luta');
    CopaSevii.desfazerTroca();
    if (c.time[2] !== sai || c.troca) throw new Error('a troca não se desfez');
    CopaSevii.trocar(); CopaSevii.escolherTroca('entra', entra); CopaSevii.escolherTroca('sai', sai); CopaSevii.confirmarTroca();
    if (c.time[2] !== entra) throw new Error('depois de desfazer, a troca não voltou a valer');
    /* a cura da folha inteira: o banco também */
    const reserva = d.pc.find(p => p.uid === c.reservas[0]);
    reserva.hp = 1; CopaSevii.curar();
    if (reserva.hp !== reserva.hpMax) throw new Error('os vinte minutos não curaram o banco');
    /* ganhou a rodada: na próxima, uma troca de novo */
    Jogo.veteranoAtual = {id:c.adv.id, tipo:'copa'};
    CopaSevii.resultado({resultado:'vitoria'});
    if (!CopaSevii.podeTrocar(Jogo.copaAtual)) throw new Error('na rodada seguinte a troca não voltou');
    /* o fim da tarde: cada um de volta pro lugar */
    CopaSevii.desistir();
    if (d.time.map(p => p.uid).join() !== antes.cinto.join()) throw new Error('o cinto não voltou como era antes da inscrição');
    if (d.pc.map(p => p.uid).sort().join() !== antes.pc.slice().sort().join()) throw new Error('o PC não voltou como era antes da inscrição');
  });
  for (const rodada of [0, 1, 2, 3]) for (const venceu of [true, false]){
    await restaurar();
    await tentar(`ilhas/copa/${rodada}/${venceu ? 'venceu' : 'caiu'}`, ([r, v]) => {
      nasIlhas(6, 'ilha_sete');
      Estado.dados.flags.sv_rec_ovos = true;
      const t = chaveAteARodada(novaChave('sevii'), r);
      Jogo.copaAtual = t; CopaSevii.tela();
      if (document.querySelectorAll('#app .chave16.ilhas').length !== 1) throw new Error('a chave das ilhas não aparece');
      Jogo.veteranoAtual = {id:t.adv.id, tipo:'copa'};
      CopaSevii.resultado({resultado: v ? 'vitoria' : 'derrota'});
      if (!v && Jogo.copaAtual) throw new Error('a chave continua aberta depois da derrota');
      if (v && r === 3 && !Estado.dados.flags.sv_campeao_das_ilhas) throw new Error('venceu a final e não virou campeão das ilhas');
      if (v && r === 3 && !Estado.contaItem('Troféu das Ilhas')) throw new Error('o primeiro título não deu o troféu');
      if (v && r === 3 && !Titulos.ganhos().some(x => x.id === 'ilhas')) throw new Error('venceu a final e o título das ilhas não entrou no cartão');
      if (v && r === 3 && !/Novo título/.test(document.body.innerText)) throw new Error('o título novo não foi avisado');
      /* o ovo do Florian é de quem chega na final: cai a semifinal, ele desce da arquibancada */
      if (v && r === 2 && !(Estado.dados.ovos || []).some(o => o.dex === 133)) throw new Error('chegou na final e o Florian não deu o ovo da linhagem');
      if (v && r === 3 && (Estado.dados.ovos || []).some(o => o.dex === 133)) throw new Error('o Florian deu o ovo no título, e não na chegada à final');
    }, [rodada, venceu]);
  }
  /* a chave da história: a cena entrega a vez, e a chave devolve pra cena */
  for (const venceu of [true, false]){
    await restaurar();
    await tentar(`ilhas/copa da história/${venceu ? 'venceu' : 'caiu'}`, v => {
      nasIlhas(5, 'ilha_sete');
      Estado.dados.modo = 'cena';
      Historia.iniciarCapitulo(38); Historia.ir('c38_a_arena', true); UI.telaCena(Historia.cenaAtual);
      const i = Historia.cenaAtual.escolhas.findIndex(e => e.copa);
      Jogo.escolher(i);
      if (Jogo.copaAtual || !document.querySelector('#copa-lista')) throw new Error('a opção da arena não abriu a folha de inscrição');
      /* voltar da folha devolve pra cena, com a opção ainda lá */
      CopaSevii.voltarDaFolha();
      if (!Historia.cenaAtual.escolhas.some((e, j) => e.copa && Historia.disponivel(e, 'c38_a_arena', j))) throw new Error('voltar da folha apagou a opção da arena');
      Jogo.escolher(i);
      CopaSevii.confirmarInscricao();
      if (!Jogo.copaAtual || !Jogo.copaAtual.historia) throw new Error('a folha entregue não abriu a chave da história');
      const t = Jogo.copaAtual;
      if (v){ for (let k = 0; k < 3; k++) fecharRodada(t, k, true); t.rodada = 3; t.adv = adversarioDaVez(t); }
      Jogo.veteranoAtual = {id:t.adv.id, tipo:'copa'};
      CopaSevii.resultado({resultado: v ? 'vitoria' : 'derrota'});
      if (!Estado.dados.copaVolta) throw new Error('o fim da chave da história não sabe pra que cena voltar');
      CopaSevii.voltarPraHistoria();
      const esperado = v ? 'c38_campeao' : 'c38_caiu';
      if (Estado.dados.cena !== esperado) throw new Error(`a chave voltou pra ${Estado.dados.cena}, e devia ser ${esperado}`);
      Historia.ir('c38_a_arena', false); UI.telaCena(Historia.cenaAtual);
      if (Historia.cenaAtual.escolhas.some((e, j) => e.copa && Historia.disponivel(e, 'c38_a_arena', j))) throw new Error('a arena oferece a chave da história de novo');
    }, venceu);
  }
  /* quem veio de longe vai embora (sevii.js): a semana depois da final,
     o cais no dia do Anne (quem gosta de você deixa o número, quem tem
     alguma coisa contra você sobe sem parar, quem nunca falou com você
     nem olha), o bilhete no balcão pra quem faltou, a agenda de longe
     (sem revanche, sem presente, sem favor, sem notícia de Kanto, e a
     conversa de casa), o domingo com quem atravessa de Kanto, o ovo do
     Florian depois do Anne e o save de antes do carimbo */
  await page.evaluate(() => {
    window.semanaDoAnne = () => {
      nasIlhas(6, 'ilha_sete');
      const d = Estado.dados;
      Sevii.reg(d).fimDoArco = d.relogio.dia;
      Estado.dados.relogio.hora = 10;
      Estado.marcar('sv_conheceu_soren'); Estado.lembrarNPC('Soren', {opiniao:2, memoria:'Ficou do lado dele na amurada do S.S. Anne.'});
      Estado.marcar('sv_conheceu_zev'); Estado.lembrarNPC('Zev', {opiniao:-1, memoria:'Perguntou da Rocket no jantar do S.S. Anne.'});
      Estado.lembrarNPC('Etta', {opiniao:1, memoria:'Perdeu pra você nas Oitavas do Torneio das Ilhas.'});
      if (!Estado.temPokenav()) Estado.ganharPokenav();
    };
  });
  await restaurar();
  await tentar('ilhas/a semana do Anne', () => {
    semanaDoAnne();
    const d = Estado.dados;
    if (Sevii.partiu(d)) throw new Error('o elenco foi embora no dia da final');
    Exploracao.fazer('sevii_pousada');
    if (!/S\.S\. Anne/.test(document.getElementById('app').innerText)) throw new Error('a pousada não diz quando o Anne passa');
    d.local = 'ilha_um';
    if (Sevii.afazeres('ilha_um').some(a => a.id === 'sevii_despedida')) throw new Error('o cais do Anne antes do dia');
    d.relogio.dia += ESTADIA_DO_ELENCO;
    if (Sevii.partiu(d)) throw new Error('o elenco foi embora antes do Anne');
    Exploracao.tela();
    if (!afazeresDoLocal().some(a => a.id === 'sevii_despedida')) throw new Error('sem o cais do Anne no dia da partida');
  });
  await tentar('ilhas/o cais do Anne', () => {
    const d = Estado.dados;
    Exploracao.fazer('sevii_despedida');
    const t = document.getElementById('app').innerText;
    if (!/Salamence/.test(t)) throw new Error('o Soren não se despediu');
    if (!/Zev sobe a prancha/.test(t)) throw new Error('o Zev não subiu sem parar');
    if (!/Os outros embarcam/.test(t)) throw new Error('quem nunca falou com você não aparece');
    if (!Estado.temNumero('ilhas_soren') || !Estado.temNumero('ilhas_etta')) throw new Error('quem gosta de você não deixou o número');
    if (Estado.temNumero('ilhas_zev') || Estado.temNumero('ilhas_rhys')) throw new Error('deixou o número quem não devia');
    if (!Sevii.partiu(d)) throw new Error('o Anne saiu e o elenco ficou');
    d.local = 'ilha_sete'; Exploracao.tela();
    const ids = afazeresDoLocal().map(a => a.id);
    if (ids.includes('sevii_pousada') || ids.includes('sevii_bilhete')) throw new Error('a pousada continua com o elenco depois do Anne');
    if (Sevii.presentes(d).some(f => f.regiao !== 'Ilhas Sevii')) throw new Error('quem foi embora ainda senta na varanda');
    const k = Sevii.conhecidos(d);
    if (k.length !== 3 || !k.find(x => x.id === 'zev' && x.laco === 'atrito') || !k.find(x => x.id === 'etta' && x.voceVenceu === 1)) throw new Error('quem te conhece saiu errado: ' + JSON.stringify(k));
  });
  await restaurar();
  await tentar('ilhas/o bilhete no balcão', () => {
    semanaDoAnne();
    const d = Estado.dados;
    d.relogio.dia += ESTADIA_DO_ELENCO + 1;
    if (!Sevii.partiu(d)) throw new Error('o Anne não saiu sem você');
    Exploracao.tela();
    if (!afazeresDoLocal().some(a => a.id === 'sevii_bilhete')) throw new Error('sem o bilhete no balcão pra quem faltou');
    Exploracao.fazer('sevii_bilhete');
    if (!/Salamence/.test(document.getElementById('app').innerText)) throw new Error('o bilhete não tem a linha do Soren');
    if (!Estado.temNumero('ilhas_soren') || Estado.temNumero('ilhas_zev')) throw new Error('o bilhete gravou o número errado');
    Exploracao.tela();
    if (afazeresDoLocal().some(a => a.id === 'sevii_bilhete')) throw new Error('o bilhete ficou no balcão depois de entregue');
  });
  /* a agenda de longe: revanche apagada com o motivo, conversa, ligação à toa com cada resposta */
  await tentar('ilhas/agenda de longe', () => {
    const c = contatoPorId('ilhas_soren');
    UI.modalNav('ilhas_soren');
    const rev = [...document.querySelectorAll('#modal .nav-acao')].find(b => /revanche/i.test(b.innerText));
    if (!rev || !rev.disabled || !/Blackthorn/.test(rev.innerText)) throw new Error('a revanche de quem foi embora não está apagada com o motivo');
    if (Recados.podeMandarPresente(c) || Recados.separarPresente(c)) throw new Error('quem está longe separou presente');
    if (Pedidos.podePedir(c)) throw new Error('quem está longe pede favor');
    Estado.dados.cemiterio = (Estado.dados.cemiterio || []).concat([Object.assign(criarPokemon(19, 10), {morto:true})]);
    if (Recados.eventoPara(c)) throw new Error('quem está longe ficou sabendo de notícia de Kanto');
    UI.fecharModal(true);
  });
  for (const t of ['longe_casa', 'longe_ilhas', 'o_time', 'onde', 'rumo']) for (const i of [0, 1, 2, -1]){
    await tentar(`ilhas/longe/${t}/${i < 0 ? 'não atendeu' : i}`, ([x, i0]) => {
      Recados.atual = null;
      UI.telaChamada(Recados.montarLigacao(contatoPorId('ilhas_soren'), x));
      const ch = Recados.atual;
      if (!ch || ch.topico !== x) throw new Error('o assunto não serve pra quem está longe: ' + (ch && ch.topico));
      if (i0 < 0) Jogo.recusarChamada(ch.id); else Jogo.responderChamada(ch.id, i0);
    }, [t, i]);
  }
  await tentar('ilhas/longe/só os assuntos de longe', () => {
    const ids = Recados.topicosDe(contatoPorId('ilhas_soren')).map(t => t.id);
    if (ids.some(id => !['longe_casa', 'longe_ilhas', 'o_time', 'onde', 'rumo'].includes(id))) throw new Error('assunto de perto pra quem está longe: ' + ids.join(', '));
    if (Recados.topicosDe(contatoPorId('casa')).some(t => t.longe)) throw new Error('assunto de longe pra quem está perto');
  });
  await tentar('ilhas/longe/retornar e conversar', () => {
    const d = Estado.dados;
    UI.fecharModal(true); Recados.atual = null;
    Recados.doContato('ilhas_soren').falouDia = null;
    delete Recados.reg().perdidas['ilhas_soren'];
    Recados.recusar(Recados.montarLigacao(contatoPorId('ilhas_soren'), 'longe_casa').id);
    if (!Recados.temPerdida('ilhas_soren')) throw new Error('a chamada de longe não ficou perdida');
    if (!Recados.retornar('ilhas_soren')) throw new Error('não deu pra retornar a ligação de longe');
    Jogo.responderChamada(Recados.atual.id, 0);
    UI.fecharModal(true);
    d.relogio.dia++; Relogio.ate(10);
    UI.modalNav('ilhas_soren');
    const b = document.querySelector('#modal .nav-acao.conversar');
    if (!b || b.disabled) throw new Error('sem "Só conversar" com quem está longe');
    b.click();
    if (!Recados.atual) throw new Error('a ligação de longe não abriu');
    Jogo.responderChamada(Recados.atual.id, 1);
  });
  /* o domingo depois do Anne: Magnus, a Noa se estiver livre e quem atravessa de Kanto */
  for (const rodada of [0, 1, 2, 3]) for (const venceu of [true, false]){
    await restaurar();
    await tentar(`ilhas/copa depois do Anne/${rodada}/${venceu ? 'venceu' : 'caiu'}`, ([r, v]) => {
      semanaDoAnne();
      const d = Estado.dados;
      d.relogio.dia += ESTADIA_DO_ELENCO + 1;
      d.flags.sv_rec_ovos = true; Estado.marcar('sv_conheceu_florian');
      const t = chaveAteARodada(novaChave('sevii'), r);
      if (t.inscritos.length !== VAGAS_TORNEIO) throw new Error('a chave de depois do Anne não tem dezesseis vagas');
      if (t.inscritos.some(x => !x.voce && fichaSevii(x.id) && fichaSevii(x.id).regiao !== 'Ilhas Sevii')) throw new Error('quem foi embora está na chave');
      if (!t.inscritos.some(x => x.id === 'magnus')) throw new Error('o Magnus não está na chave de domingo');
      Jogo.copaAtual = t; CopaSevii.tela();
      if (!quemNaCopa(t.adv.id)) throw new Error('o adversário da vez não tem ficha nem é de Kanto: ' + t.adv.id);
      Jogo.veteranoAtual = {id:t.adv.id, tipo:'copa'};
      CopaSevii.resultado({resultado: v ? 'vitoria' : 'derrota'});
      if (v && r === 2 && !(Estado.dados.ovos || []).some(o => o.dex === 133)) throw new Error('chegou na final e o Florian não deixou o ovo com a pousada');
    }, [rodada, venceu]);
  }
  await restaurar();
  await tentar('ilhas/ovo do Florian pra quem ele não conhece', () => {
    semanaDoAnne();
    const d = Estado.dados;
    d.relogio.dia += ESTADIA_DO_ELENCO + 1;
    d.flags.sv_rec_ovos = true; d.ovos = [];
    const t = chaveAteARodada(novaChave('sevii'), 2);
    Jogo.copaAtual = t; Jogo.veteranoAtual = {id:t.adv.id, tipo:'copa'};
    CopaSevii.resultado({resultado:'vitoria'});
    if ((d.ovos || []).some(o => o.dex === 133)) throw new Error('o Florian deixou ovo pra quem ele nunca viu');
  });
  /* o save de antes do carimbo: o arco fechado ganha a semana a partir de hoje */
  await restaurar();
  await tentar('ilhas/save de antes do carimbo', () => {
    nasIlhas(6, 'ilha_sete');
    const d = Estado.dados;
    delete Sevii.reg(d).fimDoArco;
    Estado.abrir(JSON.stringify(d));
    if (Sevii.fimDoArco(Estado.dados) !== Estado.dados.relogio.dia) throw new Error('o save de antes não ganhou o dia do fim do arco');
    if (Sevii.partiu(Estado.dados)) throw new Error('o elenco foi embora na carga');
  });

  /* a Noa no cais, depois do arco */
  await restaurar();
  await tentar('ilhas/a Noa no cais', () => {
    nasIlhas(6, 'ilha_um');
    Estado.dados.flags.sv_noa_rival = true;
    conquistarRivais();
    registroRival('noa').ultimoDia = Estado.dados.relogio.dia - 8;
    Exploracao.tela();
    if (!afazeresDoLocal().some(a => a.id === 'sevii_noa')) throw new Error('a Noa não aparece no cais');
    Exploracao.fazer('sevii_noa');
  });

  /* ---------- as tarefas da cidade (tarefas.js) ----------
     Cada tarefa do pedido à volta: a oferta na cidade (com o rosto e a
     marca), recusar (some hoje, volta amanhã), aceitar, o passo no
     lugar dele com cada escolha nos dois ramos (o dado forçado), a
     espera da noite, a luta ganhando e perdendo, a volta com o prêmio,
     o número no PokéNav e o caderno do Diário. O mostrar antes e
     depois de ter o Pokémon que a pessoa quer ver. */
  await page.evaluate(() => {
    /* o dado forçado: o mesmo teste, rolado com muito ou nenhum dado, e o grau que se quer */
    window.dadoForcado = grau => {
      const t = Dados.teste.__orig || Dados.teste, c = Dados.testeComTime.__orig || Dados.testeComTime;
      /* chamadas pelo Dados: o teste lê a parada pelo this (paradaDoTreinador) */
      const f = (v, dif, nome) => Object.assign(t.call(Dados, grau === 'fracasso' ? 0 : 30, dif, nome), {grau, texto:grau});
      f.__orig = t;
      const g = (v, dif, nome, eixo) => Object.assign(c.call(Dados, grau === 'fracasso' ? 0 : 30, dif, nome, eixo), {grau, texto:grau});
      g.__orig = c;
      Dados.teste = f; Dados.testeComTime = g;
    };
    window.dadoDeVolta = () => {
      if (Dados.teste.__orig) Dados.teste = Dados.teste.__orig;
      if (Dados.testeComTime.__orig) Dados.testeComTime = Dados.testeComTime.__orig;
    };
    /* a tarefa no ponto de partida: a cidade pisada, a jornada no fim (as das ilhas, no arco) */
    window.prepTarefa = id => {
      dadoDeVolta();
      const t = Tarefas.porId(id), d = Estado.dados;
      if (t.fase != null) nasIlhas(6, t.cidade);
      else { d.capitulo = Math.max(d.capitulo || 0, 20); d.modo = 'mundo'; }
      d.tarefas = {}; d.tarefasTopou = {};
      /* já topou com a pessoa: o primeiro encontro (o sorteio) tem teste próprio */
      Tarefas.reg(d)[id] = {conheceu:d.relogio.dia};
      d.local = t.cidade;
      Mundo.marcarVisitado(t.cidade);
      if (t.passo) Mundo.marcarVisitado(t.passo.onde);
      Relogio.ate(10);
      Jogo.depoisDaEstrada = null; Batalha.ativo = false;
      return t;
    };
    /* termina a luta da tarefa como quiser */
    window.fimDaLuta = res => {
      if (!Batalha.ativo) throw new Error('a luta da tarefa não começou');
      if (!Jogo.depoisDaEstrada) throw new Error('a luta da tarefa não sabe pra onde voltar');
      Batalha.encerrar(res);
      Jogo.finalizarBatalha(Batalha.fim);
    };
    /* faz o passo inteiro, com o dado no sucesso e a luta ganha */
    window.passoInteiro = id => {
      const t = Tarefas.porId(id), d = Estado.dados;
      if (!t.passo) return;
      d.local = t.passo.onde;
      dadoForcado('sucesso');
      try {
        for (let k = 0; k < 12 && !Tarefas.passoFeito(t, d); k++){
          const r = Tarefas.de(id, d);
          if (t.tipo === 'resgate' && r.achou && t.passo.luta){ Tarefas.lutar(id); fimDaLuta('vitoria'); continue; }
          const ops = Tarefas.escolhasDe(t).filter(({e}) => !e.espera && !e.luta);
          if (!ops.length){ Relogio.ate(20); continue; }
          Tarefas.escolher(id, ops[0].i);
        }
      } finally { dadoDeVolta(); }
      if (!Tarefas.passoFeito(t, d)) throw new Error('o passo não terminou com o dado no sucesso');
    };
  });
  for (const id of await page.evaluate(() => TAREFAS.map(t => t.id))){
    await restaurar();
    await tentar(`tarefa/${id}/oferta`, x => {
      const t = prepTarefa(x);
      Exploracao.tela();
      const a = afazeresDoLocal().find(z => z.id === 'tf_' + x);
      if (!a || a.tarefa !== 'nova') throw new Error('a oferta não aparece na cidade');
      if (!document.querySelector('.sec-tarefas')) throw new Error('a tela do lugar não tem a seção Tarefas');
      const b = [...document.querySelectorAll('.escolha.tarefa')].find(z => (z.getAttribute('onclick') || '').includes("'tf_" + x + "'"));
      if (!b || !b.querySelector('.tf-moeda img') || !b.querySelector('.tf-marca[data-marca="nova"]')) throw new Error('a oferta sem o rosto ou sem a marca');
      Exploracao.fazer('tf_' + x);
      if (!document.getElementById('app').innerText.includes(t.quem)) throw new Error('o pedido não mostra quem pede');
    }, id);
    await tentar(`tarefa/${id}/recusar`, x => {
      const d = Estado.dados;
      Tarefas.recusar(x);
      if (Tarefas.afazeres(d.local).some(z => z.id === 'tf_' + x)) throw new Error('recusou e a oferta continua hoje');
      d.relogio.dia++;
      if (!Tarefas.afazeres(d.local).some(z => z.id === 'tf_' + x)) throw new Error('a oferta não voltou no dia seguinte');
      Tarefas.aceitar(x);
      if (!Tarefas.aberta(x)) throw new Error('aceitou e a tarefa não abriu');
      const t = Tarefas.porId(x);
      if (t.entrega && !Estado.contaItem(t.entrega)) throw new Error('a entrega não pôs o item na mochila');
      const esp = Tarefas.afazeres(d.local).find(z => z.id === 'tf_' + x + '__volta');
      if (!Tarefas.pronta(t) && !(esp && esp.tarefa === 'espera' && esp.fechada)) throw new Error('quem espera não fica na tela com o que falta');
    }, id);
    /* cada escolha do passo, nos dois ramos */
    const nEsc = await page.evaluate(x => { const t = Tarefas.porId(x); return t.passo ? t.passo.escolhas.length : 0; }, id);
    for (let i = 0; i < nEsc; i++) for (const grau of ['sucesso', 'fracasso', 'critico']){
      await restaurar();
      await tentar(`tarefa/${id}/passo ${i} ${grau}`, ([x, k, g]) => {
        const t = prepTarefa(x), d = Estado.dados, e = t.passo.escolhas[k];
        Tarefas.aceitar(x);
        d.local = t.passo.onde;
        /* o que a escolha pede: Ração, quem atravessa água, luz, a hora certa */
        Estado.darItem('Ração', 3);
        if (!d.time.some(p => (DEX[p.dex].tipos || []).includes('Água') && porteDe(p.dex) !== 'pequeno')) d.time.push(criarPokemon(131, 40));
        Estado.darItem('Lanterna', 1); Estado.darItem('Pilha', 3);
        const quer = c => { try { return !c || c(d); } catch(err){ return false; } };
        if (!quer(e.cond)) Relogio.ate(ehNoite() ? 10 : 20);
        if (!quer(e.cond)) throw new Error('a escolha não fica disponível nem de dia nem de noite');
        Exploracao.tela();
        if (!afazeresDoLocal().some(z => z.id === 'tf_' + x + '__passo')) throw new Error('o passo não aparece no lugar dele');
        Exploracao.fazer('tf_' + x + '__passo');
        dadoForcado(g);
        try {
          const antes = t.passo.item ? Estado.contaItem(t.passo.item) : 0;
          Tarefas.escolher(x, k);
          if (e.espera != null){ if (!ehNoite()) throw new Error('esperar a noite não levou o relógio até ela'); return; }
          if (e.luta){
            fimDaLuta(g === 'fracasso' ? 'derrota' : 'vitoria');
            const ganhou = Estado.contaItem(t.passo.item) - antes;
            if (g !== 'fracasso' && ganhou !== e.luta.ganha) throw new Error(`a luta ganha deu ${ganhou}, e devia dar ${e.luta.ganha}`);
            if (g === 'fracasso' && ganhou) throw new Error('a luta perdida deu item');
            return;
          }
          const ramo = e.teste ? (g === 'fracasso' ? e.ruim : e.bom) || {} : e;
          if (t.passo.item){
            const quer = (ramo.ganha || 0) + (ramo.ganha && g === 'critico' && e.teste ? 1 : 0);
            if (Estado.contaItem(t.passo.item) - antes !== quer) throw new Error(`juntou ${Estado.contaItem(t.passo.item) - antes}, e devia ser ${quer}`);
          }
          if (ramo.achou && !Tarefas.de(x).achou) throw new Error('achou e não marcou');
        } finally { dadoDeVolta(); }
      }, [id, i, grau]);
    }
    /* a luta do resgate: perder faz ele sumir de novo, ganhar resgata */
    if (await page.evaluate(x => !!(Tarefas.porId(x).passo || {}).luta, id)){
      for (const res of ['derrota', 'fuga', 'vitoria', 'captura']){
        await restaurar();
        await tentar(`tarefa/${id}/luta ${res}`, ([x, r]) => {
          const t = prepTarefa(x), d = Estado.dados;
          Tarefas.aceitar(x);
          d.local = t.passo.onde;
          Tarefas.de(x).achou = true;
          Tarefas.passo(x);
          if (!/Encarar/.test(document.getElementById('app').innerText)) throw new Error('achou e a luta não aparece');
          Tarefas.lutar(x);
          fimDaLuta(r);
          const ok = r === 'vitoria' || r === 'captura';
          if (ok !== !!Tarefas.de(x).resgatou) throw new Error(`a luta ${r} deixou o resgate ${Tarefas.de(x).resgatou ? 'feito' : 'por fazer'}`);
          if (!ok && Tarefas.de(x).achou) throw new Error('perdeu e ele continua achado');
        }, [id, res]);
      }
    }
    /* do começo ao fim, e a volta */
    await restaurar();
    await tentar(`tarefa/${id}/volta`, x => {
      const t = prepTarefa(x), d = Estado.dados;
      Tarefas.aceitar(x);
      Estado.darItem('Ração', 3);
      passoInteiro(x);
      if (t.tipo === 'entrega' && Estado.contaItem(t.entrega)) throw new Error('entregou e o item ficou na mochila');
      if (t.tipo === 'mostrar'){
        d.local = t.cidade;
        /* o cinto sem ninguém que sirva: o mostrar não pode ficar pronto antes */
        d.time = d.time.filter(p => !Tarefas.serve(p, t.mostra)).slice(0, 5);
        if (!d.time.length) d.time.push(criarPokemon(19, 30));
        if (Tarefas.pronta(t)) throw new Error('o mostrar ficou pronto sem o Pokémon que ela quer ver');
        Exploracao.tela();
        const b = [...document.querySelectorAll('.escolha.tarefa')].find(z => z.disabled);
        if (!b || !b.querySelector('.esc-trava')) throw new Error('quem espera o Pokémon não fica apagado com o que falta');
        const m = t.mostra, novo = criarPokemon(m.tipo ? {Gelo:131, Fantasma:92, Lutador:66}[m.tipo] : m.fossil ? 138 : m.evoluido ? 17 : 25, 40);
        if (m.contente) novo.moral = MORAL_DE_QUEM_GOSTA + 5;
        if (!Tarefas.serve(novo, m)) throw new Error('o Pokémon do teste não serve pro mostrar');
        d.time.push(novo);
        window.__mostrado = {uid:novo.uid, moral:novo.moral || 50};
      } else window.__mostrado = null;
      d.local = t.cidade;
      Exploracao.tela();
      const a = afazeresDoLocal().find(z => z.id === 'tf_' + x + '__volta');
      if (!a || a.tarefa !== 'pronta') throw new Error('a volta não aparece pronta na cidade');
      const din = Estado.j.dinheiro, rep = JSON.stringify(d.reputacao);
      Exploracao.fazer('tf_' + x + '__volta');
      if (!Tarefas.feita(x)) throw new Error('entregou e a tarefa não fechou');
      if (!document.querySelector('.tf-selo')) throw new Error('sem o selo de tarefa cumprida');
      const pr = t.volta.premio || {};
      if (pr.dinheiro && Estado.j.dinheiro !== din + pr.dinheiro) throw new Error('o dinheiro do prêmio não chegou');
      for (const [n, q] of Object.entries(pr.itens || {})) if (Estado.contaItem(n) < q) throw new Error(`o prêmio não deu ${n}`);
      if (t.tipo === 'coleta' && Estado.contaItem(t.passo.item)) throw new Error('a coleta ficou na mochila depois de entregue');
      if (window.__mostrado){
        const p = d.time.find(q => q.uid === __mostrado.uid);
        if (!p || p.moral !== Math.min(100, __mostrado.moral + MORAL_DO_MOSTRAR)) throw new Error('quem foi mostrado não saiu contente');
      }
      if (((d.npcs[t.quem] || {}).opiniao || 0) < OPINIAO_DA_TAREFA) throw new Error('quem pediu não passou a gostar de você');
      if (t.contato && !Estado.temNumero('tarefa_' + x)) throw new Error('quem tem telefone não deixou o número');
      if (afazeresDoLocal().some(z => z.id && z.id.startsWith('tf_' + x))) throw new Error('a tarefa cumprida continua na tela');
      UI.modalMissoes();
      if (document.querySelector(`#modal .ms-cartao[data-tipo="tarefa"]`) && [...document.querySelectorAll('#modal .ms-c-tit')].some(z => z.innerText === t.titulo))
        throw new Error('a tarefa cumprida continua nas Missões');
      if (![...document.querySelectorAll('#modal .ms-feita')].some(z => z.title === t.titulo)) throw new Error('as Missões não mostram a tarefa cumprida');
      UI.fecharModal(true);
      if (t.contato){
        UI.modalNav('tarefa_' + x);
        const b = [...document.querySelectorAll('#modal .nav-acao')].find(z => z.innerText.includes(t.contato.rotulo));
        if (!b || b.disabled) throw new Error('a ficha do PokéNav não tem a pergunta do que foi resolvido');
        UI.fecharModal(true);
      }
    }, id);
  }
  /* o primeiro encontro é sorteio: ninguém está na tela antes de você topar
     com a pessoa fazendo alguma coisa no lugar; uma por lugar por dia, e
     de madrugada ninguém. O dado fica ligado só aqui (100%) */
  for (const [lugar, acoes] of [['vermilion', ['andar', 'conversar', 'esperar']], ['rota3', ['vasculhar', 'esperar', 'vasculhar']]]){
    await restaurar();
    await tentar(`tarefa/topar em ${lugar}`, ([aqui, ac]) => {
      const d = Estado.dados;
      d.capitulo = Math.max(d.capitulo || 0, 20); d.modo = 'mundo';
      d.tarefas = {}; d.tarefasTopou = {};
      d.local = aqui; Mundo.marcarVisitado(aqui);
      Relogio.ate(8);
      Jogo.depoisDaEstrada = null; Batalha.ativo = false;
      const daqui = TAREFAS.filter(t => t.cidade === aqui && Tarefas.disponivel(t, d));
      if (!daqui.length) throw new Error('ninguém pede tarefa aqui');
      if (Tarefas.afazeres(aqui).some(z => z.tarefa === 'nova')) throw new Error('quem você não topou já está na tela');
      const conhecidos = () => daqui.filter(t => Tarefas.conheceu(t, d));
      /* sem telefone, treinador nem selvagem no meio: a tela que fica é a do encontro */
      const toq = Jogo.talvezToque, est = Estrada.talvez, sur = Exploracao.surge, ch = Object.assign({}, CHANCE_DE_TOPAR);
      Jogo.talvezToque = () => {}; Estrada.talvez = () => false; Exploracao.surge = () => false;
      Object.keys(CHANCE_DE_TOPAR).forEach(k => CHANCE_DE_TOPAR[k] = 100);
      try {
        Exploracao.fazer(ac[0]);
        if (conhecidos().length !== 1) throw new Error(`${ac[0]} topou com ${conhecidos().length} pessoas`);
        const t = conhecidos()[0];
        const app = document.getElementById('app').innerText;
        if (!app.includes(t.quem) || !document.querySelector('.fala-retrato')) throw new Error('topou e o pedido não abriu com quem pede');
        /* no mesmo dia, no mesmo lugar, ninguém mais */
        Exploracao.fazer(ac[1]);
        if (conhecidos().length !== 1) throw new Error('topou duas vezes no mesmo dia, no mesmo lugar');
        /* recusou: fica conhecida, e amanhã está na tela */
        Tarefas.recusar(t.id);
        if (Tarefas.afazeres(aqui).some(z => z.id === 'tf_' + t.id)) throw new Error('recusou e a oferta continua hoje');
        /* de noite pra madrugada, ninguém: a ação acaba à meia-noite */
        Relogio.ate(20);
        Exploracao.fazer(ac[0]);
        if (Estado.dados.relogio.hora >= 6) throw new Error('a ação da noite não acabou de madrugada');
        if (conhecidos().length !== 1) throw new Error('topou com alguém de madrugada');
        if (!Tarefas.afazeres(aqui).some(z => z.id === 'tf_' + t.id && z.tarefa === 'nova')) throw new Error('quem você topou e recusou não ficou na tela no outro dia');
        /* de dia, outra pessoa, se tiver */
        Relogio.ate(8);
        Exploracao.fazer(ac[2]);
        if (conhecidos().length !== Math.min(2, daqui.length)) throw new Error(`${ac[2]} não topou com ninguém de dia`);
        /* quem é de outro lugar não aparece aqui */
        if (TAREFAS.some(x => x.cidade !== aqui && Tarefas.conheceu(x, d))) throw new Error('topou com alguém de outro lugar');
      } finally { Object.assign(CHANCE_DE_TOPAR, ch); Jogo.talvezToque = toq; Estrada.talvez = est; Exploracao.surge = sur; }
    }, [lugar, acoes]);
  }
  /* procurar e pescar também topam (a Rota 9 e o píer da Rota 12) */
  for (const [lugar, ac] of [['rota9', 'procurar'], ['rota12', 'pescar']]){
    await restaurar();
    await tentar(`tarefa/topar ${ac} em ${lugar}`, ([aqui, acao]) => {
      const d = Estado.dados;
      d.capitulo = Math.max(d.capitulo || 0, 20); d.modo = 'mundo';
      d.tarefas = {}; d.tarefasTopou = {};
      d.local = aqui; Mundo.marcarVisitado(aqui);
      Relogio.ate(8);
      Jogo.depoisDaEstrada = null; Batalha.ativo = false;
      const toq = Jogo.talvezToque, est = Estrada.talvez, ch = Object.assign({}, CHANCE_DE_TOPAR);
      Jogo.talvezToque = () => {}; Estrada.talvez = () => false;
      Object.keys(CHANCE_DE_TOPAR).forEach(k => CHANCE_DE_TOPAR[k] = 100);
      try {
        Exploracao.fazer(acao);
        if (Batalha.ativo) throw new Error(`${acao} abriu luta em vez do encontro`);
        const t = TAREFAS.find(x => x.cidade === aqui && Tarefas.conheceu(x, d));
        if (!t || !document.getElementById('app').innerText.includes(t.quem)) throw new Error(`${acao} não topou com quem pede aqui`);
      } finally { Object.assign(CHANCE_DE_TOPAR, ch); Jogo.talvezToque = toq; Estrada.talvez = est; }
    }, [lugar, ac]);
  }
  /* a tarefa em aberto nas Missões: o lembrete, o passo e quanto falta */
  await restaurar();
  await tentar('tarefa/missões em aberto', () => {
    const t = prepTarefa('tintas_do_emil');
    Tarefas.aceitar('tintas_do_emil');
    Estado.darItem('Frutinha-tinta', 1);
    UI.modalMissoes();
    const c = document.querySelector('#modal .ms-cartao[data-tipo="tarefa"]');
    if (!c) throw new Error('as Missões não mostram a tarefa aberta');
    const txt = c.innerText;
    if (!txt.includes(t.titulo) || !txt.includes(t.lembrete) || !/1 de 3/.test(txt)) throw new Error('o cartão da tarefa não tem o lembrete e quanto falta');
  });

  /* ---------- a aba Missões (missoes.js) ----------
     O capítulo em cada estado (esperando longe, aqui, com a porta
     fechada, em andamento com o fio, depois do fim), cada jeito de
     secundária com o cartão dele, a conta das prontas no botão do alto,
     e os botões: Ver no mapa (o mapa abre no lugar e volta pras
     Missões), PokéNav (a ficha do contato) e Seguir (entra no capítulo). */
  await page.evaluate(() => {
    /* tira toda missão do save, pra cada teste pôr só a dele */
    window.semMissoes = () => {
      const d = Estado.dados;
      Jogo.depoisDaEstrada = null; Batalha.ativo = false;
      d.tarefas = {}; d.depoisDoFim = null; d.modo = 'mundo'; d.cena = null;
      const nav = Estado.nav(); nav.missoes = {};
      const r = Recados.reg(); r.pedido = null; r.presentes = {};
      Object.keys(d.flags).filter(k => /^convite_vt_/.test(k)).forEach(k => { delete d.flags[k]; });
      d.defesa = null; if (d.rede) d.rede.pendente = null;
      delete d.flags.a_pergunta_do_curador; delete d.flags.o_curador_entregou; d.intuicao = {};
      Estado.darItem('Mapa de Kanto', 1);
    };
    /* o próximo capítulo esperando: fecha até o anterior a ele */
    window.capEsperando = n => {
      const d = Estado.dados;
      d.capitulo = n - 1; d.capitulosFechados = Array.from({length:n - 1}, (_, i) => i + 1);
      d.modo = 'mundo'; d.cena = null; d.depoisDoFim = null;
      return Historia.proximoDestino();
    };
    window.cartao = tipo => document.querySelector(`#modal .ms-cartao[data-tipo="${tipo}"]`);
    window.contaNoTopo = () => {
      const b = document.querySelector('.topo-bt[aria-label="Missões"] .topo-conta');
      return b ? +b.textContent : 0;
    };
  });
  /* o quadro "O que você sabe" (sabe.js): nada com um capítulo só, o fio
     com dois, a ordem da jornada, o teto por capítulo, o nome inteiro da
     Colman só depois de alguém dizer, e o texto limpo no Diário */
  await restaurar();
  await tentar('diário/o que você sabe', () => {
    const d = Estado.dados, lixo = /undefined|NaN|null|\{[a-zà-ú|]+\}|<\/?[a-z]/i;
    d.cenasAplicadas = {};
    const marca = (cap, id) => { d.cenasAplicadas[cap + ':' + id] = true; };
    const tem = () => !!document.querySelector('#modal .sabe');
    UI.modalDiario(); if (tem()) throw new Error('o quadro aparece sem pista nenhuma'); UI.fecharModal(true);
    marca(6, 'c6_leu_tudo');
    UI.modalDiario(); if (tem()) throw new Error('o quadro aparece com pista de um capítulo só'); UI.fecharModal(true);
    marca(9, 'c9_quem_e_renno');
    let fios = Sabe.fios(d);
    const colman = fios.find(f => f.id === 'colman');
    if (!colman) throw new Error('o fio da Colman não aparece com o 6 e o 9');
    if (colman.nome !== 'H. Colman') throw new Error('o quadro diz "' + colman.nome + '" antes de alguém dizer o nome inteiro');
    if (fios.some(f => f.id === 'sala704')) throw new Error('o fio da sala 704 aparece com um capítulo só');
    marca(18, 'c18_quem_assina'); marca(18, 'c18_quintela_achou'); marca(29, 'c29_quem_paga'); marca(25.01, 'cl3_a_busca');
    ['c18_ab_a_fila_do_banco', 'c18_direto_na_704', 'c18_vigia_o_predio', 'c18_hemero_o_que_ela_pediu', 'c18_liga_quem_assinou'].forEach(id => marca(18, id));
    fios = Sabe.fios(d);
    if (fios.find(f => f.id === 'colman').nome !== 'Hester Colman') throw new Error('o nome inteiro não aparece depois do 18');
    const sala = fios.find(f => f.id === 'sala704');
    if (!sala) throw new Error('o fio da sala 704 não aparece com o 6, o 18 e o 29');
    const ordem = sala.pistas.map(p => capNaJornada({capitulo:p.cap}));
    if (ordem.some((x, i) => i && x < ordem[i - 1])) throw new Error('as pistas da sala 704 fora da ordem da jornada: ' + ordem.join(' '));
    for (const f of fios){
      const porCap = {};
      f.pistas.forEach(p => { porCap[p.cap] = (porCap[p.cap] || 0) + 1; });
      if (Object.values(porCap).some(n => n > PISTAS_POR_CAPITULO)) throw new Error(`o fio ${f.id} passa de ${PISTAS_POR_CAPITULO} pistas num capítulo`);
    }
    UI.modalDiario();
    const q = document.querySelector('#modal .sabe');
    if (!q) throw new Error('o quadro não aparece no Diário');
    const t = q.innerText;
    if (lixo.test(t)) throw new Error('o quadro tem texto quebrado: ' + t.match(lixo)[0]);
    if (!/Cap 6/.test(t) || !/Lei · III/.test(t)) throw new Error('o quadro não diz o capítulo de cada pista');
    const h3 = [...document.querySelectorAll('#modal h3')].map(h => h.textContent);
    if (h3.indexOf('O que você sabe') !== 1) throw new Error('o quadro não está entre "Onde você está" e "O que aconteceu": ' + h3.join(' | '));
    UI.fecharModal(true);
  });
  /* o respiro (respiro.js): depois do capítulo pesado, uma linha na frente
     da abertura, sem repetir, com a espécie vista; depois do leve, nada */
  await restaurar();
  await tentar('capítulo/o respiro', () => {
    const d = Estado.dados, pesado = CAPITULOS.find(c => /sombrio/i.test(c.tom || '') && !c.caminho && !c.posJogo),
      leve = CAPITULOS.find(c => c.tom && !/sombrio/i.test(c.tom) && !c.caminho && !c.posJogo);
    d.capitulosFechados = [pesado.num]; d.respirosVistos = []; d.flags.tem_pokedex = true;
    const vistos = new Set();
    for (const amb of ['campo', 'floresta', 'cidade', 'agua', 'caverna', 'montanha', 'vulcao', 'cemiterio', 'ruina']){
      const lugar = Object.keys(LOCAIS).find(id => (LOCAIS[id].ambiente || 'campo') === amb && !ehSevii(id));
      if (!lugar) continue;
      d.local = lugar;
      const r = Respiro.talvez(pesado.num + 1);
      if (!r || r.tipo !== 'momento' || !r.texto) throw new Error('sem respiro depois do ' + pesado.num + ' em ' + amb);
      const e = RESPIROS.find(x => x.texto === r.texto);
      if (vistos.has(e.id)) throw new Error('o respiro repetiu: ' + e.id);
      vistos.add(e.id);
      if (d.flags.tem_pokedex && !e.dex.every(x => Estado.pdex().vistos[x])) throw new Error('a espécie do respiro não ficou vista: ' + e.id);
    }
    d.capitulosFechados = [leve.num];
    if (Respiro.talvez(leve.num + 1)) throw new Error('respiro depois de capítulo leve (' + leve.tom + ')');
    d.capitulosFechados = [pesado.num];
    if (Respiro.talvez(SEVII_CAPS[0])) throw new Error('respiro no capítulo das ilhas');
    /* na tela: a abertura do capítulo começa pelo respiro */
    d.capitulosFechados = [pesado.num]; d.respirosVistos = []; d.local = 'viridian';
    const prox = CAPITULOS.find(c => c.num === pesado.num + 1);
    if (Linhas && Linhas.talvez) { const t = Linhas.talvez; Linhas.talvez = () => false; try { Jogo.entrarNoCapitulo(prox.num); } finally { Linhas.talvez = t; } }
    const m = document.querySelector('#app .momento');
    if (!m) throw new Error('a abertura do capítulo não mostra o respiro');
  });
  await restaurar();
  await tentar('missões/capítulo longe', () => {
    semMissoes();
    const dest = capEsperando(7), d = Estado.dados;
    d.local = 'pewter'; Exploracao.tela();
    if (!document.querySelector('.topo-bt[aria-label="Missões"]')) throw new Error('o alto da tela não tem o botão das Missões');
    UI.modalMissoes();
    const h = document.querySelector('#modal .ms-historia.espera');
    if (!h) throw new Error('o capítulo que espera não aparece');
    if (!h.innerText.includes(ANCORAS[7].chamada)) throw new Error('o cartão do capítulo não tem a chamada do lugar');
    if (!h.innerText.includes(LOCAIS[dest.local].nome)) throw new Error('o cartão do capítulo não diz onde ele espera');
    if (h.innerText.includes(Historia.capitulo(7).titulo)) throw new Error('o título do capítulo que espera aparece antes da hora');
    if (!document.querySelector('#modal .ms-nada')) throw new Error('sem secundária, a lista não diz que está vazia');
    /* o mapa abre no lugar e volta pras Missões */
    Missoes.verNoMapa(dest.local);
    if (!document.querySelector(`.mapa-kanto .mp-no.sel[data-id="${dest.local}"]`)) throw new Error('o Ver no mapa não abre no lugar do capítulo');
    const volta = document.querySelector('#modal .volta-missoes .aba-volta');
    if (!volta) throw new Error('o mapa aberto pelas Missões não tem a volta');
    volta.click();
    if (!document.querySelector('#modal.modal-fundo .modal.missoes, .modal.missoes')) throw new Error('a volta do mapa não reabre as Missões');
  });
  await restaurar();
  await tentar('missões/capítulo aqui', () => {
    semMissoes();
    const dest = capEsperando(2), d = Estado.dados;
    d.local = dest.local; Exploracao.tela();
    UI.modalMissoes();
    const b = [...document.querySelectorAll('#modal .ms-historia .btn')].find(z => /Seguir/.test(z.innerText));
    if (!b) throw new Error('o capítulo que espera aqui não tem o Seguir');
    b.click();
    if (d.modo !== 'cena' || d.capitulo !== 2) throw new Error('o Seguir não entra no capítulo');
  });
  await restaurar();
  await tentar('missões/capítulo de porta fechada', () => {
    semMissoes();
    const d = Estado.dados;
    d.insignias = []; capEsperando(10); d.local = 'pewter'; Exploracao.tela();
    UI.modalMissoes();
    const tr = travaDoCapitulo(10);
    if (!tr) throw new Error('o teste não fechou a porta do capítulo 10');
    const h = document.querySelector('#modal .ms-historia.fechada');
    if (!h || !h.innerText.includes(textoTrava(tr))) throw new Error('a porta fechada do capítulo não diz o que falta');
    if ([...h.querySelectorAll('.btn')].some(z => /Seguir/.test(z.innerText))) throw new Error('o capítulo de porta fechada oferece o Seguir');
  });
  await restaurar();
  await tentar('missões/capítulo em andamento', () => {
    semMissoes();
    const d = Estado.dados, F = FIO_DOS_CAPITULOS[4], cap = Historia.capitulo(4);
    d.capitulo = 4; d.capitulosFechados = [1, 2, 3]; d.local = 'pewter';
    Historia.capAtual = cap; d.cena = F.pontas[0].cenas[0];
    d.cenasAplicadas = {};
    F.pontas.slice(0, 2).forEach(p => { d.cenasAplicadas['4:' + p.cenas[0]] = 1; });
    UI.telaCena(Historia.ir(d.cena, false));
    UI.modalMissoes();
    const h = document.querySelector('#modal .ms-historia.andamento');
    if (!h || !h.innerText.includes(cap.titulo)) throw new Error('o capítulo em andamento não mostra o título');
    if (!h.innerText.includes(F.pergunta)) throw new Error('o capítulo em andamento não mostra a pergunta do fio');
    if (h.querySelectorAll('.ms-pontas li').length !== 2) throw new Error('o fio não mostra as duas pontas puxadas');
    if (h.querySelector('.btn')) throw new Error('o capítulo em andamento oferece botão');
  });
  await restaurar();
  await tentar('missões/depois do fim', () => {
    semMissoes();
    const d = Estado.dados;
    d.depoisDoFim = {final:'fim'}; d.flags.campeao = false;
    UI.modalMissoes();
    if (!document.querySelector('#modal .ms-historia.fim') && !document.querySelector('#modal .ms-historia.espera'))
      throw new Error('depois do fim, a história não diz que terminou');
  });
  /* cada jeito de secundária: o cartão, a conta das prontas e o PokéNav */
  const DA_MISSAO = await page.evaluate(() => {
    const comMissao = CONTATOS.find(c => c.missao && c.id === 'casa') || CONTATOS.find(c => c.missao);
    const v = VETERANOS.find(x => x.convite);
    return {missao:comMissao.id, convite:v.id};
  });
  for (const [jeito, pronta] of [['favor', false], ['favor', true], ['missao', false], ['missao', true], ['recado', false],
    ['convite', false], ['defesa', false], ['rede', false], ['intuicao', false], ['tarefa', true]]){
    await restaurar();
    await tentar(`missões/${jeito}${pronta ? ' pronta' : ''}`, ([j, ok, J]) => {
      semMissoes();
      const d = Estado.dados, dia = d.relogio.dia;
      capEsperando(9); d.local = 'vermilion';
      /* a tela do lugar antes da missão: o botão do alto sai de lá, e o
         conferir da tela não mexe no que o teste monta depois */
      Exploracao.tela();
      if (j === 'favor'){
        Recados.reg().pedido = {tipo:'perdido', quem:'casa', esp:'Rattata', dex:19, onde:'rota3', centro:'pewter', dia, ate:dia + 4, pronto:ok};
      } else if (j === 'missao'){
        Estado.registrarNumero(J.missao); Estado.aceitarMissao(J.missao);
        if (ok){ const c = contatoPorId(J.missao); const f = c.missao.objetivo; c.missao.objetivo = () => true; window.__volta = () => { c.missao.objetivo = f; }; }
      } else if (j === 'recado'){
        Recados.reg().presentes.casa = {item:'Potion', qtd:2, onde:'pallet', dia};
      } else if (j === 'convite'){
        d.flags['convite_vt_' + J.convite] = true;
      } else if (j === 'defesa'){
        Cargos.conceder('lider');
        const r = Defesa.reg().lider; Defesa.escolherTipo('Normal'); r.abre = dia;
        const t = Defesa.sortearDaEstrada(r, 3);
        r.desafio = {quem:t.id, estrada:true, nome:nomeDeLuta(t), curto:t.nome, classe:t.classe, f:t.artigo === 'uma', de:'', ins:3,
          fala:'Vim pela insígnia.', fama:0, dia, ate:dia + 1, cap:capNaJornada(d)};
      } else if (j === 'rede'){
        Rede.reg().pendente = {tipo:'servico', id:SERVICOS_DA_REDE[0].id, i:0, ramo:null, avisos:[]};
      } else if (j === 'intuicao'){
        d.flags.a_pergunta_do_curador = true;
        d.insignias = ['Insígnia Pedra', 'Insígnia Cascata', 'Insígnia Trovão', 'Insígnia Arco-Íris'];
        d.intuicao = {entrega:capNaJornada(d)};
      } else if (j === 'tarefa'){
        Tarefas.reg(d).flores_da_mirela = {estado:'aberta', desde:dia};
        Estado.darItem('Flor-de-sino', 3);
      }
      UI.atualizarTopo();
      UI.modalMissoes();
      try {
        const c = cartao(j);
        if (!c) throw new Error(`as Missões não mostram o ${j}`);
        if (ok !== c.classList.contains('pronta')) throw new Error(`o ${j} ${ok ? 'pronto não acende' : 'acende pronto sem estar'}`);
        if (contaNoTopo() !== Missoes.prontas(d)) throw new Error(`o botão do alto conta ${contaNoTopo()} prontas, e são ${Missoes.prontas(d)}`);
        if (ok && !contaNoTopo()) throw new Error('a pronta não aparece na conta do botão do alto');
        const nav = [...c.querySelectorAll('.ms-mini')].find(z => /PokéNav/.test(z.innerText));
        if (['favor', 'missao', 'recado'].includes(j)){
          if (!nav) throw new Error(`o ${j} não tem o botão do PokéNav`);
          nav.click();
          if (!document.querySelector('#modal .modal.nav, .modal.nav')) throw new Error(`o PokéNav do ${j} não abre`);
        }
      } finally { if (window.__volta){ window.__volta(); window.__volta = null; } }
    }, [jeito, pronta, DA_MISSAO]);
  }

  /* ---------- lugares e afazeres ---------- */
  for (const id of await page.evaluate(() => Object.keys(LOCAIS))){
    await restaurar();
    await tentar('lugar/' + id, x => { Estado.dados.local = x; Exploracao.tela(); }, id);
    const afs = await page.evaluate(() => afazeresDoLocal().map(a => a.id).filter(Boolean));
    for (const a of afs){
      await restaurar();
      await tentar(`lugar/${id}/${a}`, ([x, y]) => { Estado.dados.local = x; Exploracao.tela(); Exploracao.fazer(y); }, [id, a]);
      await page.waitForTimeout(250);
      await olhar(`lugar/${id}/${a}`);
    }
  }

  await b.close();
  const fs = require('fs');
  for (const src of rostos){
    if (src.startsWith('data:')) continue;
    if (!fs.existsSync(path.resolve(__dirname, '..', decodeURI(src)))){ onde = 'rostos'; anota('rosto que não existe no disco', src); }
  }
  const lista = [...achados].sort((x, y) => y[1].n - x[1].n);
  if (!lista.length){ console.log('telas: nenhuma janela nem lugar com erro ou texto quebrado.'); process.exit(0); }
  console.log(`ACHADOS (${lista.length}):`);
  for (const [k, a] of lista) console.log(`  ${String(a.n).padStart(3)}  ${k}\n        em: ${[...a.onde].join(', ')}`);
  process.exit(1);
})();
