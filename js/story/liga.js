/* ============================================================
   LIGA POKÉMON — Elite 4, o Campeão e o Torneio Aberto
   A cadeira de Campeão está vaga há dois anos.
   ============================================================ */

/* A Elite dos Quatro de Kanto é Lorelei, Bruno, Agatha e Lance.
   Há meses três deles não se apresentam (o capítulo 17 conta desde
   quando, pelo calendário). A Liga não tirou os nomes das portas: pôs
   substitutos embaixo deles. As quatro salas ficam num corredor (a
   ala, como diz o afazer do Planalto); o poço de pedra do capítulo 26
   é a arena de baixo, outra sala.
   Quem senta atrás de cada porta hoje sai de Titulares.membro(i)
   (titulares.js): o titular, se a visita trouxe ele de volta, ou o
   substituto daqui. Cada substituto tem o próprio jeito de olhar pro
   dono da placa — ambição, conta antiga, saudade de ser xingado —
   e conta, ganhando ou perdendo, onde o dono está (`pista`). */
const ELITE4 = [
{
  id:'giselle', ordem:1, nome:'Giselle', titular:'Lorelei', tipo:'variado', nivelBase:60, f:true,
  pista:'sabe_onde_lorelei',
  especies:[105, 40, 53, 31, 112],   // Marowak, Wigglytuff, Persian, Nidoqueen, Rhydon
  intro:d=>[
    'O corredor da ala tem quatro portas seguidas. A primeira tem uma placa de bronze parafusada na altura dos olhos: LORELEI.',
    'A sala atrás dela não parece sala de batalha. Parece sala de aula: quadro, carteira, projetor desligado.',
    'A mulher na frente tem uns vinte e poucos anos e um caderno aberto com a sua ficha dentro. Ela não é a Lorelei, e não faz cara de quem sente muito por isso.',
    '"Giselle. Primeira da turma na Escola Técnica Pokémon, no último ano em que a escola existiu."',
    '"A placa ainda diz Lorelei porque parafuso de bronze dá trabalho." Ela não olha pra porta. "Eu já medi. A minha cabe no mesmo furo."',
    '"Regra da ala, uma vez só, porque ninguém lê o regulamento: você não sai daqui até vencer os quatro ou perder para um. Não tem Centro Pokémon aqui dentro."',
    '"O que estiver na sua mochila é tudo o que você tem pelas próximas quatro batalhas."',
    d=>d.insignias.length >= 8 ? '"Oito insígnias." Ela anota alguma coisa. "Eu tenho dados de quatrocentos e onze desafiantes com oito insígnias. Cento e nove passaram desta sala. Eu pretendo baixar essa conta."' : ''
  ],
  vitoria:d=>[
    'O último dela cai e Giselle fecha o caderno com as duas mãos, sem pressa.',
    '"Cento e dez." Ela anota. "Eu odiei isso e eu vou registrar direito mesmo assim, porque dado torto não serve pra nada."',
    '"Eu mando a súmula de toda luta desta sala pra Lorelei, toda segunda, pela caixa de correio do cais velho de Fuchsia. Ela nunca respondeu."',
    'Ela arranca a folha do caderno e dobra em quatro.',
    '"Essa ela vai ler. Próxima sala. Não descansa: isso é de propósito."'
  ],
  derrota:d=>[
    'O seu último cai, e Giselle não comemora. Ela escreve.',
    '"Previsto na página quatro." Ela vira o caderno pra você ver, e está mesmo na página quatro.',
    '"Você perdeu pro que eu sabia de você. Isso tem conserto: muda o que eu sei."',
    '"E não adianta ir chorar com a dona da placa. A Lorelei mora no cais velho de Fuchsia e não abre carta da Liga. Nem as minhas."'
  ]
},
{
  id:'aj', ordem:2, nome:'A.J.', titular:'Bruno', tipo:'Terrestre', nivelBase:62,
  pista:'sabe_onde_bruno',
  especies:[28, 51, 105, 112, 76],   // Sandslash, Dugtrio, Marowak, Rhydon, Golem
  intro:d=>[
    'A segunda porta diz BRUNO. A sala atrás é de terra batida e não tem mobília nenhuma. Nem cadeira, nem bancada, nem água.',
    'O homem no centro tem chicote pendurado no cinto e não usa o chicote há anos — ele carrega porque a história dele carrega.',
    '"A.J." Ele nem estende a mão. "Noventa e oito vitórias seguidas antes de eu fazer dezesseis anos. Depois disso eu parei de contar, porque contar vira vaidade."',
    '"Eu treinei do jeito errado quando era moleque. Muita gente me disse isso e todas elas tinham razão." Ele se alonga sem pressa.',
    '"Eu mudei o método. Não mudei o resultado."',
    '"O dono da placa me ganhou duas vezes, quando eu tinha dezessete e dezenove anos. Eu esperei vinte anos pela terceira, e ele foi embora carregar pedra." Ele bate a terra da mão. "Então hoje {o senhor|a senhora} paga a conta dele."',
    d=>d.cemiterio.length ? `"E eu sei o que aconteceu com ${nomeExib(d.cemiterio[0])}." Ele fala isso sem acusação nenhuma, o que é pior. "Eu também perdi um. Continua doendo depois de doze anos. É pra doer."` : '',
    d=>d.flags.sabe_da_pergunta
      ? '"E {o senhor|a senhora} já sabe do vale." Ele se alonga do mesmo jeito, sem mudar nada na voz. "Aqui dentro a gente não fala disso. Aqui dentro é chão de terra e é batalha, e por quarenta minutos eu consigo não pensar naquilo. Deixa eu ter os quarenta minutos."'
      : (d.flags.conheceu_o_da_terceira ? '"A gente já se falou no vestiário." Ele assente uma vez. "Lá eu era um homem. Aqui eu sou a segunda porta. Não confunde as duas coisas."' : '')
  ],
  vitoria:d=>[
    'O Golem cai de lado e a sala vazia devolve o som três vezes.',
    'A.J. assente uma única vez e não fala nada por um tempo desconfortável.',
    '"Você aguentou cansad{o|a}." Ele abre a porta com o ombro. "Tem gente que só sabe vencer descansada."',
    '"Se passar por Pewter, diz pro Bruno que a sala dele está varrida. Turno da manhã, na pedreira." Ele quase sorri. "Ele vai rir. Ele ri de tudo, e é por isso que eu nunca ganhei dele."',
    '"Vai. O Mandi detesta esperar e faz questão de avisar."'
  ],
  derrota:d=>[
    'O seu último cai na terra batida e levanta poeira, e A.J. espera a poeira assentar antes de falar.',
    '"{O senhor|A senhora} lutou como quem tem pressa de ir embora daqui." Ele recolhe os dele. "Aqui não é lugar de pressa."',
    '"O Bruno dizia isso melhor. Ele está em Pewter, carregando pedra no turno da manhã da pedreira. Vai lá ouvir como ele fala." Ele vira as costas. "Ou não vai, e volta aqui com menos pressa."'
  ]
},
{
  id:'mandi', ordem:3, nome:'Mandi', titular:'Agatha', tipo:'Venenoso', nivelBase:64,
  pista:'sabe_onde_agatha',
  especies:[103, 117, 42, 49, 94],   // Exeggutor, Seadra, Golbat, Venomoth, Gengar
  intro:d=>[
    'A terceira porta diz AGATHA, e é a única das quatro que tem uma cadeira encostada do lado de fora, como se alguém costumasse esperar ali.',
    'A sala tem iluminação de palco. Refletor, fumaça de máquina, e uma música que começa quando você entra.',
    '"MANDI!" Ele abre os braços para uma plateia que não existe. "O ESPANTOSO!"',
    'Depois baixa os braços e fala em tom normal, o que é muito mais assustador:',
    '"Todo mundo acha que eu sou palhaço. Eu fui vice-campeão da Conferência do Planalto Indigo, e eu virei palhaço de propósito, porque desafiante nervoso erra mais do que desafiante assustado."',
    '"A cadeira lá fora é da Agatha. Oitenta e poucos anos, sentava ali entre os desafiantes pra fumar e dizer a cada um quanto tempo ia durar." Ele sorri. "Ela errava pouco. E me chamava de palhaço na frente de todo mundo, e eu respondia que palhaço cobra ingresso."',
    '"Eu deixo a cadeira ali porque sinto falta de ser xingado por alguém que entende do assunto."',
    '"Agora você sabe de tudo. E vai errar mesmo assim."'
  ],
  vitoria:d=>[
    'O Gengar se dissolve no ar e a música do palco para no meio de um compasso.',
    'Mandi acende a luz normal da sala, e sem o refletor ele parece dez anos mais velho.',
    '"Bom." Ele guarda as Pokébolas. "Sabe quantas pessoas descobriram que o truque era o truque e ganharam mesmo assim? Poucas."',
    '"Se um dia passar por Lavender: a casa de janela verde atrás da Torre." Ele pisca. "Conta pra ela que me ganhou. Ela vai adorar saber que eu perdi."',
    '"Última porta." Ele perde o tom de palco de vez. "Essa aí não tem substituto. Quem senta atrás dela é o dono da placa."'
  ],
  derrota:d=>[
    'O seu último cai, e o refletor gira devagar até achar você no chão da sala.',
    '"E o ESPANTOSO vence de novo!" Ele faz uma reverência pra plateia que não existe, e depois estende a mão pra você levantar.',
    '"Não fica assim. Você caiu no truque mais velho do mundo: olhou pra luz."',
    '"A Agatha teria acertado quanto tempo você ia durar. Ela está em Lavender, na casa de janela verde atrás da Torre, se quiser perguntar. Leva paciência, que ela não tem."'
  ]
},
{
  id:'lance', ordem:4, nome:'Lance', titular:'Lance', tipo:'Dragão', nivelBase:66,
  especies:[130, 148, 148, 142, 149],   // Gyarados, Dragonair, Dragonair, Aerodactyl, Dragonite
  /* A última porta, e a única que nunca ficou sem dono. O Lance não
     faz piada nem pede licença: fala pouco, fala de cima, e a sala
     inteira fala com ele — o fogo deita quando o dragão respira. */
  intro:d=>[
    'A quarta porta diz LANCE, e é a única da ala que está aberta. O calor sai por ela antes de você chegar.',
    'A sala é alta, de pedra escura, com fogo em quatro bacias de metal. No fundo, uma sombra do tamanho da parede se mexe devagar, e não é sombra de gente.',
    'O homem de capa está em pé no centro, como esteve ontem e anteontem. Quando você entra, o fogo das quatro bacias deita na sua direção, como se alguma coisa atrás dele tivesse respirado fundo.',
    `"Lance." A voz não sobe: ela ocupa a sala. "Mestre dos Dragões, e a última porta da Elite dos Quatro${Titulares.todosVoltaram(d) ? ', inteira de novo' : ''}."`,
    ...lanceSobreOsOutros(d),
    d=>d.flags.liga_aliada || d.flags.sabe_do_norte
      ? '"E eu sei o que te mandaram fazer no norte." Ele não muda de expressão. "O que está lá em cima é maior que esta sala. Então prove aqui que aguenta o que é grande."'
      : d.flags.elite_passou_lance
        ? '"Você já passou por mim nesta sala. Hoje eu descubro se foi acidente."'
        : '"Nesta sala eu nunca perdi. Não é orgulho. É registro."',
    '"Dragão não é estilo. É sangue: o meu avô treinava, o meu primo treina, e os meus nasceram pra ser o último obstáculo entre um desafiante e a cadeira do Campeão."',
    'Ele solta a primeira Pokébola sem cerimônia, e o Gyarados que sai dela ocupa metade da sala.',
    '"Vem."'
  ],
  /* a fala da vitória é lida antes do carimbo da porta (resultadoElite):
     elite_passou_lance aqui quer dizer que já foi vencido noutra vez */
  vitoria:d=>[
    'O Dragonite cai de joelhos primeiro e só depois de lado, o que é a coisa mais parecida com respeito que um Dragonite faz.',
    'Lance recolhe os cinco sem pressa nenhuma. O fogo das quatro bacias baixa junto, como se a sala também tivesse perdido.',
    d.flags.elite_passou_lance
      ? '"De novo." Ele se vira. "Então não foi acidente."'
      : Titulares.quantos(d)
        ? `"Faz meses que ninguém chegava aqui." Ele se vira. "{O senhor|A senhora} passou pelas quatro portas${Titulares.todosVoltaram(d) ? ', com as quatro defendidas por quem é dono delas' : ''}. Nada que passa por mim é sorte."`
        : '"Desde que os outros três pararam de vir, {o senhor|a senhora} é {o primeiro|a primeira} que chega aqui." Ele se vira. "E {o primeiro|a primeira} que me vence nesta sala."',
    'Ele vai até a parede do fundo e aperta um botão que você não tinha visto, e o que você achou que fosse parede começa a abrir.',
    '"Cura os seus." Ele aponta uma máquina embutida na parede, do lado do botão. "Do outro lado, ninguém para a luta pra você respirar."',
    '"A cadeira do Campeão está vaga no papel faz dois anos." Ele segura a porta. "No papel."',
    '"Vai. Quem atravessa esta porta não volta a ser desafiante."'
  ],
  derrota:d=>[
    'O seu último cai, e o Dragonite pousa na frente dele de asas abertas, e fica assim até o Lance levantar a mão. Só então ele recua.',
    '"É aqui que a maioria para." Ele recolhe os cinco sem pressa. "Não é vergonha. É a distância que ainda falta."',
    '"Esta porta abre todo dia, às oito. Volte quando os seus estiverem à altura dos meus."'
  ]
}
];

/* O que o Lance diz dos outros três: nada de reverência e nada de
   piada. Ele é a parede que ficou, e fala da ala como quem fala de
   uma defesa: quem guardava lugar, quem voltou pra sala, e o que o
   desafiante já atravessou pra chegar até ele. */
function lanceSobreOsOutros(d){
  const v = id => typeof Titulares !== 'undefined' && Titulares.voltou(id, d);
  if (!v('lorelei') && !v('bruno') && !v('agatha')) return [
    '"Três salas desta ala estão sem dono há meses, e a ala não caiu. Não caiu porque esta porta nunca abriu pra quem não merecia."',
    '"Você passou por quem guarda o lugar dos outros. Aqui ninguém guarda lugar de ninguém."'
  ];
  const linhas = [];
  if (v('lorelei')) linhas.push('"Você passou pela Lorelei. Pouca gente sai daquela sala pensando direito."');
  if (v('bruno'))   linhas.push('"Você passou pelo Bruno e ainda está de pé. Isso já diz alguma coisa."');
  if (v('agatha'))  linhas.push('"Você passou pela Agatha. Ela não gasta tempo com quem não aguenta, e gastou com você."');
  linhas.push(Titulares.todosVoltaram(d)
    ? '"Os quatro estão nos seus lugares. Pela primeira vez em meses a Elite está inteira, e você chegou até a última porta dela."'
    : '"As salas que ainda estão sem dono vão ter dono. Esta nunca ficou sem."');
  return linhas;
}

/* ── O CAMPEÃO ─────────────────────────────────────────── */
/* O Red senta dois acima do Lance (era seis: o ás dele saía no 79, contra
   o 72 do Dragonite). Quem decide a ala é o corredor (levantarNoCorredor). */
const CAMPEAO = {
  id:'red', nome:'Red', nivelBase:68,
  especies:[25, 143, 131, 3, 6, 9],       // Pikachu, Snorlax, Lapras, Venusaur, Charizard, Blastoise
  apelidos:{25:'Pika'},
  intro:d=>[
    'A sala atrás da última porta não é uma arena. É um salão vazio, sem iluminação de arena, com uma claraboia.',
    'Tem uma pessoa em pé no centro. Boné, jaqueta, mochila. Aparenta uns dezoito anos.',
    'Ele não se apresenta. Não fala. Não estende a mão.',
    `Ele solta a primeira Pokébola, e é um Pikachu de nível ${porExtenso(Dificuldade.nivel(CAMPEAO.nivelBase, 'treinador'))}.`,
    d.flags.leu_caderno || d.flags.viu_os_doze
      ? `Você quer perguntar mil coisas. Sobre Mewtwo, sobre as aves${d.flags.sabe_do_red_no_mirante ? ', sobre o banco do mirante' : ''}. Ele olha pra você de um jeito que fecha todas as perguntas antes delas saírem.`
      : 'Você entende quem é antes de qualquer confirmação, porque só existe uma pessoa em Kanto que entraria num salão desses e não diria nada.',
    'Red não fala. Red nunca falou.'
  ],
  vitoria:d=>[
    'O último dele cai, e o Pikachu, que caiu primeiro, sai sozinho da Pokébola pra encostar na perna dele.',
    'Red se agacha, coloca a mão na cabeça do Pikachu, e fica assim um tempo.',
    'Depois se levanta, olha você, e faz a única coisa que ele faz: assente uma vez.',
    'Ele sai pela porta do fundo do salão, e ninguém no Planalto Indigo o vê passar, porque ninguém no Planalto Indigo estava esperando que ele estivesse lá.',
    d.flags.sabe_do_norte || d.flags.liga_aliada
      ? 'Na porta, antes de sumir, ele para. Sem virar, ele levanta a mão e aponta para o norte.\nDepois vai embora.'
      : 'Você fica sozinh{o|a} num salão vazio com uma claraboia, como campeão de Kanto, sem ninguém pra contar.',

    /* A entrega da Pokédex Nacional. Ela chega como papel, porque
       tudo importante nesta campanha chega como papel. */
    'Você fica ali um tempo que não dá pra medir. Depois a Pokédex apita no seu bolso, do jeito errado — dois apitos curtos, que ela nunca deu.',
    'Na tela: ATUALIZAÇÃO REMOTA AUTORIZADA. REGISTRO REGIONAL CONCLUÍDO. AGUARDE.',
    'Ela trava por quatro segundos, reinicia sozinha, e quando volta a barra de progresso embaixo não termina mais no cento e cinquenta e um.',
    'Uma auxiliar entra no salão com uma pasta e não olha pro chão nem pro teto, só pra você.',
    '"O registro nacional é liberado pra quem senta na cadeira." Ela entrega a pasta aberta na página certa. "São cem entradas novas. Todas vazias."',
    /* do norte, só pergunta quem já ouviu falar dele */
    d.flags.sabe_do_norte || d.flags.liga_aliada || d.flags.sabe_do_norte_antes
      ? '"E o norte?" — porque é o que você pergunta, e ela já estava esperando.'
      : 'Ela fica parada um segundo a mais, como quem tem mais uma coisa pra dizer.',
    d.flags.sabe_do_norte || d.flags.liga_aliada || d.flags.sabe_do_norte_antes
      ? '"A passagem do norte pede autorização da Liga." Ela fecha a pasta. "Quem autoriza agora é {o senhor|a senhora}."'
      : '"E tem a passagem do norte, que ninguém sobe sem autorização da Liga." Ela fecha a pasta. "Quem autoriza agora é {o senhor|a senhora}."'
  ],
  derrota:d=>[
    'Você perde. Não tem vergonha nisso: você perdeu para a pessoa que derrubou a Equipe Rocket sozinha aos dezesseis anos.',
    'Red se agacha do lado de cada um do seu time, um por um, e olha sem pressa, como quem confere se ficou tudo inteiro. Depois senta no chão do salão até você conseguir levantar.',
    'Quando você levanta, ele aponta a porta por onde você entrou.',
    'Não é expulsão. É "volta".'
  ]
};

/* Entre uma porta e outra, a máquina do corredor da ala levanta quem
   caiu, com metade do HP, e devolve a Vontade a todo mundo; quem ficou de
   pé continua como está, e morto não levanta. Antes do salão do Campeão,
   a máquina da sala do Lance cura o time inteiro. Sem isso a ala era uma
   parede: no nível da primeira porta + 5, com a mochila de quem se
   preparou (6 Revives, 12 Hyper Potions), 5% passavam as quatro e
   ninguém vencia o Red; com o corredor, o Red no 68 e a cura antes dele,
   53% e 34%. Com a mochila curta do robô (2 Revives), 0% → 8% e 5%
   (sim-elite.js, ENTRE=levanta2 ANTES_DO_RED=tudo RED=68). O poço do
   capítulo 26 tem o mesmo intervalo, pela mão do velho da borda. */
function levantarNoCorredor(d){
  d = d || Estado.dados;
  let n = 0;
  for (const p of d.time){
    if (p.morto) continue;
    if (p.hp <= 0){ p.hp = Math.max(1, Math.floor(p.hpMax / 2)); n++; }
    p.vontade = vontadeMaxDe(p);
  }
  return n;
}
function curarAntesDoCampeao(d){
  (d || Estado.dados).time.forEach(p => { if (!p.morto) curarTotal(p); });
}

/* O time de quem senta numa cadeira da Elite, o mesmo na ala e no poço
   do capítulo 26: um nível a mais por Pokémon a partir da base, e o ás
   dois acima, com os atributos do nível novo. */
function timeDaElite(alvo){
  const time = alvo.especies.map((dex, i) =>
    criarPokemon(dex, alvo.nivelBase + i, {apelido:(alvo.apelidos || {})[dex] || null}));
  if (time.length) renivelar(time[time.length - 1], time[time.length - 1].nivel + 2);
  time.forEach(x => { x.nomeAnunciado = true; });
  return time;
}

/* Quem vira Campeão leva a mesma coisa, venha pela ala (depois do Red)
   ou pelo poço do capítulo 26 (depois do Lance): o título, o prêmio e o
   registro nacional da Pokédex. O poço já deu o título sem a Pokédex
   Nacional, e quem ganhava ali ficava sem Johto pra sempre, porque a
   ala fecha pra quem é Campeão. */
const ITENS_DO_CAMPEAO = {'Master Ball':1, 'Hyper Potion':5, 'Full Heal':5};
function coroarCampeao(motivo){
  const d = Estado.dados, avisos = [];
  Estado.marcar('campeao_de_kanto');
  Estado.j.cargo = '{Campeão|Campeã} de Kanto';
  if (!d.insignias.includes('Título de Campeão')) d.insignias.push('Título de Campeão');
  Estado.j.dinheiro += PREMIO_CAMPEAO;
  Object.entries(ITENS_DO_CAMPEAO).forEach(([nome, n]) => Estado.darItem(nome, n));
  const r = Estado.mudarRep('bom', 3, motivo, {rep:{notorio:true, peso:8}});
  avisos.push({tipo:'insignia', texto:'Você é {o Campeão|a Campeã} de Kanto. A cadeira estava vaga há dois anos.'});
  avisos.push({tipo:'item', texto:`+${fmtDin(PREMIO_CAMPEAO)} ₽ · ` + Object.entries(ITENS_DO_CAMPEAO).map(([nome, n]) => (n > 1 ? n + '× ' : '') + nome).join(' · ')});
  /* a carta de atualização: a última coisa que a Liga faz por você como
     desafiante e a primeira que faz como Campeão. Quem já trouxe a
     Nacional do laboratório (dex-nacional.js) não recebe de novo */
  const nova = typeof DexNacional !== 'undefined' ? DexNacional.liberar('com o título de Campeão')
    : (!d.flags.dex_nacional && (Estado.marcar('dex_nacional'), Estado.marcar('johto_liberado'), true));
  if (nova){
    avisos.push({tipo:'pokedex', texto:'A Pokédex trava por quatro segundos e reinicia sozinha. Quando volta, a lista não termina mais no 151.'});
    avisos.push({tipo:'mundo', texto:'Cem registros novos, todos vazios. E a passagem do norte, que ninguém subia sem autorização da Liga, agora é sua para autorizar.'});
  } else avisos.push({tipo:'mundo', texto:'E a passagem do norte, que ninguém subia sem autorização da Liga, agora é sua para autorizar.'});
  if (r && r.mudou) avisos.push({tipo:'rep', texto:`Reputação: ${r.de} → ${r.para}`});
  return avisos;
}

/* ============================================================
   TORNEIO ABERTO DA LIGA
   Chaveamento de dezesseis, sorteado na inscrição: oitavas, quartas,
   semifinal e final. Você é uma das dezesseis vagas, e ninguém está
   marcado pra lugar nenhum — o Ezra também não. As outras lutas de
   cada rodada acontecem nas outras quadras enquanto você luta a sua
   (lutaDeFora), e quem chega na final do outro lado é quem ganhou as
   dele.
   Todo inscrito tem nome, cidade e time montado: as linhas, como o
   treinador de estrada (o nível escolhe a forma), golpes de TM do
   dono e um item no ás. O time cresce com as suas insígnias e
   acompanha os seus três mais fortes, um pouco acima a cada rodada —
   o torneio não fica fácil quando você cresce, nem impossível quando
   você começa. Medido com ferramentas/sim-torneio.js; os números
   estão na folha de regras.
   ============================================================ */
const NIVEL_TORNEIO = [-5, -3, -2, 0];             // o ás de cada rodada, perto dos seus três mais fortes
const TAM_TORNEIO = [3, 3, 4, 4, 5, 5, 6, 6, 6];   // pelas suas insígnias
const TAM_EXTRA_TORNEIO = [0, 0, 0, 0];            // a mais por rodada (a final já é a mais alta)
const ERRO_IA_TORNEIO = [14, 12, 10, 8];           // escolha errada de golpe, por rodada (o resto erra 22)
const MORAL_TORNEIO = 85;
const VAGAS_TORNEIO = 16;                          // oitavas, quartas, semifinal e final
const DA_HISTORIA_NO_TORNEIO = 4;                  // quem te conhece, no máximo, num chaveamento

/* `linhas` vai do mais fraco ao ás: o time pega as últimas, do tamanho
   da rodada. `segura` é o item do ás. `ajuste` é o acerto de nível de
   cada um, medido no sim-torneio: time de tipo que o jogador comum não
   aguenta (a água e o gelo do Ewan) vem mais baixo, o que cai fácil vem mais
   alto, e todos ficam perto da mesma dureza. Os de sempre são bem mais
   que as quinze vagas: o chaveamento de cada dia tem gente diferente. */
const RIVAIS_TORNEIO = [
  {id:'ezra', nome:'Ezra', tipos:['Normal','Voador'], fala:'"A GENTE TÁ NO MESMO CHAVEAMENTO! Cara! Isso é tipo o destino!"',
   cond:d=>!!d.npcs['Ezra'] && d.npcs['Ezra'].opiniao >= 0},
  {id:'ezra', nome:'Ezra', tipos:['Normal','Voador'], fala:'"Não sorri pra mim." Ezra não aperta a sua mão. "Eu treinei pra isso todo dia desde que saí de casa."',
   cond:d=>!!d.npcs['Ezra'] && d.npcs['Ezra'].opiniao < 0},
  {id:'roque', nome:'Roque', classe:'Caçador', de:'da Floresta de Viridian', fala:'"Torneio é o único lugar onde eu posso te bater na frente de gente e sair aplaudido."',
   linhas:[49, 42, 89, 110, 34, 24], golpes:['Earthquake', 'Sludge Bomb', 'Rock Slide', 'Body Slam'], segura:'Focus Band',
   cond:d=>!!d.npcs['Roque']},
  {id:'fenna', nome:'Fenna', f:true, de:'de Saffron', fala:'"Eu pedi demissão." Ela dá de ombros. "Sobrou tempo pra treinar."',
   linhas:[137, 101, 82, 64, 125, 135], golpes:['Thunderbolt', 'Psychic', 'Thunder Wave', 'Ice Beam'], segura:'Wise Glasses',
   cond:d=>!!d.npcs['Fenna (crachá azul)']},
  {id:'orin', nome:'Orin', classe:'Guia', de:'de Fuchsia', fala:'"Eu saí da Zona." Orin está diferente. "Pedi as contas depois de tudo aquilo. Tô aqui."',
   linhas:[47, 49, 103, 114, 127, 123], golpes:['Swords Dance', 'Body Slam', 'Solar Beam', 'Double-Edge'], segura:'Muscle Band', ajuste:2,
   cond:d=>!!d.npcs['Orin']},
  /* quem não vem da sua história: os inscritos de sempre */
  {nome:'Ronan', classe:'Domador de Dragões', arq:'dragon_tamer', de:'do Planalto',
   fala:'"Eu treino aqui. Literalmente aqui. Boa sorte."',
   linhas:[18, 142, 117, 130, 6, 149], golpes:['Earthquake', 'Fire Blast', 'Thunderbolt', 'Ice Beam'], segura:'Focus Band', ajuste:3},
  {nome:'Sabine', classe:'Paranormal', f:true, arq:'psychic_f', de:'de Saffron',
   fala:'"Décimo quarto torneio. Eu não vim ganhar, eu vim continuar vindo."',
   linhas:[122, 178, 200, 203, 97, 94], golpes:['Psychic', 'Shadow Ball', 'Thunderbolt', 'Ice Punch'], segura:'Wise Glasses', ajuste:-10},
  {nome:'Ewan', classe:'Pescador', arq:'ewan', de:'de Fuchsia',
   fala:'"Eu não uso Poké Ball cara e ainda assim eu ganho de gente rica. É o meu hobby."',
   linhas:[119, 99, 73, 87, 91, 130], golpes:['Ice Beam', 'Blizzard', 'Thunderbolt', 'Earthquake'], segura:'Leftovers', ajuste:-4},
  {nome:'Abel', classe:'Criador', arq:'pokemonbreeder_gen6xy', de:'de Pallet',
   fala:'"Eu crio. Eu não batalho. Mas os meus batalham."',
   linhas:[20, 53, 108, 57, 115, 128], golpes:['Body Slam', 'Earthquake', 'Rock Slide', 'Submission'], segura:'Muscle Band', ajuste:-8},
  {nome:'Felix', classe:'Estudante', arq:'schoolkid_gen4dp', de:'de Cinnabar',
   fala:'"O Blaine é meu professor. Ele diz pra nunca subestimar quem chega com a mochila suja."',
   linhas:[78, 139, 141, 38, 126, 59], golpes:['Fire Blast', 'Rock Slide', 'Body Slam', 'Hyper Beam'], segura:'Focus Band', ajuste:4},
  {nome:'Kaia', classe:'Mochileira', f:true, arq:'backpacker_gen6', de:'da Rota 3',
   fala:'"Eu durmo no mato há dois anos. Isso conta como treino?"',
   linhas:[95, 28, 51, 75, 105, 112], golpes:['Earthquake', 'Rock Slide', 'Body Slam', 'Swords Dance'], segura:'Muscle Band', ajuste:-2},
  {nome:'Mabel', classe:'Enfermeira', f:true, arq:'pokemoncenterlady', de:'de folga',
   fala:'"Eu curo time a semana inteira. Hoje eu machuco."',
   linhas:[40, 36, 103, 80, 121, 113], golpes:['Psychic', 'Thunderbolt', 'Ice Beam', 'Thunder Wave'], segura:'Leftovers', ajuste:-2},
  {nome:'Rocco', classe:'Faixa-preta', arq:'blackbelt_gen6', de:'de Saffron',
   fala:'"O dojo inteiro apostou contra mim. Eu vim cobrar."',
   linhas:[57, 237, 107, 106, 62, 68], golpes:['Dynamic Punch', 'Rock Slide', 'Earthquake', 'Thunder Punch'], segura:'Muscle Band', ajuste:-5},
  {nome:'Marina', classe:'Nadadora', f:true, arq:'swimmerf_gen8', de:'de Cerulean',
   fala:'"Eu nado do cabo até a ponte toda manhã. A arena é seca demais pra mim, mas eu me viro."',
   linhas:[184, 171, 186, 121, 131, 134], golpes:['Ice Beam', 'Thunderbolt', 'Psychic', 'Body Slam'], segura:'Leftovers', ajuste:-5},
  {nome:'Avery', classe:'Ornitóloga', f:true, arq:'birdkeeper_gen4dp', de:'da Rota 15',
   fala:'"Eu conto Pokémon voador na rota todo fim de tarde. Hoje eu vim ver os seus."',
   linhas:[164, 178, 22, 85, 227, 18], golpes:['Double-Edge', 'Steel Wing', 'Return', 'Body Slam'], segura:'Quick Claw', ajuste:-3},
  {nome:'Jett', classe:'Guitarrista', arq:'guitarist_gen4', de:'de Viridian',
   fala:'"Eu toco no bar do Centro às sextas. Hoje o barulho é outro."',
   linhas:[101, 26, 82, 181, 125, 135], golpes:['Thunderbolt', 'Thunder Wave', 'Shadow Ball', 'Iron Tail'], segura:'Wise Glasses', ajuste:1},
  {nome:'Morwen', classe:'Médium', f:true, arq:'channeler_lgpe', de:'de Lavender',
   fala:'"A Torre ficou quieta essa semana. Eu desci pra ver gente viva."',
   linhas:[198, 202, 200, 229, 197, 94], golpes:['Shadow Ball', 'Psychic', 'Thunderbolt', 'Sludge Bomb'], segura:'Focus Band', ajuste:-4},
  {nome:'Freya', classe:'Esquiadora', f:true, arq:'skierf', de:'das Ilhas Seafoam',
   fala:'"Lá em casa a água congela no meio da conversa. Aqui dentro eu sinto calor."',
   linhas:[225, 215, 221, 124, 87, 131], golpes:['Ice Beam', 'Blizzard', 'Earthquake', 'Body Slam'], segura:'Leftovers', ajuste:-4},
  {nome:'Odette', classe:'Dama', f:true, arq:'lady_gen4', de:'de Celadon',
   fala:'"Meu jardim tem mais inscritos que este torneio. Vamos ver qual dos dois é mais bem cuidado."',
   linhas:[189, 114, 45, 71, 103, 154], golpes:['Giga Drain', 'Sludge Bomb', 'Psychic', 'Body Slam'], segura:'Wise Glasses', ajuste:5},
  {nome:'Kian', classe:'Aprendiz Ninja', arq:'ninjaboy_gen6', de:'de Fuchsia',
   fala:'"Você nem me viu entrar na arena. Isso já é meio caminho."',
   linhas:[168, 211, 89, 31, 169, 110], golpes:['Sludge Bomb', 'Shadow Ball', 'Earthquake', 'Return'], segura:'Quick Claw', ajuste:5},
  {nome:'Ambrose', classe:'Cavalheiro', arq:'gentleman_gen8', de:'de Vermilion',
   fala:'"Eu me inscrevo todo ano desde antes de você nascer. Perdi quase todos. Quase."',
   linhas:[210, 234, 53, 217, 241, 59], golpes:['Body Slam', 'Earthquake', 'Return', 'Fire Blast'], segura:'Focus Band', ajuste:-8},
  {nome:'Willa', classe:'Guarda-parque', f:true, arq:'pokemonrangerf_gen6xy', de:'da Rota 25',
   fala:'"Eu passo o dia tirando gente presa de dentro da mata. Hoje eu vim de folga, e de mau humor."',
   linhas:[12, 166, 205, 127, 214, 212], golpes:['Swords Dance', 'Earthquake', 'Fury Cutter', 'Return'], segura:'Muscle Band', ajuste:-1},
  {nome:'Quincy', classe:'Pokémaníaco', arq:'pokemaniac_gen6', de:'de Pewter',
   fala:'"Eu vim pela vitrine. Se eu ganhar, ótimo. Se eu perder, eu vi o seu time de perto."',
   linhas:[206, 132, 83, 199, 196, 248], golpes:['Psychic', 'Earthquake', 'Rock Slide', 'Shadow Ball'], segura:'Leftovers', ajuste:-2},
  {nome:'Dax', classe:'Carvoeiro', arq:'kindler_gen6', de:'da Rota 9',
   fala:'"Eu passo a semana do lado do forno de carvão. Arena é o lugar mais fresco que eu conheço."',
   linhas:[219, 76, 136, 126, 112, 229], golpes:['Fire Blast', 'Earthquake', 'Rock Slide', 'Body Slam'], segura:'Leftovers', ajuste:2},
  {nome:'Remy', classe:'Cozinheiro', arq:'cook_gen9', de:'de Celadon',
   fala:'"Eu fechei a cozinha às duas pra vir. Se eu cair cedo, ainda dá tempo de abrir pro jantar."',
   linhas:[83, 108, 162, 80, 241, 143], golpes:['Body Slam', 'Earthquake', 'Ice Beam', 'Return'], segura:'Leftovers', ajuste:-9},
  {nome:'Rafe', classe:'Triatleta', arq:'triathletebiker_gen6', de:'da Ciclovia',
   fala:'"Vim pedalando de Fuchsia. Ainda estou aquecido, então é melhor começar logo."',
   linhas:[101, 22, 85, 78, 135, 169], golpes:['Double-Edge', 'Thunderbolt', 'Return', 'Steel Wing'], segura:'Quick Claw', ajuste:5},
  {nome:'Zara', classe:'Dançarina', f:true, arq:'dancer_gen7', de:'de Vermilion',
   fala:'"No cais eu danço pra quem chega de barco. Hoje eu vim ver quem sai daqui de pé."',
   linhas:[124, 182, 237, 40, 122, 196], golpes:['Psychic', 'Ice Beam', 'Body Slam', 'Dynamic Punch'], segura:'Wise Glasses'},
  {nome:'Elin', classe:'Turista', f:true, arq:'lady_gen6', de:'de Johto',
   fala:'"Eu vim de Johto ver o Planalto, e o guarda disse que dava pra entrar no torneio. Ninguém me avisou que era sério."',
   linhas:[162, 224, 207, 232, 181, 157], golpes:['Earthquake', 'Thunderbolt', 'Fire Blast', 'Return'], segura:'Muscle Band'},
  {nome:'Noemi', classe:'Beldade', f:true, arq:'beauty_gen7', de:'de Saffron',
   fala:'"Não olha pra mim. Olha pros meus. É deles que você tem que ter medo."',
   linhas:[53, 38, 36, 134, 197, 131], golpes:['Body Slam', 'Ice Beam', 'Psychic', 'Shadow Ball'], segura:'Focus Band'}
];
/* rosto e nome de quem se inscreve: o nome sai do sorteio, como o do
   treinador de estrada, e o rosto é só dele. Cada um tem uma chave
   (`id`) que é a vaga dele no chaveamento salvo */
const _semAcentoTorneio = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
RIVAIS_TORNEIO.forEach(r => {
  if (!r.id) r.id = _semAcentoTorneio(r.curto || r.nome);
  if (!r.arq) return;
  if (typeof NOMES_DA_HISTORIA !== 'undefined') NOMES_DA_HISTORIA.add(r.curto || r.nome);
  if (typeof RETRATO_POR_NOME === 'undefined') return;
  if (!RETRATO_POR_NOME[r.nome]) RETRATO_POR_NOME[r.nome] = 'trainers/' + r.arq;
  /* a chave salva antes guardou o nome com a classe ("Domador de
     Dragões Ronan") */
  if (r.classe) RETRATO_POR_NOME[`${r.classe} ${r.nome}`] = 'trainers/' + r.arq;
});

/* o ás de cada rodada e o tamanho do time, pelo seu time e pelas suas insígnias */
function nivelDoTorneio(rodada){ return Math.min(85, nivelDeReferencia() + NIVEL_TORNEIO[rodada]); }
function tamanhoDoTorneio(rodada){
  return Math.min(6, TAM_TORNEIO[Math.min(8, numInsignias())] + TAM_EXTRA_TORNEIO[rodada]);
}

/* Monta o inscrito da rodada: time das linhas dele, ou das do veterano */
function adversarioTorneio(rival, rodada){
  // Ezra entra com o time de verdade dele, no arco em que estiver
  if (rival.id === 'ezra' && Estado.dados.rival){
    return {id:'ezra', nome:'Ezra', curto:'Ezra', f:false, fala: rival.fala, time: timeRival()};
  }
  let linhas = rival.linhas, golpes = rival.golpes;
  if (rival.veterano && typeof veterano === 'function'){
    const v = veterano(rival.veterano);
    linhas = v.times; golpes = v.golpes;
  }
  const nivel = Math.max(5, nivelDoTorneio(rodada) + (rival.ajuste || 0));
  const time = timeDeLinhas(linhas, nivel, tamanhoDoTorneio(rodada), golpes, MORAL_TORNEIO);
  if (rival.segura && time.length) time[time.length - 1].segurando = rival.segura;
  return {id: rival.id, nome: rival.nome, curto: rival.curto || rival.nome, classe: rival.classe || '', f:!!rival.f, fala: rival.fala, de: rival.de || '', time};
}

/* o inscrito pela chave dele (o Ezra tem duas entradas, uma por humor) */
function inscritoDoTorneio(id){
  const d = Estado.dados;
  return RIVAIS_TORNEIO.find(r => r.id === id && (!r.cond || r.cond(d))) || RIVAIS_TORNEIO.find(r => r.id === id) || null;
}

/* ── a chave de dezesseis: o Torneio Aberto e a Conferência ──
   As duas competições correm na mesma chave. Cada uma diz quem se
   inscreve (quinze, além de você), como se monta o adversário de uma
   rodada e o que cada rodada paga; o resto — sorteio, as lutas das
   outras quadras, a chave que anda — é um só. t.qual diz de quem é a
   chave; t.chave[k] são as vagas de quem começa a rodada k, na ordem
   dos confrontos (a vaga 0 luta com a 1, a 2 com a 3), e a última
   casa é quem levou o título. A Conferência se registra em
   veteranos.js. */
const CHAVES = {};
CHAVES.torneio = {
  nome:'Torneio Aberto',
  premios: () => PREMIO_TORNEIO,
  inscritos: () => inscritosDoTorneio(),
  adversario(ins, rodada){
    const r = inscritoDoTorneio(ins.id);
    return r ? adversarioTorneio(r, rodada) : null;
  }
};
function chaveDe(t){ return CHAVES[(t && t.qual) || 'torneio']; }
function rodadasDaChave(t){ return chaveDe(t).premios(); }
const _embaralhar = l => l.map(r => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

/* O sorteio: quinze inscritos e você, cada um numa vaga, no dado */
function novaChave(qual){
  const gente = _embaralhar(CHAVES[qual].inscritos()).slice(0, VAGAS_TORNEIO - 1);
  const eu = Dados.entre(0, gente.length);
  gente.splice(eu, 0, {voce:true});
  const t = {qual, rodada:0, inscritos:gente, eu, chave:[gente.map((_, i) => i)]};
  t.adv = adversarioDaVez(t);
  return t;
}
function sortearChaveamento(){ return novaChave('torneio'); }

/* Quem se inscreve no Torneio Aberto: até quatro que conhecem você
   (quem, sai no dado), o resto entre os de sempre. Os de sempre são
   mais que as quinze vagas, então sobram três ou mais. */
function inscritosDoTorneio(){
  const d = Estado.dados;
  /* o Ezra só entra com o time de rival dele; o resto, com linhas */
  const pode = r => (!r.cond || r.cond(d)) && (r.linhas || r.veterano || (r.id === 'ezra' && d.rival));
  const unicos = l => { const ja = new Set(); return l.filter(r => !ja.has(r.id) && ja.add(r.id)); };
  const daHistoria = unicos(_embaralhar(RIVAIS_TORNEIO.filter(r => r.cond && pode(r)))).slice(0, DA_HISTORIA_NO_TORNEIO);
  const deSempre = _embaralhar(RIVAIS_TORNEIO.filter(r => !r.cond && pode(r))).slice(0, VAGAS_TORNEIO - 1 - daHistoria.length);
  return daHistoria.concat(deSempre)
    .map(r => ({id:r.id, nome:r.nome, curto:r.curto || r.nome, classe:r.classe || '', f:!!r.f, de:r.de || '', fala:r.fala}));
}

/* quem está do outro lado da sua luta, na rodada de agora */
function vagaDoAdversario(t){
  const vivos = t.chave[t.rodada] || [], i = vivos.indexOf(t.eu);
  return i < 0 ? null : vivos[i ^ 1];
}
function adversarioDaVez(t){
  const vaga = vagaDoAdversario(t);
  let ins = t.inscritos[vaga];
  let adv = chaveDe(t).adversario(ins, t.rodada);
  if (!adv){
    /* quem estava na vaga não existe mais (save de outra versão): a vaga
       fica com quem sobrou fora da chave */
    const dentro = new Set(t.inscritos.map(x => x.id));
    const sobra = chaveDe(t).inscritos().find(x => !dentro.has(x.id));
    if (sobra){ t.inscritos[vaga] = ins = sobra; adv = chaveDe(t).adversario(ins, t.rodada); }
  }
  if (!adv) return null;
  adv.fala = ins.fala || adv.fala;   // a fala do humor de quando se inscreveu
  adv.vaga = vaga;
  return adv;
}

/* As lutas das outras quadras. Cada lado rola uma parada de d6, um
   dado a cada dez níveis somados do time que ele levaria pra arena
   naquela rodada; 4+ é sucesso, quem tirar mais passa e o empate rola
   de novo. Ninguém vê placar: a chave só mostra quem passou. */
function forcaNaChave(t, ins, rodada){
  const adv = ins && !ins.voce ? chaveDe(t).adversario(ins, rodada) : null;
  if (!adv || !adv.time || !adv.time.length) return 1;
  return Math.max(1, Math.round(adv.time.reduce((s, p) => s + p.nivel, 0) / 10));
}
function lutaDeFora(t, a, b, rodada){
  const fa = forcaNaChave(t, t.inscritos[a], rodada), fb = forcaNaChave(t, t.inscritos[b], rodada);
  const rola = n => { let s = 0; for (let i = 0; i < n; i++) if (Math.random() * 6 >= 3) s++; return s; };
  for (let vez = 0; vez < 12; vez++){
    const sa = rola(fa), sb = rola(fb);
    if (sa !== sb) return sa > sb ? a : b;
  }
  return Math.random() < .5 ? a : b;
}

/* Fecha a rodada: a sua luta já foi (você passou ou não), as outras se
   decidem agora, e quem passa ocupa a vaga dele na rodada seguinte */
function fecharRodada(t, rodada, voceGanhou){
  const vivos = t.chave[rodada], prox = [];
  for (let m = 0; m < vivos.length; m += 2){
    const a = vivos[m], b = vivos[m + 1];
    if (a === t.eu || b === t.eu) prox.push(voceGanhou ? t.eu : (a === t.eu ? b : a));
    else prox.push(lutaDeFora(t, a, b, rodada));
  }
  t.chave[rodada + 1] = prox;
}
/* você caiu: o resto da tarde se joga sem você, até o título */
function terminarSemVoce(t, rodada){
  const R = rodadasDaChave(t).length;
  fecharRodada(t, rodada, false);
  for (let r = rodada + 1; r < R; r++) fecharRodada(t, r, false);
  return t.inscritos[t.chave[R][0]];
}
/* quem o seu próximo adversário tirou da frente, na quadra ao lado */
function quemOProximoTirou(t){
  const prev = t.chave[t.rodada - 1], vaga = t.adv && t.adv.vaga;
  if (!prev || vaga == null) return null;
  const i = prev.indexOf(vaga);
  return i < 0 ? null : t.inscritos[prev[i ^ 1]];
}
/* a chave andada até a rodada r, com você ganhando as suas: pra quem
   precisa de uma chave no meio (os verificadores, a luta salva velha) */
function chaveAteARodada(t, r){
  for (let k = t.rodada; k < r; k++) fecharRodada(t, k, true);
  t.rodada = r;
  t.adv = adversarioDaVez(t);
  return t;
}

/* Luta de torneio salva antes do chaveamento de dezesseis (três
   rodadas, sem chave): vira chave nova, com a luta de agora nas
   oitavas, contra quem já estava na sua frente */
function torneioDeAntes(t){
  if (!t || t.chave || !Array.isArray(t.adversarios)) return t;
  const novo = novaChave('torneio');
  const adv = t.adversarios[t.rodada] || t.adversarios[0];
  if (!adv) return novo;
  const vaga = vagaDoAdversario(novo);
  /* a luta de antes guardou o nome com a classe ("Domador de Dragões Ronan") */
  const r = RIVAIS_TORNEIO.find(x => x.nome === adv.nome || nomeComClasse(x) === adv.nome) || {};
  const id = r.id || _semAcentoTorneio(adv.nome);
  const nome = r.nome || adv.nome, curto = r.curto || nome;
  const ja = novo.inscritos.findIndex(x => x.id === id);
  if (ja >= 0 && ja !== vaga) novo.inscritos[ja] = novo.inscritos[vaga];
  novo.inscritos[vaga] = {id, nome, curto, classe:r.classe || '', f:!!adv.f, de:adv.de || '', fala:adv.fala};
  novo.adv = Object.assign({}, adv, {id, nome, curto, classe:r.classe || '', vaga});
  return novo;
}

/* "nas Oitavas", "na Semifinal"; "Quartas vencidas", "Final vencida" */
function naRodada(r){ return (/s$/.test(r) ? 'nas ' : 'na ') + r; }
function rodadaVencida(r){ return r + (/s$/.test(r) ? ' vencidas' : ' vencida'); }

const PREMIO_TORNEIO = [
  {rodada:'Oitavas',   dinheiro:1500,  rep:0, itens:{'Super Potion':2}},
  {rodada:'Quartas',   dinheiro:3000,  rep:0, itens:{'Hyper Potion':2}},
  {rodada:'Semifinal', dinheiro:8000,  rep:1, itens:{'Full Heal':2,'Ultra Ball':1}},
  {rodada:'Final',     dinheiro:25000, rep:2, itens:{'Ultra Ball':3,'Hyper Potion':3,'Max Revive':1}}
];

const INSCRICAO_TORNEIO = 2000;

/* ── a tarde da arena ─────────────────────────────────────
   O Torneio Aberto tem um chaveamento por dia; a Conferência, um por
   semana, no sábado. A inscrição abre de manhã e fecha às seis da
   tarde; o chaveamento sai à uma, e quem se inscreve antes espera. O
   torneio toma a tarde: no fim, ganhando, perdendo ou desistindo, o
   relógio vai até as seis. O dia em que cada um foi jogado fica em
   d.arena (a inscrição já conta: sair no meio não devolve o dia). */
const ARENA_ABRE = 6, ARENA_COMECA = 13, ARENA_FECHA = 18;
const DIA_DA_CONFERENCIA = 5;   // sábado (0 = segunda, como o Calendario)

/* null se a inscrição está aberta; senão a porta fechada, com o porquê */
function tardeDaArena(qual, semanal){
  const d = Estado.dados, r = d && d.relogio;
  if (!r) return null;
  sincronizarHora(r);
  const hoje = Calendario.hoje();
  if (semanal != null && hoje.semanaIdx !== semanal)
    return {estado:'fechado', texto:`A Conferência é aos sábados, à tarde. Hoje é ${hoje.semana}.`};
  if ((d.arena || {})[qual] === r.dia)
    return {estado:'fechado', texto: semanal != null ? 'A deste sábado já foi. A próxima é no sábado que vem, à uma da tarde.'
                                                     : 'O chaveamento de hoje já foi. O próximo sai amanhã, à uma da tarde.'};
  if (r.hora < ARENA_ABRE || r.hora >= ARENA_FECHA)
    return {estado:'fechado', texto:'A inscrição abre de manhã e fecha às seis da tarde.'};
  return null;
}
/* a inscrição: marca o dia e, de manhã, espera o chaveamento sair */
function entrarNaArena(qual){
  const d = Estado.dados, r = d.relogio;
  sincronizarHora(r);
  (d.arena = d.arena || {})[qual] = r.dia;
  if (r.hora < ARENA_COMECA) Relogio.ate(ARENA_COMECA);
}
/* o fim do torneio, como for: a tarde acabou */
function sairDaArena(){
  const r = Estado.dados && Estado.dados.relogio;
  if (!r) return;
  sincronizarHora(r);
  if (r.hora < ARENA_FECHA) Relogio.ate(ARENA_FECHA);
}
/* a reputação de cada rodada vem só na primeira vez que você passa por
   ela: repetir o torneio paga dinheiro e itens, não fama de novo */
function repDaRodada(qual, rodada, rep){
  const f = `rep_${qual}_${rodada}`;
  if (!rep || Estado.dados.flags[f]) return 0;
  Estado.dados.flags[f] = true;
  return rep;
}

/* ── disponibilidade ───────────────────────────────────── */
/* depois do fim, quem parou de competir (ou está com a licença
   suspensa) acha a Liga fechada: o motivo vem de depois.js */
function ligaFechadaDepoisDoFim(){
  const m = typeof Depois !== 'undefined' ? Depois.ligaFechada() : null;
  return m ? {estado:'trancado', texto:m} : null;
}

function statusElite4(){
  const d = Estado.dados;
  const fim = ligaFechadaDepoisDoFim();
  if (fim && !d.flags.campeao_de_kanto) return fim;
  if (d.flags.campeao_de_kanto) return {estado:'concluido', texto:'Você é {o Campeão|a Campeã} de Kanto'};
  if (numInsignias() < 8) return {estado:'trancado', texto:`Exige as 8 insígnias (você tem ${numInsignias()})`};
  return {estado:'disponivel', texto:'Ala da Elite 4 aberta'};
}

function statusTorneio(){
  const d = Estado.dados;
  const fim = ligaFechadaDepoisDoFim();
  if (fim) return fim;
  if (d.capitulo < 2) return {estado:'trancado', texto:'Volte quando tiver estrada'};
  const tarde = tardeDaArena('torneio');
  if (tarde) return tarde;
  if (d.jogador.dinheiro < INSCRICAO_TORNEIO) return {estado:'sem_dinheiro', texto:`Inscrição: ${fmtDin(INSCRICAO_TORNEIO)} ₽ (você tem ${fmtDin(d.jogador.dinheiro)})`};
  return {estado:'disponivel', texto:`Inscrição: ${fmtDin(INSCRICAO_TORNEIO)} ₽`};
}
