/* ============================================================
   O RESPIRO DA VIRADA
   Foi o relatório da jogada que pediu: do capítulo 5 ao 27 nenhum
   capítulo é leve (vinte "muito sombrio" e nove "sombrio"), e as cenas
   leves das cidades são opcionais. Depois de um capítulo pesado, o
   seguinte abre com um respiro: um Pokémon de Kanto fazendo o que faz,
   perto de onde você está, numa linha só. Ninguém ameaça ninguém, nada
   se descobre e nada pede escolha. Como o encanto da estrada, repara e
   para ali: não explica o que viu e não diz o que vai acontecer. A
   espécie entra como vista na Pokédex.

   Sai pelo ambiente do lugar onde o capítulo te encontra, sem repetir
   enquanto houver outro (`d.respirosVistos`). Respiro novo entra com o
   ambiente dele e a espécie (só Pokémon que anda em Kanto).
   ============================================================ */
const RESPIROS = [
  /* campo */
  {id:'pidgey_sementes', amb:['campo'], dex:[16, 17],
   texto:'Na beira da estrada, um bando de Pidgey disputa as sementes que caíram de um saco furado. Um Pidgeotto pousa no meio, os pequenos abrem espaço sem briga, e ele come três e vai embora.'},
  {id:'rattata_estrada', amb:['campo', 'cidade'], dex:[19],
   texto:'Dois Rattata atravessam a estrada correndo, voltam, atravessam de novo. Na terceira vez dá pra ver que é brincadeira.'},
  {id:'nidoran_marco', amb:['campo'], dex:[29, 32],
   texto:'Um Nidoran fêmea e um Nidoran macho dormem encostados num marco de quilometragem, um com a cabeça no outro. Quem passa desvia sem acordar os dois.'},
  {id:'farfetchd_acostamento', amb:['campo'], dex:[83],
   texto:'Um Farfetch\'d anda pelo acostamento com o talo verde debaixo da asa, parando pra cheirar cada flor do caminho. Não olha pra ninguém.'},
  /* floresta */
  {id:'caterpie_folha', amb:['floresta'], dex:[10, 11],
   texto:'Numa folha larga, um Caterpie come em volta de um Metapod parado, sem encostar nele, e deixa inteira a borda onde o Metapod está pendurado.'},
  {id:'oddish_por_do_sol', amb:['floresta', 'campo'], dex:[43],
   texto:'No fim da tarde, os Oddish da mata saem da terra quase juntos e ficam todos virados pro mesmo lado, onde o sol acabou de sumir.'},
  {id:'paras_tronco', amb:['floresta', 'caverna'], dex:[46],
   texto:'Um Paras sobe devagar num tronco caído, e os cogumelos das costas balançam a cada passo. Lá em cima ele fica parado, no sol.'},
  {id:'butterfree_ombro', amb:['floresta', 'campo'], dex:[12],
   texto:'Uma Butterfree pousa no seu ombro, fica o tempo de você parar de andar, e vai embora antes de você virar a cabeça.'},
  /* cidade */
  {id:'meowth_caixa', amb:['cidade'], dex:[52],
   texto:'Na calçada, um Meowth dorme dentro de uma caixa de papelão do tamanho exato dele. Quando você passa, ele abre um olho e fecha de novo.'},
  {id:'spearow_poste', amb:['cidade', 'campo'], dex:[21],
   texto:'Em cima do poste, três Spearow brigam por um lugar onde cabem os três.'},
  {id:'pikachu_vitrine', amb:['cidade'], dex:[25],
   texto:'O Pikachu de alguém dorme na vitrine de uma loja, encostado no vidro, com a cauda pendurada pra fora do balcão.'},
  {id:'jigglypuff_praca', amb:['cidade'], dex:[39],
   texto:'De uma praça, longe, alguém canta. É um Jigglypuff num banco, de olhos fechados, e as três pessoas mais perto dele dormem sentadas.'},
  /* água */
  {id:'magikarp_degrau', amb:['agua'], dex:[129],
   texto:'No raso, um cardume de Magikarp pula contra a correnteza, cai e pula de novo. Um deles chega no degrau de pedra e fica lá, ofegante, olhando os outros.'},
  {id:'tentacool_cais', amb:['agua', 'cidade'], dex:[72],
   texto:'Na água parada do cais, os Tentacool boiam devagar, e quando o sol bate de lado as cristas acendem uma depois da outra.'},
  {id:'slowpoke_cauda', amb:['agua', 'campo'], dex:[79],
   texto:'Um Slowpoke está sentado na margem com a cauda na água. Você passa, volta, e ele continua igual, e a cauda ainda não pegou nada.'},
  {id:'goldeen_ponte', amb:['agua'], dex:[118],
   texto:'Dois Goldeen nadam em círculo embaixo da ponte, sempre na mesma distância um do outro.'},
  /* caverna */
  {id:'zubat_saida', amb:['caverna'], dex:[41],
   texto:'Na boca da caverna, ao anoitecer, os Zubat saem todos juntos, e por um minuto o barulho das asas é a única coisa que existe ali.'},
  {id:'geodude_ronco', amb:['caverna', 'montanha'], dex:[74],
   texto:'Tem uma pedra no meio do caminho, e você só percebe que é um Geodude quando a pedra ronca.'},
  {id:'clefairy_roda', amb:['caverna'], dex:[35],
   texto:'Lá no fundo, uma luz fraca se mexe. São dois Clefairy girando devagar em volta de uma pedra, que param quando ouvem o seu passo.'},
  {id:'onix_parede', amb:['caverna'], dex:[95],
   texto:'A parede da caverna se mexe de leve, um anel de pedra depois do outro. É um Onix virando de lado pra dormir.'},
  /* montanha */
  {id:'machop_pedra', amb:['montanha'], dex:[66],
   texto:'Na trilha, um Machop carrega uma pedra maior que ele até o alto do morro, larga lá em cima e desce pra buscar outra.'},
  {id:'sandshrew_curva', amb:['montanha', 'campo'], dex:[27],
   texto:'Um Sandshrew se enrola quando te vê e rola morro abaixo, e para certinho onde a trilha faz a curva.'},
  {id:'fearow_vale', amb:['montanha', 'campo'], dex:[22],
   texto:'Um Fearow plana em cima da serra de um lado do vale até o outro sem bater as asas uma vez.'},
  {id:'rhyhorn_chifre', amb:['montanha', 'vulcao'], dex:[111],
   texto:'Um Rhyhorn coça o chifre numa pedra, devagar, até a pedra ficar lisa daquele lado.'},
  /* vulcão, torre */
  {id:'vulpix_pedra_quente', amb:['vulcao', 'campo'], dex:[37],
   texto:'Uma Vulpix dorme encolhida numa pedra quente, com as seis caudas por cima do focinho.'},
  {id:'gastly_parede', amb:['cemiterio', 'ruina'], dex:[92],
   texto:'Um Gastly atravessa a parede devagar, de quem sai de casa, e some no ar frio sem fazer barulho nenhum.'},
  {id:'cubone_lua', amb:['cemiterio', 'ruina', 'caverna'], dex:[104],
   texto:'Um Cubone senta num degrau de pedra e fica olhando pro alto, com o osso no colo, até a lua sair de trás da nuvem.'}
];
/* o capítulo que pesa: o tom diz */
const TOM_PESADO = /sombrio/i;

const Respiro = {
  /* depois de um capítulo pesado, o seguinte abre com um respiro; o das
     ilhas não (a história de Kanto já fechou) */
  talvez(num){
    const d = Estado.dados;
    if (!d) return null;
    const novo = Historia.capitulo(num);
    if (!novo || novo.posJogo) return null;
    const fechados = d.capitulosFechados || [];
    const ultimo = fechados.length ? Historia.capitulo(fechados[fechados.length - 1]) : null;
    if (!ultimo || !TOM_PESADO.test(ultimo.tom || '')) return null;
    const amb = (Mundo.atual() || {}).ambiente || 'campo';
    const vistos = d.respirosVistos = d.respirosVistos || [];
    let pool = RESPIROS.filter(r => r.amb.includes(amb) && !vistos.includes(r.id));
    if (!pool.length) pool = RESPIROS.filter(r => !vistos.includes(r.id));
    if (!pool.length){ d.respirosVistos = []; pool = RESPIROS.filter(r => r.amb.includes(amb)); }
    if (!pool.length) return null;
    const r = Dados.escolher(pool);
    d.respirosVistos.push(r.id);
    r.dex.forEach(x => Estado.viu(x));
    return {tipo:'momento', texto:r.texto};
  }
};
