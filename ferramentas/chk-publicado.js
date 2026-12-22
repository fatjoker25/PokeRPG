/* ============================================================
   O JOGO PUBLICADO, SERVIDO COMO A PUBLICAÇÃO SERVE

   Uma versão do artefato guarda no máximo 512 arquivos, e as GIFs da
   luta vão do lado da página por dois caminhos (ver "A arte é de corpo
   inteiro", no CLAUDE.md): as normais de frente e de costas como
   arquivos, e o resto por fetch (o shiny pela paleta, em cima do
   arquivo normal, e o shiny inteiro e os de Hoenn em pacotes JSON).
   Por file:// o navegador não deixa fazer fetch, então aqui a página
   é servida por HTTP, e o servidor só entrega o que o build manda
   publicar (artefato-arquivos.json): o resto é 404, como lá.

   Confere o shiny pela paleta, o shiny de pacote, o de Hoenn, o normal
   do lado da página, o Smeargle brilhante do tutorial, os bytes de cada
   GIF montada contra a original, que cada pacote é pedido uma vez, que
   nada fora da lista é pedido e que não há erro de JavaScript.

   Uso:  python3 build.py && node ferramentas/chk-publicado.js
   ============================================================ */
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const R = path.resolve(__dirname, '..');
const LISTA = JSON.parse(fs.readFileSync(R + '/artefato-arquivos.json', 'utf8'));
const ESQ = '<!doctype html><html><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
  + '<style>:root{color-scheme:light}body{margin:0;font-family:system-ui,sans-serif;font-size:14px;background:#f7f7f5}'
  + 'img{max-width:100%}[hidden]{display:none!important}</style></head><body>';
const SERVE = {};
for (const x of LISTA) SERVE['/' + x.as] = x.path;
const PAGINA = ESQ + fs.readFileSync(R + '/artefato.html', 'utf8') + '</body></html>';
const TIPOS = {'.gif':'image/gif', '.json':'application/json'};
const pedidos = [], fora = [];
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  pedidos.push(u);
  if (u === '/' || u === '/index.html'){ res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}); res.end(PAGINA); return; }
  /* o ícone da aba é da publicação, não do jogo: o navegador pede sozinho */
  if (u === '/favicon.ico'){ res.writeHead(204); res.end(); return; }
  const f = SERVE[u];
  if (!f){ fora.push(u); res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'Content-Type':TIPOS[path.extname(f)] || 'application/octet-stream'});
  res.end(fs.readFileSync(f));
});
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const espera = ms => new Promise(r => setTimeout(r, ms));
let falhas = 0;
const ok = (cond, msg) => { console.log((cond ? 'OK   ' : 'FALHA') + ' ' + msg); if (!cond) falhas++; };

srv.listen(0, async () => {
  const URL_ = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch({executablePath:'/opt/pw-browsers/chromium', args:['--no-sandbox']}).catch(() => chromium.launch());
  const page = await b.newPage({viewport:{width:1280, height:900}});
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
  await page.goto(URL_);
  await page.waitForTimeout(1500);

  /* 1. a luta: Charizard brilhante (costas de pacote) contra um Sceptile (Hoenn, pacote) */
  const luta = await page.evaluate(async () => {
    Estado.novo({nome:'Ana', genero:'Mulher', cidade:'Viridian', nascimento:{dia:1, mes:1}});
    const d = Estado.dados;
    const zard = criarPokemon(6, 40); zard.shiny = true;
    const pika = criarPokemon(25, 30); pika.shiny = true;
    d.time = [zard, pika]; d.local = 'rota1'; d.flags.tem_pokedex = true;
    Estado.catalogou(254);
    Exploracao.tela();
    const sce = criarPokemon(254, 50);
    Batalha.iniciar(zard, sce, {tipo:'selvagem'}); UI.telaBatalha([]);
    const antes = [...document.querySelectorAll('#arena img.sprite')].map(i => ({depois:i.getAttribute('data-ani-depois'), ani:i.classList.contains('ani')}));
    await new Promise(r => setTimeout(r, 3500));
    const depois = [...document.querySelectorAll('#arena img.sprite')].map(i => ({src:i.getAttribute('src').slice(0, 40), ani:i.classList.contains('ani'),
      w:i.naturalWidth, depois:i.getAttribute('data-ani-depois'), estilo:i.style.width}));
    UI.atualizarArena();
    const redesenho = [...document.querySelectorAll('#arena img.sprite')].map(i => ({src:i.getAttribute('src').slice(0, 5), ani:i.classList.contains('ani')}));
    return {antes, depois, redesenho, sceDex: sce.dex, nomeSce: sce.nome};
  });
  console.log(JSON.stringify(luta));
  ok(luta.antes.length === 2 && luta.antes.every(x => x.depois && !x.ani), 'na primeira vista, as duas esperam a GIF com a arte parada');
  ok(luta.depois.length === 2 && luta.depois.every(x => x.src.startsWith('blob:') && x.ani && x.w > 0 && !x.depois && x.estilo), 'a GIF chega e entra: blob, classe ani, tamanho acertado');
  ok(luta.redesenho.every(x => x.src === 'blob:' && x.ani), 'redesenhada a arena, o <img> já sai com a GIF');

  /* 2. o sumário do Pikachu brilhante: frente pela paleta */
  const sum = await page.evaluate(async () => {
    Batalha.ativo = false;
    UI.sumario(Estado.dados.time[1].uid);
    await new Promise(r => setTimeout(r, 2000));
    const i = document.querySelector('#modal img.sprite');
    return i && {src:i.getAttribute('src').slice(0, 5), ani:i.classList.contains('ani'), w:i.naturalWidth};
  });
  ok(sum && sum.src === 'blob:' && sum.ani && sum.w > 0, 'o sumário do brilhante pela paleta anima: ' + JSON.stringify(sum));

  /* 3. os bytes: cada GIF montada é a original, byte a byte */
  const hashes = await page.evaluate(async () => {
    const out = {};
    for (const [rel, url] of Object.entries(AniDeFora.prontos)){
      const buf = await (await fetch(url)).arrayBuffer();
      const h = await crypto.subtle.digest('SHA-256', buf);
      out[rel] = [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('');
    }
    return out;
  });
  const rels = Object.keys(hashes);
  ok(rels.length >= 3, 'montadas: ' + rels.join(', '));
  for (const rel of rels) ok(hashes[rel] === sha(fs.readFileSync(R + '/' + rel)), 'bytes iguais aos da GIF original: ' + rel);

  /* 4. o tutorial: o Smeargle brilhante (paleta) e o normal do lado da página */
  await page.evaluate(() => UI.fecharModal && UI.fecharModal(true));
  const tut = await page.evaluate(async () => {
    const d = Estado.dados;
    const pidgey = criarPokemon(16, 10), rat = criarPokemon(19, 8);
    d.time = [pidgey]; Estado.catalogou(19);
    Exploracao.tela();
    Batalha.iniciar(pidgey, rat, {tipo:'selvagem'}); UI.telaBatalha([]);
    await new Promise(r => setTimeout(r, 2500));
    const arena = [...document.querySelectorAll('#arena img.sprite')].map(i => ({src:i.getAttribute('src'), ani:i.classList.contains('ani'), w:i.naturalWidth}));
    let pronto = false;
    for (let k = 0; k < 40 && !(pronto = TutorialLuta.menuPronto()); k++) await new Promise(r => setTimeout(r, 200));
    const abriu = TutorialLuta.comecar();
    await new Promise(r => setTimeout(r, 2500));
    if (!abriu) return {arena, guia:null, abriu, pronto, modal: !!document.querySelector('#modal .modal')};
    const g = document.querySelector('.tl-arte img.sprite');
    const balao = document.querySelector('.tl-balao');
    const rg = g && g.getBoundingClientRect(), rb = balao && balao.getBoundingClientRect();
    return {arena, guia: g && {src:g.getAttribute('src').slice(0, 5), ani:g.classList.contains('ani'), w:g.naturalWidth},
      rg: rg && [rg.left, rg.top, rg.right, rg.bottom].map(Math.round), rb: rb && [rb.left, rb.top, rb.right, rb.bottom].map(Math.round)};
  });
  console.log(JSON.stringify(tut));
  ok(tut.arena.length === 2 && tut.arena.every(x => /^sprites_nds\/battle\/(front|back)_ani\/\d+\.gif$/.test(x.src) && x.ani && x.w > 0), 'o normal vem do arquivo do lado da página, animado');
  ok(tut.guia && tut.guia.src === 'blob:' && tut.guia.ani && tut.guia.w > 0, 'o Smeargle brilhante do tutorial anima');
  if (tut.rg && tut.rb){
    const sobre = Math.max(0, Math.min(tut.rg[2], tut.rb[2]) - Math.max(tut.rg[0], tut.rb[0])) * Math.max(0, Math.min(tut.rg[3], tut.rb[3]) - Math.max(tut.rg[1], tut.rb[1]));
    const area = (tut.rg[2] - tut.rg[0]) * (tut.rg[3] - tut.rg[1]);
    ok(sobre < area * .25, `o balão não cobre o Smeargle (${Math.round(sobre)} de ${Math.round(area)} px²)`);
  }
  await page.screenshot({path:path.join(os.tmpdir(), 'pokerpg-publicado-tutorial.png')});

  const pac = pedidos.filter(u => u.startsWith('/pacotes-ani/'));
  ok(pac.length === new Set(pac).size, 'cada pacote é pedido uma vez só: ' + pac.join(', '));
  ok(!fora.length, 'nada pedido fora do que se publica: ' + fora.slice(0, 6).join(', '));
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.slice(0, 4).join(' | ') : ''));
  console.log(falhas ? `${falhas} falha(s)` : 'tudo certo');
  await b.close(); srv.close();
  process.exit(falhas ? 1 : 0);
});
