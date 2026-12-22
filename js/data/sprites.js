/* ============================================================
   SPRITES — Kanto e Johto (1 a 251)

   A convenção de pastas é a do diretório sprites_nds/:

     sprites_nds/party_icons/{id}.png               ícone de equipe e PC
     sprites_nds/battle/front_full/{id}.png         frente: batalha e Pokédex
     sprites_nds/battle/front_full_shiny/{id}.png   frente brilhante
     sprites_nds/battle/back_full/{id}.png          costas: o seu, em combate
     sprites_nds/battle/back_full_shiny/{id}.png    costas brilhante

   Frente e costas são as artes de Black/White, de corpo inteiro. As
   de HeartGold/SoulSilver enquadram de perto e cortam nas bordas —
   Charizard perde a asa, Snorlax perde o pé. Ficam em battle/front/,
   front_shiny/, back/ e back_shiny/, fora de uso.

   O corpo inteiro vem com folga: a arte ocupa 53% do quadro, contra
   62% da antiga de frente e 76% da antiga de costas. Por isso o CSS
   desenha maior — senão o bicho encolhe na tela sem ter encolhido.
   Os números estão medidos, não chutados; ver CLAUDE.md.

   Em movimento são as de Black/White animadas, da PokeAPI
   (sprites/pokemon/versions/generation-v/black-white/animated/):

     sprites_nds/battle/front_ani/{id}.gif          frente animada
     sprites_nds/battle/front_ani_shiny/{id}.gif    frente animada brilhante
     sprites_nds/battle/back_ani/{id}.gif           costas animada
     sprites_nds/battle/back_ani_shiny/{id}.gif     costas animada brilhante

   Essas vêm recortadas no tamanho do bicho (Bulbasaur 37×38, Lugia
   153×94) e com o pé na borda de baixo: todo mundo na mesma escala de
   pixel, como no jogo. `ajustarSpriteAni` desenha cada uma na escala
   que o CSS dá ao quadro de 96 px da arte parada, então o tamanho na
   tela não muda. Sem a GIF (arquivo único, que não as embute por
   peso), a <img> cai sozinha na arte parada.

   Nada aqui é obrigatório: se a pasta não estiver do lado do jogo,
   cada <img> se apaga sozinha e a tela volta a ser a de antes.
   No arquivo único, o build troca cada caminho por um data URI e
   o jogo continua funcionando offline, sem pasta nenhuma.
   ============================================================ */
const SPRITES_BASE = 'sprites_nds/';

const SPRITES_PASTA = {
  icone:        'party_icons/',
  frente:       'battle/front_full/',
  frenteShiny:  'battle/front_full_shiny/',
  costas:       'battle/back_full/',
  costasShiny:  'battle/back_full_shiny/',
  frenteAni:      'battle/front_ani/',
  frenteAniShiny: 'battle/front_ani_shiny/',
  costasAni:      'battle/back_ani/',
  costasAniShiny: 'battle/back_ani_shiny/'
};

/* Preenchido pelo build.py no arquivo único. Vazio no modo pasta. */
const SPRITES_EMBUTIDOS = (typeof SPRITES_DATA !== 'undefined') ? SPRITES_DATA : {};

/* O GIF shiny que é o normal com outra paleta (quase todos) chega do
   build.py só com as tabelas de cor (SPRITES_PALETA: o normal e, pra
   cada tabela, onde ela começa e os bytes dela). Monta-se aqui, na
   primeira vez que alguém pede: os bytes do normal com as tabelas do
   shiny no lugar, que é o arquivo do shiny, byte a byte. */
if (typeof SPRITES_PALETA !== 'undefined'){
  for (const [rel, [normal, tabelas]] of Object.entries(SPRITES_PALETA)){
    let pronto = null;
    Object.defineProperty(SPRITES_EMBUTIDOS, rel, {enumerable:true, configurable:true, get(){
      if (pronto) return pronto;
      const base = SPRITES_EMBUTIDOS[normal];
      if (!base) return undefined;
      try {
        const bin = atob(base.slice(base.indexOf(',') + 1));
        const partes = []; let pos = 0;
        for (const [ini, tab] of tabelas){
          const t = atob(tab);
          partes.push(bin.slice(pos, ini), t); pos = ini + t.length;
        }
        partes.push(bin.slice(pos));
        pronto = 'data:image/gif;base64,' + btoa(partes.join(''));
      } catch (e) { return undefined; }
      return pronto;
    }});
  }
}

/* o arquivo único (e o artefato) trazem as artes dentro; no modo pasta,
   o navegador pede cada uma pelo caminho */
const SPRITES_NO_ARQUIVO = Object.keys(SPRITES_EMBUTIDOS).length > 0;

/* vista: 'icone' | 'frente' | 'costas' */
function caminhoSprite(dexId, vista, shiny){
  const chave = (shiny && vista !== 'icone') ? vista + 'Shiny' : vista;
  const pasta = SPRITES_PASTA[chave] || SPRITES_PASTA.frente;
  const rel = SPRITES_BASE + pasta + dexId + '.png';
  return SPRITES_EMBUTIDOS[rel] || rel;
}

/* A GIF animada de Black/White, ou null quando ela não vai carregar:
   no arquivo único só existe o que foi embutido, e pedir o resto seria
   um erro de rede por Pokémon antes de cair na arte parada. O artefato
   publicado é a exceção (SPRITES_ANI_AO_LADO, do build.py): as GIFs não
   cabem no teto de 16 MB da página e vão do lado dela (AniDeFora). */
function relSpriteAni(dexId, vista, shiny){
  if (vista !== 'frente' && vista !== 'costas') return null;
  return SPRITES_BASE + SPRITES_PASTA[vista + 'Ani' + (shiny ? 'Shiny' : '')] + dexId + '.gif';
}
function caminhoSpriteAni(dexId, vista, shiny){
  const rel = relSpriteAni(dexId, vista, shiny);
  if (!rel) return null;
  if (!SPRITES_NO_ARQUIVO) return rel;
  return SPRITES_EMBUTIDOS[rel] || AniDeFora.caminho(rel);
}

/* ============================================================
   AS GIFS DO LADO DA PÁGINA PUBLICADA

   Uma versão do artefato guarda no máximo 512 arquivos, e as GIFs são
   mais de mil. As normais de frente e de costas dos 251 vão como
   arquivos do lado da página, no caminho da pasta, e carregam como
   qualquer <img>. O resto chega por fetch na primeira vez que aparece:
   o shiny que é o normal com outra paleta monta-se em cima do arquivo
   normal (as tabelas vêm na página, como as do arquivo único), e o
   shiny que difere em outra coisa e os de Hoenn vêm num pacote JSON
   (pacotes-ani/, um base64 por GIF).

   Até a GIF chegar, a arte parada fica no lugar, marcada com
   data-ani-depois, e a GIF entra por cima quando chega: a imagem velha
   fica na tela até a nova estar pronta, e só no load a classe muda, o
   tamanho se acerta e o animador para de respirar por cima. Esse load
   roda antes dos outros (captura): o balão do tutorial, que se
   reposiciona quando o Smeargle carrega, já mede a GIF no tamanho
   dela. Da segunda vez em diante, a GIF já está pronta e o <img> sai
   com ela.
   ============================================================ */
const AniDeFora = {
  spec: (typeof SPRITES_ANI_AO_LADO === 'object' && SPRITES_ANI_AO_LADO) || null,
  prontos: {},     // caminho → blob: da GIF montada
  pedidos: {},     // caminho → Promise do blob (ou null, se não veio)
  pacotes: {},     // arquivo do pacote → Promise do JSON

  /* o arquivo do lado da página, a GIF que já chegou, ou null */
  caminho(rel){
    const s = this.spec;
    if (!s) return null;
    if (this.prontos[rel]) return this.prontos[rel];
    if (s.arquivos.some(p => rel.startsWith(p)) && this.dex(rel) <= s.ate) return rel;
    return null;
  },
  dex(rel){ return parseInt(rel.slice(rel.lastIndexOf('/') + 1), 10) || 0; },
  /* a GIF que ainda vem: pede, e devolve o caminho dela pra marcar o <img> */
  depois(rel){
    const s = this.spec;
    if (!s || !rel || this.prontos[rel]) return null;
    if (!((s.paletas && s.paletas[rel]) || (s.pacotes && s.pacotes[rel]))) return null;
    this.pedir(rel);
    return rel;
  },
  pedir(rel){
    if (this.pedidos[rel]) return this.pedidos[rel];
    const s = this.spec, pal = s.paletas && s.paletas[rel];
    const bytes = pal
      ? fetch(pal[0]).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))).then(buf => {
          const b = new Uint8Array(buf);
          for (const [ini, tab] of pal[1]) b.set(bytesDeBase64(tab), ini);
          return b;
        })
      : this.pacote(s.pacotes[rel]).then(o => o && o[rel] ? bytesDeBase64(o[rel]) : Promise.reject(new Error('fora do pacote')));
    return this.pedidos[rel] = bytes.then(b => {
      const url = URL.createObjectURL(new Blob([b], {type:'image/gif'}));
      this.prontos[rel] = url;
      this.trocar(rel, url);
      return url;
    }, () => null);
  },
  pacote(arq){
    return this.pacotes[arq] || (this.pacotes[arq] =
      fetch(arq).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))));
  },
  /* a arte parada que esperava essa GIF vira a GIF, onde estiver */
  trocar(rel, url){
    for (const img of document.querySelectorAll('img[data-ani-depois]')){
      if (img.getAttribute('data-ani-depois') !== rel) continue;
      img.removeAttribute('data-ani-depois');
      const parado = img.getAttribute('src');
      img.dataset.parado = parado;
      const chegou = () => {
        img.removeEventListener('error', falhou);
        img.classList.add('ani');
        ajustarSpriteAni(img);
        const lut = img.closest('.lutador');
        if (lut && typeof AnimadorSprite !== 'undefined'){
          const lado = lut.classList.contains('aliado') ? 'aliado' : 'inimigo';
          if (AnimadorSprite.estado[lado] === ESTADOS_SPRITE.IDLE) AnimadorSprite.repouso(lado);
        }
      };
      const falhou = () => { img.removeEventListener('load', chegou, true); img.src = parado; };
      img.addEventListener('load', chegou, {once:true, capture:true});
      img.addEventListener('error', falhou, {once:true});
      img.src = url;
    }
  }
};
function bytesDeBase64(s){
  const bin = atob(s), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}

/* O <img> pronto, já sabendo se aquele bicho é brilhante.
   oculto: a espécie ainda não foi catalogada — sai em silhueta.
   estatico: força a arte parada (tela que compara duas artes). */
function imgSprite(p, vista, opcoes){
  if (!p || !p.dex) return '';
  const o = opcoes || {};
  const parado = caminhoSprite(p.dex, vista, p.shiny);
  const ani = o.estatico ? null : caminhoSpriteAni(p.dex, vista, p.shiny);
  /* no artefato, a GIF que ainda vem por fetch: a parada fica até ela chegar */
  const depois = (ani || o.estatico || !SPRITES_NO_ARQUIVO) ? null
    : AniDeFora.depois(relSpriteAni(p.dex, vista, p.shiny));
  const classes = ['sprite', 'sprite-' + vista];
  if (ani) classes.push('ani');
  if (o.oculto) classes.push('silhueta');
  if (p.shiny && !o.oculto) classes.push('sprite-brilho');
  if (o.classe) classes.push(o.classe);
  const alt = o.oculto ? 'Espécie não catalogada' : (p.nome || '');
  /* onerror: sem a GIF, a arte parada; sem a pasta, a imagem some e o
     layout fecha */
  if (ani) return `<img class="${classes.join(' ')}" src="${ani}" data-parado="${parado}" alt="${alt}" loading="lazy"
    onload="ajustarSpriteAni(this)" onerror="spriteParado(this)">`;
  return `<img class="${classes.join(' ')}" src="${parado}"${depois ? ` data-ani-depois="${depois}"` : ''} alt="${alt}" loading="lazy"
    onerror="this.remove()">`;
}

/* A GIF vem no tamanho do bicho, sem a folga do quadro de 96 px da
   arte parada. Escala única: o que o CSS dá ao quadro dividido por 96
   — Bulbasaur sai pequeno e Lugia grande, como no jogo. E o pé, que na
   arte parada fica a 76% do quadro, aqui é a borda de baixo: a margem
   ganha os 24% que sobravam, pra ele pousar na mesma linha (na arena;
   fora dela a arte é centralizada e a margem fica como está). */
function ajustarSpriteAni(img){
  if (!img.classList.contains('ani') || !img.naturalWidth) return;
  img.style.width = img.style.height = img.style.marginBottom = '';
  const cs = getComputedStyle(img);
  const quadro = parseFloat(cs.width) || 96;
  const k = quadro / 96;
  img.dataset.quadro = quadro;
  img.style.width = (img.naturalWidth * k).toFixed(1) + 'px';
  img.style.height = (img.naturalHeight * k).toFixed(1) + 'px';
  /* só na arena o pé importa (é ele que pousa na base); Pokédex, PC e
     sumário centralizam a arte, e lá a margem só a tiraria do meio */
  if (img.closest('.lutador .arte'))
    img.style.marginBottom = ((parseFloat(cs.marginBottom) || 0) + quadro * .24).toFixed(1) + 'px';
}
function spriteParado(img){
  const p = img.dataset.parado;
  if (!p || img.src.endsWith(p) || img.getAttribute('src') === p){ img.remove(); return; }
  img.classList.remove('ani');
  img.style.width = img.style.height = img.style.marginBottom = '';
  img.removeAttribute('onload');
  img.onerror = () => img.remove();
  img.src = p;
  /* sem a GIF o repouso volta a ser o do animador */
  const lut = img.closest && img.closest('.lutador');
  if (lut && typeof AnimadorSprite !== 'undefined')
    AnimadorSprite.repouso(lut.classList.contains('aliado') ? 'aliado' : 'inimigo');
}
/* onde fica o pé, em fração da altura da caixa: a arte parada tem 24%
   de folga embaixo; a GIF termina no pé */
function peDoSprite(img){ return img && img.classList.contains('ani') ? 1 : .76; }

/* Versão por número da Pokédex, para telas que não têm instância */
function imgSpriteDex(dexId, vista, opcoes){
  return imgSprite({dex:dexId, nome:(DEX[dexId]||{}).nome}, vista, opcoes);
}

/* ============================================================
   ITENS — ícone da mochila e bola do arremesso

     sprites_nds/items/{arquivo}.png                ícone de item (30×30)
     sprites_nds/animations/pokeball/{tipo}-ball.png  a bola na arena (24×24)

   O mapa vai do nome que o JOGO usa pro arquivo. Só entra item com
   equivalente exato nos jogos, e item de segurar é sempre um deles,
   com o nome e o ícone dos jogos. Ferramenta que só existe aqui (Machado,
   Picareta, Lanterna, Bandagem…) e o que a história te dá ganham
   desenho em pixel no jeito destes (js/data/icones.js,
   ferramentas/desenhar-itens.py).
   ============================================================ */
const ITENS_PASTA = 'items/';
const ITEM_SPRITE = {
  /* bolas */
  'Poké Ball':'pokeball', 'Great Ball':'greatball',
  /* papel de enredo que é a coisa dos jogos: a Pokébola velha do 13 e a
     pena do Ho-Oh no 16 (a Rainbow Wing de HG/SS) */
  'Poké Ball velha e arranhada':'pokeball', 'Pena Arco-Íris':'rainbow_wing',
  /* o que as tarefas pedem e é a coisa dos jogos: o cogumelo das galerias
     (Tiny Mushroom), a concha do rio (Shoal Shell) e o sal das poças (Shoal Salt) */
  'Cogumelo':'tiny_mushroom', 'Concha':'shoal_shell', 'Sal grosso':'shoal_salt',
  'Ultra Ball':'ultraball', 'Master Ball':'masterball',
  /* cura */
  'Potion':'potion', 'Super Potion':'super_potion', 'Hyper Potion':'hyper_potion',
  'Max Potion':'max_potion', 'Full Restore':'full_restore',
  'Revive':'revive', 'Max Revive':'max_revive', 'Fresh Water':'fresh_water',
  'Ether':'ether', 'Elixir':'elixir',
  /* status */
  'Antidote':'antidote', 'Full Heal':'full_heal',
  /* campo */
  'Repel':'repel', 'Corda':'escape_rope', 'Mapa de Kanto':'town_map',
  'Boneco':'poke_doll',
  /* evolução */
  'Moon Stone':'moon_stone', 'Fire Stone':'fire_stone', 'Water Stone':'water_stone',
  'Thunder Stone':'thunder_stone', 'Leaf Stone':'leaf_stone', 'Sun Stone':'sun_stone',
  /* o cabo: o Linking Cord da pokeemerald-expansion (base de ROM hack),
     o mesmo desenho em 24×24 no meio do quadro de 30 */
  'Link Cable':'link_cable',
  /* fósseis */
  'Fóssil de Hélice':'helix_fossil', 'Fóssil de Domo':'dome_fossil', 'Âmbar Antigo':'old_amber',
  /* segurados: os dos jogos, com o ícone deles */
  'Leftovers':'leftovers', 'Focus Band':'focus_band', 'Soothe Bell':'soothe_bell',
  'Amulet Coin':'amulet_coin', 'Muscle Band':'muscle_band', 'Wise Glasses':'wise_glasses',
  'Quick Claw':'quick_claw', 'Eviolite':'eviolite',
  "King's Rock":'kings_rock', 'Metal Coat':'metal_coat', 'Dragon Scale':'dragon_scale', 'Up-Grade':'up_grade',
  /* o mapa da região: o ícone do Town Map abre o mapa desenhado */
  'Mapa de Kanto':'town_map',
  'PP Up':'pp_up', 'Exp. Share':'exp_share',
  /* aparelhos: os ícones de menu dos jogos (Pokédex e Cartão de
     Treinador de Platinum, PokéNav de Ruby/Sapphire/Emerald) */
  'Pokédex':'pokedex', 'PokéNav':'pokenav', 'Cartão de Treinador':'trainer_card'
};

/* Disco de TM: o ícone é o do tipo do golpe que ele ensina. O nome do
   item carrega o golpe ("TM24 Thunderbolt"), então o tipo sai da tabela
   de golpes e nenhuma lista de TM precisa ser mantida à mão. */
const TM_ARQ_TIPO = {
  'Normal':'normal', 'Fogo':'fire', 'Água':'water', 'Grama':'grass', 'Elétrico':'electric',
  'Gelo':'ice', 'Lutador':'fighting', 'Venenoso':'poison', 'Terrestre':'ground', 'Voador':'flying',
  'Psíquico':'psychic', 'Inseto':'bug', 'Pedra':'rock', 'Fantasma':'ghost', 'Dragão':'dragon',
  'Metálico':'steel', 'Sombrio':'dark'
};
function arquivoTM(nome){
  const m = /^(?:TM|MT)\s*\d+\s+(.+)$/i.exec(nome || '');
  const g = m && typeof GOLPES !== 'undefined' ? GOLPES[m[1].trim()] : null;
  return g && TM_ARQ_TIPO[g.t] ? 'tms/tm_' + TM_ARQ_TIPO[g.t] : null;
}

/* ============================================================
   BOLSOS DA MOCHILA — como na mochila dos jogos
   Os ícones são os dos bolsos de Platinum (sprites_nds/items/bolsos/).
   O bolso sai da categoria do item; ferramenta que acaba (Pilha,
   Isca) é item comum, e a que fica é item-chave, como nos jogos.
   ============================================================ */
const BOLSOS = [
  {id:'itens',     nome:'Itens',       cor:'#e8823a', cats:['Campo','Evolução','Segurado','Vínculo','Fóssil']},
  {id:'remedios',  nome:'Remédios',    cor:'#4fb36b', cats:['Recuperação','Treinador']},
  {id:'pokebolas', nome:'Pokébolas',   cor:'#e04848', cats:['Captura']},
  {id:'tms',       nome:'TMs',         cor:'#4a8fe0', cats:['Máquina'], foraDaLuta:true},
  {id:'chave',     nome:'Itens-chave', cor:'#e0b030', cats:['Ferramenta','Vestuário','Outro'], foraDaLuta:true}
];
const CONSUMIVEL_DE_CAMPO = new Set(['Pilha', 'Isca']);
const NOME_DA_CATEGORIA = {
  'Recuperação':'Pro time', 'Treinador':'Pra você', 'Campo':'Pra estrada', 'Segurado':'Pra segurar',
  'Vínculo':'Pra comer', 'Ferramenta':'Ferramentas', 'Vestuário':'Mochilas e bolsas', 'Outro':'Da história'
};
function bolsoDoItem(nome){
  if (CONSUMIVEL_DE_CAMPO.has(nome)) return 'itens';
  const c = categoriaItem(nome);
  const b = BOLSOS.find(x => x.cats.includes(c));
  return b ? b.id : 'chave';
}
function imgBolso(id){
  const rel = SPRITES_BASE + ITENS_PASTA + 'bolsos/' + id + '.png';
  return `<img class="bolso-icone" src="${SPRITES_EMBUTIDOS[rel] || rel}" alt="" onerror="this.remove()">`;
}

function caminhoItem(nome){
  const arq = ITEM_SPRITE[nome] || arquivoTM(nome);
  /* sem arte dos jogos: o desenho de js/data/icones.js */
  if (!arq) return (typeof desenhoDoItem === 'function' && nome) ? desenhoDoItem(nome) : null;
  const rel = SPRITES_BASE + ITENS_PASTA + arq + '.png';
  return SPRITES_EMBUTIDOS[rel] || rel;
}

/* Sem arte, devolve uma casa vazia do mesmo tamanho: a coluna dos
   nomes não pode pular de linha pra linha só porque um item tem ícone
   e o de baixo não. */
function imgItem(nome, classe){
  const src = caminhoItem(nome);
  const c = 'item-icone' + (classe ? ' ' + classe : '');
  if (!src) return `<span class="${c} sem-arte" aria-hidden="true"></span>`;
  /* Sem loading="lazy": pra ícone de 30×30 ele não economiza nada — no
     arquivo único a arte já está na memória — e só faz o ícone de baixo
     da dobra aparecer atrasado quando a mochila rola. */
  return `<img class="${c}" src="${src}" alt=""
    onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'${c} sem-arte'}))">`;
}

/* A bola que voa no arremesso. A Poké Ball usa o quadro da pasta de
   animação; as outras usam o próprio ícone, que é a mesma bola vista
   do mesmo ângulo. Bola aberta não tem arquivo: o endereço dela não
   existe na origem, então a tela abre a fechada ao meio (ver CSS). */
/* O grito de cada espécie, na versão das primeiras gerações (a da
   PokeAPI, pasta legacy): combina com Kanto e pesa ~6 KB cada. */
function caminhoGrito(dexId){
  const rel = 'sons/gritos/' + dexId + '.ogg';
  return SPRITES_EMBUTIDOS[rel] || rel;
}
/* Som é preferência do aparelho, não da partida: vale pra todo save. */
function somLigado(){
  if (typeof Som !== 'undefined') return !Som.pref().mudo;
  try { return localStorage.getItem('jc-som') !== '0'; } catch (e) { return true; }
}
function tocarGrito(dexId){
  try {
    if (!dexId || dexId > 251 || !somLigado()) return;
    const vol = (typeof Som !== 'undefined') ? Som.volume('gritos') * 0.6 : 0.45;
    if (!vol) return;
    const a = new Audio(caminhoGrito(dexId));
    a.volume = Math.min(1, vol);
    const r = a.play();
    if (r && r.catch) r.catch(() => {});
  } catch (e) { /* sem áudio: segue calado */ }
}

/* As oito insígnias de Kanto, pelo ginásio (não pelo líder: aqui quem
   está em Viridian é o Blue). Arte da PokeAPI, sprites/badges/1..8 — o
   endereço items/*-badge não existe lá. */
const INSIGNIA_ARQ = {
  pewter:'boulder', cerulean:'cascade', vermilion:'thunder', celadon:'rainbow',
  fuchsia:'soul', saffron:'marsh', cinnabar:'volcano', viridian:'earth'
};
function caminhoInsignia(idGinasio){
  const a = INSIGNIA_ARQ[idGinasio];
  if (!a) return null;
  const rel = SPRITES_BASE + 'badges/' + a + '_badge.png';
  return SPRITES_EMBUTIDOS[rel] || rel;
}

/* A bola na arena é a da mochila de Black/White (PokeAPI,
   sprites/items/gen5): a mesma geração dos sprites de batalha, e a
   bola ocupa 18 px de 24, que na escala da arena (1,1× a 1,3×) fica
   do tamanho que ela tem perto de um Pokémon nos jogos. O ícone da
   mochila continua o outro. A PokeAPI não tem arremesso nem bola
   aberta: o movimento é desenhado (UI.animarArremesso, Efeitos). */
const BOLA_NA_ARENA = {'Poké Ball':'poke-ball', 'Great Ball':'great-ball', 'Ultra Ball':'ultra-ball',
                       'Master Ball':'master-ball', 'Safari Ball':'safari-ball'};
function spriteDaBola(nome){
  const rel = SPRITES_BASE + 'animations/pokeball/' + (BOLA_NA_ARENA[nome] || 'poke-ball') + '.png';
  return SPRITES_EMBUTIDOS[rel] || rel;
}


/* A Pokébola abre no meio, como nos jogos de DS: a metade de cima sobe
   e tomba pra trás na dobradiça, a de baixo assenta, e entre as duas
   aparece a fenda de luz. Serve pro arremesso e pra entrada. */
/* Abre pela costura: as duas cascas se afastam na vertical, a de cima
   sobe e a de baixo desce na mesma medida, e o clarão sai do meio,
   onde fica a fenda. Fechar é o mesmo ao contrário. */
const ABRE_CASCA = '30%';
function abrirBola(cima, baixo, fenda, ms){
  const o = {duration:ms || 150, fill:'forwards', easing:'cubic-bezier(.3,1.35,.5,1)'};
  /* a bola só abre e fecha na arena: anda na velocidade da luta */
  const v = a => Velocidade.acelerar(a).finished;
  const p = [v(cima.animate([{transform:'translateY(0)'}, {transform:`translateY(-${ABRE_CASCA})`}], o))];
  if (baixo) p.push(v(baixo.animate([{transform:'translateY(0)'}, {transform:`translateY(${ABRE_CASCA})`}], o)));
  if (fenda) p.push(v(fenda.animate([
    {opacity:0, transform:'scale(.2, .4)'},
    {opacity:1, transform:'scale(1.35, 3.4)', offset:.5},
    {opacity:.95, transform:'scale(1.05, 2.2)'}], Object.assign({}, o, {duration:(ms || 150) * 1.6, easing:'ease-out'}))));
  return Promise.all(p);
}
function fecharBola(cima, baixo, fenda, ms){
  const o = {duration:ms || 130, fill:'forwards', easing:'ease-in'};
  const v = a => Velocidade.acelerar(a).finished;
  const p = [v(cima.animate([{transform:`translateY(-${ABRE_CASCA})`}, {transform:'translateY(0)'}], o))];
  if (baixo) p.push(v(baixo.animate([{transform:`translateY(${ABRE_CASCA})`}, {transform:'translateY(0)'}], o)));
  if (fenda) p.push(v(fenda.animate([{opacity:.95, transform:'scale(1.05, 2.2)'}, {opacity:0, transform:'scale(.6, .4)'}], o)));
  return Promise.all(p);
}
