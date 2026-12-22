# PokéRPG — como mexer neste projeto

## Regra permanente
**Toda mudança de mecânica tem que aparecer na folha de regras** (`UI.modalRegras`,
em `js/ui/interface.js`). Mudou fórmula, limite, custo, sistema novo ou número de
balanceamento? Atualiza a seção correspondente no mesmo commit. Regra que existe no
código e não está na folha é regra que o jogador não tem como saber.

Isso não briga com o pedido de tirar as dicas: a folha de regras é o lugar onde as
regras moram, aberta de propósito por quem quer ler. O que não pode é o jogo
explicar a regra durante a partida — nada de "pra essa missão pokémons calmos
ajudam", nada de descrição de quem é quem no PokéNav. O jogador repara jogando.
A exceção pedida é o tutorial da luta (ver "O tutorial da luta"), e ela
diz o que cada botão faz, não como ganhar.

## Capítulo não sabe do futuro
Um capítulo pode **citar o nome** de um lugar aonde o jogador ainda não foi —
a carta da Liga fala do Planalto Indigo no capítulo 17, o navio vai pra
Cinnabar no capítulo 8. Isso é como o jogador descobre pra onde ir.

O que ele não pode é usar um **fato** que só se descobre depois. Se uma cena
do capítulo 32 diz "trezentas e onze, o mesmo número de baias da Estação 4",
ela está contando pro jogador uma coisa que ele só vai ver no capítulo 19 —
e pior, os capítulos condicionais (29 a 32) rodam no meio da jornada, não
no fim. Presságio insinua; não entrega.

E presságio (`ef.presagio`) **nunca diz o que vai acontecer**: nada de
"guarde isso", "isso vai voltar", "você vai precisar disso lá embaixo".
Ele repara no que está na cena e para ali. O jogador descobre jogando.

Isso não dá pra conferir com script: nome de lugar citado antes é normal e
fato citado antes não é detectável. Confere na leitura.

E o número do capítulo condicional **não é a posição dele**: o 29 roda
entre o 6 e o 7 (`DESVIOS_CONDICIONAIS`, em `condicionais.js`). Conta
que compara capítulo com número — porta de posto, evento de cidade,
contato do PokéNav, texto que muda com a história, capítulo guardado na
memória de alguém — passa por `capNaJornada(d)` (o 29 vale 6,5; número
guardado, `capNaJornada({capitulo:n})`), nunca por `d.capitulo` cru.
Com o número cru, o posto de Professor, os contatos do fim do jogo, os
titulares da Elite, a guarita nova da Rota 23 e a Pokédex Nacional
abriam no meio da jornada. O `valida.js` reprova a conta crua fora dos
capítulos (só `< 2`, `>= 2` e `> 1` passam: valem igual).

## Nome de personagem
**Registro: o das localizações dos jogos.** Samuel Oak, Giovanni, Célio, Bill,
Lorelei, Lance. Nem japonês, nem brasileiro — internacional, curto, fácil de
ler em voz alta. Sobrenome no espírito dos professores, que são todos planta:
Oak, Elm, Birch, Rowan. "Estilo do anime" aqui quer dizer o anime dublado,
que usa os nomes localizados, não os japoneses.

Cargo fica como cargo: "a atendente do Centro", "o barqueiro", "a enfermeira".
Quem carrega uma cena e assume risco ganha nome, porque nomear é como o jogo
diz que aquilo é uma pessoa — e numa história sobre instituição que
transforma bicho em "lote" e em "recurso", isso importa dentro do texto.

**No balão, o cargo vai sem o "da X"** (`rotuloNoBalao`, em `nomes.js`):
"a funcionária da guarita" aparece "A FUNCIONÁRIA" na cena da guarita,
porque o "da guarita" só repetia o que a cena acabou de dizer — foi
pedido assim. O rótulo inteiro continua sendo a pessoa: memória, nome
perguntado, rosto, agenda do PokéNav e Ficha usam ele, e fora da cena é
ele que diz quem é. Só encurta quem é chamado por ofício
(`OFICIOS_NO_BALAO`) e só o "da/do X" e o "de" com lugar ("de
Viridian"); "a vendedora de flores", "a técnica de jaleco" e "Chefe de
turno" dizem o que a pessoa é, e ficam. "A mulher da pasta" e "a mãe
da Cleo" precisam do resto pra ser alguém. O `chk-baloes` reprova dois
rótulos com o mesmo balão na mesma cena; rótulo que precisar ficar
inteiro entra em `BALAO_INTEIRO`.

Três armadilhas que já aconteceram:
- o personagem **diz o próprio nome na fala** e o balão por cima continua com
  a descrição ("Reika Ando, Correio de Kanto" debaixo de A REPÓRTER);
- dois personagens **se chamam pelo nome** no diálogo e nenhum dos dois tem
  nome no balão ("Quatro, Tetsu" debaixo de O MECÂNICO MAIS VELHO);
- a narração diz que **ela assina com o nome completo** e o jogo nunca conta
  qual é.

`ferramentas/chk-nomes.js` lista quem tem 12+ falas e nenhum nome. Não é erro
automático: recusa escrita de propósito é resposta válida — mas aí a recusa
precisa estar no texto, não ser esquecimento.

E desde `js/data/nomes.js` o jogador pode **perguntar o nome de qualquer um**
que fale com ele, em qualquer cena, pelo botão ou escrevendo no campo livre.
Isso muda o que "anônimo" quer dizer no projeto: personagem sem nome não é
mais personagem que o jogo esconde, é personagem que o jogador ainda não
perguntou. Quem não deve dizer entra em `RECUSAM_O_NOME`, com a recusa
escrita à mão — porque recusar é caracterização e não pode ser sorteada.

Quem carrega cena e se arrisca ganha nome fixo em `NOMES_FIXOS`, e a
cena em que a pessoa entra mostra o nome (crachá, placa, porta pintada)
numa linha que chama `Nomes.apresentar(rotulo)` — dali em diante o balão
usa o nome, e perguntar antes dá o mesmo nome, nunca um sorteado. Rótulo
compartilhado por pessoas diferentes em capítulos diferentes ("a
recepcionista") ganha rótulo próprio antes ("a recepcionista do Conselho"),
senão o nome de uma vira o de todas. Cargo que é função de cidade em
cidade fica em `CARGO_DE_PROPOSITO`. `chk-nomes.js` lê as três listas.

Duas ferramentas conferem tudo isso junto. `ferramentas/chk-rostos.js` lê o
código: toda pessoa que fala (fala, falante, vozes, npc, contatos, trocas,
rivais, líderes, Elite, veteranos) tem rosto pela regra do balão
(`UI.retratoFala`), o arquivo existe em `sprites_nds/`, quem carrega cena
tem nome, recusa ou cargo, quem diz o próprio nome tem o balão sabendo, e
nome fixo é apresentado em alguma cena. `ferramentas/chk-baloes.js`
renderiza no navegador toda cena (capítulos, eventos, linhas, PokéNav) e
confere cada balão de verdade: nome em cima, rosto e arquivo no disco.
Pessoa nova que fala entra com rosto em `treinadores.js` — pelo rótulo,
ou pela palavra do cargo em `ROSTO_POR_PALAVRA`.

`ferramentas/chk-lutas.js` faz o mesmo pras lutas: começa cada uma pela
função de verdade (ginásios, Elite, Campeão, torneio, o Ezra nos cinco
arcos, os rivais extras em cada arco, estrada nos quatro escalões,
veteranos, Conferência, barreiras, revanches e toda luta de cena), nas
duas fichas, vence e perde, e confere fala, rosto, time e a cena pra onde
a luta manda. Luta nova roda ali antes do commit.

`ferramentas/chk-telas.js` faz o mesmo pras **janelas e lugares**: monta
um save cheio do meio do jogo (time de seis com shiny, PC, cemitério,
mochila com TM e ferramenta quebrada, todo lugar visitado) e um do começo
(um Pokémon, mochila vazia), abre toda janela — os cinco bolsos, time,
sumário, Pokédex e as 251 fichas, PokéNav e cada contato, cartão, ficha,
diário, rota, finais, credenciais, PC, ajustes, regras, tutorial e mapa —,
toda loja comprando e vendendo, a tela de cada posto e de cada doação, o
rival na saída do capítulo, o chaveamento do torneio e da Conferência em
cada rodada, o "Qual Pokébola?", e todo lugar do mapa com cada afazer da
lista dele, e acusa erro de JavaScript e texto quebrado (`undefined`,
`NaN`, `null`, marca sem resolver, HTML vazando). Janela nova ou afazer
novo passa por ali. Texto que entra numa janela montada à mão, sem
`UI.esc`, não resolve a marca de gênero: a folha de regras já mostrou
`sentad{o|a}` assim.

Tela que monta conversa (`telaCargo`, `telaDoacao`, as do rival) chama
`UI.limpar()` **antes** de pôr o falante: o `limpar` zera
`falanteDaCena`, e o posto já saiu com metade das falas no balão do
jogador e a outra metade sem dono. Fala de posto e de doação vai por
`fala()`, nunca aspa solta. E o atalho pro Centro dessas telas
(`Jogo.hubCentro`) é o balcão da cidade (`Cidade.atender`), com licença,
conta e hora: só aparece onde tem Centro. O balcão dorme até as seis de
noite, anda um período de dia e não mexe no relógio no meio de uma cena
de capítulo; a casa, o mesmo.

## Quem manda em Kanto
A **Liga é a do esporte**: licença e Cartão de Treinador, ginásios,
insígnias, Elite, Campeão, Torneio Aberto, Conferência, o Planalto, a
passagem da Rota 23 e a do norte. Ela convoca, credencia, contrata e
manda carta; não prende, não fiscaliza e não faz política. Já fez: a
Liga tinha oficial, custódia, convênio e plenário que decidia, e virou
um governo sem ninguém dizer. Quem manda é o **governo de Kanto**:

- a **Patrulha de Kanto**, os oficiais de cinza: estrada, posto,
  barreira, custódia, apreensão, o aviso e o mandado da sua ficha (o
  campo ainda se chama `d.liga.avisos`) e a ordem de devolução e de
  detenção de quem prende lendário na frente dos outros
  (`Captura.ligaReage`). Aviso dela é `tipo:'lei'`, com o distintivo
  (`patrulha` em `icones.js`);
- a **polícia**: inquérito e crime (o incêndio de Celadon, o andar 11);
- a **Fiscalização de Kanto**, em Saffron: Pokémon selvagem, manejo,
  chamado de ataque, guia de trânsito. Foi ela que assinou o convênio
  com a CGRB, e a Hester Colman era a diretora;
- o **Conselho Regional**: quinze conselheiros que decidem. A Margot
  Heath é a conselheira regional (`'a conselheira regional'`) que senta
  de observadora na Comissão (cláusula nona) e na audiência do 25, e o
  estatuto dele dá cadeira extraordinária ao Campeão;
- a **Auditoria de Kanto**, a do posto de Investigador.

O Programa Primeiro Pokémon (caminho da Liga, 19.06 e 25.06) mostra
a divisão: a Comissão propõe, a Liga, que entrega a licença, dá o
parecer (o teste da quadra), e quem vota são os quinze conselheiros,
na reunião de quinta do Conselho no Planalto — a da convocação do 25,
numa sala que a Liga empresta. A Liga fala e não vota. Já foi um
plenário da Liga com quarenta cadeiras.

E **"da Liga" não é enfeite**: a mochila é a Mochila, o cartão é o
Cartão de Treinador, o ônibus é o ônibus. Escreve "da Liga" quando a
Liga é o assunto, e uma vez, não em cada objeto da cena. Rótulo de quem
fala não carrega instituição quando o lugar ou o ofício bastam ("o
oficial de Celadon", "a técnica do terceiro andar", "a secretária do
Planalto"). Rótulo que mudou entra em `NPC_DA_LIGA`, no `Estado.abrir`,
e papel que mudou de nome em `PAPEL_DA_LIGA`.

## Nada do mundo real
O mundo é o de Pokémon, e nele **não existe bicho de verdade**: nada de
cachorro, gato, peixe, gado, mula, cavalo, urubu, morcego. Onde o texto
precisa de um, entra o Pokémon que ocupa aquele lugar (Tauros de carga,
cardume de Magikarp, Murkrow, Zubat, Miltank no pasto), e o genérico é
**"Pokémon"**, nunca "bicho". A bola é **Pokébola** (o item na mochila
continua com o nome dos jogos: Poké Ball, Great Ball); "bola" sozinha só
quando é bola de brinquedo. Nada de encurtar. O trio Raikou/Entei/Suicune é o **trio lendário**, nunca "cães".

O mesmo vale pro que só existe no nosso mundo:
- comida de bicho real: peixe, carne, sardinha, frango viram alga, queijo,
  ovo, polpa de fruta, ração marinha;
- material de bicho real: couro vira lona ou vinil;
- marca e objeto do nosso dia a dia: fita crepe, durex, isopor, post-it,
  band-aid, xerox, papel A4, marmita (quem come, está almoçando);
- profissão e órgão: médico de Pokémon (não veterinário), controle de
  bichos (não zoonoses), registro comercial (não CNPJ), número de documento
  (não CPF), imposto da casa (não IPTU), Kanto (não União); sem "Ltda.";
- religião, festa e esporte reais: sem Deus, missa, igreja, padre, Natal,
  futebol — a conversa de bar é sobre a Liga, a vigília é na Torre.

Expressão que carrega bicho no meio também sai: "burrice" é besteira,
"pé de cabra" é alavanca, "galo na testa" é calombo, "motor de quarenta
cavalos" é motor forte. Item que muda de nome ganha conversão em
`Estado.abrir`, senão some da mochila de quem já tinha.

## Não existe HM
Nenhum Pokémon aprende "Corte" ou "Surf" aqui. O que existe:

- **machado** e **picareta** são objeto de mochila, comprados na ferragem;
- **atravessar água** pede tipo Água de porte médio ou grande;
- **voar** pede tipo Voador de porte grande que voe de verdade — Doduo,
  Dodrio e Gyarados têm o tipo e não decolam, e estão em `NAO_DECOLA`. É
  também o Fly do mapa: com ele, o mapa leva a qualquer cidade já pisada;
- **forçar** pede porte grande, de qualquer tipo;
- **iluminar** pede lanterna (gasta pilha) ou bicho que emita luz (não gasta).

Porte e luz moram em `js/data/porte.js`, por número de dex. `Campo.cortar()`,
`.surfar()`, `.voar()`, `.forcar()`, `.quebrar()` e `.iluminar()` devolvem
`{pode, quem, como, falta}` — sempre com o `falta` preenchido, porque a cena
precisa poder **dizer o que falta** em vez de esconder a opção. Ver a porta
fechada é o que faz querer a chave.

Cena nova que dependa disso entra em `js/story/campo.js`, com `portaDeCampo()`
pro rótulo que muda sozinho. `ferramentas/chk-campo.js` confere.

E quatro coisas de gente que não abrem caminho no mapa, mas pesam: a
**corda** (`Campo.descer()`), a **máscara de pó** (`respirar()`), a
**bota de borracha** (`isolar()`) e o **cobertor térmico**
(`aquecer()`). Elas vendiam efeito que não existia, e hoje cada uma
tem: a corda abre o buraco no fundo da fenda da pedreira (capítulo 4)
e amacia a escalada da onda (13) e o muro do portão verde (29); a
máscara abre a poeira da detonação (4) e segura o pó do vasculhar que
falha em caverna, montanha e vulcão (`AMBIENTES_DE_POEIRA`, que tira 1
de HP de quem não tem); a bota segura o choque do Pikachu (3), do cabo
do Monte da Lua (5) e da seccionadora da usina (10); o cobertor
segura o frio de Fuchsia e da travessia das Seafoam (13) e a noite no
concreto do galpão (10), e no acampar dá +1 dado de Resistência — na
montanha e nas Seafoam (`AMBIENTES_FRIOS`, `LUGARES_FRIOS`) quem dorme
sem ele perde 2 de HP e o time recupera no máximo o do parcial. Cena
nova que machuca por queda, poeira, choque ou frio pergunta pela
capacidade no `hp` (`hp:d=>Campo.isolar().pode ? -1 : -4`).

## A arena sai do lugar
São **duas coisas separadas**, e confundir as duas dá bug:

- o **cenário** é uma imagem por ambiente, em `sprites_nds/arenas/`;
- a **arena** é o grupo de ambientes que compartilham o tipo de chão, e é
  ela que manda nas bases sob os pés e no gradiente de reserva.

Nove ambientes, nove cenários, cinco arenas. O mapa das duas coisas está em
`js/data/arenas.js` (`FUNDO_POR_AMBIENTE` e `ARENA_POR_AMBIENTE`):

- `campo`, `floresta` → grama;
- `agua` → água;
- `caverna`, `montanha`, `vulcao` → rocha;
- `cidade`, `ruina`, `cemiterio` → piso duro;
- ginásio, Elite dos Quatro, torneio e Conferência entram **por cima de tudo**,
  na quadra (`Arenas.ehQuadra`); luta marcada em arena passa `arena:'ginasio'`.

A quadra é a única arena sem imagem — fundo de ginásio livre não existe pra
baixar — então ela é pintada em CSS: arquibancada com a fileira de luzes e a
torcida, refletor, e as linhas da quadra em perspectiva (um SVG embutido no
próprio CSS: o retângulo que afina pro fundo, o meio e o círculo).

Três armadilhas que já aconteceram aqui:

- **URL dentro de `var()`.** O navegador resolve caminho relativo pela pasta
  do CSS, não pela da página, e o fundo some calado. Por isso `Arenas.fundoDe()`
  devolve caminho absoluto (`new URL(rel, document.baseURI)`).
- **Enquadramento único não serve pras nove.** O mar da praia está no alto da
  imagem e a lava do vulcão no pé dela; cada ambiente tem o seu `--ar-foco` no
  CSS. Cenário novo entra com o foco junto.
- **A arena empilhada do celular saiu.** Ela existia porque a faixa única
  deixava o segundo lutador no escuro e esticar a imagem numa caixa alta
  ampliava demais. Hoje a cena é uma só em toda largura, no formato dos
  jogos: a imagem cobre a arena inteira, e no celular a cena é a mesma,
  menor (290 px de altura), com os dois lado a lado. Caixa larga não
  amplia a imagem: a de 753×500 cabe quase inteira.

Os dois lutadores ficam **na diagonal**, como no Showdown, pra qual os
cenários foram desenhados: o seu embaixo à esquerda, maior (está mais perto
de quem olha), o de lá mais alto à direita, menor. Quem manda são as
variáveis da `.arena`, por largura de tela: `--cena-alt`, `--arte-eu` e
`--arte-ele` (o quadro de cada um), `--x-eu`/`--x-ele` (o meio de cada um)
e `--pe-eu`/`--pe-ele` (a altura do pé). Se os dois pousassem na mesma
linha, um deles estaria flutuando sobre o chão que a imagem desenha.

Cada `.arte` é uma caixa do tamanho do quadro do sprite, posta na cena
pelo pé: a borda de baixo é o chão, e **a base (a sombra) mora ali**, no
`::after` da própria caixa — sombra descolada do pé é bicho flutuando, e
foi assim que já quebrou. O `.lutador` não desenha nada
(`display:contents`): arte e ficha são camadas da cena, e as classes dele
(`fixo`, `caido`, `capturado`, `por-entrar`) continuam valendo pros
filhos. Medir o `.lutador` com `getBoundingClientRect` dá zero; quem
precisa de posição mede a `.arte`, o sprite ou a `.arena`.

As camadas, de baixo pra cima: cenário (0), fundo de golpe do Showdown
(1), os dois Pokémon (2; quem ataca sobe pra 4 durante a cena), clima e a
bola do arremesso (5; a bola entra depois e fica por cima), efeitos de
golpe (6) e as fichas de HP (8), que nada cobre.

O **fundo do site** sai da **cor do jogo** que quem joga escolhe nos Ajustes
(`CORES_MOLDURA` em `interface.js`, `data-moldura` em `estilo.css`): cada
cor é um conjunto inteiro — degradê de fundo (`--fundo-topo`,
`--fundo-site`, `--fundo-pe`, brilho em `--fundo-brilho`), painel, borda
e texto secundário. O padrão é o verde-mar da abertura (`kanto`), e quem
tinha escolhido o azul-noite de antes continua nele; "Do capítulo" deixa
o tom de cada capítulo mandar no painel. A inscrição e a película do
cenário leem as mesmas variáveis; a abertura tem o céu dela (ver "A
abertura"). Cor nova entra com as quatro do fundo.
A abertura toma a tela inteira (`body.na-titulo`, que tira a coluna
do `#app`); a tela de morte fica no meio (`body.na-abertura`).

Fora da batalha, o **fundo da página** também é o lugar: `CENARIO_POR_LOCAL`
(em `arenas.js`) dá um cenário a cada ponto do mapa — os nove da batalha
nas rotas e cavernas, mais `prado.png` (Rota 1) e `gelo.png` (Seafoam) —,
e **cada cidade tem o mapa dela nos jogos**: o de HeartGold/SoulSilver,
que o PokéWiki monta inteiro, sem ninguém andando por cima, recortado
em volta do marco por `python3 -I ferramentas/recortar-cidades.py
<pasta>` em `sprites_nds/arenas/<cidade>.png` (os endereços estão no
script). Foi pedido assim: os panoramas desenhados aqui saíram, e entre
os mapas de GBA e os de DS ficaram os de DS, "que são mais bonitos".
Cinnabar é a exceção, com o de FireRed/LeafGreen: a de HeartGold/
SoulSilver é a ilha depois da erupção, sem o laboratório e o ginásio
que a história ainda tem, e capítulo não sabe do futuro. A Lavender de
lá tem a torre do rádio onde ficava a Torre, e serve de torre. Os
arquivos vão com 256 cores (o artefato publicado tem teto de 16 MB), e
a placa e o fundo escalam liso (`image-rendering:auto`, no `pele.css`):
no celular a placa mostra o mapa com menos da metade do tamanho, e o
vizinho mais perto serrilhava telhado e sumia com cerca. A placa do
lugar recorta uma faixa da imagem; no mapa da cidade ela desce até o
marco por `FOCO_DO_CENARIO` (`--cenario-foco`). Cidade nova entra no
recorte, no mapa e no foco. Em cena
de capítulo cujo ambiente não é o do lugar, vale o do capítulo. É só
estética, fica escurecido e puxado pro tom do capítulo, e entra por
`UI.pintarCenario()`, chamado no `topo()` de toda tela. Lugar novo em
`LOCAIS` precisa de entrada aqui também.

Capítulo que anda por mais de um lugar escreve `ambiente` como função da
cena (o 17 começa no Centro de Viridian, sobe a trilha da Rota 23 e acaba
numa clareira), e quem lê o ambiente do capítulo passa por
`Arenas.doCapitulo(cap)`, nunca por `cap.ambiente` direto.

Ambiente novo em capítulo ou em `LOCAIS` tem que entrar nos dois mapas junto,
senão cai no fundo de reserva sem ninguém perceber. `ferramentas/chk-arenas.js`
confere arena, imagem no disco, desenho no CSS e foco de enquadramento. Cena
que precise fixar a arena passa `arena:` na batalha.

As imagens de cenário vieram dos fundos de batalha do Pokémon Showdown
(`play.pokemonshowdown.com/fx/bg-*.png`), mesma categoria de arte de fã dos
1264 sprites que o projeto já embute. Crédito no README.

## A arte é de corpo inteiro
Frente e costas são Black/White, em `battle/front_full/`,
`front_full_shiny/`, `back_full/` e `back_full_shiny/`. As de HG/SS
enquadram de perto e cortam nas bordas. Os **ícones de equipe**
continuam HG/SS: ícone é outra arte, não a mesma imagem reduzida.

**Em movimento, são as GIFs animadas de Black/White da PokeAPI**
(`battle/front_ani/`, `back_ani/` e os `_shiny`), em batalha, Pokédex,
PC e sumário. Elas vêm recortadas no tamanho do bicho e com o pé na
borda de baixo — todo mundo na mesma escala de pixel, Bulbasaur pequeno
e Lugia enorme, como no jogo. `ajustarSpriteAni` desenha cada uma na
escala que o CSS dá ao quadro de 96 px da arte parada (`.ani`), e na
arena soma à margem os 24% que a arte parada tinha embaixo do pé.
Quem mede a arte pergunta `peDoSprite(img)` (76% na parada, 100% na
GIF) — `Efeitos.alvo`, a cena do Showdown e o desmaio já perguntam.
Com GIF o repouso é o da própria GIF: o `AnimadorSprite` não respira
por cima. A PokeAPI tem arquivo trocado: o Rattata animado de costas
era o de Alola, e o seu Rattata virava de Alola na luta. O certo veio do
Showdown (`gen5ani-back`, a mesma coleção), e `python3
ferramentas/chk-arte.py` confere cada GIF contra a arte parada da mesma
vista, pela cor: GIF nova ou trocada passa por ali. Sem a GIF a `<img>` cai sozinha na arte parada
(`spriteParado`). O `pokerpg.html` **embute as GIFs**
(`SPRITES_SO_NO_UNICO` no `build.py`; ~42 MB, ~4 s pra carregar); o
`artefato.html` não, porque a publicação tem teto de 16 MB. Lá elas vão
**do lado da página**, e uma versão do artefato guarda **no máximo 512
arquivos** (a publicação recusa o 513º), contra 1.051 GIFs. Por isso
são dois caminhos, que o build escreve no `SPRITES_ANI_AO_LADO` do
artefato:
- as normais de frente e de costas dos 251 vão como **arquivos**, no
  mesmo caminho da pasta (`sprites_nds/battle/front_ani/25.gif`), e
  carregam como qualquer `<img>` (502 arquivos);
- o resto chega **por fetch** na primeira vez que aparece (`AniDeFora`,
  em `sprites.js`): o shiny que é o normal com outra paleta monta-se em
  cima do arquivo normal, com as tabelas que vão na página (as mesmas
  363 do arquivo único), e o shiny que difere em outra coisa e os de
  Hoenn vêm em **pacotes JSON** (`pacotes-ani/`, um base64 por GIF, a
  frente e as costas do mesmo bicho no mesmo pacote), que o build gera
  fora do git. Até a GIF chegar, a arte parada fica no lugar
  (`data-ani-depois`), e ela entra por cima quando chega: a imagem velha
  fica na tela até a nova estar pronta, e só no `load` (ouvinte de
  captura, antes dos outros) a classe muda, o tamanho se acerta e o
  animador para de respirar. Da segunda vez em diante o `<img>` já sai
  com a GIF.

Publicar o jogo é publicar o que o build lista em
`artefato-arquivos.json` (a página, as 502 GIFs e os pacotes: 508
arquivos; o `publish_files` leva 256 por vez, e o que ainda não subiu
cai na arte parada). Arquivo novo do lado da página conta nesse teto,
e o build avisa quando passa. Por `file://` o navegador não deixa
fazer fetch: ali o que vem por pacote fica parado, e o `chk-celular`
passa assim. O teste do fetch é o `node ferramentas/chk-publicado.js`
(depois do build): ele serve a página por HTTP só com o que o
`artefato-arquivos.json` lista, e confere o shiny pela paleta, o de
pacote, o de Hoenn, o Smeargle do tutorial, os bytes de cada GIF
montada contra a original e que nada fora da lista é pedido. Mexeu no
`AniDeFora` ou no que o build põe do lado da página, roda ali. Foi o relatório da
jogada que pediu: o jogo publicado era todo parado, menos a abertura
(ver "A abertura"), que continua embutida pra animar antes de qualquer
arquivo chegar.

O `pokerpg.html` fica no repositório e tem que ficar **abaixo de 50 MB**,
o aviso do GitHub (já passou: 57 MB). O que segura é a paleta: 363 dos
502 GIFs shiny são o GIF normal byte a byte, menos as tabelas de cor, e
esses vão só com as tabelas (`SPRITES_PALETA`, do `build.py`); o
`sprites.js` monta o arquivo na primeira vez que alguém pede, com as
tabelas do shiny nos bytes do normal — o mesmo arquivo, byte a byte. O
build decide sozinho quem vai assim (`tabelas_de_cor`), e o que difere
em outra coisa (tela de outro tamanho, quadro, tempo) vai inteiro. GIF
trocada de um lado só sai da conta sozinha, mas pesa: medir o arquivo
depois do build. O build diz quantos foram pela paleta.

Duas consequências que mordem e já estão no CSS. Os dois números
foram **medidos** pelo canvas nas 251 espécies, não chutados:

- a arte guarda **24% do quadro em transparência embaixo**, nas duas
  vistas, então sem puxar pra baixo o bicho flutua acima da própria
  sombra;
- ela ocupa **53% do quadro**, contra 62% da antiga de frente e 76%
  da antiga de costas, então sai menor na tela sem ter encolhido. Por
  isso o quadro da arena é grande: 192 px o seu e 160 px o de lá no
  computador (2x e 1,67x a arte de 96), 128 e 104 no celular. O
  lutador aliado fica maior que o inimigo de propósito, o que também
  acerta a perspectiva — é ele que está mais perto de quem olha.

Trocar de conjunto de arte é mexer em **quatro telas**, não só na
batalha: combate, ficha da Pokédex, varredura da Pokédex e PC. O
`grep` de `imgSprite` acha todas.

**Nunca escreva `filter` direto num sprite.** O estado dele mora em
`--fx-sprite`, e quem quiser somar um efeito escreve
`var(--fx-sprite, opacity(1)) mais-alguma-coisa`. Um `filter` com
seletor mais específico já apagou a silhueta uma vez — e silhueta
apagada é o jogo entregando de graça espécie que o jogador ainda não
catalogou, além de sumir com o brilho do shiny. `opacity(1)` é o
não-efeito, porque `none` não pode ser somado a outro filtro.

E **testar porte só de um lado não vale**: o adversário tem três
estados que o seu nunca tem — catalogado, silhueta e brilhante — e foi
testando sempre com o mesmo Rattata pequenininho que a silhueta quebrada
passou batida.

Pasta que saiu de uso fica na árvore mas entra em `SPRITES_FORA`, no
`build.py`, senão o arquivo único carrega megabytes que ninguém pede.
`ferramentas/chk-sprites.js` confere as duas pontas: pasta apontada
tem que existir e estar completa, e o build não pode pular pasta em
uso. Caminho pra pasta ausente não quebra nada — cada `<img>` se apaga
sozinha — e é por ser silencioso que precisa de script.

## Ícone de item e arremesso da bola
Ícones em `sprites_nds/items/`, 30×30. `ITEM_SPRITE` (em `js/data/sprites.js`)
vai do nome que **o jogo** usa pro arquivo, e só entra item com equivalente
exato nos jogos.

**Item que existe nos jogos tem o nome dos jogos**: Fire Stone, Water
Stone, Thunder Stone, Leaf Stone, Sun Stone, Repel, Ether e Fresh Water
saíram de "Pedra do Fogo", "Repelente", "Éter" e "Água Fresca", que
destoavam da Moon Stone e do Potion do lado (o `ITEM_NOVO` converte o
save). Na fala e na narração o substantivo comum continua português
("vende mais repelente que Poké Ball"). A TM diz a geração na mochila
(Red/Blue ou Gold/Silver), porque o número se repete entre elas.

**Item de segurar é sempre um dos jogos**, com o nome e o ícone deles:
Leftovers, Focus Band, Muscle Band, Wise Glasses, Eviolite, Quick Claw,
Soothe Bell, Amulet Coin e Exp. Share. O Colete de Lona e a Botina Leve
eram inventados, com desenho nosso, e repetiam o Eviolite e o Quick Claw
do livro; o Resto de Ração e os outros eram itens dos jogos com nome
traduzido. O Quick Claw (+2 na iniciativa) e o Eviolite (+1 de
Vitalidade e de Instinto contra dano) têm o efeito do Pokérole 3.0, e o
Eviolite só pega em quem ainda evolui, por qualquer caminho
(`aindaEvolui`, lido no `efeitoSegurado`); os outros o livro não tem, e
o efeito é o dos jogos traduzido pra parada de dados. A lista inteira,
com o efeito de cada um, está na folha de regras. O `chk-icones` reprova
segurado sem ícone dos jogos e luta que segura item que não existe, e
nome que muda entra no `ITEM_NOVO` do `Estado.abrir`.

**Nome de item de história diz o que a coisa é, não de onde ela veio.**
Era "Rádio da companhia", "Binóculo do pai do Sr. Poplar", "Medidor com a
agulha no fim da escala": a cena já contou de onde veio, e o nome na
mochila e no "Recebeu" repetia. Hoje é "Rádio", "Binóculo", "Medidor". O
"da X" fica quando separa duas coisas que podem estar na mesma mochila
(Caderno do Rook e do Toby, Chave do subsolo e do portão, as duas
medalhas de natação) ou quando é o nome da coisa (Crachá da Limptotal,
Caderno 6 do Dr. Fuji). Nome que muda entra no `ITEM_NOVO`.

**O nome não diz a cor que o desenho mostra.** Era "Mochila Azul" com a
mochila azul na frente. A bolsa tem nome do que ela é (Mochila
escolar, Mochila de resgate, Bolsa de festa) e a cor mora na ficha
(`cor` em `BOLSAS_VENDIDAS`, lida por `nomeDaCorDaMochila`); a de casa
é só "Mochila", com a cor da inscrição. E cada bolsa da loja tem o
**desenho dela**, do que o nome e a descrição dizem (`BOLSAS_DA_LOJA`
no gerador, mapa em `ITEM_PIXEL`): a escolar de alto arredondado e
bolso, a de acampamento com o isolante enrolado e o cantil, a de carga
de lona velha com bolsos dos lados, uma correia e a fivela de latão (a
armação de metal que ela tinha não estava na descrição, e por fora da
mochila inteira ela parecia um armário: desenho sai do texto), a térmica
acolchoada, a de algodão de sacola, a
de festa com a corrente. Eram treze no mesmo desenho, só trocando a cor;
o desenho de cada cor (`mochila_azul`, `bolsa_verde`) ficou pra de casa,
pra da descrição e pra de história. Item de história cuja cor o
desenho mostra também fica sem ela: o Crachá da Limptotal tem o
crachá verde (`cracha_verde`), o Caderno do Rook o caderno azul. O
`chk-icones` reprova desenho de cor com a cor no nome e duas bolsas da
loja no mesmo desenho. Cor que o
desenho não mostra continua no nome quando diz o que a coisa é (a via
amarela é a cópia do formulário; a caminhonete branca é o carro).

Ferramenta que só existe aqui
(Machado, Picareta, Lanterna…), a Ração, a Bandagem, as mochilas, o que
a rede te dá e o papel de enredo ganham **desenho em pixel no jeito dos
ícones dos jogos** — 30×30, contorno cinza-escuro, luz de cima à
esquerda, três tons e o brilho —, gerado por `python3
ferramentas/desenhar-itens.py` em `sprites_nds/items/nossos/` (com
`--folha f.png` sai a folha ampliada ao lado de ícones dos jogos). O
mapa nome → arquivo é `ITEM_PIXEL` (`js/data/icones.js`); mochila e
bolsa saem pela cor da ficha delas (`ITENS_INFO[nome].cor`, desenhos em
`CORES_DE_MOCHILA`), e o que a história te dá sai
pelo que a coisa é (`arquivoDoDesenho`: papel, caderno, jornal,
envelope, pasta, prancheta, crachá, chave, foto, mapa, etiqueta, rádio,
medidor, apito, binóculo, pena, placa, fita, lata, luva, garrafa, pote,
muda, rede, lanche, pipoca, sacola, taça…), em `desenhoDoItem`. O
`pacote` é a sobra: já foram 61 itens ali, apito, binóculo, rádio e a
Poké Ball velha com cara de caixa de papelão, e o
`ferramentas/chk-icones.js` reprova item que cai nele. Papel de
enredo que é a coisa dos jogos vai pelo `ITEM_SPRITE`: a Pena Arco-Íris
é a Rainbow Wing de HG/SS, e a Poké Ball velha é a Poké Ball. Item
novo sem equivalente entra no gerador e no `ITEM_PIXEL` (ou numa regra
do `arquivoDoDesenho`); o `chk-sprites` confere que todo arquivo
apontado existe. Antes eram
vetores chapados e destoavam dos ícones dos jogos do lado. Lugares,
ações e opções do Centro usam os ícones de traço do mesmo arquivo
(`svgIcone`, `iconeDoAfazer`): afazer novo com id novo entra lá.

A **mochila tem os bolsos dos jogos** (`BOLSOS`, em `sprites.js`): Itens,
Remédios, Pokébolas, TMs e Itens-chave, com os ícones de bolso de
Platinum em `sprites_nds/items/bolsos/`. O bolso sai da categoria do
item (`bolsoDoItem`); ferramenta que acaba (`CONSUMIVEL_DE_CAMPO`: Pilha,
Isca) é item comum, a que fica é item-chave. Categoria nova entra num
bolso, senão cai em Itens-chave. Na luta, TMs e Itens-chave não abrem.
**Pokédex, PokéNav, Cartão de Treinador e Mapa moram em Itens-chave**
(`APARELHOS`, em `interface.js`): tocar abre, e o aparelho aberto tem no
topo o caminho de volta (`abasMochila`, que agora devolve a barra
"‹ Mochila"). Os ícones são os de menu dos jogos — Pokédex e Cartão de
Platinum, PokéNav de Ruby/Sapphire/Emerald — do acervo da Bulbapedia.

A **mochila aberta** (`UI.modalItens`, `.modal.mochila-cheia`) é a dos
jogos de hoje: no alto, o desenho em pixel da bolsa que você carrega
(`desenhoDaBolsa`: a da loja com o desenho dela, a de casa pela cor
de `mochilaAtual().corNome`), o nome e o zíper; embaixo, os bolsos (coluna no computador, faixa no celular),
a lista do bolso e a **ficha do item tocado** (`fichaMochila`; sem item
tocado — bolso vazio, ou só aparelhos — o lugar dela fica vazio, sem
forro, e no celular nem aparece: ela já mostrou a bolsa ali, com o
nome, e parecia item): o ícone
grande no pedestal, a categoria, quantos tem, o desgaste, a conta, a
descrição e os botões do que dá pra fazer (Usar, Ensinar, Dar pra
segurar, Usar esta bolsa, Descartar; na luta, Arremessar e Usar, por
`usarNaLuta`). TM, pedra e item de segurar mostram o time de relance
(quem aprende, em quem funciona, quem tem a mão livre). Lista tem uma
linha por item (`linhaMochila`, com `data-item`, nunca o nome dentro de
aspas no `onclick`), e o que não serve na luta fica apagado com o
motivo na ficha. A janela tem altura fixa e trocar de bolso, de item ou
de bolsa redesenha só o miolo (`mioloMochila`): reconstruir a janela
fazia ela abrir de novo a cada toque. O × no canto vem de `com-x` na
classe do `UI.modal` (fecha por fora e no Esc, como o Fechar). Setas
andam na lista e Enter faz o primeiro botão da ficha.

A **loja tem cor própria**, a do Poké Mart (`.modal.loja`): toldo
listrado, placa azul, visor da caixa e etiqueta de preço; a mochila
continua na cor da bolsa que você carrega.

O arremesso segue uma máquina de estados (`UI.animarArremesso`): arco de
Bézier até o alto, sobre a cabeça → abre, um raio vermelho pega o Pokémon,
ele fica vermelho com linha de aura (o recolher do anime) e encolhe pra
dentro → cai na vertical até a base → chacoalha 15° pra cada lado
com 0,5 s entre validações → brilho, ou abre e o sprite de frente volta.

**A animação obedece ao dado, nunca o contrário.** `Captura.tentar` grava
em `Captura.ultimo` o desfecho e o número de chacoalhadas de cada uma das
sete saídas (captura, escapou, rompeu, recusou, quebrou…), e a tela lê
dali. Saída nova em `captura.js` tem que chamar `anima(...)`, senão a bola
não voa.

Três armadilhas que já aconteceram aqui:

- **`opacity` inline não esconde o sprite.** Ele entra com a animação
  `surgeSprite` (fill both), e animação CSS ganha de estilo inline: o
  Pokémon ficava de pé ao lado da bola que devia estar com ele dentro. Use
  `visibility`.
- **A máscara branca é um clone, nunca o sprite.** O `filter` dela começa
  com `brightness(0)`, que mata a cor antes do `invert` pintar de branco —
  medido: saturação 0,04 na máscara isolada, com espécie não catalogada.
- **Meia volta a mais e a bola pousa de cabeça pra baixo.** O giro do voo
  termina em volta inteira (`GIRO = 720`).

A bola **na arena** é a da mochila de Black/White, da PokeAPI
(`sprites/items/gen5`), em `sprites_nds/animations/pokeball/{tipo}-ball.png`,
por `spriteDaBola(nome)` — a mesma geração dos sprites de batalha, e 24 px
a 1,25× dá a escala da arena. O ícone da mochila continua o outro. A
PokeAPI não tem arremesso, bola aberta nem captura animada: o movimento é
nosso. A mesma entrada pela bola serve aos dois lados
(`Efeitos.entradaPorBola`): o seu sai da bola em que foi pego, o do
treinador adversário sai da mão dele no fundo (`bolaDoAdversario`: Elite
e Conferência de Ultra Ball, líder e veterano de Great Ball). Selvagem
não tem bola. E o aviso de troca no motor sai **depois** de trocar o
lutador: com o `ev` antes, a foto é a do antigo e a tela não vê a troca.

Bola aberta, brilho e inclinação não têm arquivo: os endereços de
`ball_open` e `sparkle` dão 404 na origem, e `tilt_left`/`tilt_right` são
byte a byte a bola fechada. A aberta é a fechada cortada ao meio, a
inclinação é rotação e o brilho é desenhado.
Ela abre **pela costura**: as duas cascas se afastam na vertical, na
mesma medida (`ABRE_CASCA`), e o clarão sai da fenda do meio; nada gira.
Capturou, a ficha de lá ganha `.capturado` (corpo e sombra somem e não
voltam no redesenho) e a bola pisca três vezes e some. Quem mede a arte
pra máscara branca espera ela carregar (`Efeitos.spritePronto`): GIF
sem carregar tem o tamanho do quadro inteiro, e a máscara saía gigante.
Quem espera confere, na volta, se a arena ainda está na tela: a
entrada pela bola quebrava medindo uma arena que a luta encerrada já
tinha tirado.
A sombra (`.arte::after`) some com HP zero (`.sem-sombra`, `.caido`).

## O turno é encenado
`Batalha.ev()` põe em **todo** evento uma foto dos dois lutadores e do
treinador (`fotoA`, `fotoI`, `fotoJ`: uid, hp, hpMax, status). O motor
continua resolvendo o turno inteiro de uma vez; `Efeitos.encenar`
(`js/ui/efeitos.js`) toca a lista um evento por vez e anima o que mudou
de uma foto pra outra: golpe (`lado` no evento), dano (pisca três vezes,
barra desliza), cura (brilho verde), condição nova, troca de lutador. Só
no fim a arena se redesenha com o estado final.

Consequências:
- **evento novo passa por `this.ev`**, nunca por `eventos.push` direto,
  senão ele chega sem foto e a tela não sabe o que animar;
- a arena não se redesenha no meio do turno; quem precisa (troca) chama
  `UI.atualizarArena()` e repinta as barras com a foto do instante;
- `atualizarArena` marca `.fixo` quem já estava lá, pra arte não "entrar"
  de novo a cada turno.

Golpe é **a animação do próprio Showdown**. `js/data/golpes-showdown.js`
é gerado por `node ferramentas/gerar-golpes-showdown.js <pasta dos .ts>`
(`battle-animations-moves.ts`, CC0, e `battle-animations.ts`, MIT, do
`pokemon-showdown-client`), com os 212 golpes de `GOLPES` e o que eles
chamam por dentro; as imagens ficam em `sprites_nds/animations/showdown/`.
Golpe novo em `GOLPES` pede rodar o gerador de novo. Quem toca é
`CenaShowdown` (`js/ui/cena-showdown.js`): uma cena de mentira anota
`showEffect`, `backgroundEffect`, `anim` e `delay`, e depois tudo roda com
Web Animations. Quatro coisas que já morderam aqui:
- **posição**: a profundidade `z` anda pela linha entre os centros dos
  nossos dois lutadores, e `x`/`y`/tamanho crescem pelo tamanho do
  sprite — pela distância, os efeitos saíam enormes e o pulo do Tackle
  saía pelo teto da arena. A altura ainda é limitada pelo céu que a
  arena tem acima do bicho de lá;
- **fundo** (céu escuro do Thunder, roxo do Psychic) cobre a cena
  inteira por baixo dos dois Pokémon (`.arena > .sd-fundo`); as fichas
  de HP flutuam por cima dele pela camada, nunca por conta;
- **cópia de sprite** (rastro do Quick Attack) leva o `filter` do sprite:
  sem isso a silhueta vira bicho colorido e entrega a espécie;
- **quem ataca fica por cima** do outro durante a cena (a `.arte` dele
  sobe de camada), senão o pulo do Tackle e o rastro do Quick Attack
  passam por trás do bicho de lá.

Golpe que o Showdown deixa vazio (Earthquake, Reflect, Substitute…) cai na
animação nossa, em `Efeitos.golpe`: imagens de efeito do Showdown em
`sprites_nds/animations/moves/`, com os nomes de arquivo do roteiro
(`physical_scratch`, `special_fire`, `stat_boost`…). Os endereços dos
roteiros eram **ícones de item da PokeAPI** — Fire Stone, X Attack, disco
de TM, Potion — e isso já aconteceu três vezes: link de
`sprites/items/` nunca é animação. Confere a imagem antes de usar.
Essa animação nossa: físico investe e bate pelo jeito
(`jeitoDeBater`), especial brilha 0,2 s na cor do tipo e o projétil de
`FX_TIPO` viaja, status solta `stat_boost`/`stat_drop`.

**Golpe que erra vai pro lado**, como no Showdown. O evento do golpe
sai antes da rolagem de precisão, então quem decide como ele acaba
marca o próprio evento (`Batalha.ev` devolve o evento): `errou:true`
quando a precisão falha, `'esquiva'` quando o outro gasta Vontade e
sai da frente. A encenação toca o golpe inteiro contra o
`missedPokemon` de lá — um alvo invisível na altura de quem levaria o
golpe, 100 pontos da cena do Showdown pro lado de dentro
(`CenaShowdown.pontoDoErro`; a nossa animação erra pro mesmo ponto,
`Efeitos.alvoErrado`). Investida, projétil e estalo vão até ali, e
quem não foi acertado não treme nem pisca: o alvo é um ponto, e ponto
não tem sprite (`Efeitos.sprite` não acha nada). Na esquiva ele salta
pro lado de fora e fica lá enquanto o golpe passa
(`AnimadorSprite.esquivar(lado, segura)`). Desfecho novo em que o
golpe não chega marca o evento do mesmo jeito, senão a tela mostra o
acerto e o texto diz que errou.

## O tamanho da letra
Quem joga escolhe nos Ajustes **Pequena, Normal, Grande ou Maior**
(`TAMANHOS_DA_LETRA`, `Letra`, em `js/ui/letra.js`), e a escolha fica
no navegador ('jc-letra'), valendo pras três jornadas. Cresce o que se
lê — a história e as falas (`.narrativa`, que também é a descrição do
lugar, o aviso que é fala e a conversa do PokéNav), as opções
(`#app .escolhas`) e as tarjas de aviso (`.avisos > .aviso`) — pelo
`zoom: var(--letra-ler)` desses blocos, então o rosto do balão e a
bolinha da tecla crescem junto. O alto da tela, a luta e as fichas
ficam do tamanho delas: são de relance.

Duas coisas: bloco com zoom **não entra noutro bloco com zoom** (o
aviso que é fala já é `.narrativa`, e por isso o zoom pega o `.aviso`,
não o `.avisos`), e bloco com zoom mede largura na conta dele — a
coluna de 48rem divide pelo fator (`calc(48rem / var(--letra-ler))`),
senão a letra maior alargava o texto além da placa.

## A velocidade da luta
Quem joga escolhe **1×, 2× ou 3×** no botão do canto de cima à direita
da arena (`Velocidade.botao()`, desenhado no `atualizarArena`) ou nos
Ajustes (`Velocidade.ajustes()`), e a escolha fica no navegador
('jc-vel-luta'). O botão mora fora de `#acoes` de propósito: o menu
apaga (`.esperando`) enquanto o turno é encenado, e é justo aí que se
quer apertar. Só a encenação muda; dado, conta e turno são os mesmos,
nada é pulado.

**Todo tempo da luta passa por `Velocidade`** (`js/ui/velocidade.js`):
- espera: `Velocidade.ms(ms)` — o `Efeitos.esperar` já passa;
- Web Animations: `Velocidade.acelerar(el.animate(…))`, que põe o
  `playbackRate` (atraso e duração encolhem juntos e o `finished` chega
  na hora). O `Efeitos.tocar` (e com ele a cena do Showdown), o
  `AnimadorSprite`, `abrirBola`/`fecharBola` e o arremesso já passam;
- CSS da luta: `calc(.34s / var(--vel-luta, 1))` — a variável mora na
  raiz, então só regra da luta lê (a barra de HP da arena, as fichas
  entrando, o clima, o sprite surgindo, a linha do registro e a
  leitura da Pokédex).
Animação nova na luta passa por um desses, senão fica em 1× no meio das
outras, e a espera casada com ela desencontra (a barra desliza enquanto
o `esperar(560)` corre). Loop sem fim (respiração, chuva) fica no ritmo
dele. Trocar no meio de um golpe acelera o golpe: `aplicar()` muda o
ritmo do que já está andando na arena, menos CSS (que lê a variável) e
loop. A evolução e o treino ficam de fora: não são a luta.

Medido numa luta de líder: a abertura vai de ~6,1 s a ~3,3 s e ~2,3 s,
e um turno de dois golpes de ~2,9 s a ~1,7 s e ~1,1 s — a 3× sobra a
latência de quadro entre um passo e outro.

## O tutorial da luta
Foi pedido assim: um tutorial breve, com balões apontando pro botão
que brilha e dizendo o que ele faz dentro da batalha, e um Smeargle
shiny do lado do balão (`js/ui/tutorial-luta.js`,
`css/tutorial-luta.css`). É a exceção pedida à regra de não explicar
durante a partida, e por isso **diz o que cada coisa faz, nunca como
ganhar**: os números ficam na folha de regras.

- Aparece **uma vez por navegador**, na primeira luta
  ('jc-tutorial-luta', valendo pras três jornadas), quando a abertura
  da luta termina (`telaBatalha` encadeia `TutorialLuta.talvez()` no
  `Efeitos.abertura`), só com o menu de sempre na tela (`menuPronto`:
  nada de fase de ameaça, de turno encenado ou de janela aberta).
- "Pular" em todo balão, Enter/→ segue, ← volta, Esc pula. Nenhuma
  tecla chega no jogo com ele aberto (a de opção, a do menu), mas
  atalho do navegador passa. Volta pelos Ajustes e pela aba Combate do
  Tutorial (`rever`): no meio da luta abre na hora, fora dela fica pra
  próxima.
- **Robô e verificador não veem** (`navigator.webdriver`): o balão por
  cima do menu travaria todos eles. Quem testa chama `comecar()`.
- Os passos moram em `PASSOS_DO_TUTORIAL`: as duas fichas, Lutar, os
  golpes (a lista abre de verdade, `modo:'golpes'`), Mochila, Time,
  Fugir ou Desistir (`quando`, pelo tipo da luta), Vontade, Pokédex, o
  registro, a bandeja, a velocidade e o fim. Passo cujo alvo não está
  na tela (sem Pokédex ainda) é pulado sozinho; `antes`/`depois` mexem
  na tela e desfazem (a ficha do seu abre no passo dela e fecha depois).
  **Comando novo na luta entra ali**, senão o tutorial fica velho.
- Cada passo se enquadra uma vez (`enquadrar`): o menor rolar da página
  que deixa o alvo e o balão juntos na tela, e o lado do balão fica
  guardado, senão ele trocaria de lado no meio da rolagem. Alvo grande
  demais pra caber com o balão usa `alvoCurto` (a lista de golpes no
  celular baixo vira o primeiro golpe). O `.topo` gruda no alto quando
  a página rola, e o que está embaixo dele não se vê: o alvo fica
  abaixo do topo (`medidas().topo`), e o balão pode ficar por cima. O
  botão de velocidade já ficou embaixo do topo, com o foco brilhando
  em cima do topo vazio, no iPhone SE.
- O foco é um buraco no escuro do tamanho do alvo (`.tl-foco`, a sombra
  de 200vmax) com o brilho dourado pulsando por cima; o overlay fica na
  camada 95, por cima da luta e do topo e por baixo das janelas (100).
- O Smeargle é o `imgSprite` de sempre (`GUIA_DO_TUTORIAL`): a GIF
  brilhante no arquivo único e, no artefato, a parada até a brilhante
  chegar pela paleta (ver "A arte é de corpo inteiro"), a 2× no
  computador (pixel inteiro) e 1,25× no celular, encostado no balão e
  olhando pro botão (a arte de frente olha pra esquerda; `olha-direita`
  vira). A caixa abraça a arte, então o balão se reposiciona quando ela
  carrega.

`chk-telas` passa o tutorial inteiro contra selvagem e contra
treinador (o alvo de cada passo na tela e fora do topo, o foco em cima
dele, o balão sem tapar o alvo, o texto, o Smeargle, os golpes só no
passo deles, e no fim o menu e a ficha como estavam), confere que ele
não abre sozinho no navegador automatizado e o rever dos Ajustes nas
duas pontas. `chk-celular` tira a foto de cada passo nos três celulares.

## A dificuldade
Foi pedido assim: os sistemas ficam (fome, moral, Vontade, caminhos), e
quem joga escolhe quanto eles pesam — **Fácil** (pra quem quer
aproveitar a história), **Normal** (a experiência original) e
**Difícil** (pra quem quer desafio, com o lado de lá mais competitivo).
Escolhida na inscrição (passo da casa, `c.dificuldade`) e trocada nos
Ajustes (`Dificuldade.ajustes()`), mora na jornada
(`d.config.dificuldade`; save de antes dela é Normal, no
`Estado.abrir`). Tabela e motor em `js/engine/dificuldade.js`
(`DIFICULDADES`, `Dificuldade`), e a folha de regras lê os números da
própria tabela (`Dificuldade.regras()`).

- **O Normal não mexe em nada.** É o jogo como os simuladores e os
  robôs mediram, e número de balanceamento novo se mede nele. Os
  simuladores aceitam `DIFICULDADE=facil|dificil` na frente do comando
  pra medir as outras, e o `chk-lutas` também.
- **Toda luta passa por `Batalha.iniciar`**, que chama
  `Dificuldade.ajustarLuta`: o nível do lado de lá (`renivelar`, que
  refaz atributos e HP do nível novo e guarda a fração de HP), o erro
  da IA, a Vontade com critério e, no Difícil, o item do ás
  (`itemDoAs`). Luta nova não precisa fazer nada. Cada Pokémon guarda o
  quanto subiu (`ajusteDif`): time reaproveitado não sobe duas vezes,
  quem trocou de dificuldade volta pro nível certo, e a captura apaga a
  marca.
- **O nível que aparece antes da luta passa por `Dificuldade.nivel`**
  (ou `nivelDe(p)`, pra quem já pode ter sido ajustado): as portas da
  Liga, a faixa do torneio, o chaveamento e o nível que a história diz
  em voz alta (o Pikachu do Red). A apresentação da luta (`(Nv N)`) é
  reescrita no `ajustarLuta`. Tela nova que mostra nível do lado de lá
  antes da luta passa por ali.
- O resto é peso: experiência (`Dificuldade.xp()`, na luta e no
  treino), fome (`fomeTiraMoral`, `fomeDistrai`), moral de cena
  (`moralCenaTeto`, no `moralDaCena`), a chance de ignorar ordem
  (`desobediencia`) e a derrota no seu ginásio (`derrotaNaQuadra`: só
  no Difícil ela vale advertência, ver "O seu ginásio e a sua porta").
  Peso novo entra na tabela, na folha e aqui.
- `renivelar` é também quem põe o ás dois acima depois de criado:
  `p.nivel += 2` sem refazer os atributos deixava o Red, o rival na
  revanche e o Pico do arco quebrado com o nível de um e a força de
  outro.

Medido no `sim-ginasios.js` (400 lutas por caso, jogador no nível da
área): Brock 68% / 38% / 18% (Fácil / Normal / Difícil), Misty 57 /
46 / 26, Sabrina 66 / 48 / 23, Blue 61 / 34 / 25; Surge, Erika, Koga
e Blaine ficam perto do teto nas três. A Sabrina era 68 / 48 / 29 e
caiu pra 54 / 41 / 23 quando a IA passou a errar só entre golpes
úteis e o Minimize virou esquiva de graça (ver "O combate é
Pokérole"): a Starmie dela não gastava mais a vez. A Starmie saiu do
time de seis pela Venomoth, a do time dela em Red/Blue.

## O corpo do Pokémon na luta
O que o **lutador** faz com o próprio corpo mora em
`js/ui/animador-sprite.js` (`AnimadorSprite`; os nomes da especificação,
`play_idle()` e companhia, estão em `PokemonSpriteAnimator`). Efeito de
golpe, partícula e texto não entram ali. Um estado por lado, em
`ESTADOS_SPRITE`: IDLE (respira em loop, ou sobe e desce quem paira —
`PAIRA_NO_AR`), ATTACK_PHYSICAL, ATTACK_SPECIAL, TAKE_DAMAGE, FAINT,
ENTRY, RETREAT, STAT_BOOST/DROP. Quem dispara é o turno encenado:
`Efeitos.golpe` (conjura antes do especial; investe antes do físico só
se a cena do Showdown não leva o atacante — `CenaShowdown.mexeAtacante`),
`Efeitos.reagir` (dano, desmaio quando a barra zera, recolher e entrar na
troca, e o evento com `estagio` que `mudarEstagio` grava) e
`UI.atualizarArena`, que chama `AnimadorSprite.montar()`.

- **Só `translate`, `scale` e `opacity`.** O `transform` é da cena do
  Showdown e do tremor de golpe; as propriedades separadas somam com ele.
  `filter` nunca — a silhueta mora em `--fx-sprite`.
- **A escala gira em volta do pé** (`transform-origin: 50% 76%` no
  sprite). A cena do Showdown escala pelo centro, então ela compensa na
  conta (`pe` em `CenaShowdown.tocar`); quem escalar sprite de outro
  jeito compensa também.
- **Degrau (`steps`) vai em cada quadro, nunca no tempo da animação
  inteira**: no tempo inteiro ele segura o primeiro quadro até o fim. O
  pisca-pisca de dano e a faísca da paralisia ficaram parados assim sem
  ninguém ver.
- Desmaiado volta da arena como `.lutador.caido`, sem sprite; animação
  com `fill:'forwards'` (recolher, desmaio) é cancelada no `entrar`.
- Ritmo do IDLE sai do porte e do número da dex, fase do uid: o mesmo
  Pokémon respira sempre igual, dois Pidgey não respiram em uníssono.
- Sprite quadro a quadro (Gen 5) entra por
  `AnimadorSprite.registrarQuadros(dex, vista, {quadros|folha, fps})`;
  a lista está vazia: as GIFs de Black/White já animam sozinhas, e a
  respiração pela escala só vale pra arte parada (artefato, ou GIF que
  não carregou).

Condição, cura e clima continuam **desenhados em CSS**. Cor por cima do
Pokémon é clone sem `.sprite`, pintado por filtro SVG que só lê o alfa
(`Efeitos.filtroDeCor`), então silhueta continua silhueta.

A abertura (`Efeitos.abertura`) é: treinador com rosto entra pela direita,
recua pro fundo e **fica lá a luta inteira** (`.treinador-fundo`); depois a
bola do seu sai do canto de baixo, abre, e ele nasce branco e ganha cor.
Rosto de treinador mora em `js/data/treinadores.js` (Showdown, 80×80) —
quem não tem equivalente honesto fica sem, e a abertura pula o treinador.
A exceção é a figura de capuz: nenhum treinador do acervo é alguém
encapuzado, e o rosto dela é pixel art nossa, no mesmo 80×80, gerada
por `python3 ferramentas/desenhar-capuz.py` (capa, sombra no lugar do
rosto, as mãos no caderno e a barra sumindo em névoa).

**O rosto sai da descrição, não da classe.** Quem carrega cena tem o
rosto que o texto pede — idade, ofício, roupa e sexo —, e ninguém divide
rosto com quem não é parecido com ele. O acervo é o do Showdown inteiro
(todas as gerações e o Smogon Sprite Project, com o nome do arquivo de
lá: `gentleman_gen7`, `madame_gen6`) e alguns do PokeRogue (`pr_*`).
Pessoa nova lê a cena antes de escolher: o Célio tem uns cinquenta anos e
não é o entregador de boné; a Elsa tem treze e não é funcionária de
escritório; a cozinheira do Anne é mulher, e o `cook` é homem. Os
oficiais da Patrulha andam de cinza (`policeman_gen7` pelo cargo, a mulher
pelo `league_staff_f`); o de azul (`overworld/policial`) é polícia de
cidade. Arquivo novo que vem de luta entra em `PAGA_POR_CLASSE` com o que
o antigo pagava, e o veterano muda pelo `arq`. O de GBC (Polished Crystal)
foi olhado e ficou de fora: no balão, entre os de Black/White, parece
outro jogo.

**Rosto genérico nunca é rosto de alguém com nome.** O balão de quem não
tem nome sai de `ROSTO_POR_PALAVRA` e `RETRATO_POR_CARGO`; se uma dessas
regras cai no arquivo de um personagem, ele aparece em todo balão sem
dono. Foi o que aconteceu com a Sra. Perla: o `madame` dela era o de
toda "senhora", "velha", "viúva", de todo nome sorteado com "Sra." e da
avó de casa, e parecia que ela estava em todo lugar. Hoje a senhora sem
nome é o `madame_gen4`, e o `chk-rostos` reprova rosto da casa ou da
Perla que seja de outra pessoa ou de regra genérica, e rosto de NPC que
seja, byte a byte, uma foto que o jogador escolhe pra si.

O mesmo vale pra **toda pessoa com nome**: o `chk-rostos` reprova quem
tem nome da história (`NOMES_DA_HISTORIA`) ou nome fixo e fala pelo
rosto de uma regra genérica (palavra, cargo, ou o rótulo solto que é de
qualquer um, "os pescadores", "quem te atendeu"). O treinador de classe
(estrada, veterano, quem luta na rede) fica de fora: o Andrew, que
pesca na estrada, tem a cara do pescador dos jogos. A Sra. Cybil tinha o rosto de toda escrevente,
o Sargento Holt o de todo guarda, a Lena, a Sra. Ada e a Coordenadora
Maple o mesmo uniforme da Liga com a mesma cara. Nome novo na história
entra em `NOMES_DA_HISTORIA` — é por ela que o sorteio não dá "Sra.
Maple" pra uma desconhecida, e é por ela que o verificador sabe quem
tem nome.

E o rosto de quem tem nome é **só dele**: nem o treinador de classe (a
Giselle tinha a cara de toda Treinadora Ás da estrada, o Arlo a de todo
Montanhista), nem quem não tem nome (a Gina e quatro balconistas), nem
outra pessoa com nome (o Sr. Bram da banca de Saffron era o marceneiro
de Lavender). O `chk-rostos` reprova. Dois rótulos no mesmo rosto só
quando são a mesma pessoa: o nome fixo do rótulo, um nome da história
em comum ("Nadia" e "Nadia Arden") ou `MESMA_PESSOA` (em
`treinadores.js`), onde mora o rótulo de antes do nome ("Menino do
cais" é o Nolan), o de luta e o do save velho. Treinador de estrada que
é gente da história luta com o rosto dela — o Roque da barreira da Rota
9 é o Otto Roque, `arq:'otto'` —, porque o registro da estrada escreve
o nome com a classe (`nomeComClasse`) por cima do `RETRATO_POR_NOME` na carga, e o rosto escrito
à mão sumia de todos os capítulos sem ninguém ver; o verificador
compara o mapa escrito à mão com o que sobra depois de carregar.

Quando o acervo não tem um rosto livre do ofício (não há uma funcionária
de escritório por pessoa, nem uma recepcionista do Conselho), a pessoa ganha
uma **variação de paleta** do desenho do ofício: outro cabelo, outra
roupa, mesma pele e mesmo contorno. `python3 ferramentas/variar-rostos.py`
gera todas (`VARIACOES`, uma linha por pessoa com o que a cena diz dela),
sempre iguais, em `trainers/<nome>.png`; com `--folha f.png` sai a folha
pra conferir no olho. Antes de variar, procura no acervo um desenho de
verdade: o Holt é o policial de DP, o Hollis o cientista careca de
óculos, o Quinlan o senhor de chapéu-coco e maleta. Arquivo do `pr_*`
pode ser o mesmo desenho de um que já está no jogo com outros bytes
(`pr_baker` é o `baker`), e o do Polished Crystal continua fora.

Golpe de status que faz outra coisa além de mexer em número tem
`ef.acao` e mora em `Batalha.acaoEspecial` (Protect, Substitute, Reflect,
Leech Seed, Transform, Roar…). Estado que o golpe deixa fica no `est` do
lutador (`novoEstado`) e some quando ele sai; o que vale pro lado inteiro
(Reflect, Light Screen, Mist, Safeguard) fica em `Batalha.lados`. Tudo
isso aparece na ficha de HP por `Batalha.marcas(lado)`, que vai junto na
foto de cada evento. Efeito secundário de golpe de dano só acontece na
`ef.chance` dele — sem chance, é sempre.

Golpe que acaba a luta (Roar, Whirlwind, Teleport) chama `encerrar` no
meio do turno: o resto do turno tem que parar ali (`!this.ativo`).

Clima (Rain Dance, Sandstorm) mora em `Batalha.clima` e dura cinco turnos;
o evento que muda o clima leva `clima` e a camada é **uma só, pela cena
inteira** (`.arena > .clima-camada`, camada 5): por cima dos dois Pokémon e
por baixo das fichas de HP, que ficam limpas.

Gritos: `sons/gritos/{dex}.ogg`, versão legacy da PokeAPI (~6 KB cada);
o `build.py` embute junto com os sprites.

Som mora em `js/ui/som.js` (`Som`). Cada coisa tem o seu controle:
geral, música, sons da interface (canal `efeitos`) e sons dos Pokémon
(canal `gritos`), mais o mudo, em `localStorage` ('jc-audio'), lidos por
`Som.volume(canal)` — `tocarGrito` e `somLigado` passam por ali. Som de
interface é sintetizado (`Som.EFEITOS`: toque, pokedex, scan, arremesso,
abrir, clique, item, compra, pc, cura) e entra por `Som.efeito(nome)` no ponto em
que a coisa acontece — `pc` na primeira abertura do PC (`UI.modalPC()` sem
argumento), `cura` nas três curas do balcão (`Cidade.atender`). Quem está em
`EFEITOS_COM_ARQUIVO` toca `sons/efeitos/<nome>.ogg` se ele existir (o build
embute) e cai no sintetizado se não; o **toque** sai sozinho em todo clique de botão,
escolha, porta e aba (botão que já tem som próprio leva
`data-sem-toque`). A trilha segue a tela (`Som.contexto`) e é trocada no
`topo()`: na luta, `batalha:<tipo>` (selvagem, treinador, rival, líder,
elite — `Som.tipoDeLuta`) toca a faixa de batalha do Pokémon Showdown
do tema (`TEMAS_DE_MUSICA[].luta`, arquivos em
`sons/musica/showdown/`); rota, cidade e caverna não têm faixa no
Showdown e tocam `sons/musica/<pasta>/`, se quem joga puser, ou a
sintetizada. Tentativa de arquivo é assíncrona: toda troca muda
`_geracao`, e erro de trilha velha não liga nada por cima da nova.

**Cada ginásio tem a sua faixa**, em qualquer tema do Showdown
(`faixasDosGinasios`): cada faixa de `FAIXAS_SHOWDOWN` tem energia e
marcas de clima, cada ginásio é lido por quatro lados — tipo
(`MARCAS_DO_TIPO`, peso 3), jeito do líder (`MARCAS_DO_LIDER`, 2),
lugar (`MARCAS_DO_LUGAR`, 2) e dificuldade, que vira a energia
esperada (−1,2 por ponto de distância) — e a escolha é gulosa, sem
faixa repetida entre ginásios. Faixa nova ou ginásio novo entra com as
marcas, não com a faixa escrita à mão. As faixas voltam no ponto de
laço do próprio Showdown (`laco`, em ms), não no começo do arquivo.

Fora da luta, a trilha sintetizada é **calma** (`Som.CALMAS`,
`tocarCalma`): composição própria no clima de cidade pequena dos jogos
(flauta com vibrato, dedilhado, colchão, eco) — cidade em 3/4 e rota em
4/4. **Cada cidade tem a dela** (`CALMAS[<id>]`, contexto `cidade:<id>`;
a pasta de arquivos continua lendo `cidade`), com o timbre e o ritmo do
jeito dela: Pallet valsa de flauta, Viridian clarinete, Pewter trompa
em marcha, Cerulean sino corrido, Vermilion sanfona de porto, Celadon
sino em bossa com sétima, Fuchsia marimba e Cinnabar tambor de aço em
ritmo tropical, Saffron metais sobre um pulso de cidade grande; Lavender
é a Torre. O tocador sabe os timbres `flauta`, `clarinete`, `trompa`,
`metais`, `sino`, `sanfona`, `marimba` e `aco` e os ritmos `arpejo`,
`valsa`, `marcha`, `tropical`, `pulso` e `bossa`, e `node
ferramentas/chk-musica.js` confere que toda melodia fecha a volta e que
toda cidade do mapa tem tema. Três lugares fogem disso, e o contexto sai do ambiente do capítulo
na cena e do lugar no mapa (`Som.contexto`):
- **caverna** (`tocarCaverna`): quase silêncio — grave que mal se ouve,
  gota sem hora marcada, e de vez em quando um ronco ou um tom que sobe
  e some. Sem melodia, sem laço fixo: é sorteado enquanto toca;
- **torre** (ambiente `cemiterio`: Lavender e a Torre): caixinha de
  música desafinada em Dó menor, colchão tremendo e sussurro;
- **esconderijo** (`CENAS_DO_ESCONDERIJO`, por capítulo e id de cena: a
  operação no Monte da Lua e o depósito/cassino de Celadon): radical,
  bumbo, baixo serrote e riff.

Luta contra a equipe vilã toca faixa radical do Showdown
(`LUTAS_DO_VILAO` por cena, `FAIXA_DO_VILAO` dentro do esconderijo), e
**cada rival tem a sua** (`FAIXA_DO_RIVAL`, pelo id do rival extra, e o
Ezra pelo arco — parceiro troca de faixa). Cena nova de esconderijo
entra no regex do capítulo; rival novo entra com faixa. Melodia nova soma exatamente os tempos
dos compassos (`acordes.length × compasso`), senão a volta desencontra. O
`build.py` deixa `sons/musica/` fora do arquivo único.

## O combate é Pokérole
**Tudo é Pokérole 3.0**, combate e cena. O Pokémon briga com os atributos
do livro; o treinador testa com o status (o atributo) + `PERICIA_BASE` (2
dados de perícia) + o cinto, numa parada de d6 com sucesso em 4+
(`Dados.teste`, `Dados.testeComTime`). A `dificuldade` que as cenas
escrevem continua na escala antiga (4 a 11) e vira sucessos pedidos em
`Dados.sucessosPedidos` (1 a 5); os graus saem da sobra (um a mais é
crítico, na conta é sucesso, faltou um é parcial, faltaram dois é
fracasso), então as cenas não precisaram mudar. A conta escrita sai de
`Dados.contaDoTeste(r)`. d4, d10, d20 e d100 não existem mais pra
ninguém: os últimos foram a captura comum e o selvagem agressivo, que
hoje rola o Instinto dele e vem pra cima de você com um sucesso (no
começo do jogo dá os mesmos 55% do d20 antigo; quem tem mais Instinto
vem mais vezes).

- **Atributos** moram em `p.stats` com as chaves do livro: `for`, `des`,
  `vit`, `esp`, `ins` e `hp`. As chaves dos jogos (`atk`, `def`, `spa`,
  `spd`, `spe`) **não existem mais em `p.stats`**; continuam só como nome
  de estágio no `est` da batalha e em `ef.sobe`/`ef.baixa` dos golpes,
  traduzidas por `ATRIB_DO_ESTAGIO`. Save antigo é convertido na carga
  (`atualizarAtributos`).
- **Nível continua**: `calcularStats(dex, nível, ivs, natureza)` parte do
  mínimo da espécie em `PR_ESPECIE`, dá um ponto a cada 7 níveis e manda
  pro atributo de maior peso (atributo base dos jogos, natureza ×1,3/×0,7,
  Vitalidade nunca abaixo da média), sem passar do teto. É determinístico.
- **Quem ficou pra trás da área ganha mais experiência**
  (`fatorDeAtraso`, em `pokemon.js`): +10% por nível abaixo da área do
  capítulo, até o dobro, na luta e no treino. A curva das áreas (36 no
  14, 46 no 15, 60 no 20) corre mais que qualquer lugar aberto antes da
  oitava insígnia, e os cinco robôs da primeira rodada chegaram ao 21 de
  3 a 8 níveis abaixo dela.
- **`js/data/pokerole.js` é gerado**, não se edita à mão:
  `python3 ferramentas/gerar-pokerole.py <Pokerole-Data>/v3.0`. Golpe novo
  em `GOLPES` precisa rodar o gerador; nome que difere do livro entra em
  `RENOMEADOS` lá dentro.
- Toda rolagem de combate passa por `Dados.pool(n, motivo)` ou
  `Dados.chanceDados(n, motivo)`, que vão inteiras pra bandeja. A conta
  aparece no log como evento `rolagem` — **número que decide o turno tem
  que estar escrito ali**, senão o jogador não tem como conferir.
- Dano de condição e de item é número fixo do livro (veneno 2, queimadura
  1, Potion 2), não fração do HP: o HP vai de 4 a uns 20. O Leftovers
  cura 1 no fim de cada turno, mas a sobra acaba: no máximo metade do HP
  máximo por luta (`REGEN_TETO`, contado em `Batalha.regenUsado`). Com o
  dano mínimo de 1 por golpe, a cura sem teto empatava com quem só tira
  o mínimo, e a luta não acabava. O que continua
  fração (Substitute, Curse, Recover) tem `Math.max(1, …)`. O veneno é o
  do GM Screen do 3.0 (2 por rodada, o grave sobe 2); o "1 por rodada"
  do Cheat Sheet do SRD é do 2.0.
- **Wrap, Bind, Clamp e Fire Spin** são do livro: prendem 4 rodadas
  (`RODADAS_PRESO`) e rolam 2 dados de dano no fim de cada uma, sem
  defesa (`DADOS_PRESO`; `BlockDamagePool: 2` no Pokerole-Data), com a
  rolagem no registro. A prisão é **de quem prendeu** (`est.presoQuem`):
  ele caiu ou saiu de campo, `Batalha.conferirPresos` solta na hora —
  no `entrouEmCampo`, no começo de toda ação e no fim de turno. Antes
  ela durava 2 a 5 turnos e continuava depois de quem prendeu cair.

**Não existe PP**, como no livro: golpe não acaba (o campo `pp` ainda
mora no slot, de save antigo, e ninguém lê). Éter e Elixir repõem
Vontade (1 e 2), e o PP Up dá +1 de Vontade máxima (`p.vontadeExtra`,
até 3, somado em `vontadeMaxDe`).

Duas adaptações, as duas escritas na folha de regras: o crítico pede mais
sobra no posto alto (no livro a sobra vira ação extra na rodada, e aqui cada
um age uma vez), e **não existe choque, e esquiva só gastando Vontade** —
esquiva de graça em todo golpe derrubava o acerto pra 35%.

**Vontade** (Will, Pokérole 3.0) mora em `p.vontade`; leia por
`vontadeDe(p)` (save antigo começa cheio), máximo `vontadeMaxDe(p)` =
Instinto + 2. Os gastos são os do livro (GM Screen do SRD 3.0 em
`/home/user/willowlark/pokeroleobsidiansrd`): Forçar o destino (+1
sucesso na precisão), Arriscar (rerrola um dado que falhou), Esquivar
(a adaptação: Destreza + Evasão contra a precisão do outro) — um deles
por turno, armado antes do golpe (`Batalha.gastarVontade`, válido em
`vontadeDoTurno()`) — e Aguentar a dor (`Batalha.semDor`, a luta inteira).
Golpe de cura (Recover, Softboiled, Synthesis, Rest) também gasta: acertou,
a cura só ativa com 1 de Vontade (é o texto do golpe no SRD), e sem ela não
cura. Sem PP, era isso que faltava pra um Blissey não se curar pra sempre:
a Vera perdeu uma luta de 152 turnos assim, e a IA ainda se curava de HP
cheio (hoje a cura vale pelo que falta, e nada com 80% ou mais).
Quem zera numa luta desmaia no `encerrar`. `curarTotal` enche, treino
devolve 2, vitória 1. **Todo adversário gasta**, selvagem também: `iaGastarVontade` roda no
começo de todo turno — Aguentar a dor com dor 2, Esquivar na metade do
HP, Forçar o destino com golpe impreciso ou dor, Arriscar com golpe
forte, nunca o último ponto; o gasto vive em `vontadeInimigo` só naquele
turno. `vontadeIA:true` na batalha (líder, Elite, rival, torneio,
veterano, revanche) vira `vontadePeso` e gasta com a chance cheia; o
resto, com metade. Os simuladores
fazem o jogador gastar com o mesmo critério: medido assim, líder caiu
4 pontos na média (80% → 76%) e veterano ficou na mesma faixa.
**O treinador também tem Vontade** (`Estado.vontadeJogador()`, 2 +
Resistência): nos testes de cena, "rolar gastando 1 de Vontade" dá um
sucesso a mais, garantido; zerar custa metade do HP (adaptação: no livro desmaia). O dado é **d6 com sucesso em 4+**; o pedido de
trocar por d10 com sucesso em 6+ já apareceu e foi recusado, porque isso
é Storyteller, não Pokérole. Toda parada vai pro log com as faces
(`facesDe(r)`).

**Minimize e Double Team não são estágio de evasão.** No 3.0 eles dão
"até 5 Esquivas por rodada" (o SRD em
`/home/user/willowlark/pokeroleobsidiansrd`, clonado do
`willowlark/pokeroleobsidiansrd`); aqui, onde a esquiva custa Vontade,
eles deixam a esquiva de graça em todo golpe que dá pra esquivar, até
sair da luta (`est.esquivaLivre`, ação `esquivas`), e ela tira de um
terço a dois terços dos golpes que acertam (34% no nível 10, 60% a 68%
do 25 em diante). A esquiva paga ainda vale como segunda chance, usar
de novo não soma, o Foresight anula toda esquiva (a paga também), o
Haze desfaz e o Stomp passa por quem se encolheu. A evasão só desce
(Sweet Scent): antes cada uso subia um estágio, cada estágio tirava um
sucesso da precisão do outro até seis, e ninguém acertava ninguém — o
Muk do Koga, a Blissey da Veronica e um Staryu do mato prenderam o robô
em lutas de 60 a 150 turnos.

**A IA erra entre o que funciona.** O erro de 22% (`erroIA`) pega o
segundo melhor golpe só entre os de nota acima de zero: o que não afeta,
a condição que não pega (`statusPega`, a mesma conta do
`aplicarStatus`: já tem uma, ou o tipo segura) e o estágio no limite
ficam fora. Errar pro golpe inútil era turno jogado fora: o Rhydon do
Blue dava Stomp no Gengar, e o Muk, Poison Gas. Sem nenhum golpe útil
ela usa o primeiro, e a luta acaba pelo lado de cá. A conta de dano da
IA mora em `Batalha.danoEsperado` (a defesa do outro, o dano fixo e do
posto, o que só funciona dormindo), e o `bot-jogador` escolhe por ela:
pelo poder do golpe, o Gengar dele dava Lick (1 de dano) no Rhydon em
vez de Night Shade. `node ferramentas/sim-impasse.js` repete essas
lutas (com `ROOT=<pasta>` na frente, contra uma cópia de antes da
mudança): hoje todas acabam, e só a Blissey passa de trinta turnos, por
ser a Blissey (esquiva e cura que gasta Vontade).

**O estágio vai de −3 a +3** (`ESTAGIO_MAXIMO`, em `batalha.js`), não os
±6 dos jogos. Cada estágio aqui é um ponto inteiro de atributo, e no
livro nenhum golpe empurra mais que três (Cotton Guard, Tail Glow, e o
Belly Drum, que nos jogos põe o Ataque no máximo e no 3.0 dá +3 de
Força). Medido com e sem o teto (ginásios, estrada, rivais, veteranos,
rede e torneio), nada mudou além do ruído: o teto só corta o caso de
quem repete Harden até tirar seis dados da parada de quem bate nele. A
folha de regras lê o número da constante.

**O nível pesa o que o livro pesa**, e isso fica. `pontosDoNivel` dá os
+2 de atributo por posto do 3.0 (4 no Regular, 8 no Especialista, 14 no
Campeão) e `periciaDoNivel` o teto de perícia do posto. Por isso um
Venusaur 60 só com Razor Leaf de dano (a 1ª geração ensina o Solar Beam
no 65) briga de igual pra igual com um Corsola 28 de Harden e Recover:
os oito pontos dele foram pra Especial e Instinto, e o golpe que ele tem
é de Força. Quem resolve isso é a TM, não o nível.

## O que o olho lê e o que o time come
Tipo e natureza de quem está do outro lado **não têm dado**: o tipo
aparece com a espécie catalogada ou com Percepção e Intelecto 4
(`leTipo`, `LEITURA_DO_TIPO`); a natureza, com Percepção 3
(`leNatureza`). Líder que "fala do time" só anuncia o nome — natureza
alheia nunca vem de graça. Postos (`POSTOS`, 3.0) dão o número de
golpes de quem nasce no mato ou em time alheio (`golpesDoPosto`: 2, 3,
4) e aparecem no cabeçalho da rota. O inicial aleatório sai de
`sortearInicialDaCasa` (entrega.js): 1d6 de coluna, cidade ou jeito da
ficha, 1d6 de linha.

Fome mora em `js/engine/fome.js`: `p.comeu` em horas corridas,
`Fome.passar()` no `Relogio.avancar`, toda cura completa alimenta.
Treino e acampamento gastam Ração; o treino ainda pede
`TREINO_ESPERA_MIN` minutos reais entre um e outro, porque acampar pula a
noite do jogo e o treino era por dia do jogo.

**A fome e a moral pesam, mas não atrapalham** — foi pedido assim, depois
que a medição (relógio de 1 minuto real por hora, −4 de moral a cada 12 h
de fome e a história tirando até 45 num capítulo) deixou o time perto de
moral 0 do capítulo 8 ao 12, com uma ordem em cada dez ignorada. Hoje:
- com Ração na mochila o time **come sozinho** quando o dia passa (uma
  por dia, `Fome.passar`), e o topo da tela mostra quantas sobram
  (`racaoNoTopo`) e o aviso da refeição (`Fome.avisos`);
- sem Ração a fome chega **primeiro na luta** (`Fome.distrai`: 10% com
  fome, 20% faminto, em `Batalha.vontade`) e só o faminto perde moral,
  `FOME_MORAL` a cada 12 h até `FOME_TETO` por jejum, e **nunca abaixo
  de `FOME_PISO` (30)**, o mesmo piso da cena. O teto vale por jejum, e
  comer zera a conta: quem passava semanas parado sem Ração (cura no
  Centro, dois dias sem comer, −10, de novo) chegava a moral 0 — a Alba
  terminou a primeira rodada assim;
- pulo de dia que a história conta como vivido **alimenta**: o
  `fecharCapitulo`, o ônibus pra Viridian, `Relogio.viver`. Pulo novo de
  `relogio.dia` escrito à mão chama `Fome.alimentarTime()` junto, senão o
  primeiro tique do relógio cobra os dias de uma vez;
- a moral que **a cena tira** passa por `moralDaCena` (em `motor.js`): no
  máximo `MORAL_CENA_TETO` (10) por cena e nunca abaixo de
  `MORAL_PISO_CENA` (30). O que a cena dá entra inteiro. Abaixo de 30, só
  o que acontece com o próprio Pokémon na luta (desistir, par solto ou morto).
`node ferramentas/sim-moral.js` anda os capítulos 1 a 20 com o motor e
mede a moral por capítulo de três jogadores: o que anda com Ração, o que
nunca compra e o parado, que nunca compra e ainda fica de 10 a 40 dias
parado entre um capítulo e outro. Hoje a média dos dois primeiros fica
entre 50 e 90 e a desobediência pela moral abaixo de 2%; o parado fica
no piso, em 30, e desobedece de 4% a 15% (o máximo é no começo, com
poucas insígnias). Mexeu em fome, em moral de cena ou na conta de
desobedecer, roda ali.

## Trocas
**Cada pessoa troca uma vez só** (`TROCAS`, em `mercado.js`;
`Trocas.repete` é sempre falso). Quem tem `alt` (duas versões além da
original, cada uma com `da`, `fala`, `memoria` e, se precisar, `depois`)
decide **no primeiro contato** qual Pokémon vai oferecer
(`Trocas.versao`, guardada em `d.trocaVersao`) e fica com ela. O jogador
não escolhe, e nada no jogo — nem a tela, nem a folha — conta que havia
outras. Leia sempre por `Trocas.efetiva(t)`, nunca `t.da` direto. As três
opções de cada troca comum são **forma base, comuns no mato** (peso 5+ em
`ENCONTROS`) e chegam **abaixo do nível de evolução** (`nivelEvo`) —
`ferramentas/chk-trocas.js` confere isso, e também que fala e memória
nomeiam o Pokémon certo. Troca nova comum entra com `alt`; troca que gira em volta de um Pokémon só
(fóssil, o Marowak da senhora, o Golbat da Torre, o Hypno da praça, o
Machoke de `trocaEvolui`) fica sem `alt`.

Depois da troca a pessoa vira contato do PokéNav e **sabe as duas
pontas**: pergunta do que foi com ela (`trocasFeitas[id].deu`) e do que
foi com você (`.recebeu`, a espécie que chegou, já evoluída se for o caso).
Passar por ela de novo também: ela pergunta pelo que te deu.

A fala de quem troca chama o Pokémon dela de "ele", então o da primeira
troca chega macho, se a espécie tiver macho (`generoDaTroca`; troca que
fala de outro jeito escreve `da.genero`). O que você deu foi seu, e o
texto concorda com ele: `depois` pode ser função do Pokémon que saiu
(`meu => …pron(meu)…`), e a ligação do contato resolve `{ele}`, `{o}`,
`{dele}` pelos sexos guardados na troca (`deuGenero`, `recebeuGenero`).

**Haunter e Kadabra só vêm da figura de capuz.** Ela é quase
aparição (rótulo `'a figura de capuz'`, que recusa o nome em
`RECUSAM_O_NOME` e não tem nome fixo): a neblina baixa e ela está no
banco, sem passo no cascalho; a neblina passa e o banco está vazio.
Fala como quem pensa em voz alta, e **não conta nada de si** — nem
nome, nem de onde vem, nem há quanto tempo, nem quantas insígnias. Te
chama pelo nome que você não disse, e isso fica sem explicação. Faz as
três perguntas de índole em Lavender (`lav_a_pergunta_do_curador` e as
duas `encadeado` que seguem por `segue:`; `indoleDoJuniper` soma
`ef.juniper`, empate fica com a primeira) e some.

**Ela não tem PokéNav.** Quem chama de volta é a **intuição**
(`js/story/intuicao.js`): com quatro insígnias (`INSIGNIAS_DA_INTUICAO`,
que o jogo não diz) a tela do mapa avisa que a intuição pede pra
voltar a Lavender (`Intuicao.talvez`, aviso `tipo:'intuicao'`, a lua),
uma vez e depois um lembrete por capítulo; em Lavender aparece "Seguir
a intuição até a porta do abrigo" (`Intuicao.afazeres`), que abre a
entrega em pessoa (`lav_capuz_volta`, `Intuicao.entregar`). Dois
capítulos depois (`CAPS_ATE_COMPLETAR`), com o Pokémon dela no cinto, a
intuição volta: ela segura a Pokébola e devolve evoluído
(`lav_capuz_completa`, `Intuicao.completar`) — é a troca que completa
Haunter e Kadabra, e o `chk-obtencao` conta com ela pra Gengar e
Alakazam. Recusar é resposta, e ela não volta mais. O presente se acha
por `pokemonDoJuniper` (a marca `p.doJuniper`). Os nomes de código
(`juniper`, `curador`) ficaram de quando ela tinha nome e telefone; o
save velho perde o nome, o contato e a missão na carga. Rosto ela não
mostra: `a figura de capuz` e `Figura de capuz` são o `trainers/capuz`,
desenhado aqui. Nenhuma troca dá Haunter, Kadabra ou alguém da linha
deles, e a troca não oferece Abra nem Gastly. Ela não é o Curador
Fabre da Comissão — são duas pessoas.

Evento com `encadeado:true` não entra no sorteio do lugar: só chega por
`segue:` de outra escolha.

A Pokédex de Kanto tem 150 casas (`DEX_KANTO_IDS`); Mew e os lendários
de Johto entram por `idsKanto()` só depois de vistos ou catalogados.

## O fio dos capítulos grandes
Capítulo de cento e tantas cenas (o 4, o 6, o 8, o 9, o 11 e o 18)
espalha a investigação pela cidade, e quem volta depois de três dias
não lembra onde estava. O cartão do capítulo em andamento, na aba
Missões (ver "A aba Missões"), mostra **o fio do capítulo**
(`js/story/fio.js`, `FIO_DOS_CAPITULOS`, `Fio.doCapitulo`): a pergunta
do capítulo e as pontas que você já puxou, cada uma com a linha de
diário da cena mais adiantada a que você chegou nela. É memória, não
mapa: ponta que você não tocou não aparece, nada diz o que fazer, e o
nome da ponta sai da primeira cena dela ("O torneio", nunca "A
fundação" que só aparece no fim dele). Cena nova que avança uma ponta
entra na lista dela, na ordem da história, e precisa de `registrar`;
o `chk-telas` confere as duas coisas.

O fio vale só dentro do capítulo, e o que liga uma cidade à outra
mora no **quadro "O que você sabe"**, no Diário, entre "Onde você
está" e "O que aconteceu" (`js/story/sabe.js`, `FIOS_DA_JORNADA`,
`Sabe.html`). Foi o relatório da jogada que pediu: até o 18 cada
cidade é um mistério quase solto, e quem joga em várias sessões perde
o que liga uma à outra. Cada fio é uma coisa que aparece escrita nas
duas pontas (a sala 704, o nome da Colman, as estações, os cadernos do
Fuji, os tanques, o baú), e cada pista é a linha de diário
(`registrar`) da cena em que você soube dela, lida por
`Historia.aconteceuNo` (o diário guarda só as últimas quatrocentas
linhas; a cena aplicada não some). O fio só aparece com pistas de dois
capítulos, até `PISTAS_POR_CAPITULO` de cada, na ordem da jornada
(`capNaJornada`). É memória: não diz o que aquilo quer dizer, e não
junta o que o texto não junta — o nome inteiro da Colman só depois que
alguém disse o nome inteiro. Cena nova que repete um fio entra na
lista dele com o capítulo onde ela mora (o `c23_` do 28 é do 28), e o
`valida.js` reprova cena que não existe ou não tem `registrar`.

Pelo mesmo motivo, descoberta grande do meio do jogo não vem só de
papel. O 18 é o capítulo das atas e continua sendo, mas o atendente da
transportadora que diz "se quiser ver, é só estar aqui às onze" agora
deixa ver (`c18_as_onze`, `c18_o_motorista`): você vê a carga sair, ouve
o Rattata dentro da caixa e repara na camisa do motorista, e no 19 o
mesmo baú branco encosta na doca do viveiro (`viu_a_carga`). Deixa
dessas ("dá pra ver", "ele passa às onze") ganha a cena de ver.

## Cena leve e encanto
A história pesa (instituição, lote, morte), e o jogo precisava de
respiro que não fosse só descanso de menu. Por isso **toda cidade tem
uma cena leve** no começo da lista dela em `EVENTOS_CIDADE`: ninguém
ameaça ninguém, nada se descobre em papel, e a escolha é pequena (ajudar
a mudar um regador, apitar corrida de Krabby, ficar até o Caterpie virar
Metapod). Uma delas é o Ezra numa ponte de Cerulean, sem luta, que só
aparece com o arco dele bom (`parceiro` ou `rival`) e antes do 17.

Depois de um capítulo pesado (o tom com "sombrio"), o seguinte abre
com um **respiro** (`js/story/respiro.js`, `RESPIROS`, `Respiro.talvez`,
chamado no `Jogo.entrarNoCapitulo`): uma linha, um Pokémon de Kanto
perto de onde o capítulo te encontra (pelo ambiente do lugar), fazendo
o que faz, sem escolha. Foi o relatório da jogada que pediu: do 5 ao
27 nenhum capítulo é leve, e a cena leve da cidade é opcional. Não
repete enquanto houver outro (`d.respirosVistos`), marca a espécie
como vista e não vale nas ilhas. Respiro novo entra com o ambiente e a
espécie, e segue a regra do encanto: repara e para ali.

E **cada trecho da jornada tem um encanto** em `EVENTOS_ROTA` (a
migração dos Butterfree no começo, os Staryu acesos na água, o Pidgeot
da serra, o Dragonair que para a chuva, o Lapras cantando nas Seafoam
depois do degelo, a manada de Ponyta de noite no fim): Pokémon de Kanto
fazendo o que faz, sem luta e sem captura. O `executar` marca a espécie
como vista na Pokédex. Encanto não explica o que viu e não diz o que
vai acontecer; repara e para ali, como o presságio. Cena nova desse
tipo passa pelo `chk-baloes` e pelo `chk-tiques`.

## Todo Pokémon de Kanto tem caminho
Os 151 têm que dar pra ter, e `node ferramentas/chk-obtencao.js` confere:
junta mato e vara (`ENCONTROS`), inicial, presente e luta capturável
escritos nas cenas, troca (só conta se o que a pessoa pede também dá pra
ter) e fóssil, e fecha pelas evoluções — nível, pedra que se compra ou
acha, e troca só onde alguém faz. Quem só sai num sorteio de uma vez (a
compra do depósito, uma das três versões de uma troca) aparece como "só
na sorte" e reprova: precisa de outro caminho.

Os que não vêm do mato:
- **fóssil** é item (`tipo:'fossil'`, com `dex`), achado vasculhando
  caverna com Sorte crítica (Monte da Lua: Hélice e Domo; Túnel da
  Rocha: Âmbar). Quem revive é o laboratório de Cinnabar
  (`js/story/laboratorio.js`, `d.labFossil`), um de cada vez,
  `HORAS_DO_FOSSIL` depois, no `NIVEL_DO_FOSSIL`;
- **Porygon** está no balcão de prêmios do cassino de Celadon
  (`PRECO_PORYGON`), que aparece em toda cidade com `'cassino'` em
  `lugares`;
- **evolução por troca** acontece com quem troca com você — o Arlo
  (Túnel da Rocha) entrega Machamp, a Dara (Rota 9) entrega Golem, os
  dois com `trocaEvolui`; a figura de capuz completa, na neblina de
  Lavender, só o que ela mesma deu — e com o **Link Cable** (ver "O
  Link Cable"), que o `chk-obtencao` conta quando alguma loja vende. Diglett e Dugtrio saem nas duas pontas da caverna deles
  (Rotas 2 e 11), que não é lugar do mapa.

Espécie nova numa tabela, troca nova ou fonte nova: roda o verificador.

**Lendário ronda depois de aparecer na história** (`js/story/lendarios-errantes.js`).
Quem tem `encontros > 0` ou `visto` (a luta de cena com `tipo:'lendario'`
marca, em `main.js`) e está solto passa a andar pelos lugares de
`LENDARIOS_ERRANTES`, e `Exploracao.encontro` rola `CHANCE_ERRANTE` (1%)
em todo encontro selvagem do mapa; se sair, a luta é `tipo:'lendario'`,
com a captura de sempre. Evento de agenda que já escolheu o Pokémon passa
`{fixo:true}` pro `encontro`, senão o lendário toma o lugar dele. O Lugia
não ronda: a história nunca põe ele na sua frente. O texto da entrada
repara no sinal (frio, estalo, calor) e na disposição dele; não conta onde
mais ele anda.

**Lugia, Celebi e Unown ficam pra Johto**, de propósito (foi pedido
assim): não têm caminho em Kanto, nem de mato, nem de evento, nem de
troca. A Pokédex Nacional mostra os 251 e fecha em 248, como a de
FireRed, que lista quem só sai noutra região, e a folha de regras diz
isso na linha da Pokédex. Os outros de Johto **não andam no mato de
Kanto** (foi pedido assim): os que andam soltos vivem nas tabelas das
Ilhas Sevii, misturados com os de Kanto (`sevii-mundo.js`), e o resto
sai da creche e das evoluções da 2ª geração. O `habitatPorAmbiente`
não soma as ilhas, senão a luta de cena em Kanto achava Johto. O
`chk-obtencao` confere os 244 que andam soltos (Kanto e Johto) e
reprova espécie de Johto em tabela de Kanto. Não é lacuna pra fechar
com evento.

**Captura é a do Pokérole 3.0, pra todo Pokémon** (`captura.js`): o
selo da bola (`SELO_DA_BOLA`: Poké Ball 4d6, Great 6d6, Ultra 8d6) + os
bônus da condição (`bonusDaCondicao`: metade do HP 1, 1 HP 2, 1 por
condição) contra os sucessos que o posto do exemplar pede
(`SUCESSOS_DO_POSTO`, por `postoDoNivel`). **O nível manda, não a
espécie**: taxa de captura não existe mais, e a varredura da Pokédex
mostra quantos sucessos aquele exemplar pede. A fórmula dos jogos com
três d100 saiu a pedido — "quero o do Pokérole". As sacudidas saem do
que faltou (na conta, três e o clique; faltou um, duas; faltaram dois,
uma; mais que isso, nenhuma), e a animação obedece. Lendário: só Ultra
Ball e Master Ball (`BOLAS_DE_LENDARIO`; qualquer outra recusa e gasta)
e conta no mínimo como Ás (10); com HP cheio é impossível de propósito,
o pedido foi "bem difícil". A Master fecha sem rolagem. Quem quebra a
bola (`QUEBRA_BOLA`: Mewtwo, Lugia, Ho-Oh, Celebi) rola 2d6 antes de
tudo, e sem sucesso nenhum ela racha no ar (1 em 4). A rolagem vai pro
log inteira.

Lendário que a cena já derrubou e continua ali pra Pokébola entra na
luta **ferido** (`ferido` no `batalha` da cena: a fração do HP, no
mínimo 1, lida no `iniciarBatalhaDaCena`), e a captura é a de sempre. É
o Mewtwo de joelhos do 28 (`c23_bola`): o "Jogar a Pokébola" depois da
vitória voltava pra `c23_batalha`, acendia a câmara de novo e recomeçava
a luta com ele de HP cheio, e dava pra repetir pra sempre. Opção que
volta pra uma cena de batalha recomeça a luta inteira: depois de vencer,
ela vai pra outra cena.

## O Mewtwo decide
Todo Mewtwo do cinto — a Unidade 01, que sai da sala 704 na mão de quem
venceu a Presidente (capítulo 20), e o que alguém pega no norte — julga
quem carrega a Pokébola (`js/story/mewtwo.js`, `Mewtwo`). Foi pedido
assim: estar no time não basta. Até aceitar, ele decide a cada ordem
(`Mewtwo.decide`, chamado no começo do `Batalha.vontade`): segue na
chance do juízo, e o que sobra se divide entre escolher o golpe sozinho
(`decide`, pela conta da IA, sem o erro dela) e não fazer nada
(`recusa`). A moral dele **não aparece** (`Mewtwo.escondeMoral`: o
Sumário, o PC e a lista do sacrifício mostram "?"), e a Ração na mão tem
fala própria.

O juízo (`Mewtwo.juizo`, de 0 a 100) é o que ele vê: as insígnias, a
força do resto do time (os três mais fortes sem ele, contados como três,
até `DISTANCIA_DO_MEWTWO` níveis abaixo dele) e as decisões — a
reputação, a moral dos outros e quem morreu no cinto desde que ele
entrou (`p.desdeCap`). Ele aceita na tela do mapa (`Mewtwo.conferir`, no
`Exploracao.tela`) com `INSIGNIAS_PRO_MEWTWO` (8), o resto do time forte
o bastante (`Mewtwo.forca` em `FORCA_PRO_MEWTWO`, a metade: até 20 níveis
dele) e o juízo em `JUIZO_PRA_ACEITAR` (70) — as duas primeiras são
condição, as decisões só pesam no juízo: sai da Pokébola sem ninguém chamar, fica
olhando e volta (`p.aceitou`, que não se desfaz), e a moral aparece com
pelo menos o juízo daquele dia. A folha de regras diz o que pesa e não
dá a conta, como a dos titulares.

A Comissão acha que a Unidade obedece ("A Fase III precisa que ela
obedeça"), e as unidades de lote dos caminhos obedecem mesmo; a Unidade
01 é a exceção porque é Mewtwo. O texto diz isso sem dar a conta — foi
pedido assim: a Presidente avisa que ela obedecia a ela, foi feita pra
obedecer a quem a Comissão mandasse, e que como fazer ela te obedecer
você vai ter que descobrir; o aviso de quando ela entra e a captura de
um Mewtwo (`Captura.tentar`) dizem o mesmo; a história dela diz que "na
sala 704, fazia o que mandavam"; e o 28 lê `unidadeAceitou(d)` pra dizer
se ela olha pra você ou ainda está decidindo. A Unidade é "ela" pela palavra, sem ter sexo:
`pron(p)` dá o feminino pra unidade fabricada com apelido de Unidade, e
o `generoDe` continua sem sexo (ninguém cruza nem se apaixona por isso).

## O Link Cable
Foi pedido assim: um item que se usa **como pedra** e evolui quem só
evolui numa troca, sem ninguém do outro lado. O cabo faz a viagem que
o Pokémon faria (`ITENS_INFO['Link Cable']`, `tipo:'cabo'`), e quem
diz se dá é `evolucaoPeloCabo(p)` (em `estado.js`): `{destino, item,
pronto}`, pela mesma tabela da troca (`evoluiPorTroca`), então os de
Johto continuam esperando a Pokédex Nacional. Quem nos jogos evolui
trocado **segurando um item** só evolui segurando o mesmo item
(`ITEM_DA_TROCA`: Poliwhirl e Slowpoke com King's Rock, Onix e Scyther
com Metal Coat, Seadra com Dragon Scale, Porygon com Up-Grade), e o
item vai na viagem e não volta, como na troca. A mochila mostra o time
de relance ("funciona", "nada", "falta item"), o "Em quem?" lista
quem falta segurar desligado, e `UI.aplicarCabo(uid)` gasta o cabo.

- **O preço é o da pedra rara** (6.000 de tabela, como a Moon Stone e a
  Sun Stone): o que sai do cabo é um Alakazam, um Gengar, um Machamp
  ou um Golem. Vende na vitrine de pedras da Grande Loja de Celadon (4º
  andar) e na Silph de Saffron.
- **Os quatro itens** são segurados dos jogos, com o ícone e o efeito
  deles traduzido pra parada: King's Rock rola 1 dado de chance de
  fazer o outro se encolher (`encolhe`), Metal Coat e Dragon Scale dão
  +1 dado de dano no golpe Metálico e no de Dragão (`golpeTipo`,
  `dadosTipo`), Up-Grade não faz nada na luta. Só entram na loja com a
  Pokédex Nacional (`ESTOQUE_NACIONAL`: o 5º andar de Celadon, e o
  Up-Grade também na Silph), porque antes dela não evoluem ninguém.
- **O ícone do cabo é de ROM hack**: o Linking Cord da
  pokeemerald-expansion (24×24, no meio do quadro de 30), crédito no
  README. O de PLA, em HD, destoava dos outros.
- **Encolher só vale no turno**: o `recuou` zera no começo de cada
  turno (`Batalha.acao`, junto com Protect e Endure). Antes, quem agia
  por último e fazia o outro se encolher tirava a ação dele no turno
  seguinte — com o King's Rock em todo golpe, isso apareceria toda
  hora.

## A creche e os ovos
Os bebês de Johto (Pichu, Cleffa, Igglybuff, Togepi, Tyrogue,
Smoochum, Elekid, Magby) não nascem no mato: saem de ovo, e o ovo sai
da **creche da Rota 5** (`js/story/creche.js`, afazer `creche` em
`LUGAR_DA_CRECHE`). Um casal de idosos cuida de até dois Pokémon do seu
cinto (pelo menos um fica com você), cobra a diária na hora de buscar
(`PRECO_DIA_CRECHE`; sem o bastante, ficam com o que você tem) e
devolve curado. Ninguém treina lá, e lá ninguém come da sua Ração.

- **Quem dá ovo** (`Creche.par`): mesma linha de evolução, macho e
  fêmea (`generoDe`), ou qualquer um com Ditto; quem não tem sexo, só
  com Ditto; bebê e lendário não (`podeCriar`). Nidoran ♂ e ♀ são uma
  família só (`FAMILIA_DA_LINHA`).
- **O tempo anda quando alguém olha** (`Creche.atualizar`): um 1d6 por
  dia que os dois passaram juntos (`OVO_NO_D6`: espécie 3+, linha 4+,
  Ditto 5+), até sair um ovo, que espera no quintal, um de cada vez. A
  senhora entrega na próxima visita, antes de qualquer conversa.
- **O ovo** mora em `d.ovos` (`{dex, choca}`) e aparece na mochila como
  o item `Ovo`, em Itens-chave (`sincronizarOvos` acerta a conta; o
  balcão não compra, porque não tem `PRECO_BASE`). Choca
  `HORAS_DO_OVO` depois, na primeira tela de mapa (`Creche.nascer`, no
  `Exploracao.tela`), no `NIVEL_DO_OVO` e com moral `MORAL_DO_OVO`. A
  ficha do ovo na mochila diz quanto falta sem dar a conta
  (`notaDosOvos`).
- **Quem nasce** é a primeira forma da linha da mãe (`especieDoOvo`),
  e com a Pokédex Nacional o bebê da linha (`BEBE_DA_LINHA`). O Togepi
  não tem pai em Kanto: sai do ovo sem dono que o casal guarda
  (`OVO_GUARDADO`), entregue uma vez a quem chega com a Pokédex
  Nacional, como o ovo do Water Labyrinth em FireRed.
- Pokémon na creche está em `d.creche.pk`, fora do time e do PC: quem
  procura o seu inicial (`inicialDoJogador`) não acha ele lá, e é isso
  mesmo — o Célio não vê o que está no quintal.

Os números estão na folha de regras ("Creche e ovos"). `chk-telas`
deixa um par, um com Ditto e um par com a Pokédex Nacional, entrega o
ovo, abre a ficha dele, busca sem dinheiro e choca.

## Os remédios do fim
Foi pedido assim: os remédios do fim dos jogos, **Max Potion**,
**Full Restore** e **Max Revive** (`ITENS_INFO`, com os ícones dos
jogos). O Max Potion e o Full Restore são `cura` com `inteiro` (enche o
HP; o `valor` 999 é só reserva), e o Full Restore leva `tiraCondicao`;
o Max Revive é `revive` com `inteiro` (levanta com o HP cheio). Os dois
primeiros só se compram na **loja do saguão do Planalto**
(`LOJAS.planalto`, como a do Indigo Plateau): o Planalto não é cidade,
então a porta sai sem precisar achar, do lado do Centro
(`afazeresDoLocal`). O Max Revive loja nenhuma vende antes do título,
como nos jogos: vasculhar raro no Caminho da Vitória e nas Seafoam,
presente de quem é de confiança no PokéNav e a final do Torneio Aberto
(1) e da Conferência (2). Depois do título, a loja do saguão abre a
**prateleira do Campeão** (`ESTOQUE_DO_CAMPEAO`, `PRECO_DO_CAMPEAO`,
`ehCampeao`, em `mercado.js`): o Max Revive a 9.000 ₽ e o PP Up — foi
o relatório da jogada que pediu, porque o robô das Ilhas passava de
140.000 ₽ sem ter em que gastar. A diária da pousada da Ilha Sete
(`Sevii.diaria`, `DIARIA_DA_POUSADA`) é o outro lugar onde esse
dinheiro vira alguma coisa. Remédio em quem não precisa (HP cheio, de pé) não sai
da mochila, e na luta o item recusado não gasta a vez (`Batalha.acao`
confere a conta do item antes e depois). Medido no `sim-elite.js`: o
Max Potion quase não muda a ala (no nível 60 o HP vai de 10 a 14, e a
Hyper Potion cura 14); quem muda é o Max Revive, que é um Pokémon
inteiro de volta (no nível da primeira porta, `MOCHILA=saguao` passa as
quatro em 1%, e `saguao_mr`, com três Max Revives, em 9%).

## Ferramenta gasta, e o balcão compra
`js/engine/desgaste.js`: Machado, Picareta e Lanterna têm `DURABILIDADE` em
usos; o estado (nova, meio desgastada, desgastada, quebrando, quebrada) sai
da fração gasta e aparece na mochila. Quebrada fica na mochila
(`d.quebrados`) até descartar, e não serve: `Campo._tem` conta só as
inteiras. Gasta em dois lugares: vasculhar no ambiente dela
(`AMBIENTE_DA_FERRAMENTA`, +1 dado de Percepção) e `ef.desgaste` na escolha
de cena que usa a ferramenta — nunca em `cond` nem em texto, que rodam toda
vez que a tela redesenha. A lanterna também gasta 1 Pilha por uso, e sem
pilha não acende. A loja tem Comprar e Vender: venda paga metade de
`PRECO_BASE`, ferramenta gasta vale ¾, ½ ou ¼, quebrada e a mochila em uso
não vendem. Tudo na folha de regras. Comprar e vender repintam o alto da
tela, que fica atrás da loja (`UI.atualizarTopo`): sem isso o dinheiro
e a foto (a bolsa comprada passa a ser a que você carrega) ficavam
velhos até a próxima tela.

## TM e mapa
As TMs são as de Red/Blue e as de Gold/Silver que ensinam golpe que a 1ª
não ensina, cada uma com o número dos jogos dela (`js/data/tms.js`). São todas as
de Gold/Silver que não repetem golpe da 1ª. Os
números se repetem entre as gerações (TM11 é Bubble Beam e é Sunny Day),
então a TM é **geração + número** (`'2.11'` em `TM_COMPAT`), nunca só o
número. TM de golpe que não existe aqui fica vaga — o número não é
reaproveitado. Quem aprende o quê (`TM_COMPAT`) saiu dos learnsets de Gen 1
e 2 do Showdown (`data/mods/gen2/learnsets.ts`, códigos `1M`/`2M`); o
`learnsets.js` do cliente do Showdown **não traz** Gen 1/2 e dá tabela vazia.
Golpe novo que entrar em `GOLPES` e for TM de Gen 1 tem que voltar pra
`TM_LISTA` no número dele. O ícone do disco sai do tipo do golpe
(`arquivoTM`), então item TM novo não precisa de entrada em `ITEM_SPRITE`.

**Toda TM tem de onde sair** (`ferramentas/chk-tms.js` confere, junto com o preço e a cor do disco): a Grande
Loja de Celadon (2º andar), o prêmio dos oito líderes (Brock dá Rage, o
mais perto do Bide que ele dá em Red/Blue e que não existe aqui; Blue dá
Sky Attack), os doze veteranos e o chão: `TM_NO_CAMPO`, em
`vasculhar.js`, põe as que sobravam uma por lugar (duas na Rota 24/25),
achadas uma vez só no vasculhar (`tmDoChao`: Sorte crítica sempre, comum
uma vez em cinco; a flag `achou_<TM>` segura). Toda TM tem `PRECO_BASE`
(2.000 a que não está à venda), então o balcão compra. TM nova entra numa
dessas fontes, senão fica impossível de ter.

Loja de vários andares só mostra, em cada andar, o que está na lista
**daquele andar**. Item que entra no catálogo depois (`ESTOQUE_NACIONAL`)
tem que estar também num andar, senão nunca aparece — a Sun Stone ficou
invisível assim até alguém olhar.

Toda batalha contra treinador paga. Cena de vitória com `ef.dinheiro` já é
o prêmio; sem isso, paga `pagaPorNivel(classe) × nível do último Pokémon`
(`premioCena`, em `main.js`), com a classe saindo do rosto em
`treinadores.js`.

O mapa desenhado (`Exploracao.mapa`) é o **Town Map de FireRed/LeafGreen**
redesenhado em SVG: `MAPA_GRADE` põe cada lugar na quadra dele (Pallet no
sudoeste, a Rota 22/23 subindo pro Planalto no oeste, a Rota 10 descendo
pelo leste, Fuchsia na costa sul, as ilhas embaixo), a estrada anda reta e
dobra em ângulo (`DESCE_PRIMEIRO` diz qual desce antes), trecho de mar é
tracejado (`NO_MAR`) e o chão (`terrenoKanto`: costa, praia, baía de
Vermilion, o mar encostado na Rota 12 com o píer, lago de Cerulean, serras, mata, ilhas, rosa dos ventos) é
desenhado por baixo. O nome de cada lugar tem posição própria em
`ROTULO_MAPA`, pra nenhum cair em cima de outro: lugar novo entra com
quadra e, se precisar, rótulo.

Lugar `oculto` (a ilha sem nome, o norte da Rota 10, a travessia da
Rota 21) só entra no mapa e na lista de vizinhos por `Mundo.conhecido`:
descoberto (`local_<id>`), já pisado, ou onde o próximo arco espera
(`Historia.proximoDestino`). Sem a última regra a jornada parava: o 16,
o 19 e o 27 esperavam em lugar que o mapa nunca mostrava. Conexão de
lugar escondido vai nos dois sentidos, senão ele só tem saída. E
capítulo que acaba longe de onde começou diz onde (`sai:` na cena
final, lido no `Jogo.fecharCapitulo`): o ferry do 14 desce em Fuchsia,
e o mapa tem que estar lá quando o texto diz que você está.

O mapa desenhado abre com o item **Mapa de Kanto**
na mochila, como o Town Map dos jogos — ou, sem ele, pela parede do Centro
Pokémon de qualquer cidade que tenha um (`Exploracao.temCentro`). O `town-map.png` do roteiro é o
ícone do item, não um mapa. Da mochila, o topo é a barra de aparelho
("‹ Mochila"); da parede, é a do Centro (`UI.barraDoCentro`), com
"‹ Centro" quando o mapa foi aberto no balcão (`Exploracao.mapa('centro')`).
A ficha do lugar tocado no mapa (`mapaInfo`) fala o idioma da tela do
lugar: o vizinho é placa de estrada (seta pro rumo, "Ir para · leste"),
a passagem fechada mostra o cadeado e o `esc-trava`, e o voo leva o
desenho `voar` e diz com quem se voa. Em tela larga (900 px ou mais) a
ficha fica do lado do mapa, como o painel do Town Map, e a janela
cresce só até o mapa caber na altura; embaixo do mapa ela caía fora da
janela no computador. Na tela estreita, tocar num ponto rola só o que
falta pra ficha aparecer inteira (`mapaInfo(id, tocou)`).

## A estrada não pede licença
Andar por rota é estar sujeito a ela: entrar numa rota, sair dela, vasculhar,
treinar e acampar podem virar briga sem o jogador escolher. As chances moram no topo de `js/story/estrada.js`
(`CHANCE_TREINADOR`, `CHANCE_SELVAGEM_SURGE`) e estão na folha de regras.
Repel segura selvagem, não gente.

Briga que interrompe outra coisa segue a outra coisa depois: quem a começou
põe o que vem a seguir em `Jogo.depoisDaEstrada`, e o fim de briga livre
passa por `Jogo.seguirDaEstrada`. Não existe viagem entre capítulos: o
capítulo seguinte espera na âncora dele, e chegar lá é andar pelo mapa,
rota por rota.

Os **treinadores de estrada** (`js/story/estrada-dados.js`) funcionam como os
líderes: quatro times, um por escalão de insígnias (0–1, 2–3, 4–5, 6–8), com
parte sorteada da `reserva`. O time lista a **linha**, não a forma — o nível
escolhe (`finalDaLinha` + `formaAteONivel`). Vencido num escalão, só volta no
seguinte. Quem tem `numero` vira contato do PokéNav na primeira derrota
(`contatosDaEstrada`), com a fala entre aspas virando balão com o nome dele.
Nome de treinador de estrada sai do sorteio de nomes (`NOMES_DA_HISTORIA`) e
ganha rosto pela classe (`arq`).

**Depois do fim a estrada ganha um quinto escalão** (`ESCALOES_ESTRADA`
com `depoisDoFim`, `estradaDepoisDoFim`): com seis insígnias ou mais e
a história fechada (`d.depoisDoFim`), quem já te parou volta uma vez,
com o time do escalão de cima e um Pokémon a mais (`TAM_ESTRADA[4]`),
`ACIMA_DEPOIS` (−4) abaixo da média dos seus três mais fortes
(`nivelDeReferencia`), e vencido ali não te para mais. Foi o relatório
da jogada que pediu: com o time no 60, a estrada parava no 38 e a luta
não acabava (7 das 72 lutas de um robô no pós-jogo passaram de 30
turnos). O desafiante do seu ginásio continua no escalão das insígnias
dele (`Defesa.linhasDe` não passa do quarto).

**O nome é o nome: a classe não entra nele.** Foi pedido assim, depois
de "Garota Reli tem cinco insígnias": "o nome 'Garota' não precisa
aparecer no nome". Nem no anúncio da luta ("Sally quer lutar!"), nem no
resultado ("Você venceu a Sally", `oNomeDeLuta`), nem no balão, no
torneio, na Conferência ou no veterano (`nomeDeLuta` devolve o nome). A
classe aparece onde a pessoa é apresentada, minúscula, com artigo: a
narração da estrada ("Uma garota se levanta de onde estava"), a
secretária do seu ginásio ("uma garota chamada Sally", "um domador de
dragões do Planalto chamado Ronan", por `Defesa.apresentar`) e o quadro
da sua luta no torneio e na Conferência ("Domador de Dragões · do
Planalto · Nv 30–34", pelo campo `classe` do inscrito). O rosto e o
prêmio saem do nome (`retratoDe`, `pagaPorNivel`), e o nome sozinho de
cada um aponta pro rosto dele; o nome com a classe (`nomeComClasse`)
continua registrado só pra luta e a chave salvas antes. Na história
também: o Caçador Roque do capítulo 3 é o Roque, o Guia Orin da Zona
Safári é o Orin e o Guarda Kell é o Kell, e nas lutas da rede
(`Rede.nomeDaLuta`) e dos convites dos veteranos lutam o Teague, a
Ines, o Rourke, o Odran, o Garrick e o Sloan; o save de antes junta o
rótulo velho no novo (`MESMA_PESSOA`, no `Estado.abrir`). Quem só tinha
a classe pra se apresentar ganhou a linha que diz quem é (o Garrick: "o
pescador dono dele", e a Rhoda diz o nome). Título de quem é chamado
assim ("Líder Brock", "Professor Oak", "Sargento Holt", "Dra. Cordell",
"Curador Fabre", "Sr. Dane") não é classe, e fica. E o nome não pode ser
palavra do português: a Reli virou Sally ("reli" é de reler) e o Cale
virou Liam ("cale" é de calar), os dois nomes de treinador dos jogos
(e, pelo mesmo motivo, a Calla das Ilhas virou Petra, e a Lotte das
tarefas, Sylvie: "lote" é palavra que pesa nesta história); o
`id` ficou, pro save, e o nome de antes (`nomeAntes`) segue com o
rosto.

A força foi **medida**, não chutada: `node ferramentas/sim-estrada.js`
luta cada treinador contra times do tamanho e nível de cada fase, e compara
com selvagens e líderes. O alvo é o jogador no nível da rota + 2 vencer
~90% (líder fica mais difícil que isso), perdendo 1 a 3 Pokémon por luta.
Três coisas que o simulador pegou: time de seis no fim do jogo (24% no
Caminho da Vitória), nível subindo +1 por Pokémon na fila, e evolução por
pedra/troca cedo demais (Arcanine no 22). Daí `TAM_ESTRADA`, o time em 2
níveis e `pisoNaEstrada`. E o jogador simulado **ataca**: com a IA do
inimigo nos dois lados, o seu Pokémon passava a luta dando Growl.

Contato de gente da história entra por `opiniaoDe(rótulo)`, que acha a
pessoa pelo rótulo ou pelo nome perguntado, e sempre depois do capítulo em
que ela aparece.

## A estrada cobra insígnias
`INSIGNIAS_DO_CAPITULO` e `INSIGNIAS_DA_PASSAGEM` (em `js/story/ginasios.js`)
dizem quantas insígnias um capítulo pede pra começar e quantas uma passagem
pede pra atravessar (as guaritas da Rota 23). Quem lê é `travaDoCapitulo(n)`
e `travaDaPassagem(de, para)`, que devolvem `null` ou `{pedidas, tem}` — e a
tela mostra a porta fechada com `textoTrava`, nunca esconde.

A regra que não pode quebrar: **ninguém fica preso**. Misty, Erika e Sabrina
podem recusar o jogador pelo resto do jogo, e Blue só abre com sete. Se
nenhum ginásio que falta está `disponivel`, `faltaInsignias` libera com o
que o jogador tem. Trava nova passa por essas funções, não por `requer` no
capítulo — `requer` pula o capítulo em vez de esperar.

Ginásio com `horario` (Cinnabar: quinta, das 14h às 18h, como diz a
folha da porta no capítulo 14) responde `fechado` fora da hora, com o
dia de hoje no texto. `ginasioAoAlcance` conta `fechado` como aberto:
é só esperar, então não destrava porta nenhuma. A janela não casa com
os períodos (fazer coisa pula pro começo do próximo: 0h, 6h, 12h,
18h), então o "Esperar a hora passar" na cidade dele, no dia certo e
antes da hora, leva até a porta abrir (`Exploracao.esperar`). Sem isso
quem esperava ao meio-dia de quinta ia direto pras 18h, e um robô
esperou 513 vezes em Cinnabar.

O líder também acompanha a estrada: `pisoDoGinasio(g)` põe o time no
mínimo em `nivelArea` do capítulo atual − `ABAIXO_DA_AREA` (8). Sem
isso, quem deixava Misty pra depois achava ela no 17 num capítulo de
área 30. A Erika e o Blaine têm o piso a 4 (`abaixoDaArea` no ginásio)
e um Pokémon a mais no escalão do meio: eles costumam cair em capítulo
de área bem acima do time das insígnias deles (o 8, de área 30, com o
time de três; o 16, de área 52, com o de cinco) e saíam de graça. O
relatório da jogada pediu subir a dificuldade em 1 ou 2, e isso não
mexeu em nada (o piso manda); o piso mais alto e o Pokémon a mais
também quase não mexem na vitória (99% → 97% e 100% → 100% no nível
da área: o tipo pesa mais que o nível, e os dois perdem pro que a
jornada junta), mas a luta custa mais (1,2 → 1,6 e 1,5 → 2,2 caídos). Ginásio se desafia na porta, na cidade (`Cidade.ginasio`); a
lista de ginásios não existe mais e não volta.

E não corre na frente dela: `tetoDoGinasio()` põe o time no máximo no
nível da área e o ás no máximo `ACIMA_DA_AREA` (4) acima. O teto é de
quem anda com a história: só vale na luta por insígnia que o próximo
capítulo com trava ainda pede (`insigniasEsperadas`). Quem está
adiantado enfrenta o nível que as insígnias pedem, e é isso que freia
quem caça ginásio: com o teto pra todo mundo, o robô ambicioso levou
cinco insígnias no capítulo 4 com um time de 14 a 23, a Sabrina
incluída. O Blue (sete
insígnias, dificuldade 8) chegava ao capítulo 21, de área 52, com o ás
no 60 e vencia três de cada quatro times no nível da área; com
dificuldade 5 vence dois em três e continua o ginásio mais duro. O
time dele é o da final contra o Red, a dos catorze minutos de campeão
(Pidgeot, Alakazam, Rhydon, Arcanine, Exeggutor e o Blastoise, o
Squirtle que ele escolheu na mesa do avô depois que o Red pegou o
Charmander, como no Pokémon Origins), e o Blastoise vem dois acima do
ás de todo líder (`aceAcima`). Ele fechava com o inicial que vence o
seu, a regra de Red/Blue, e a regra só faz sentido quando quem joga é
o Red: aqui ele escolheu o dele anos antes de você sair de casa. O
quintal do capítulo 33 (`Sevii.timeDoBlue`) usa o mesmo time. `node ferramentas/sim-ginasios.js` mede cada ginásio no
capítulo em que costuma cair, com o time 6 e 3 abaixo, no nível e 2
acima da área. Nível pesa pouco aqui (um ponto de atributo a cada 7
níveis): o que decide é espécie e forma, e por isso treinar semanas pro
Blue não adiantava. Mexeu em nível de líder, roda ali.

## Barreiras de escolha
`js/story/barreiras.js` fecha passagem do mapa pelo que o jogador fez
(`BARREIRAS_DE_ESCOLHA`, `fecha(d)`), nos dois sentidos, sempre com outro caminho mais comprido.
Quem fecha com `luta` é um treinador de estrada com `barreira:true` (não
para ninguém na rota; a luta aparece na lista dos dois lados), e vencer
abre de vez. `travaDaPassagem` lê as barreiras antes das insígnias, então
mapa, lista de vizinhos e viagem já respeitam. Barreira nova tem que
deixar o mapa conexo — confere no grafo de `LOCAIS` antes.

Líder tem quatro falas: `intro` (o desafio), `vitoria` (ele perdeu),
`derrota` (ele ganhou) e `depois` (a visita com a insígnia no bolso,
`Cidade.ginasio`).

## Relógio e dia marcado
O relógio conta minuto (um segundo real) entre uma hora e outra
(`Relogio.minutos`, `_marca`), e a **luz** anda junto: `Luz` (em
`mundo.js`) interpola `LUZ_DO_DIA` e põe `--luz-cor` (multiplica o
cenário) e `--luz-brilho` na raiz; o cenário da página e o da arena
leem as duas. Caverna, vulcão e quadra não têm céu. Hora que pula
(acampar, viajar) zera os minutos e repinta a luz na hora.

Na **cena de capítulo** (`d.modo === 'cena'`) o relógio para, como na
luta: quem anda com a hora ali é a história, pelo `ef.executar`. Sem
isso, quem lia devagar via o relógio passar da hora que o texto dizia.

Sem o item **Relógio** o jogador só vê o período (manhã, tarde…): o
`Relogio.texto()` e o `cabecalho()` escondem hora e data. Com ele, dia
da semana, data e hora. O calendário (`Calendario`, em `mundo.js`)
conta a partir de segunda, 1º de março, com mês de tamanho de verdade,
e a jornada começa no dia da perua na cidade natal (`Calendario.inicio`),
que é o dia da entrega no capítulo 1.

**O presente da história é o ano 2000** (`ANO_DO_JOGO`, em `idade.js`).
É nele que as contas dos textos fecham: a usina fechou em 89 e "faz
onze anos", a porta da Silph foi tapada em 96 e "faz quatro", a próxima
janela da ilha do 16 é "em dois mil e seis". Texto que diz "faz N anos"
a partir de um ano escrito conta de 2000. O ano já esteve em 2010 (pra
1º de março cair numa segunda de verdade) e meia história ficou com a
conta errada; o ano não aparece na tela, e o calendário do jogo começa
numa segunda de propósito.

Cena que pula horas (dormir, esperar a noite, viajar) passa o relógio
no `ef.executar`, que roda uma vez: `Relogio.avancar(h)`, `.ate(h)` (a
próxima vez que der h horas), `.amanhaAs(h)` e `.ateODia(s, h)` (o
próximo dia da semana `s`, 0 = segunda). Os dois últimos contam dias
vividos e passam por `Relogio.viver`, que alimenta o time a cada meio
dia: a fome não cobra a semana que a história pulou. Hora escrita no
texto ("são dez e cinquenta") é hora que o relógio desmente: ou o
relógio vai até ela, ou o texto não diz. E o que o texto conta em dias
("está lá há dezenove dias") conta a partir do dia em que a cena
começou, não pra sempre: no capítulo 11 a conta anda com o relógio
(`c11_passados`). Mês escrito à mão mente do mesmo jeito: a jornada
começa em março e cada um chega ao capítulo num mês. No 13 a água
baixou dezenove semanas antes do dia da chegada (`c13_queda`), e o
"julho" e o "agosto" da história são meses contados de trás pra frente
a partir do mês de agora (`c13_mes`). Como o `executar` roda depois de `flag`, `registrar` e
`presagio`, texto que depende do que era verdade antes da cena guarda
isso numa flag dentro do `executar`, antes de marcar o que a cena marca.

Voltar a uma cena de primeiro encontro (a líder que abre a porta, a
fonte que conta tudo na fila do almoço) repete o primeiro encontro. Onde
a cidade inteira tem opção que leva à mesma pessoa, `desvios` no
capítulo manda a volta pra uma cena de reencontro depois que a primeira
aconteceu (`Historia.jaAconteceu`), com a condição `d.cena !== id` pra
não desviar o redesenho da própria cena.

O `jaAconteceu` olha **só o capítulo de agora** (a chave é
`capítulo:cena`). Cena de outro capítulo passa por
`Historia.aconteceuNo(cap, id)`: no 37, `jaAconteceu('c35_noa_entregue')`
procurava `37:c35_noa_entregue` e nunca achava, e três linhas das Ilhas
não saíram nunca. O `valida.js` reprova a pergunta pela cena errada.

Coisa com dia e hora marcados mora em `js/story/agenda.js` (`AGENDA`):
`local`, `quando()`, `anuncio` (vai pro mural da cidade em `mural`, por
`muralDoCentro`), `titulo` e `fazer()`. Aparece na lista do lugar só na
janela, uma vez por data. A volta da perua do Célio é `DIA_DA_PERUA` —
mural, praça (`ger_a_perua`) e PokéNav leem dali; dia novo entra ali, não
em três lugares. Papel de mural que vira evento sai de `MURAIS`, senão
aparece duas vezes. As janelas casam com os períodos de 6 h, porque fazer
coisa pula de período em período (`Esperar a hora passar` existe pra isso).

## Veteranos e a Conferência
Os **veteranos** (`js/story/veteranos.js`, dados e motor juntos) são o
contrário do treinador de estrada: ninguém te para, você vai atrás pela
lista do lugar (`Veteranos.afazeres`, chamado no fim de
`afazeresDoLocal`). Três números mandam na força e estão na folha de
regras: `PISO_VETERANO` (lugar + 9, fixo), `ACIMA_VETERANO` (quando você
passa do piso, ele acompanha os seus três mais fortes) e
`ERRO_IA_VETERANO` (8%, contra os 22% de todo mundo — é o `erroIA` do
`Batalha.iniciar`). O tamanho do time é **fixo por veterano**, pelas
insígnias que o lugar pede: se crescesse com as suas, voltar mais forte
não adiantaria.

`Jogo.veteranoAtual` tem três tipos — `desafio`, `convite` e `conferencia` — e
o `finalizarBatalha` olha ele antes de tudo. O convite nasce da chamada
(`CHAMADAS`, três dias depois da vitória), vira a flag
`convite_vt_<id>` e aparece como lugar pra ir no mapa até ser cumprido;
perder a luta do convite não apaga o convite. Veterano novo precisa de
`premio` com uma TM (a folha de regras promete isso), de `convite` e,
se for à Conferência, de `conferencia:true`. Convite cuja chamada
marca dia e hora ("sábado, sete da noite") leva `hora:{dia, h}` — abrir
o convite leva o relógio até lá (`Veteranos.irNaHora`) — e, se o fim
conta horas ("a manhã inteira"), `dura`. Fato que o relógio não conta
(lua nova) não entra na chamada. A Conferência é a **mesma chave de
dezesseis do Torneio Aberto** (`novaChave('conferencia')`, registrada
em `CHAVES` no fim de `veteranos.js`): a Greer (`final:true`) entra
sempre, quem você venceu na estrada também (vem atrás de revanche), e
o resto sai no dado entre os outros veteranos com `conferencia:true` e
os convidados (`CONVIDADOS_DA_CONFERENCIA`), gente que só aparece ali —
os campos são os do veterano que a Conferência lê, e quem acha um ou
outro é `daConferencia(id)`, nunca `veterano(id)` direto. A final já
foi sempre a Greer; hoje ninguém tem vaga marcada. O nível de cada
rodada é `nivelDaConferencia` (`PISO_CONFERENCIA`, `SUBIDA_CONFERENCIA`
e o acerto de cada um em `AJUSTE_NA_CONFERENCIA`). Convidado novo entra
com rosto livre, `local`, as três falas (`torneio`, `vence`, `perde`) e
passa pelo `sim-veteranos.js --conf` e pelo `chk-lutas`, que roda cada
um nas quatro rodadas. A Conferência é **aos sábados** (`DIA_DA_CONFERENCIA`),
uma por semana, na mesma tarde da arena do Torneio Aberto (no dia em
que se joga um, o outro já fechou), com a reputação de cada rodada só
na primeira vez (`rep_conferencia_<rodada>`). As falas dela dizem
"todo sábado"; já disseram "todo ano", com a Conferência repetindo no
mesmo minuto.

`node ferramentas/sim-veteranos.js` mede cada um de passagem (lugar + 2),
treinado (+6) e preparado (+10), os convites e as rodadas da Conferência. O
jogador simulado é ingênuo — time sorteado da área, sem item nem troca
— então o número é o piso: de passagem fica entre 0% e 58%, preparado
entre 10% e 90% (com veterano e jogador gastando Vontade). Espécie cuja evolução é por troca com item (Onix,
Scyther) entra na lista **pela forma final** (208, 212): `finalDaLinha`
não acha o Steelix saindo do Onix.

## O Torneio Aberto
É uma **chave de dezesseis, sorteada na inscrição** (`novaChave`, em
`js/story/liga.js`; a Conferência usa a mesma, ver "Veteranos e a
Conferência"): oitavas, quartas, semifinal e final, e foi
pedido assim — "não fosse decidido desde já quem tá na final". Você é
uma das vagas (`t.eu`), e ninguém tem vaga marcada: o Ezra ficava
sempre com a final, e não fica mais. `t.chave[k]` são as vagas de quem
começa a rodada k, na ordem dos confrontos (a 0 com a 1, a 2 com a 3),
e `t.chave[4]` é quem levou o título. As outras lutas de cada rodada se
decidem quando a sua acaba (`fecharRodada`, `lutaDeFora`, `forcaNaChave`): uma
parada de d6 de cada lado, um dado a cada dez níveis somados do time
que ele levaria pra arena; a chave mostra quem passou, nunca o placar.
Caiu, a tarde se joga sem você até o título (`terminarSemVoce`), e a
tela de eliminado mostra a chave inteira e diz quem levou. O
adversário da vez é montado quando a rodada abre (`t.adv`,
`adversarioDaVez`), e é ele que a tela mostra e a luta usa.

Cada competição se registra em `CHAVES` (quem se inscreve, como se
monta o adversário de uma rodada, o que cada rodada paga), e o resto é
um motor só: `novaChave`, `adversarioDaVez`, `fecharRodada`,
`terminarSemVoce`, `chaveAteARodada` (a chave andada até uma rodada,
pros verificadores). `t.qual` diz de quem é a chave.

A chave mora **no save** (`d.torneioAberto` e `d.conferenciaAberta`,
por getter e setter de `Jogo.torneioAtual` e `Jogo.conferenciaAtual`):
recarregar entre uma rodada e outra volta pra chave, e luta que começa
noutro lugar (`Jogo.torneioAtual = null`) tira o torneio de cena junto.
Luta salva de antes da chave (três rodadas, `adversarios`) vira chave
nova na carga (`torneioDeAntes`, `conferenciaDeAntes`).

Todo inscrito (`RIVAIS_TORNEIO`) tem uma chave (`id`, a vaga dele no
save), nome (só o nome: a classe é o campo `classe`), cidade (`de`,
que o quadro da sua luta mostra com a classe e a faixa de nível), rosto só dele
(`arq`, registrado no `RETRATO_POR_NOME` na carga, com o nome no
`NOMES_DA_HISTORIA`) e time montado: `linhas` do mais fraco ao ás,
`golpes` de TM do dono, `segura` (o item do ás) e `ajuste` (o acerto de
nível dele). Os de sempre são vinte e quatro, bem mais que as quinze
vagas, então a chave de cada dia tem gente diferente. Quem vem da sua história (o
Ezra, o Roque, a Fenna, o Orin, veterano vencido) entra pelo `cond`,
até quatro por chave (`DA_HISTORIA_NO_TORNEIO`), sorteados. O ás
acompanha os seus três mais fortes (`nivelDoTorneio`, com
`NIVEL_TORNEIO` por rodada), o tamanho sai das insígnias
(`TAM_TORNEIO`) e a escolha de golpe erra `ERRO_IA_TORNEIO`.

A chave na tela (`UI.chaveDoTorneio`) é a tabela de copa: duas metades
que se encontram na final, no meio, a da direita no espelho
(`direction:rtl`, então os colchetes usam propriedade lógica e viram
sozinhos). Cada confronto mora numa casa de altura igual à das irmãs
(`flex:1`), e é isso que põe o confronto seguinte no meio do par que o
alimenta. No celular as metades descem uma depois da outra e a final
fecha embaixo. Rodada que termina em "s" é plural: `naRodada`
("nas Oitavas", "na Semifinal") e `rodadaVencida` ("Quartas vencidas").

**Um chaveamento por dia, à tarde** (`tardeDaArena`, em `liga.js`): a
inscrição abre de manhã e fecha às seis, o chaveamento sai à uma (quem
se inscreve antes espera: `entrarNaArena` leva o relógio até lá) e o
torneio toma a tarde — no fim, ganhando, perdendo ou desistindo,
`sairDaArena` leva o relógio às seis. O dia jogado fica em `d.arena`, e
a inscrição já conta. A reputação da semifinal e da final vem só na
primeira vez que você passa por elas (`repDaRodada`, flag
`rep_torneio_<rodada>`); dinheiro e itens, toda vez. Antes o torneio
repetia no mesmo minuto, sem o relógio andar, e a reputação de notícia
subia sem teto. A arena fica no Planalto, atrás da guarita das oito
insígnias.

Antes era um sorteio do mato por tipo, com forma final em qualquer
nível: impossível no começo do jogo (6% de vitória) e passeio no fim
(90%). `node ferramentas/sim-torneio.js` mede a curva por fase e por
rodada, e `--cada` acha o inscrito que destoa. Quem destoa se acerta
primeiro trocando espécie da lista (o Snorlax e o Machoke saíram do
Criador) e só depois pelo `ajuste`; `NIVEL=… EXTRA=… ERRO=… SEM_ITEM=1`
na frente do comando calibram sem mexer no jogo, e a última coluna é a
chance de título (as quatro rodadas seguidas). Inscrito novo entra com
as seis coisas (o `id` sai do nome se não vier), passa por ali e
pelo `chk-lutas`, que roda cada inscrito nas quatro rodadas; o
`chk-telas` confere a chave de cada rodada, a de quem caiu e o sorteio
(dezesseis vagas, ninguém repetido, a final variando).

As finais de torneio da história (a Celeste no S.S. Anne, no 8; a Nadia
no aberto do Planalto, no 22) usam as mesmas armas pela luta de cena:
`erroIA`, `vontadeIA` e `segura` no `batalha` (e `segura` em cada
`timeExtra`), que o `iniciarBatalhaDaCena` repassa, e nível em função
do seu time (`nivelDeReferencia`), nunca fixo.

## Os titulares da Elite
Lorelei, Bruno e Agatha pararam de subir no mesmo mês (o capítulo 17
conta desde quando) e estão em casa: a Lorelei no cais velho de
Fuchsia, o Bruno no turno da manhã da pedreira de Pewter, a Agatha na
casa de janela verde atrás da Torre de Lavender. Dados, decisão e
visitas moram em `js/story/titulares.js` (`TITULARES`, `Titulares`).

- **Voltar depende de decisão**, e nunca da Liga pedir. Cada um lê uma
  coisa que você fez na cidade dele (`jeito(f)`, lido das flags, nunca
  guardado): a Lorelei o gelo das Seafoam (capítulo 13), o Bruno a
  fenda da pedreira (4), a Agatha o sexto andar da Torre (7). Dá
  `volta` (o que você fez basta), `fecha` (não volta), `raiva` (só a
  Agatha: volta pra ganhar de você) ou `talvez`, e no `talvez` a
  conversa na porta decide — com o que cada um valoriza: a Lorelei
  quer quem pergunta por quê e odeia elogio e carta da Liga, o Bruno
  quer quem trabalha e odeia discurso, a Agatha gosta de aposta e de
  cara de pau e odeia pena. O jogo não diz nada disso; a folha de
  regras diz só que pesa.
- **A visita** é um evento encadeado (`tit_<id>`) que abre pelo afazer
  do lugar (`Titulares.afazeres`, `Titulares.fazer`), depois do 17
  (`liberado`), pra quem sabe onde a pessoa está (`sabe_onde_<id>`) e
  até a cadeira do Campeão. O que ela decide fica em `titular_<id>`
  (`'voltou'`/`'ficou'`, por `Titulares.decidir`) e não se desfaz; ir
  embora sem decidir deixa a porta pra outro dia. O Bruno só trabalha
  de manhã (`hora`): fora dela, a visita leva o relógio até o turno.
- **A pista** vem de três lados: o substituto, ganhando ou perdendo
  (`pista` no ELITE4, marcada no `resultadoElite`), a cidade
  (`DESCOBERTAS` andando e `CONVERSAS` com `ef`) e a Conselheira no
  capítulo 26, que diz onde estão os que faltam.
- **Quem volta senta na própria porta**: tudo que lê a ala passa por
  `Titulares.membro(i)` (luta, citação, tela da Liga), nunca por
  `ELITE4[i]`. Time e nível próprios, 2 acima do substituto na
  primeira e na segunda porta e 1 na terceira, com o Lance sempre no
  topo. O substituto continua na sala (a Giselle anota a Lorelei, o
  A.J. perdeu a cadeira numa luta, o Mandi abre a porta pra Agatha), o
  Lance conta quem voltou (`lanceSobreOsOutros`), a Conselheira do
  26 conta, a oferta de cadeira na Elite (`c26_oferta`) e o posto
  `elite` precisam de porta sem dono.
- **O Lance é imponente.** É a última porta e a única que nunca ficou
  sem dono: fala pouco, fala de cima, sem piada, e a sala fala com ele
  (o fogo das bacias deita quando o dragão respira). Fala dos outros
  como quem fala de uma defesa: o que você já atravessou pra chegar
  ali. A fala da vitória é lida **antes** do carimbo da porta
  (`resultadoElite`), então `elite_passou_lance` nela quer dizer que
  ele já tinha sido vencido noutra vez.
- **Ninguém gira em volta de reverência.** Cada substituto olha o dono
  da placa do jeito dele: a Giselle quer a placa (a dela cabe no mesmo
  furo), o A.J. tem uma conta antiga com o Bruno, o Mandi sente falta
  de ser xingado pela Agatha. Fala nova deles segue o jeito, não o
  respeito.
- Rosto: `elite/lorelei` e `elite/agatha` (Let's Go) e `elite/bruno`
  (HG/SS), do traço do Lance. O texto descreve o que a arte mostra.

`chk-lutas` roda cada titular de volta, a Agatha com raiva e o Lance
com os três; `chk-telas` abre a pista de cada cidade, cada jeito de
cada visita com cada escolha (o teste pros dois lados) e a Liga com
titulares de volta.

**Vencer a Elite é passar as quatro portas numa ala só**
(`venceu_a_elite`, marcado no `resultadoElite` quando a quarta porta
cai e no poço do 26), ganhando ou perdendo do Red depois: é o que o
posto da Elite pede. Só o poço marcava, e quem passava as quatro e caía
no Red ficava sem a cadeira. `node ferramentas/sim-elite.js` mede a ala
inteira (até que porta o time chega, pelo nível e pela mochila) e
`SOZINHA=1`, cada porta por si: no nível da primeira porta, cada uma
sozinha vai de 61% a 85% e o Red fica em 27% (42% com o time 5 acima).

**O corredor da ala** (`levantarNoCorredor` e `curarAntesDoCampeao`, em
`liga.js`, chamados no `resultadoElite`): entre uma porta e outra a
máquina da ala levanta quem caiu, com metade do HP, e devolve a Vontade
de todo mundo; quem ficou de pé continua como está, e morto não
levanta. Antes do salão do Campeão a sala do Lance cura o time inteiro
("Cura os seus"), e o Red senta dois acima do Lance (68; era 72, e o
ás dele saía no 79). Foi o relatório da jogada que pediu: sem o
corredor, as quatro seguidas saíam de 0% a 1% no nível da primeira
porta e 5% com o time 5 acima e a mochila de quem se preparou (6
Revives, 12 Hyper Potions), e ninguém vencia o Red. Hoje, no padrão do
`sim-elite.js` (que é o do jogo; `ENTRE=` e `ANTES_DO_RED=nada` medem
as outras regras e `RED=` o nível dele): com o time 5 acima e a
mochila preparada, 49% passam as quatro e 27% vencem o Red; no nível
da porta, 22% e 12%; com a mochila curta do robô (2 Revives, 4 Hyper
Potions), de 0% a 9%, porque quem fica de pé sem poção chega na
terceira porta pela metade. O que pesa ainda é a mochila: com trinta
Revives (`MOCHILA=farta`), as quatro saíam em 19% no nível e 44% com o
time 5 acima, sem o corredor. O conselheiro da quarta rodada,
o único robô que passou as quatro, chegou com mais de cem, juntados de
presente, achado e missão; os outros chegavam com uns dez e nenhuma
poção (o robô só compra Revive com mais de 8.000 ₽, vive com uns
1.000, e a Potion comum que ele compra cura 2 e se gasta no caminho).

**O poço do capítulo 26 é a mesma Elite.** Quem recusa as três ofertas
desce ao poço da arena, e ali lutam as quatro cadeiras da ala, uma
depois da outra (`c21_luta_elite`, `c21_poco_segunda`, `_terceira`,
`_quarta`), com o time de quem senta nelas hoje: a luta de cena com
`batalha:{elite:i}` monta o time pelo `timeDaElite(Titulares.membro(i))`,
o mesmo da ala, com a Vontade e a natureza da ala, sem prêmio por
cadeira, com a festa da cadeira e a música da Elite. Cada um tem a linha
de quando sai da fila e de quando perde em `C26_POCO`, pelo id (o
titular que voltou e o substituto, e a Agatha com raiva). Perder volta
pra primeira e cura toda vez (`c21_perdeu_elite` e `c21_treinou` são
`repetivel`, e as Hyper Potion vêm uma vez só). Entre uma cadeira e
outra o intervalo é o do corredor da ala (`c26_intervalo`, pelo
`levantarNoCorredor`), pela mão do velho da borda, que desce uma caixa
de Revive pela corda. Já foi uma luta só de
três Pokémon em nível fixo, que o texto chamava de "quatro times
seguidos", e o título dali não dava a Pokédex Nacional: como a ala
fecha pra quem é Campeão, quem ganhava no poço ficava sem Johto pra
sempre — um robô ganhou assim. Hoje quem coroa é `coroarCampeao`
(`liga.js`), a mesma função depois do Red e depois do Lance no poço:
título, prêmio, reputação e o registro nacional. Quem já é Campeão não
vê a opção de descer.

## O seu ginásio e a sua porta
Foi pedido assim: o jogo sorteia o ginásio que está vago, e o
ginásio e a Elite são desafiados — "tivesse como defender". Mora em
`js/story/defesa.js` (`Defesa`), com os números no topo, e a folha de
regras ("O seu ginásio e a sua porta") lê os mesmos números.

- **A vaga sai no dado, na hora de assumir** (`Defesa.aoAssumir`,
  chamado pelo `Cargos.assumir` e pelo `Cargos.conceder`): o ginásio é
  o do final de Viridian se você já tem, Viridian se o Blue foi embora
  no 23 (`recusou_o_ginasio`, `blue_ofereceu_o_ginasio`), ou um dos
  oito, menos a cidade que um final fechou pra você (`fecha`, em
  depois.js): ginásio aonde você não chega é posto perdido na terceira
  falta. A porta é uma das três do meio cujo titular não voltou. Vaga
  que você perdeu ou largou não volta no sorteio (`perdidos`,
  `portasPerdidas`). A cadeira que a Conselheira oferece no 26 é o
  posto `elite` de verdade (`Cargos.conceder`, no `c21_cargo`), com
  porta: antes ela só escrevia o nome do cargo, sem posto. Save de
  antes da defesa com o posto no bolso ganha a vaga na primeira olhada
  (`Defesa.estado` → `vagaDeAntes`, sem aviso, com a linha no diário),
  como o ginásio do final: sem isso o posto pagava e ninguém nunca
  desafiava. O `aoAssumir` lê o registro direto, nunca o `estado()`: o
  `Cargos.assumir` põe o posto na lista antes de chamar, e o `estado()`
  sortearia a vaga calado, sem o aviso de qual ginásio é.
- **O seu ginásio é a sua quadra**: a porta dele na cidade vira "Seu
  ginásio" (`afazerDoGinasio`, no `afazeresDoLocal`) e abre a tela da
  quadra (`Defesa.tela`, pelo `Cidade.ginasio`). O ginásio do final de
  Viridian também (`Depois.portaDoGinasio` deixa a porta aberta). Quem
  saiu do ginásio continua na agenda, mas não fala mais de desafiante
  (`lider` no `Recados.contexto`) e a revanche com ele fecha
  (`Estado.podeLigar`).
- **O tipo do ginásio** — foi pedido assim: quem fica com o ginásio
  escolhe o tipo dele, um que nenhum dos outros sete usa
  (`Defesa.tiposLivres`: o de quem saiu fica livre, o variado do Blue
  não prende nada, e Sombrio e Metálico só com a Pokédex Nacional). A
  ficha (`Defesa.telaTipo`) abre na tela do mapa logo depois que o
  ginásio é seu (`precisaTipo`, no `Exploracao.tela`) e só sai
  escolhendo, com a confirmação de assinar; vale pro ginásio do balcão,
  pro do final de Viridian e pro save de antes, que ganham a ficha na
  primeira olhada. Assinada (`escolherTipo`), o ginásio reabre
  `REABRE_EM_DIAS` (14) depois, o desafio marcado antes cai e a lousa
  começa limpa. Ginásio novo é ficha nova. Até lá, o ginásio não recebe
  desafio (`conferir` pula), e a porta diz "Falta escolher o tipo do
  ginásio" ou "Fechado pra reforma".
- **A regra da quadra** é a dos líderes de Kanto, ao contrário (foi
  pedido assim: "a mesma mecânica dos líderes de se adaptar o seu time
  às insígnias dos desafiantes", e correr atrás dos Pokémon): quem
  desafia o ginásio tem de zero a sete insígnias, e você usa só
  Pokémon do tipo do ginásio, do cinto ou do PC, no tamanho e até o nível
  do ás que o líder de antes usaria contra aquelas insígnias
  (`Defesa.regra(g, n)`: a base de `ESCALOES_NIVEL`, a dificuldade do
  ginásio, 3 por insígnia dentro do escalão, e o tamanho dos escalões
  dele, `Defesa.escaloes`; Viridian, que só tinha o time de sete,
  usa 2/3/4/6). Em Pewter: 2 até o 13, 3 até o 22, 4 até o 33, 5 até o
  46. O piso e o teto da sua jornada (`pisoDoGinasio`,
  `tetoDoGinasio`) não entram: são de quem anda com a história, não de
  quem desafia. A tela do ginásio mostra o regulamento, insígnia por insígnia, com quantos seus servem e quantos faltam (`Defesa.quadro`:
  a porta fechada que diz o que falta). "Montar o time"
  (`Defesa.montar`) sugere os mais fortes que servem, o mais forte por
  último (`preSelecao`), e o toque tira e põe, na ordem de entrar
  (`alternar`, que redesenha só a lista). Quem batalha sai do cinto e do
  PC pra luta (`emprestar`: o resto do cinto espera no PC) e volta pro
  lugar no fim (`devolver`, no `resultado`, e no `conferir` se a luta
  não chegou ao fim na tela); a máquina da quadra cura quem batalha,
  antes e depois. Na quadra ninguém ganha experiência (`semExp` no
  `Batalha.iniciar`): senão o time do escalão de baixo passava do teto
  e você perdia o que montou. Sem ninguém que sirva, "Entregar a
  insígnia sem batalhar" (`desistirSemTime`) é desistir.
- **A sua porta**: o substituto entrega a chave (`QUEM_DEIXA_A_PORTA`,
  uma narração e uma fala, lidas pela fala do posto), o corredor da
  Liga desenha a placa com o seu nome (`.liga-porta.sua`), o titular
  dela não volta mais (`Titulares.visitavel`) e a ala atravessa a sua
  porta sem luta (`Jogo.pularMinhaPorta`), pra o Campeão continuar ao
  alcance. No Planalto, "Sua porta na ala" (`Defesa.afazeres`).
- **O desafio** (`Defesa.conferir`, na tela do mapa): marcado a cada
  `ESPERA_ENTRE_DESAFIOS` dias, com `PRAZO_DA_DEFESA` dias de prazo, e
  avisado pela **secretaria do Planalto**, um contato que só avisa
  (`soAvisa`: fora do sorteio de quem liga, dos pedidos e do "Só
  conversar"), que entra na agenda com o posto. O registro
  (`d.defesa`) só nasce quando um posto entra no bolso
  (`Defesa.regGravar`); ler (`Defesa.reg`) não cria nada, senão todo
  save ganhava um e a secretaria aparecia na agenda de quem nunca teve
  posto. O contato é `automatico`: ninguém oferece o número. O aviso é um toque
  `recados:'defesa'`, pelo `tocarOuGuardar`: espera a luta e a
  madrugada, e no silencioso vira mensagem por ler. Capítulo que anda
  no meio do prazo remarca o prazo (`desafio.cap`, por
  `capNaJornada`): a história te levou, e isso não é falta. Com o
  ginásio e a porta, um desafio de cada vez: o segundo espera o
  primeiro acabar (`proximo` depois do `ate` do outro). Os dois prazos
  caíam juntos, um em Vermilion e outro no Planalto, e o conselheiro
  da primeira rodada da defesa perdeu a porta assim.
- **Quem desafia o ginásio** é gente da estrada
  (`sortearDaEstrada`, quem não fecha barreira e tem linha pro
  escalão, sem repetir os três últimos), com zero a sete insígnias no
  sorteio (`marcarNaQuadra`), que a secretaria diz na mensagem. O time
  dele (`desafianteDaQuadra`) sai das linhas do escalão dele, da
  reserva e, se faltar, dos outros escalões (`linhasDe`), no tamanho da
  regra mais o da fama (`tamDaQuadra`) e no nível do líder de antes: do
  base pra cima, um por Pokémon, e o ás no nível máximo. Luta como a
  estrada: erra 22% e gasta Vontade sem o critério cheio
  (`DEFESAS.lider`). Medido no `sim-defesa.js` com `QUADRA=1` (um time
  comum de cada tipo, as espécies do tipo que mais andam no mato, no
  nível máximo, contra cada número de insígnias, em Pewter): o forte
  vence 72% no degrau zero, de 57% (Pedra, Elétrico, Dragão) a 83%
  (Normal, Inseto), e o ingênuo 66%; o começo do segundo escalão é o
  mais fácil (89%) e o último o mais duro (60%). Com o critério cheio
  e 12% de erro, como o desafiante de antes, o forte ficava em 65%.
- **Quem desafia a porta** sai dos inscritos do Torneio Aberto
  (`sortearDesafiante`, sem repetir os três últimos), com as linhas, os
  golpes e o item dele, mas no tamanho e no nível da defesa
  (`DEFESAS.elite`, montado em `Defesa.desafiante`); o Ezra vem com o
  time de rival. Medido no `sim-torneio.js` com `FASE=8` e o `NIVEL` e
  o `EXTRA` da defesa: o jogador ingênuo no nível da área vence 57% na
  porta (5 Pokémon, ás 5 abaixo dos seus três mais fortes). Com o time
  de seis no nível do torneio, era 28%: aqui o nível pesa pouco, e o
  que pesa é o time montado.
- **A luta** é `Jogo.defesaAtual`, olhado antes de tudo no
  `finalizarBatalha`, salvo pela `LutaSalva` e zerado em toda luta que
  começa (junto com o `patrulhaAtual`); na quadra (`arena:'ginasio'`),
  com a faixa do seu ginásio ou a da Elite (`Som.tipoDeLuta`). Ganhou:
  o bônus e uma advertência a menos. Desistiu ou faltou: uma
  advertência. Perdeu: na porta, advertência; no ginásio, a insígnia
  vai e a fama zera, sem advertência — quem ainda está montando os
  times não perde a casa por isso (foi proposto assim, depois que a
  quinta rodada perdeu 27 postos, 26 deles logo depois de uma derrota).
  No Difícil a derrota no ginásio vale advertência
  (`derrotaNaQuadra` em `DIFICULDADES`). Com
  `ADVERTENCIAS_PRA_PERDER`, a Liga tira o posto (`perderPosto`; o do
  final vira "Ex-titular" na Ficha). A máquina da quadra cura o time
  depois, ganhando ou perdendo.
- **A fama da quadra** (`FAMA_DA_QUADRA`): cada defesa ganha seguida
  (`r.seguidas`) sobe um degrau, até o último da tabela (`famaTeto`), e
  quem marca o desafio seguinte vem mais preparado — `itens` Pokémon
  dele segurando Leftovers (os mais fortes, fora o ás, que já segura o
  dele; o Ezra também) e, no alto, `tam` a mais no time. Perder,
  desistir e faltar zeram. O degrau fica no desafio quando ele é marcado
  (`x.fama`): ele ouviu falar daquela conta, e a fala dele pode dizer
  isso (`FALAS_DA_FAMA`, de duas seguidas em diante). A lousa da quadra
  conta as seguidas de verdade e o recorde (`r.recorde`), sem teto; o
  teto é só do degrau. Foi medido com `node ferramentas/sim-defesa.js`
  (cada inscrito em cada degrau, contra o ingênuo e o forte; `FAMA=`,
  `ITEM=`, `TIPO=` e `JOGADOR=` na frente calibram sem mexer no jogo),
  cada alavanca sozinha: o Pokémon a mais tira uns 16 pontos da vitória,
  cada Leftovers uns 5, e o erro da IA, o nível, o Muscle Band, o Wise
  Glasses e o Quick Claw quase nada — por isso a tabela só tem os dois.
  Na porta, o forte vai de 71% a 45% e o ingênuo de 52% a 26%; no
  ginásio, pelo `QUADRA=1` com `FAMA_GRAU=`, o forte com o time comum
  vai de 72% a 60%, 57% e 37% (o Pokémon a mais pesa mais em time de
  dois ou três). Mexeu na tabela, roda ali.
  Cada Leftovers tirava 9 antes de a sobra acabar (`REGEN_TETO`, ver "O
  combate é Pokérole"), e foi a fama que mostrou o empate: com dois por
  time, um Primeape que só tirava 1 de um Lapras que beliscava 1 de
  volta passou de cem turnos na quinta rodada de robôs.

O robô vai defender quando tem desafio marcado e o time de pé
(`Defesa.pendente`, o que vence antes primeiro, `{f:'defender'}`), e o
passo `defesa` vai pro relatório, com as insígnias de quem desafiou. No
ginásio ele assina a ficha com o tipo que mais enche os escalões com o
que já tem e que mais anda no mato, em lugar de nível baixo
(`__tipoDoGinasio`, passo `especialidade`), antes de olhar a tela como
cena: a ficha tem botões de cena, e o sorteio da cena fez a Líder
assinar Fantasma, que tem dois Pokémon no mato, e perder o posto cinco
vezes por falta. Desce com o time que a quadra sugere (`preSelecao`),
e, com escalão faltando gente boa (a até oito níveis do teto,
`__faltaBoa`: o Rattata 9 serve contra seis insígnias, mas desce pra
perder), vai procurar onde o tipo anda com o mato perto do teto, o
escalão de teto mais baixo primeiro (`__ondeCacar`, seis procuras por
dia), compra Pokébola mesmo com o cinto cheio e joga no que serve; sem
ninguém que sirva contra quem marcou, ele não vai à quadra, e o prazo
vira falta. Ele ainda não treina o que pega: a Líder da quinta rodada,
retomada com o ginásio de Normal, defendeu 51 vezes em 200 dias sem
falta nenhuma e ganhou 13, quase todas contra quem tinha até três
insígnias, com os escalões de cima no nível em que o Pokémon foi pego. A defesa vem logo depois de curar e
do PC na ordem dele: embaixo dos recados ela nunca chegava, porque
depois do fim recado novo chega o tempo todo. Mas a jornada não espera
pra sempre (`jornadaEspera`, `DIAS_ATE_SEGUIR`): com o capítulo seguinte
aberto e seis dias desde o último que fechou, presente, favor, espécie
nova e a Pokédex Nacional ficam pra depois, e a defesa só leva o robô
de volta quando mais uma falta tira o posto. A auxiliar da quinta
rodada, Líder e Elite ao mesmo tempo, passou 120 dias entre o 27 e o
28 dando meia-volta a cada desafio. `chk-lutas` roda cada inscrito no seu ginásio e na sua
porta, nas duas fichas, ganhando e perdendo; `chk-telas` passa pelo
sorteio, a mensagem, a quadra, a luta, ganhar, perder até sair do
posto, a falta, o silencioso, o ex-líder, a porta, a ala que pula, a
oferta do 26 e o ginásio do final; `chk-baloes` lê as falas pelo
`Defesa.amostras`.

## Sexo do Pokémon
Todo Pokémon ganha `genero` (`'m'`, `'f'` ou `null`) no `criarPokemon`,
na proporção dos jogos (`chanceDeMacho`, em `js/engine/pokemon.js`). Save
antigo sem o campo sorteia na primeira pergunta — por isso **leia sempre
por `generoDe(p)`**, nunca `p.genero` direto.

Sexo não mexe em atributo nem em temperamento: o temperamento é a
natureza, e amarrar comportamento a sexo seria inventar estereótipo. O
que ele muda é o **par** (mesma linha de evolução, sexos opostos, no
mesmo time — `parDe`, `paresDoTime`): obediência, a luta quando o par
cai, o luto quando o par morre (`Estado.matar` devolve o par) e a
soltura. E muda como a história fala do bicho.

**Texto que fala de Pokémon do jogador concorda com ele.** Nada de
`ele`, `dele`, `sentado`, `confuso` fixo depois de `nomeExib(p)`:
- em template, `pron(p)` dá `ele/ela`, `Ele/Ela`, `dele/dela`, `o/a`
  (terminação), `do/da`, `pro/pra`: `` `${n} está sentad${pron(p).o}` ``;
- em texto escrito antes de o bicho existir (a `historia` que a cena
  passa pro `criarPokemon`), use as marcas `{o}`, `{ele}`, `{dele}`…,
  que o `concordar()` resolve quando o sexo é sorteado.
Sem sexo fica no masculino, que é o gênero da palavra "Pokémon". Selvagem
que o texto chama de "o bicho" ou "o Rattata" também: concorda com o
substantivo, não com o sexo.

Quem a cena descreve antes de existir tem o sexo decidido antes: o
inicial sorteia na escolha (`reservarInicial`), e a lona, o Célio e o
Professor falam dele por `pronReservado(d)`. Etiqueta de condição
(`UI.etiquetaStatus(st, p)`) e marca de desmaio concordam com o seu; a
do adversário fica no masculino do substantivo.

## Quem já te viu lembra, e o telefone é o PokéNav
`js/story/reencontros.js` põe, antes da primeira fala de um NPC numa
cena de capítulo ou num evento, o reconhecimento: pelo seu nome, com a
cara da opinião. Vale pra quem está em `d.npcs` com opinião ±3 ou duas
lembranças, num capítulo depois do que te conheceu, uma vez por
capítulo. Não entra se a cena já trata você como conhecido (diz o seu
nome, "de novo", "lembra"), se o NPC está se apresentando ("prazer",
"meu nome é"), nem pra quem tem cena própria (o Célio, quem ficou em
casa, o rival). Cena nova com NPC que volta pode escrever o reencontro à
mão: aí o genérico sai sozinho.

**Toda comunicação acontece dentro do PokéNav** (`UI.navTela`): chamada
recebida (`telaChamada`), resultado, ligação que você faz, mensagens de
aniversário e cena de linha que começa no aparelho ("O PokéNav apita…",
`Linhas.ehLigacao`). Abre por cima da tela, que não muda; guardar o
aparelho só fecha e repinta o topo. Nada de ligação em `UI.limpar()`.

O aparelho (`UI.modalNav`) tem a barra de volta na carcaça e a tela
de cristal embaixo (`.nav-tela`), com altura de aparelho: a agenda e a
ficha rolam por dentro. A **agenda** vai em ordem de nome, como a de um
telefone (`navChave`: sem artigo, sem acento; a casa fica em cima), com
letra separando e busca quando passa de oito — e continua sem descrever
ninguém (`textoContato` só dá o papel da casa). Número que te deram e
você não gravou é **uma faixa só** (`details.nav-novos`, com "Gravar os
N"); com um número só, ele já vem pronto pra gravar. A ficha tem um
serviço por linha de menu (`.nav-acao`, desenho na pastilha), o motivo
da porta fechada embaixo, e a missão cumprida e não contada acende um
ponto na agenda. Na **ligação** (`navTela` marca `.em-linha`) a agenda
sai de cena: quem liga em cima, com o rosto (o de cena de linha sai do
rótulo, como no balão), a conversa no meio e as respostas
(`navResposta`) presas embaixo, como num aplicativo de mensagem;
desligar (`navFim`) é o fone vermelho. Atender **continua a conversa na
mesma tela** (a sua resposta entra como `.nav-resposta`, a mensagem que
sai, e `navEmLinha` para o toque); não atender apaga, porque a conversa
não aconteceu. No celular é uma tela de cada vez: a agenda, e a ficha
por cima com "‹ Agenda" (`.vendo-ficha`, quando um contato foi
escolhido). Os balões da história são escuros: na tela clara do
aparelho eles são refeitos com seletor mais forte (`.modal.nav
.nav-conversa .fala…`), senão a sua fala e a fala sem dono saíam faixa
preta com letra preta.

## Quem tem o seu número procura você
Foi pedido assim: quem está no PokéNav liga de vez em quando pra
conversar, ou manda recado de que separou alguma coisa, e você acha a
pessoa andando pela cidade; o que ela dá depende da afinidade. E quem
mora na cidade, depois de uma conversa, pode dar alguma coisa pelo seu
Carisma. Mora tudo em `js/story/recados.js` (`Recados`).

- **O telefone toca por rolagem, uma por ação** — foi pedido assim:
  cada ação de mapa que passa o tempo (o `Exploracao.toque()` em
  `viajar`, `andar`, `conversar`, `vasculhar`, `procurar`, `desafiar`,
  `treinar`, `pescar`, `esperar` e `acampar`) e o começo de capítulo
  (`entrarNoCapitulo`) rolam `DADOS_DO_TOQUE` dados de chance no
  `Jogo.talvezToque`, e no 6 ele toca: a chamada escrita que estiver
  esperando, senão quem tem o seu número (`Recados.escolherToque`). Sem
  ninguém que possa ligar, nem rola. O aparelho abre 80 ms depois, por
  `Jogo.tocarOuGuardar`, e no meio da luta ou com janela aberta (a
  pergunta do golpe novo, a do apelido) o toque fica em
  `Jogo.chamadaAdiada` até a próxima tela de mapa ou de cena
  (`tocarAdiada`) — abrir por cima fechava a janela de baixo. Toda
  chamada tem "Não atender". Ação nova de mapa que passa o tempo chama
  `this.toque()`; a que abre janela (Centro, loja, PC) não. Ligação à
  toa, recado e pedido vêm no máximo `TOQUES_A_TOA_POR_DIA` vez por dia
  (`toquesDeHoje`, contado no `escolherToque`; a casa urgente passa, e
  a chamada escrita não conta): três robôs, do capítulo 1 ao 17 (199
  dias de jogo), mediram um toque a cada 2,8 dias, com seis ações de
  mapa no meio (4,1 dias no começo, 2,2 no fim, com a agenda cheia), mas
  um em cada sete vinha colado no anterior, e no 14 três pessoas ligaram
  em três voltas seguidas por Vermilion. O limite tira 12% dos toques à
  toa, os do mesmo dia. Depois do limite, nem rola. Mexeu na conta do
  toque, roda os robôs e conta os passos `toque` do diário deles.
- **A ligação à toa** não é CHAMADA: é montada na hora de abrir o
  aparelho (`Recados.mostrar` → `montarLigacao`: um tópico de
  `TOPICOS_DE_LIGACAO` que serve pro tipo do contato — casa, líder,
  treinador, figura — e nunca o da última vez com ele), com id `rec_…`,
  e o `Chamadas` manda pra cá o que tem esse id (`porId`, `atender`,
  `recusar`). Montar na hora é de propósito: o toque que esperou a luta
  não pergunta pelo Pokémon que caiu nela. A tela é a da chamada
  (`telaChamada`, `telaResultadoChamada`). A mesma pessoa liga a cada
  `RECADO_POR_CONTATO_DIAS`, e quem a história tirou do mundo (`requer`
  falso) não liga. Tópico novo entra com `para`, `falas` e três
  respostas com `afeto`; o seu Pokémon concorda por `x.pr`, e a pessoa
  fala por `x.diz`, que pra casa é o `falaCasa`.
- **Afinidade** (`Recados.afinidade`): pra quem a história conhece, a
  opinião de `d.npcs` (`rotuloNPC`: o `falaComo` ou o nome), e o
  telefone mexe nela; quem só te deu o número guarda o laço no registro
  (`nav.recados.contatos[id].laco`), a partir de `AFINIDADE_DA_ESTRADA`;
  a casa parte de `AFINIDADE_DE_CASA`. O telefone aproxima até
  `AFINIDADE_TETO_LIGACAO` e afasta até `AFINIDADE_PISO_LIGACAO`: acima
  disso, só a história.
- **O recado** (`separarPresente`): com afinidade 1+, na chance de
  `chanceDoPresente`, o contato vira mensagem no PokéNav
  (`UI.telaRecado`, que espera a luta como a chamada). O presente sai do degrau
  (`PRESENTES_POR_AFINIDADE`; o líder no degrau das pedras pode trocar
  pela dele, `PEDRA_DO_CONTATO`) e espera em
  `nav.recados.presentes[id]`: "Encontrar …" no que fazer da cidade
  (`Recados.afazeres`, afazer `recado_<id>`, desenho do envelope), que é
  a cidade da pessoa ou a mais perto da estrada dela (`ondeEncontrar`,
  `cidadeMaisPerto`, de preferência uma já pisada). O encontro
  (`Recados.encontrar`) é cena de conversa, com "Ficar mais um período
  conversando" (+1).
- **O pedido de favor** (`js/story/pedidos.js`, `Pedidos`) — foi pedido
  assim: quem liga às vezes pede ajuda, e o favor vira missão no jeito
  do PokéNav (pedir, cumprir no mundo, ligar de volta pra contar). O
  `escolherToque` sorteia `CHANCE_DO_PEDIDO` pra quem pode pedir
  (`podePedir`: afinidade `PEDIDO_MIN_AFINIDADE`, ninguém de
  `NPC_DO_CRIME`, a mesma pessoa a cada `PEDIDO_ESPERA_DIAS`, e um
  pedido aberto por vez, em `nav.recados.pedido`), e a ligação é montada
  na hora de abrir (`Pedidos.montar`, id `rec_…` como a à toa): aceitar
  ou "não dá" (o `Recados.atender` manda pro `Pedidos.responder`). Três
  jeitos, cada um planejado só com lugar onde você já pisou e dá pra
  chegar (`alcancavel`, e a distância anda só pelo que você conhece):
  **perdido** (o Pokémon que fugiu numa rota perto da pessoa; procurar
  é Percepção, o rastro soma um dado, e ele vai pro Centro da cidade do
  lado), **entrega** (pegar com a pessoa na cidade dela e levar até uma
  casa de outra cidade; o item é de enredo, com o desenho que o nome
  dá) e **avistar** (uma espécie que você nunca viu e que vive perto;
  pronto quando a Pokédex marca vista). O passo da vez é afazer
  `pedido_<passo>` só no lugar dele (`Pedidos.afazeres`, pelo
  `Recados.afazeres`), a ficha do contato ganha a linha de contar
  (apagada com o que falta e os dias) e a de largar, e a agenda acende
  a bolinha quando está pronto (`temPronto`). Contar (`Pedidos.ligar`)
  dá +`AFINIDADE_DO_PEDIDO` até `AFINIDADE_TETO_PEDIDO` (acima do teto
  do telefone: o favor é feito fora dele), um presente do degrau novo e
  reputação boa (menos com `NPC_NO_MEIO`), como as missões, que
  entregam pelo telefone. Largar custa 1; o prazo
  (`PRAZO_DO_PEDIDO`, olhado no `Exploracao.tela` por
  `Pedidos.conferir`) também, e a pessoa manda mensagem
  (`UI.telaMensagem`). Com a encomenda na mochila ou o Pokémon atrás de
  você, o pedido trava (`travado`): não vence nem se larga. Texto de
  quem pede não diz o gênero de quem fala (o jogo não sabe de todo
  mundo), e quem recebe a encomenda não fala: a cena conta o que ela
  disse. Onde se acha a pessoa passa por `Recados.ondeAcha`, que tira
  Centro e loja de cidade que não tem.
- **O presente de morador** (`presenteDaConversa`, no
  `Exploracao.conversar`): quem falou na conversa (o primeiro balão com
  dono) dá alguma coisa num teste de Carisma
  (`PRESENTE_DA_CIDADE_DIFICULDADE`), uma vez por dia em cada cidade e a
  mesma pessoa a cada `PRESENTE_DA_CIDADE_ESPERA_DIAS`. O degrau sai do
  Carisma (`PRESENTES_DA_CIDADE`), e o crítico sobe um.
- **A ligação sabe o que aconteceu** (`Recados.eventoPara`): cada
  contato guarda o retrato de quando falou com você por último
  (`sabe`, no registro dele: os mortos do cemitério, as insígnias sem o
  título e `d.liga.custodias`), que nasce quando o número entra na
  agenda (`Estado.registrarNumero` → `Recados.conhecer`; save velho
  ganha na primeira olhada, `sabeDe`) e fica em dia quando você atende
  (`emDia`). O que mudou é a notícia, e o tópico dela (`noticia:` em
  `TOPICOS_DE_LIGACAO`) passa na frente do assunto à toa
  (`montarLigacao`): a morte, pra casa e pra quem tem
  `AFINIDADE_DA_NOTICIA`; a custódia, pra casa e pra quem não é
  treinador; a insígnia nova, pra todo mundo menos o líder que deu.
  A casa com morte ou custódia é `urgente`: liga no mesmo dia, sem os
  sete, uma vez por dia até você atender, e de madrugada também.
  Notícia nova entra no `retrato`, no `eventoPara` e com tópico.
- **De madrugada ninguém liga à toa**: o `Jogo.talvezToque` passa a
  madrugada pro `candidatos` e pro `escolherToque`. A chamada escrita
  toca, e de resto só a casa urgente, sem recado nem pedido. A mensagem
  do prazo do pedido também espera amanhecer (`Pedidos.conferir` não
  fecha o prazo de madrugada): um robô recebeu a do Brock à meia-noite.
- **A chamada perdida** (`reg().perdidas`, uma por contato, só de quem
  está na agenda): não atender (`Recados.recusar`, e o
  `Chamadas.recusar` da escrita) guarda o que custou (`custou`) e o
  assunto (o `topico`, o `pedido`, a `chamada` escrita), e ela fica até
  a meia-noite (`conferirPerdidas`, na agenda e na tela do mapa).
  Retornar (`Recados.retornar`, pela linha da ficha, `UI.navRecado`)
  devolve o custo e abre a mesma conversa já em linha
  (`telaChamada(ch, {retorno:true})`, sem "Não atender"), com a fala de
  quem atende na frente (`ABRE_O_RETORNO`): a escrita recusada desfaz a
  recusa, e o pedido volta pelo `Pedidos.montar(c, null, plano)` se
  ainda der pra cumprir (`aindaServe`).
- **O silencioso** (`nav.silencioso`, o sino na barra da agenda,
  `UI.navSilencio`): o `Jogo.tocarOuGuardar` não abre nada e manda o
  toque pro `Recados.guardarNoSilencio`. A ligação vira chamada perdida
  sem custo, o recado e o prazo viram mensagem por ler
  (`reg().naoLidas`, "Ler a mensagem" na ficha, `Recados.ler`), e a
  chamada escrita não se gasta: a pessoa tenta de novo. A tela do mapa
  tem a linha do PokéNav (`#nav-aviso`, `Recados.htmlDaNotificacao`),
  que o toque chegado depois da tela repinta no lugar
  (`pintarNotificacao`), e a agenda marca quem ligou e quem mandou.
- **A ligação que você faz** (`Recados.conversar`, a linha "Só
  conversar" da ficha, `linhaDeConversa`) — foi pedido assim: cuidar da
  afinidade sem esperar o telefone tocar. Uma vez por dia por pessoa
  (`falouDia`, que o `atender` também marca: quem falou com você hoje,
  por qualquer lado, não liga de novo no mesmo dia), nunca de madrugada
  (a casa urgente atende), nunca na luta, e com chamada perdida do dia a
  linha some (a de retornar está ali). É a ligação à toa montada na hora
  (`montarLigacao(c, null, {voceLigou:true})`), já em linha e sem "Não
  atender", com quem atende falando primeiro (`ABRE_A_CONVERSA`): a
  resposta mexe na afinidade pelo `atender`, até o mesmo teto. Fala de
  tópico que diz "liguei" lê `x.voceLigou` e troca; tópico novo que
  supõe quem ligou faz o mesmo, e o `chk-telas` reprova o "liguei" numa
  ligação que você fez.
- Nome no meio da frase passa por `nomeNaNarracao` (quem é chamado
  pelo cargo vai com artigo: "o zelador da Torre"), e nada na cena diz
  por que alguém deu o que deu: a regra está na folha (PokéNav e
  "Presente de quem mora na cidade"), que lê as tabelas daqui.

`chk-telas` liga com cada tipo de contato, cada tópico e cada
resposta, manda o recado em cada degrau, acha a pessoa na cidade, fica
conversando, faz cada ação do mapa com o dado do PokéNav forçado no 6
(uma rolagem por ação, a ligação à toa sem chamada escrita esperando e
a escrita com, o toque que espera a luta e a janela, e o não atender)
faz cada pedido com cada tipo de contato do toque ao contar, a procura
em cada grau, não aceitar, não atender, largar, o prazo com a mensagem
e o pedido travado, e dá o presente de morador em cada Carisma. Não
atende e confere a marca na agenda, a linha da ficha e a do mapa,
retorna (o −1 volta, sem "Não atender", e a resposta continua a
conversa), passa da meia-noite (a chamada some e o −1 fica), retorna a
escrita recusada e o pedido (o mesmo pedido), confere a madrugada (ninguém
liga, e a casa liga com a morte uma vez só), liga o silencioso (a
ligação, o recado, a escrita que não se gasta, a rolagem de verdade e a
linha do mapa), dá cada notícia pra cada tipo de contato (e o líder não
liga pela insígnia dele) e liga só pra conversar com cada tipo de
contato e cada resposta (a afinidade, a segunda vez no dia, o dia
seguinte, a madrugada com e sem a casa urgente, a chamada perdida e a
luta). O `chk-baloes` confere as falas pelo `Recados.amostras` (o
pedido entra por `Pedidos.amostras`, e as notícias com a madrugada, a
fala do retorno e a ligação que você faz também). O robô grava os
números que oferecem, vai buscar o presente, cumpre o pedido que
aceitou, uma vez em seis não atende a ligação à toa, retorna a chamada
perdida duas vezes em três, lê a mensagem, anda um capítulo em oito no
silencioso e, um capítulo em três, liga pra conversar com quem está
mais longe do teto. Cada toque vira um passo `toque` no diário dele,
com o tipo, e `reg.tel` conta as rolagens e os toques: é dali que se
mede quantas vezes o telefone toca.

## As tarefas
Foi pedido assim: tarefa com gente das cidades — resgatar um Pokémon
que se perdeu, colher alguma coisa, levar uma encomenda —, feita no
jeito de jogo de hoje. E depois: "não precisa ser só em cidades, pode
ser em rotas, e pode ser mais por cidade, tipo um em Pallet ou três em
Vermilion, que tem mais gente", com o encontro "no sorteio, tipo topar
com eles". Mora em `js/story/tarefas.js` (`TAREFAS`, `Tarefas`) e
`css/tarefas.css`: vinte e sete, pelo tamanho do lugar — uma em
Pallet, Lavender e Cinnabar, duas em Viridian, Pewter, Cerulean e
Fuchsia, três em Vermilion, Celadon e Saffron —, cinco nas rotas (o
Mack na Rota 3, o Gunnar na 9, a Poppy na 6, a Mavis no píer da 12, o
Hank na 16) e duas nas ilhas (a Hattie e o Sven), em quatro jeitos:
- **resgate**: o Pokémon de quem pede fugiu pra um lugar perto; achar
  é teste, e quem está em volta dele é luta;
- **coleta**: três de alguma coisa num lugar, um item de enredo que
  mora na mochila;
- **entrega**: levar uma encomenda até a casa de alguém de outra
  cidade;
- **mostrar**: ir até a pessoa com um Pokémon que ela quer ver no
  cinto, de pé — o `mostra` diz qual: `{tipo}`, `{fossil}`,
  `{evoluido}` (um que já foi outro, `preEvo` na Pokédex) ou
  `{contente}` (moral `MORAL_DE_QUEM_GOSTA` pra cima; o Mewtwo que
  ainda decide não serve, porque a moral dele não aparece). Quem serve
  é `Tarefas.quem(id)`, e é ele que sai contente.

- **Aparece pra quem chegou**: `desde` é a posição na jornada
  (`capNaJornada`, nunca o número cru), `fase` a das ilhas
  (`Sevii.fase`), e o lugar tem que estar pisado. Recusar vale só pra
  hoje: a oferta volta no dia seguinte.
- **O primeiro encontro é sorteio** (`Tarefas.talvezTopar`): ninguém
  está na tela do lugar antes de você topar com a pessoa fazendo
  alguma coisa ali. Andar, conversar, esperar, pescar, vasculhar e
  procurar rolam `CHANCE_DE_TOPAR` da ação logo depois do toque do
  PokéNav, antes de treinador, selvagem e evento; saiu, abre o pedido
  de quem você ainda não conhece ali (`conheceu`), e a ação para. Uma
  pessoa por lugar por dia (`d.tarefasTopou`), e ação que acaba de
  madrugada (a da noite, que vai até a meia-noite) não topa com
  ninguém. Depois de topar, a pessoa fica na seção Tarefas do lugar,
  inclusive se você recusou. Ação nova de mapa onde dá pra topar com
  alguém chama o `Tarefas.talvezTopar` dela; `chk-telas` desliga o
  sorteio pra todo o resto e liga na mão no teste do encontro.
- **Na tela do lugar** a seção é própria, "Tarefas", antes de "O que
  fazer" (`Tarefas.afazeres`, chamado no `afazeresDoLocal`; o
  `Exploracao.tela` separa as linhas que têm `tarefa`). Quem pede vem
  com o rosto numa moeda (`Tarefas.moeda`) e a marca no canto: `!` tem
  um pedido, `✓` está pronto pra entregar, `…` ainda espera (apagada,
  com o que falta no `fechada`). O passo de fora aparece no lugar onde
  ele se faz, com o rosto de quem pediu. O rosto é recortado da cabeça
  aos ombros pelo `quadro` da tarefa (`[x, y, lado]` no desenho de
  80 px, que o CSS lê em `--q-x`, `--q-y` e `--q-l`): com o recorte da
  agenda, desenho pequeno no quadro saía moeda vazia. Rosto novo entra
  com o quadro medido.
- **O passo** é cena de escolhas (`Tarefas.passo`, `escolher`): teste
  pelo status do treinador (`Dados.teste`, ou `testeComTime` com
  `eixo`), Ração gasta, `Campo` na condição (`surfar`, `iluminar`, com
  o `desgaste` da lanterna pelo `Historia.aplicar`) e `espera`, que
  leva o relógio até a hora (as flores que só abrem de noite). A luta é
  selvagem no nível do lugar + 1, pela porta de sempre
  (`Exploracao.encontro` com `{fixo:true}`), e volta pelo
  `Jogo.depoisDaEstrada` pro `Tarefas.depoisDaLuta`, que confere pelo
  `uid` guardado se a luta que acabou é a dela: recarregar no meio
  perde a volta, e só isso. Perdeu no resgate, o Pokémon some de novo
  (`achou` volta a falso). Na coleta, o crítico dá um a mais.
- **A coleta conta a mochila** (`Estado.contaItem`): o que se colhe
  usa o ícone dos jogos quando a coisa existe lá (o Cogumelo é o Tiny
  Mushroom, a Concha a Shoal Shell, o Sal grosso o Shoal Salt, pelo
  `ITEM_SPRITE`), e só o que não existe ganha desenho nosso
  (`ITEM_PIXEL`, pelo `desenhar-itens.py`); a tela
  do passo mostra a barra de quanto falta (`htmlProgresso`). Na volta
  sai tudo o que você colheu, não só a meta: de noite vêm duas de uma
  vez, e a que sobrava ficava nos Itens-chave sem servir pra nada (o
  balcão não compra item de enredo). Fala da volta não conta quantas.
- **A volta** (`Tarefas.entregar`) dá o prêmio (itens e dinheiro; no
  mostrar, `MORAL_DO_MOSTRAR` pro Pokémon que foi visto), sobe a
  opinião de quem pediu em `OPINIAO_DA_TAREFA` (o `lembrarNPC` grava o
  valor, então a conta soma a de antes), dá reputação boa com motivo,
  marca `tarefa_feita_<id>` e mostra o selo de tarefa cumprida. Quem
  tem `contato` deixa o número (`contatosDasTarefas`, no
  `todosContatos`), e a ficha dele no PokéNav tem a linha de perguntar
  como estão as coisas.
- **A aba Missões guarda como memória** (`Missoes.deTarefas`): o que
  a pessoa disse (`lembrete`), o passo de agora, onde ele se faz e
  quanto falta na coleta, nunca como. A oferta (`oferta.sub`) repara
  na pessoa e para ali, como o presságio.
- Quem pede tem nome e rosto só dele (`NOMES_DA_HISTORIA`,
  `RETRATO_POR_NOME`, `trainers/<arq>`), tirados do acervo do Showdown
  e conferidos pelos pixels contra todo rosto em uso e as fotos de
  quem joga. O nome segue "Nome de personagem" e não repete nem
  encosta num que já existe (o Wade, o Barny e a Tilly já eram de
  gente da estrada e do cassino); a Lotte ("lote") virou Sylvie, a
  Mirela (nome daqui) virou Elowen, e o id ficou, pro save. O Pokémon
  de quem pede (o Pipoca da Lia, o Psyduck do Pim) é da pessoa: nunca
  entra no seu time, e o apelido dele não repete o de outro Pokémon
  da história (o Duque é o Vaporeon do 6).

Tarefa nova entra com as falas, o `lembrete`, o `quadro` e a regra na
folha ("Tarefas", que lê `TAREFAS.length`, `CHANCE_DE_TOPAR` e as
constantes da moral), e passa pelo `chk-telas` (a oferta, recusar e
voltar no outro dia, cada escolha do passo em cada grau, a luta
ganhando e perdendo, a volta com o selo, a opinião, o número e as
Missões; o encontro na cidade e na rota, um por dia, a madrugada) e
pelo `chk-baloes` (`Tarefas.amostras`). O robô topa com quem pede no
meio das ações, aceita ou recusa como em qualquer cena, entrega a que
está pronta, faz o passo do lugar onde está (seis vezes por tarefa, no
máximo) e aceita metade das ofertas da tela, menos quando a jornada
espera.

## A aba Missões
Foi pedido assim: uma aba de missões em aberto, com a do capítulo
principal e as secundárias. É o botão Missões do alto da tela (a
prancheta, entre a Ficha e o Diário), que abre `UI.modalMissoes`
(`js/ui/missoes.js`, `Missoes`; desenho em `css/missoes.css`). O
Diário ficou com o que aconteceu ("Onde você está" e "O que
aconteceu"); o que está em aberto, o fio do capítulo e as tarefas
moram aqui.

- **A da história** (`Missoes.historia`) é o capítulo, num cartão
  dourado com a medalha do número (no caminho, a parte, "II"; nas
  ilhas, o número delas, do 1): **em andamento** quando você está dentro dele (cena de
  capítulo que não fechou: o título, onde e o fio, a pergunta e as
  pontas numa trilha); **espera** quando o próximo aguarda no lugar
  dele (`Historia.proximoDestino`): a chamada da âncora (`ANCORAS`), o
  lugar e a porta fechada com o que falta (`travaDoCapitulo`,
  `textoTrava`). O título do capítulo que espera **não aparece**: ele
  é uma coisa no lugar até você entrar. Estando lá, "Seguir" entra
  (`Exploracao.entrarNoArco`); longe, "Ver no mapa". Depois do fim sem
  capítulo pela frente, o cartão diz que a história de Kanto terminou.
- **As secundárias** (`Missoes.secundarias`) são o que alguém te
  pediu ou marcou, um cartão por missão na cor do jeito dela, com o
  rosto de quem pediu na moeda das tarefas (`Tarefas.moeda`) ou o
  desenho: a tarefa da cidade, o favor de quem liga (`Pedidos`), o
  pedido escrito de um contato (`Estado.faseDaMissao`, com a `dica`
  dele), quem separou um presente (`presentes` do `Recados`), o
  convite de veterano, o desafio marcado no seu ginásio ou na sua
  porta, a briga que um serviço da rede comprou (`d.rede.pendente`) e
  a intuição, só depois que ela avisou (`d.intuicao`), com as palavras
  do aviso. Cada uma diz o que a pessoa disse, o passo de agora, onde
  e o prazo, nunca como.
- **Pronta** é a que só falta entregar ou contar: o cartão acende no
  verde e vai pro alto da lista, e o botão do alto conta as prontas
  (`Missoes.prontas`, no `UI.topo`). Depois vem a que vence antes, e
  depois o jeito (`ORDEM_DAS_MISSOES`).
- **Nada aqui cria registro**: lê o que existe (`d.defesa`, `d.rede`,
  `d.pokenav.recados` direto), porque o `Rede.reg()` e o
  `Recados.reg()` criam o deles, e abrir uma janela não pode dar rede
  a quem nunca abriu o armário.
- Os botões levam pra onde a missão se resolve: o PokéNav na ficha
  do contato (`UI.modalNav(id)`) e o mapa no lugar dela
  (`Missoes.verNoMapa`, `Exploracao.mapa('missoes', regiao, foco)`),
  com a barra "‹ Missões" de volta (`Missoes.barraDoMapa`). Mapa só
  com o item e fora da cena e da luta: do mapa dá pra andar, e andar
  no meio de um capítulo largaria ele.

Missão de um jeito novo entra com uma função em `Missoes.secundarias`,
o desenho e a cor em `TIPO_DE_MISSAO` e no CSS (`data-tipo`), o lugar
em `ORDEM_DAS_MISSOES`, e passa pelo `chk-telas` (o capítulo longe,
aqui, de porta fechada, em andamento com o fio e depois do fim; cada
jeito de secundária, pronta e não, a conta do botão do alto, o PokéNav,
o Ver no mapa e a volta) e pelo `chk-celular`.

## A luta não acaba no recarregar
`Estado.salvar` chama `LutaSalva.anotar` (`js/engine/luta-salva.js`): com
luta ativa, ou com resultado esperando o Continuar (`Jogo.fimPendente`),
o save leva a foto da batalha e do contexto (ginásio por id, cena por
capítulo e cena, o resto como dado). `Jogo.continuar` retoma antes de
tudo. Campo novo em `Batalha` entra sozinho na foto, desde que seja dado
— função não viaja. Contexto novo em `Jogo` entra em `LutaSalva.CONTEXTOS`.
Contra treinador a saída é **Desistir** (`Batalha.desistir`, o botão
com a bandeira branca; texto do jogo é português, nada de "Forfeit"): derrota,
multa e moral (`MULTA_FORFEIT_POR_NIVEL`, `MORAL_FORFEIT`).

O **Continuar do fim da luta** abre a cadeia `Jogo.seguirDoFim`
(evoluções, apelidos e o resultado), e o resultado só sai do save
quando ela chega ao fim (`finalizarBatalha` limpa o `fimPendente`).
Janela da cadeia que fecha sem responder (outra `UI.modal` por cima, ou
erro no meio) deixava o botão morto na tela: o `_aoContinuar` já tinha
sido gasto, e só o recarregar voltava. Dois robôs da quarta rodada
pararam assim. Hoje o segundo toque, sem janela aberta e com o
resultado esperando, retoma a cadeia (`UI.continuarBatalha`) e escreve
`Continuar retomado: …` no console, que o robô anota como achado.
Janela nova nessa cadeia não pode ser fechada por fora, e quem abre
`UI.modal` no meio dela precisa esperar (como o `tocarOuGuardar`).

Página presa num laço sem fim não escreve nada, e o robô esperava pra
sempre o `evaluate` que ela não ia devolver: o comissao da quarta
rodada ficou uma hora assim, e a rodada esperando. Hoje o robô liga o
depurador na abertura (com a página presa, o `Debugger.enable` espera a
vez dela, e o `Debugger.pause` só interrompe com ele já ligado), e um
vigia, com 150 s sem uma volta do laço, pausa a página, grava a pilha e
o que o jogo tinha na mão (`ERRO JS página travou…`), mata o laço
(`Runtime.terminateExecution`) e fecha a etapa como `travou`, sem
gravar o ponto por cima do último bom. O orquestrador ainda mata quem
passa vinte minutos do tempo da etapa. `TESTE_TRAVA=s` prende a página
de propósito, pra conferir o vigia.

Com a página parada e o robô preso, o vigia não tem pilha pra mostrar
("sem pilha": a pausa do depurador espera um JavaScript que não roda),
e foi o que voltou na quinta rodada, com o comissao numa luta no
Planalto. Quem prende assim é uma espera sem prazo do lado do robô (o
`page.evaluate` não tem tempo limite, e uma função do jogo que devolve
promessa que nunca se cumpre o segura pra sempre). Hoje toda espera do
robô na página tem prazo de 60 s: passou dele, o robô pergunta se a
página responde e, respondendo, desiste da espera e anota qual função
era (`espera longa`, no alerta); sem resposta, é laço de verdade, e o
vigia age.

## O save em arquivo
O jogo se salva sozinho no navegador (`Estado.salvar`, a cada passo,
por cima do anterior). O **Salvar** do alto da tela (o disquete, entre
o Diário e os Ajustes, só com o desenho) e dos Ajustes, do lado das Regras, baixa uma
cópia em `.json` (`ArquivoSave`, em `js/engine/save-arquivo.js`): o save
inteiro dentro de uma etiqueta, `{jogo:'PokéRPG', formato, salvoEm,
save, finais}`, com a luta junto se tiver uma — o `montar` passa pelo
`Estado.salvar`, que chama o `LutaSalva.anotar`. O códice de finais é do
navegador, não da jornada, mas vai no arquivo e, na carga, soma com o
daqui (`Estado.somarFinais`): nenhum final some. A janela
(`UI.modalSalvar`) é o recibo: o toque já baixou. Página publicada barra
download calada, e lá quem entrega o arquivo é a própria publicação: o
`downloads` (`window.claude.use('downloads')`, declarado no publicar
com `capabilities: {downloads: true}`), que mostra o nome e pergunta
antes de salvar (`ArquivoSave.entregar`, que conta como foi: salvo,
recusado, pergunta já aberta ou o download de sempre). Fora da
publicação `window.claude` não existe e vale o download do navegador. A
janela também copia o texto (`ArquivoSave.copiar`; sem área de
transferência, o texto aparece selecionado).

O **Carregar jogo** da abertura (`UI.modalCarregar`) abre o seletor de
arquivo junto com a janela, e aceita também o arquivo solto em qualquer
lugar da abertura e o texto colado. `ArquivoSave.ler` aceita a etiqueta
ou o save cru e recusa com o motivo: JSON quebrado, sem treinador, time,
mochila ou flags, Pokémon sem `dex` ou `uid` que preste, formato maior
que `FORMATO`, e texto com cara de código (etiqueta de HTML, `on…=`,
`javascript:`) — o save vai pra tela de muitos jeitos e o arquivo pode
ter vindo de outra pessoa. Antes de trocar, o cartão
(`UI.cartaoDoSave`, tudo pelo `esc`) mostra de quem é a jornada, e a
janela pergunta **em qual dos três lugares** ela entra (`.save-lugar`,
`UI.alvoDoCarregar`): vem marcado o da jornada em uso se ele está
vazio, senão o primeiro vazio (`alvoPadraoDoCarregar`), e o aviso diz
qual jornada sai, se sai alguma. Aceito, o arquivo é gravado naquele
lugar (`ArquivoSave.usar(dados, finais, jornada)`, que passa a ser a
jornada em uso) e quem segue é o `Jogo.continuar()`, como num
recarregar.

**Três jornadas por navegador** (`JORNADAS_NO_NAVEGADOR`). A primeira
mora na chave de sempre (`pokerpg_save_auto`), as outras em `_auto2` e
`_auto3` (`Estado.chaveDoSave`). O slot `'auto'` de `salvar`,
`carregar`, `gravar`, `existeSave` e `apagarSave` quer dizer **a
jornada em uso** (`Estado.jornada`, lembrada em `pokerpg_jornada`); um
número fala de uma jornada certa. Por isso nada no jogo mudou de
`Estado.salvar('auto')`, e o save de antes das três é a Jornada 1. Nova
jornada (`Jogo.novo`, com o nome no `confirm`) e a tela de fim só
apagam a jornada em uso. Quem quer o save cru de uma jornada, só pra
mostrar, pede `Estado.saveCru(n)`; nada de ler `localStorage` à mão.

- **Conversão de save velho mora em `Estado.abrir`**, que o recarregar
  e o arquivo usam. Nada de converter no `carregar` nem no
  `ArquivoSave`, senão um dos dois caminhos fica sem.
- Mudou o jeito de guardar de um modo que a conversão não cobre: sobe o
  `FORMATO`, e arquivo novo aberto em jogo velho é recusado com aviso.
- Navegador que não deixa gravar: a jornada roda da memória
  (`Jogo.continuar(dados)`) e o recado (`UI.avisar`, com `dura`) pede
  pra salvar antes de fechar.
- O topo tem sete botões (Time, Mochila, Ficha, Missões, Diário,
  Salvar e Ajustes). No celular eles cabem na linha do nome a partir
  de 390 px, como os seis cabiam: 29 px cada (o desenho de 23, com o
  traço do mesmo tamanho de antes), 2 px entre eles, e o nome cede
  (`.topo-quem` com `flex:1 1 0` e mínimo de 120 px) e, no pior caso,
  corta com reticências; abaixo disso os botões descem pra linha de
  baixo, como já desciam. No computador, Salvar e Ajustes vão só com o
  desenho (`so-icone`, o nome no `title` e no `aria-label`): sete
  pílulas com nome caíam numa terceira linha. Botão novo no topo mede
  de novo em 375, 390, 761 e 1280 px, com e sem nome.

## A inscrição (criação de personagem)
A criação é a **ficha de inscrição da Liga** (`UI.telaCriacao`, dados em
`js/data/inscricao.js`, desenho em `css/criacao.css`): seis passos no
idioma da abertura — você, seu jeito, o que você quer, aparência, casa e
começo, conferência —, com o cartão de inscrição se preenchendo ao lado
(no celular, só na conferência). A letra de pixel dos 8 bits fica só no
título da ficha, e a de título no botão principal: o título de cada
passo, o número das etapas, o valor do status e os outros botões do pé
são letra do HUD (no `pele.css`), com o corpo de botão da abertura (a
borda de 3 px e a espessura embaixo). Estavam todos na Press Start 2P,
miúdos e duros de ler. O estado mora em `UI._cr` até "Sair de casa", e
`UI.lerCriacao()` entrega pro `Jogo.criar`.

**O que pesa no jogo é escolha, nunca palavra solta.** A ficha antiga era
texto livre lido por radical, e escrever "ambiciosa" em vez de "teimosa"
não dava afinidade nenhuma. Hoje:
- os traços (`TRACOS_DA_FICHA`, 2 ou 3) são todos radicais de
  `TRACOS_JOGADOR` (afinidade.js), na forma do gênero — traço novo entra
  com radical, e cada palavra casa com **um** radical só;
- o objetivo é um dos sete `METAS`, gravado em `j.meta`, com a frase
  sugerida em `OBJETIVOS_DA_FICHA` (é ela que o capítulo 1 põe na sua boca);
- gostos e desgostos saem prontos (`gostoDaFicha`: lugar, tipo, espécie),
  em `j.gostos`/`j.desgostos`; o tipo usa o nome do jogo (`Grama`, nunca
  "Planta" — esse erro deixou o gosto por grama sem efeito nenhum). O
  que está marcado numa lista fica **trancado** na outra (riscado,
  `.na-outra`) até sair de lá, e a espécie escrita que já está na outra
  não entra (`c.avisoGosto` diz por quê). Antes a marca pulava de uma
  lista pra outra, e parecia que dava pra gostar e ter medo da mesma
  coisa;
- o **forte** (`j.forte`) começa em 2; os outros status, em 1;
- mochila (`j.corMochila`), cartão (`j.corCartao`) e foto (`j.retrato`,
  rosto de `RETRATOS_DA_FICHA`, no cartão e na Ficha por
  `retratoDoJogador`) são só aparência.

**A foto é só de quem joga.** As 48 fotos (24 por gênero, de jeitos e
tons de pele diferentes) moram em `sprites_nds/npcs/jogador/`
(`PASTA_DOS_RETRATOS`) e nenhum NPC tem a mesma cara — senão o rival ou
o moço da rua aparecem com a sua. Todas jovens, nenhuma criança (quem
sai de casa tem quinze anos), e nada de protagonista dos jogos. **A
ficha só mostra as fotos do gênero dela**: as `RETRATOS_A_VISTA` (16)
primeiras de cara, as outras oito a um toque ("Mais rostos",
`c.maisRostos`), e o sorteio sai da lista inteira do gênero. O "Mais
rostos" já abriu a lista do outro gênero, e quem fazia uma treinadora
via os rapazes ali: trocar o gênero tira a foto que não é do novo.
`retratoDaFicha` ainda aceita qualquer uma das duas listas, pro save
velho. Foto nova sai do acervo com o desenho conferido contra todo
rosto em uso, pelos pixels e não pelos bytes. Cada foto tem nome em
`ROTULO_DO_RETRATO`, pra leitor de tela. Save velho com `trainers/…`
continua valendo. `chk-sprites` confere que cada foto existe e que
nenhuma é arquivo de NPC; `chk-telas` abre os "Mais rostos", escolhe
um de lá e reprova foto do outro gênero na grade e gosto que fica nas
duas listas.

**A cor é sua, o desenho é do artista.** Escolhido o corpo, quem joga
abre a **Customização**: uma aba por parte — cabelo, olhos, pele,
camisa, calça, sapatos e detalhes (`PARTES_DA_FOTO`; boné, cinto,
faixa, o que a pessoa veste por cima) —, cada uma com a cor
**Padrão** (a do desenho) primeiro e as da lista depois
(`CORES_DA_FOTO`, em `inscricao.js`: cabelo, olhos e pele têm a sua,
as quatro de roupa dividem `roupa`, por `PALETA_DA_PARTE`). Só a foto
grande e o cartão mudam: a grade de fotos fica como o desenho tem
(trocar a cor ou a aba redesenha só a customização, `crRefazProvador`).
Parte que a foto não mostra (olho atrás dos óculos, pé descalço, o
cabelo debaixo do capacete do ciclista) fica com a aba tracejada e diz
por quê (`SEM_PARTE_DO_RETRATO`); as setas andam de aba em aba. A
mochila que a foto carrega nas costas (a da mochileira, a do viajante)
é a parte `mochila`, sem aba: sai na cor da bolsa que você carrega, a
da inscrição até comprar outra (`CORES_MOCHILA`, em escala por
`FotoJogador.escalaDeHex`). Quem diz qual é a bolsa é o `mochilaAtual`,
que aceita um save qualquer: o `FotoJogador.doSave(j, d)` lê o save
inteiro, o do jogo e o cru da abertura, e trocar de bolsa
(`UI.usarBolsa`) repinta a foto do alto da tela. Na criação, a foto
grande muda quando se escolhe a mochila (`crCoresDaFoto`). A aparência,
que era texto livre, sai daí por `descricaoDaFoto`: cabelo e olhos em
`j.aparencia`, a roupa em `j.vestimenta` (`PECAS_DO_RETRATO`, a palavra
e a forma pra cor concordar — "tênis preto", "saia preta", "sapatos
pretos", "botas pretas", e `{cor}` no meio quando a cor não vai no fim,
"faixa verde na cintura", ou quando o detalhe junta coisas de cores
diferentes e a cor é de uma só: "fita amarela, flor e brincos", porque
a flor é rosa), com o detalhe depois de um "com" ("regata
preta e tênis branco, com boné e luvas azuis": duas peças juntas com
"e" no meio da lista davam "tênis e meias azuis e prendedor e
munhequeira vermelhos"), e o retrato falado do capítulo 6 diz tudo numa
frase só, com a bolsa que você carrega no fim (`faladoDaFoto`, lido pelo
`Estado.descricaoFisica`, e `bolsaFalada`, por extenso em
`bolsaPorExtenso`: "mochila verde", "mochila escolar azul", "bolsa
dourada de festa" — a cor logo depois da primeira palavra quando o
resto começa por "de" ou "sem"). A Ficha diz a mesma bolsa na linha
"Bolsa". As cores ficam em
`j.retratoCores`; a pele fica só na foto. Desenho novo não tem: cada
foto vira um PNG de paleta com casa própria pra cada cor de cada parte
(`js/data/fotos-jogador.js`, gerado por `python3
ferramentas/fotos-do-jogador.py`; com `--folha f.png` sai a folha com
seis combinações por foto, pra conferir no olho), e o `FotoJogador`
(`js/ui/foto-jogador.js`) escreve as cores novas nessas casas e refaz o
CRC da paleta — sem canvas, que em `file://` suja. A cor nova é uma
escala (matiz, saturação, do escuro ao claro) e cada cor da parte cai
no ponto dela, então sombra e brilho ficam onde o artista pôs; a
pupila preta, que é quase sempre o olho inteiro, cai no meio da escala
do olho.

**Onde fica cada parte foi anotado pixel a pixel**, foto por foto, em
`ferramentas/fotos-partes.py` (o formato e a política estão lá): cores
por caixa, a primeira regra que pega ganha, pixel avulso (`px`: a
pupila, o branco do olho, o brinco) e caixa que nunca muda (`fixo`: a
Pokébola, o violão, a mochila da mochileira). Conta por cor não basta:
o marrom do cabelo é o da bota, o preto do contorno é o do cabelo da
guitarrista, o verde do olho da trilheira é o do cabelo dela — a
primeira versão, por cor e altura, deixava metade do cabelo do
trilheiro sem mudar e a nuca do prateado parada. Chapéu, boné,
capacete e viseira são detalhe, e o cabelo que aparece embaixo deles é
cabelo; o que a pessoa segura fica; acabamento da própria peça (a
pelúcia da gola e da barra da cantora, os babados da vidente) vai com
ela, no claro da cor. Foto nova ou trocada é anotada de
novo (o gerador para se o número de cores mudar) e conferida com uma
cor gritante por parte; peça nova entra em `PECAS_DO_RETRATO`, parte
que falta em `SEM_PARTE_DO_RETRATO`, e o gerador reprova foto em que as
três não batem. Cor nova na lista roda o gerador, que diz qual é a cor
de cada parte como ela veio (`NOME_A_MAO` acerta quando o olho discorda
da conta: parte de duas cores vira cinza na conta). Tudo que mostra a
sua foto passa por `retratoDoJogador` ou `FotoJogador.doSave`: o save
de arquivo pode trazer cor que não existe, e ela não passa. Save de
antes das sete partes (cabelo, pele e roupa) é convertido no
`Estado.abrir` (`converterFotoAntiga`): a cor da roupa vai pras partes
que ela pintava (`ROUPA_DE_ANTES`), e a descrição que a foto tinha
escrito é refeita — a escrita à mão fica. O `chk-telas` abre cada aba
de cada foto com cada cor, reprova parte que a foto não tem oferecendo
cor, grade que muda junto com a foto grande, pixel que muda pra cor de
outra parte (cada parte sozinha, e todas juntas igual à soma delas),
mochila da foto que não segue a bolsa em uso (a da inscrição e, depois,
a comprada, no alto da tela e no cartão da abertura) e seta que não
anda de aba, confere a descrição peça por peça, no Estado e no alto da
tela, a bolsa comprada na descrição e na Ficha, e
abre no navegador um save de antes das sete partes (a cor da roupa vai
pra peça certa, e a descrição escrita à mão fica).

Save de antes da inscrição continua sendo lido por palavra (`rumoDe`,
`perfilDoJogador`, `corNaDescricao`), e o de antes das cores fica com a
aparência escrita à mão. O `chk-telas` passa por cada passo e cada
opção nos dois gêneros, e o `bot-jogador` sai de casa pelo "Sortear o
resto".

## Idade de quem joga
**Todo mundo sai de casa com quinze anos.** A ficha pede só o
**aniversário** (dia e mês); o ano é calculado pra dar quinze no dia da
perua (`anoQueDaQuinze`, em `js/story/idade.js`), e save antigo com ano
escolhido volta pros quinze na carga. Se o aniversário cai durante a
jornada, a pessoa faz dezesseis na estrada. A idade é calculada, nunca
guardada: `idadeJogador()`.

A idade **não abre nem fecha nada**: nem porta (a estiva e o cassino,
em `PORTAS_DA_IDADE`, não perguntam), nem posto (cargo não tem idade
mínima). O pedido foi de uma história sem escolha de idade, e a história
foi escrita pra alguém de quinze. Cena que trata você como adulto não
existe; `{menor:A|B}` ainda funciona no motor, mas texto novo não usa —
escreve só a versão de quinze.

**Texto nunca escreve a idade do jogador à mão.** "Você tem quinze
anos" é `{idade}` (vira dezesseis depois do aniversário); com maiúscula
`{Idade}`, em título `{IDADE}`, daqui a N anos `{idade+N}`, a idade com
que saiu de casa `{saida}`. Lembrança da infância conta pra trás a partir
da idade − 3 (`{idade-3}`, a primeira coisa de que se lembra): "o mapa
de {idade-3} anos atrás", nunca "nove anos atrás" escrito à mão.
`Estado.registrar` congela a idade do dia, pra o diário não mudar depois
do aniversário. Personagem que **não é** o jogador e tem quinze anos (o
rival, a filha da Sibyl) continua escrito.

Aniversário é `Aniversario`, na primeira tela de mapa do dia, uma vez
por ano: quem ficou em casa (`aniversario` nos oito jeitos de
`casa-jeito.js`), o Célio, quem tem opinião 4+ e o rival. Tudo isso está
na folha de regras.

## Gênero de quem joga
A ficha pergunta Homem ou Mulher, e **o texto inteiro concorda**. Frase
que fala do jogador escreve as duas formas numa marca, **forma de Homem
primeiro**: `sentad{o|a}`, `{o senhor|a senhora}`, `{moço|moça}`,
`{Obrigado|Obrigada}`. Quem resolve é `concordaJogador` (em `motor.js`),
chamado por `UI.esc` — então todo texto que vai pra tela já sai certo,
inclusive diário e `registrar` gravados antes. Texto que for pra tela
sem passar por `UI.esc` tem que chamar `concordaJogador` na mão.

Duas marcas irmãs, pelo mesmo caminho:
- `{casa:ela|ele}` — a pessoa que ficou em casa, **forma feminina
  primeiro** (as cenas foram escritas pra ela). O parentesco da ficha
  decide (`parentescoEhMulher`); o que fica em branco é sorteado
  combinando nome e parentesco.
- `{pk:ele|ela}` — o Pokémon da frente do time, pra cena escrita sem
  variável. Com `p` na mão, prefira `pron(p)`.

Cuidado ao marcar "o senhor": **metade deles é o jogador falando com um
homem**, e esses não mudam. A pergunta é sempre quem está sendo tratado.
Vocativo neutro ("cara") fica como está.

## A história anda em cima da sua linha
`js/story/linhas.js`. A **linha** é o lado do jogador: o posto de maior
peso (`LINHA_DO_CARGO`) ou, sem posto, a via (`LINHA_DA_VIA`). Na virada
de capítulo (`entrarNoCapitulo`), `Linhas.talvez` mostra a próxima cena
da linha (`CENAS_DE_LINHA`, em ordem, `cap` mínimo, uma por capítulo),
e cada cena lê as flags `ln_*` da anterior (seis por linha, do capítulo 3
ao 28; a segunda metade está em `MAIS_CENAS_DE_LINHA`). A frase que abre
o capítulo (`avisosDeRumo`) sai da linha, e o epílogo fecha cada linha
vivida em `rodapeDaLinha`. Trocou de linha: a antiga
reage uma vez (`VIRADAS_DE_LINHA`) e a nova começa do começo. Linha nova
ou cena nova entra ali; quem acompanha a linha inteira tem nome em
`NOMES_FIXOS` (Holt, Hazel Moss, Sra. Linden, Coordenadora Maple, Dona
Briar), apresentado na primeira cena, e quem não diz está em
`RECUSAM_O_NOME`. Cena de linha não sabe do futuro como capítulo nenhum.

**Todo capítulo começa pelo `Jogo.entrarNoCapitulo`**, inclusive o que
se abre no mapa (`Exploracao.entrarNoArco`): é ali que mora a virada —
o que o posto paga (`Cargos.pagarCapitulo`), a caixa da Sra. Perla, a
cena da linha e o telefone. O mapa já chamou o `iniciarCapitulo`
direto, e por semanas nenhuma cena de linha apareceu e nenhum posto
pagou. Entrada nova de capítulo passa por ele, nunca pelo
`iniciarCapitulo` solto.

## O começo do capítulo e o que a ficha pesa
`js/story/rumo.js`. O começo de cada capítulo (`avisosDeRumo`) era
lista de chamada: a linha da via, a do objetivo ("três insígnias no
cinto…") e a do gosto, toda vez, e o personagem passava a jornada se
lembrando do que já tinha feito. Hoje é **acaso, uma vez por capítulo**
(`d.rumoCap`): a linha da via sai pela fama (`chanceDaVia`: 35%, +10%
por degrau de reputação), o **momento do objetivo** pelo status que ele
puxa (`STATUS_DA_META`, `chanceDoMomento`: 25% com o status em 1, +15%
por ponto) e, quando sai, deixa uma coisa pequena (`MOMENTOS_DA_META`,
`aplicarMomento`: Vontade, moral, Poké Ball ou Potion, dinheiro de
`dinheiroDoMomento`, fôlego), e a frase do lugar de gosto ou desgosto
(`GOSTO_DO_LUGAR`) só sai quando você chega num tipo de lugar diferente
do último (`d.rumoLugar`) — o dado a mais ou a menos vale sempre.
Nenhuma linha repete as últimas doze (`_semRepetir`, `d.rumoVisto`).
Momento novo entra com `deixa` (nunca `ef`: não é o das cenas) e, se
for o caso, `cond`; os números moram
na folha de regras.

Gosto e desgosto de Pokémon são **alegria e medo** (`gostoDe`: a
espécie manda antes do tipo): ±10 de moral pra quem chega no time, e,
quando ele aparece do outro lado de uma luta, a frase
(`fraseDeGosto`, `Batalha.sentirGosto`, também na troca do adversário)
e ±1 de Vontade do treinador uma vez por luta (nunca abaixo de 1), e ±1
dado no selo da Pokébola (`gostoNaCaptura`). Só vale **espécie que a
Pokédex já catalogou** (`gostoSabido`): reação a um vulto entregaria o
que ele é. O lugar lê o ambiente do capítulo por `Arenas.doCapitulo`
(`grupoDoLugar`), nunca `cap.ambiente` direto.

## Os caminhos dividem a história
`js/story/caminhos.js` desvia a jornada depois do 12, do 19 e do 25 por
um capítulo do **caminho** do jogador naquela hora (`caminhoAtual`: a
linha; sem linha, Liga com 4 insígnias ou mais, senão Andarilho). Os
capítulos moram em `js/story/caminhos/<caminho>.js`, três por arquivo,
e o desenho está em `docs/CAMINHOS.md` (o que cada ponto já sabe, quem
acompanha, os finais).

- **O número é a posição**: 12.01 a 12.10, 19.01…, 25.01…. Nada de 33
  em diante: código que compara `d.capitulo >= 14` destravaria coisa do
  fim do jogo. Na tela, `numeroDoCapitulo(cap)` desenha "Lei · II".
- Capítulo de caminho entra **só pelo desvio** (`proximoCapitulo` pula
  em sequência) e não aparece em `capitulosPulados`.
- O terceiro de cada caminho pode acabar a jornada (`final:`) ou voltar
  pro 26 (`fim:true`). Final novo conta no códice sozinho.
- Toda escolha que muda alguma coisa leva `rep`, com motivo. Luta usa
  `nivelDoCaminho(d, extra)`, que acompanha o time, não só a área.
- A âncora (`ancora.local`) tem que estar ao alcance de quem chega ao
  desvio: a guarita da Rota 23 pede oito insígnias, então capítulo de
  caminho antes do 22 não espera no Planalto. O 19.06 esperava lá e
  prendia quem vive de ginásio com seis; hoje é em Viridian.
- Capítulo de caminho não sabe o que o jogador viveu nos outros dois:
  quem trocou de lado chega no II ou no III sem o I. Texto que cita o
  capítulo anterior do caminho (o Rook da cerca, a foto doze, o lote 12)
  pergunta pela flag `cm_*` dele, e o `resumo` de encerramento, que o
  `txt()` resolve, também pode ser função.
- Os verificadores leem `js/story/caminhos/`; arquivo novo de caminho
  entra no `index.html` antes do `condicionais.js`, e o `caminhos.js`
  depois dele.

## A rede tem degrau
O posto de Informante (o envelope sem timbre, `id:'rocket'` em
`cargos.js`) é o primeiro degrau da **rede**, o que sobrou da Rocket
(`js/story/rede.js`, dados e motor juntos): Informante, Recruta,
Contador, Chefe de turno, Executivo (`ESCALOES`). O posto lê o degrau
por getter — `nome`, `peso`, `beneficios` —, então o cartão, a renda,
o desconto e o peso da linha sobem junto; quem promove atualiza
`Estado.j.cargo`.

- **Entrar** é abrir o armário 14 a partir do capítulo 8, e o envelope
  só está lá pra quem a rede conhece (`aRedeConhece`, em `cargos.js`):
  quem carregou carga pra ela no Monte da Lua (`trabalhou_rocket`) ou
  quem já tem a reputação ruim no nível 3. Era só a reputação, e ninguém
  que segue a história chegava: fazer mal rende de 1 a 3 pontos quase
  sempre, cada ginásio vale 15 de notícia do lado bom, e o ruim só sobe
  depois de pagar o bom. Na terceira rodada o robô que buscava o
  envelope escolheu o mal sempre que pôde e chegou ao 19 com a
  reputação boa. O veto com os postos da lei continua. O robô da rede
  puxa a cena que dá a marca (`PORTA_DO_POSTO`, no `bot-jogador.js`:
  a escolha mais perto dela, pelo grafo do capítulo, pesa mais): o da
  quinta rodada subiu pela cratera do Monte da Lua, saiu do 5 sem ver a
  operação e chegou ao 25 sem o envelope. O da comissão puxa, do mesmo
  jeito, a cena que define a via que o posto pede (herói ou
  pesquisador, só no capítulo 9), e o da Elite a que concede a cadeira
  (`Cargos.conceder`, na oferta da Conselheira no 26, só quando a
  oferta é a Elite): o da quinta rodada ouviu a oferta e aceitou o
  contrato de campo. E o robô não larga o posto que busca numa escolha
  (`fica`: a opção que chama `Cargos.largar` dele pesa um vigésimo, em
  capítulo e em cena de linha, que o robô agora também pesa pelo lado
  da reputação): o da rede, Chefe de turno, disse à mula que tinha
  entregado tudo à polícia, numa cena de linha do 27, e saiu dela.
- **Subir** pede confiança, o capítulo do degrau e vencer a **prova**
  (`PROVAS_DA_REDE`: Brant, Juno, Mercer, Corbin, cada um no ponto
  dele), e a prova só aparece com as duas primeiras cumpridas
  (`provaAqui` pergunta `podeSubir`): ela já apareceu sempre, com o
  "ainda não é hora" escrito em cima do botão, e a robô da terceira
  rodada virou Executiva no 17. O preto também vem da voz, sem prova, no "lugar à mesa" da
  linha (`Rede.promoverPelaVoz`, chamado pelo `executar` da cena do 17);
  por isso texto de prova que cita o Brant pergunta `provaVencida`.
- **Confiança** = `CONFIANCA_DAS_MARCAS` (flags da história, lidas
  toda vez, nunca guardadas) + `d.rede.pontos` (serviços). Marca que a
  rede não viu não entra: a delação do Monte da Lua, o número errado,
  a foto pro policial, a lista inventada. A caixa do Vulpix aberta
  também não pesa: a própria voz achou "útil".
- **Serviços** (`SERVICOS_DA_REDE`) aparecem no ponto da cidade
  (`PONTOS_DA_REDE`: Vermilion; Celadon desde Recruta; Fuchsia desde
  Contador), um a cada `SERVICO_ESPERA_DIAS`, cada um uma vez, do
  degrau dele até o seguinte. Escolha com `teste` rola e cai em
  `bom`/`ruim`; com `luta`, a escolha vira `d.rede.pendente` e a cena
  de antes (`telaPendente`) espera o "Lutar" — recarregar não desfaz.
- **Sair**: terminar um serviço com a confiança em `CONFIANCA_EXPULSA`
  ou menos, ou largar o posto por qualquer porta (`Cargos.largar`
  marca `largou_rocket`, e o `requer` do posto não deixa voltar).
  Escolha antiga da linha baixa a confiança mas **não expulsa
  sozinha**: a cena do capítulo 27 foi escrita pra quem sabotou.
- Luta da rede é `Jogo.redeAtual` (`{tipo:'prova'|'servico', id, i,
  ramo}`), olhado antes de tudo no `finalizarBatalha` e salvo pela
  `LutaSalva`. Prova joga de Great Ball (o Corbin de Ultra), erra como
  veterano e gasta Vontade; briga com gente da própria rede
  (`vilao:true`) toca a faixa radical.
- O jogador veste o degrau: `Rede.retrato()` dá o rosto do uniforme
  (silhueta no envelope, recruta de preto, executivo de branco, pelo
  gênero da ficha), e cada degrau tem pino (`pinoDaRede`) e item na
  mochila com desenho próprio em `icones.js`.
- Os rostos da rede são `trainers/rede_*`: os de recruta e executivo de
  HG/SS com a **letra do peito apagada**, porque a rede veste "preto
  sem letra nenhuma" (a linha do 20, o uniforme do Brant). O
  `team_rocket_grunt_*` com o R continua pra quem é da Rocket de antes
  (o Rook guarda o broche do avesso).

A força foi medida no `sim-veteranos.js` (seção da rede), com o jogador
no nível da área do capítulo do degrau: Brant vence-se ~95% das vezes
(a porta de entrada), Juno ~75%, Mercer ~87% mas custando 4 dos 6, e o
Corbin ~60%, que é prova final. A prova acompanha os seus três mais
fortes, como o veterano, então treinar não a esvazia. `times` lista
**linhas**, uma por entrada: base e evolução da mesma linha viram um
Pokémon só, e o Brant já lutou com 2 em vez de 3 assim — o `chk-lutas`
confere o tamanho.

Serviço novo entra com rosto pra quem fala (`RETRATO_POR_NOME` no fim
do arquivo, ou classe na luta), nome pra quem se arrisca e `rep` em
toda escolha que muda alguma coisa. Serviço leva um período; o que conta
a noite inteira na porta, a madrugada no canal ou a tarde na fila leva
o relógio até lá no `ef.executar` do ramo (`Relogio.ate(h)`), e a luta
perdida também pode (`perdeuEf` na luta). `chk-lutas` roda toda prova e toda
briga de serviço em cada ramo; `chk-telas` abre cada degrau em cada
ponto, cada serviço e cada escolha.

## Tudo pesa na reputação
Escolha que muda em 2 ou mais a opinião de alguém e não tem `rep` escrita
na cena mexe na reputação sozinha (`repDaOpiniao`, em `motor.js`): gente
comum que sai melhor conta pro bom, a que sai pior pro ruim. Quem vive do
crime está em `NPC_DO_CRIME` (o sinal inverte) e quem fica no meio — a
Comissão, o comércio cinzento — em `NPC_NO_MEIO` (não conta sozinho).
NPC novo de um desses dois lados entra na lista; cena que precisa de outro
peso escreve `rep` própria, e aí a regra não soma por cima.

Ato que vira notícia (doação, depoimento, coisa feita na frente da
cidade inteira) escreve `notorio:true` **dentro** do `rep` da cena:
`rep:{eixo, delta, motivo, notorio:true}`, com `peso` do lado se
precisar. Nunca um `rep` dentro do outro — aninhado, o `mudarRep` não
lê, e trinta cenas ficaram assim sem ninguém ver: valiam como ato comum
e gastavam o teto do capítulo. Notícia vale 1,5× e passa por cima do
teto, como ginásio e Liga.

## O rosto do Ezra
O Ezra é `trainers/ezra`, o Rising Star de X/Y: tem a sua idade (jovem,
não criança) e a roupa nova demais de quem comprou tudo de uma vez pra
viagem. Rosto de rival **nunca é protagonista dos jogos** (o Lucas já
foi o dele) **nem foto que o jogador pode escolher pra si**
(`RETRATOS_DA_FICHA`), senão o rival aparece com a cara de quem joga.

## O Pico do Ezra
O parceiro do Ezra é sorteado pela tabela do inicial aleatório da casa
(`sortearPicoDoEzra`, em `rival.js`) e é o ás do time dele. Texto que fala
do bicho usa a marca `{pico}` (a espécie de agora, resolvida em
`concordaJogador`), nunca "Pidgey" escrito à mão, e o jeito dele (criado
em casa, olha pro Ezra antes de cada golpe) serve a qualquer espécie.

## A estreia do Ezra
O Ezra é da sua cidade (o Pico sai da tabela dela; no 17 ele vem de
ônibus de lá), então ele **estreia onde você nasceu**. Quem nasceu em
Pallet ou em Viridian divide a Rota 1 com ele, e Pallet não tem Centro:
o encontro continua no capítulo 2, na escada do Centro de Viridian, com
a pedra da Rota 1. O resto vê o Ezra na placa da saída da cidade, no fim
do capítulo 1, sentado numa pedra (`ezraEstreiaEmCasa`, em `rival.js`;
cenas `c1_ezra_*`). Falar com ele marca `falou_com_ezra_em_casa`, e no
capítulo 2 o desvio de `c2_teo` leva ao reencontro (`c2_teo_reencontro`,
esperado se ele combinou de te esperar, `ezra_te_espera_em_viridian`);
passar reto marca `passou_pelo_ezra_em_casa`, e em Viridian ele conta
que te viu. A luta continua sendo em Viridian. Texto que cita onde vocês
se conheceram usa `pedraDoEzra(d)` ("na Rota 1" ou "na saída de
Vermilion"), nunca "Rota 1" escrito à mão, e opção que leva até ele na
escada passa por `c2_escada` (o nome dele pra quem já sabe).

## Os rivais extras e a Diana
Os rivais que não são o Ezra moram em `RIVAIS_EXTRA` (`js/story/rival.js`):
nascem de uma escolha sua (`gatilho`, lido no fim de cada capítulo por
`conquistarRivais`) e te param na saída dos capítulos de `caps`. O Ezra
tem preferência; quando dois extras dividem a passagem, a estreia de
quem ainda não se apresentou vai na frente, e depois quem você viu há
mais tempo (`rivalDeveAparecer`).

A **Diana** é a exceção: não nasce de escolha sua, ela escolhe você.
Entra no registro depois de Celadon (`gatilho` no capítulo 9), mas é
`silencioso:true` — nada de "virou seu rival", nada no diário, fora da
Ficha — até te parar na estrada pela primeira vez (`apresentarRival`,
que guarda onde foi em `reg.desde`; `rivalConhecido` diz se ela já se
apresentou). `estreia:true` põe essa primeira vez na frente do Otto no
10. O time é o Rhydon (o ás, `aceFixo`, o primeiro dela), Lapras,
Flareon, Dodrio, Electabuzz e Hitmonlee, sempre na forma final
(`formasFixas`); o `criarPokemon` ainda segura o nível mínimo da forma,
e o Rhydon nunca sai abaixo do 42 (está na folha de regras). Rival
mulher leva `f:true`: tela, resultado, Ficha, diário e a memória dela
dizem "ela" (`proRival`). O texto dela olha onde
está: a estreia em Celadon é na saída da avenida, na água ela chega de
Lapras, e a fala que promete "eu te digo por quê" só volta se a estreia
foi luta. Rosto: `trainers/diana` (a Cooltrainer de HG/SS do acervo do
Showdown — jaqueta vermelha, cabelo preso no alto, em posição de luta); faixa:
`bw2-kanto-gym-leader`, que nenhum ginásio pegou.

A força foi medida com `node ferramentas/sim-rivais.js` (cada rival
extra em cada passagem, jogador ingênuo na área do capítulo, com o
inicial e o resto do time sorteado de toda a jornada; `MODO=conta`
escolhe o golpe pela conta de dano, como o robô): a Diana fica entre
42% e 51% até o 18 e entre 21% e 37% do 24 em diante (com a conta, de
49% a 55% e de 43% a 57%) — mais difícil que líder, que é a ideia. O
time do jogador já saiu todo do primeiro lugar com o nível da área, e
no 16 e no 22 esse lugar era o Planalto: Pedra, Lutador e Terrestre
contra a Água do Nolan, que parecia imbatível, e contra o Veneno e o
Fogo do Rory, que parecia de graça. O Nolan do 22 era parede mesmo com
o time da jornada (4%): o Cloyster dele (Vitalidade 8, 12 de HP, Clamp)
saiu dos três arcos, e o time acompanha a média do seu sem o +1. Hoje
o 22 fica em 20% (39% com a conta), onde a Diana fica no 24. O Rory e
o Otto ficavam fáceis do 15 em diante (de 78% a 100% na maior parte
dos arcos): o Rory era só Fogo, com os golpes de nível (Ember, Fire
Spin) e cinco no time no máximo, e o Otto só Veneno, contra o
Terrestre e o Psíquico que a jornada junta. Hoje cada um tem quem
cubra o tipo (o Exeggutor e o Kangaskhan da Zona Safári, o Vileplume
e o Nidoking) e, da quinta insígnia sua em diante, troca o golpe mais
fraco de cada Pokémon por um de TM (`golpes` no rival ou no arco,
`INSIGNIAS_PRO_TM_DO_RIVAL`, pelo `ensinarDoVeterano` do veterano e do
torneio). Sem flag, o `sim-rivais` mede só o arco que as flags vazias
dão (o Ressentido do Rory, o Cansado do Otto); `ARCOS=1` mede todos.
Assim o Rory fica de 48% a 75% no 12 e de 42% a 58% no 23.

**O time do rival extra cresce com as suas insígnias**: dois sem
nenhuma, mais um a cada duas, e **seis com seis** (`timeRivalExtra`).
Antes a sexta insígnia ainda dava cinco, contra os seis do jogador, e
todo rival ficava mole justo ali: o Cansado do Otto era de graça no 15
(de 77% a 81%). Com seis, e o Caçador com +2 em vez de +3 (era o arco
mais duro do 7 ao 19, de 32% a 43%), o Otto fica de 40% a 58% do 7 ao
15 e de 33% a 40% no 19 no Caçador, de 37% a 54% no Colega e de 62% a
72% no 15 no Cansado; o Nolan do 16 vai de 22% a 29% (de 33% a 46%
com a conta), mais fácil que o do 22. O Lior e a Diana não passam por
seis insígnias e ficam como estavam.

**O ensino de TM** (`ensinarDoVeterano`, em `veteranos.js`, o mesmo do
veterano, do torneio, da Conferência, da prova da rede e dos rivais)
troca o golpe mais fraco pela conta de `forcaPraTroca`: o poder do
golpe nos jogos, menos o de dano fixo, que conta pelo que causa (o
Night Shade, o Seismic Toss e o Super Fang pelos dados do posto,
`DADOS_POR_POSTO`; o Dragon Rage e o Sonic Boom pelo número; o Return
e o Frustration pela moral), e o golpe de status de TM só entra em
vaga vazia. Antes o Night Shade
contava zero e saía primeiro — o Gengar do Otto trocava ele pelo Body
Slam do torneio. Uma versão que media cada golpe pela conta de dano
da IA (`danoEsperado` contra um alvo neutro) mexia em 141 dos 303
times de nível 60 e jogava fora golpe bom; a de hoje mexe em 29. Mudou
a conta, mede de novo o torneio, a Conferência e os veteranos
(`sim-torneio.js`, `sim-veteranos.js --conf`, `SO=cada`) e acerta o
`ajuste` de quem saiu do lugar.
Rival novo passa por ali, pelo
`chk-lutas` (cada arco, nas duas fichas) e pelo `chk-telas` (a estreia,
a volta depois de passar reto, o placar e o resultado).

## Quem ficou em casa e onde a jornada começa
A pessoa de casa tem um **jeito** sorteado uma vez e guardado na ficha
(`jeitoDaCasa`, em `js/story/casa-jeito.js`): orgulho, brincalhão,
prático, ex-treinador, sonhador, durão, atrapalhado, calmo. A mesa do
café e a despedida do capítulo 1 saem de `falaDaCasa(momento)`. Nenhum
jeito é medroso; fala nova de casa entra nos oito, não numa só.

A jornada começa na cidade natal, uma das dez cidades de `CIDADES`.
A cidade da ficha é o nome curto e o lugar no mapa pode ter outro
("Cinnabar" é a `Ilha Cinnabar`): quem procura a cidade natal no mapa
passa por `Mundo.idDaCidade(j.cidade)`, nunca compara `L.nome` com
`j.cidade`. Comparando, quem nascia em Cinnabar ficava sem casa e sem o
ônibus, preso numa ilha cuja saída é a Rota 19, de nível 36, e o
calendário e o aniversário perdiam o dia da perua.
Indigo saiu da lista: quem nascia lá começava em Viridian (o Planalto
fica atrás da guarita das oito insígnias), não tinha casa em lugar
nenhum e voltava pro Planalto no capítulo 21; o `Estado.abrir` passa
o save antigo pra Viridian. Na cidade natal tem **Sua casa** (cura
de graça, `Cidade.casa`) e, pra quem nasceu longe de Pallet e Viridian,
a **rodoviária** com o ônibus pra Viridian, uma vez, opcional (`Cidade.onibus`).
**Pallet não tem Centro nem loja**: o cadastro de treinador lá é no
laboratório, e cena de Pallet que fala em Centro usa `oPostoDaCidade(d)`.
Quem atende é `cadastra(d)` (a assistente do Professor em Pallet, a
enfermeira no resto); em Pallet a Pokédex sai da mão do Professor e o
cartão não sai — ele vem na primeira ida ao Centro de Viridian
(`Cidade.cartaoDeViridian`).
Quem sai de casa sem cadastro (`c1_sem_cadastro`) faz depois, **no
balcão de qualquer Centro e a qualquer hora** (`Cidade.cadastro`, com o
botão no menu do Centro e no cartão da licença do balcão de
credenciais) — foi pedido assim: a licença não fica trancada no
capítulo 1. Vem o que vinha no primeiro dia, de graça: a licença, a
Pokédex e o cartão que faltarem (o Centro tem a máquina, então o de
Pallet sai ali mesmo) e o kit de cinco Poké Balls e dois Potion. Aberto
no meio de uma cena, o balcão volta pra ela. O `chk-telas` faz de dia e
de noite, aperta duas vezes e confere que o Centro deixa de cobrar.

Texto que não pode depender de "mãe": quem ficou em casa é `nomeCasa()`,
`casaQuem()`, `{casa:ela|ele}` — nunca "sua mãe" escrito à mão.

**O inicial é achado pelo uid** (`inicialUid`, lido por
`inicialDoJogador`), gravado nas três entregas: a do Célio, a do
Professor e a do que já morava na casa. Com o uid gravado é ele ou
ninguém: morto ou trocado, outro da mesma linha no cinto não vira o
inicial (o Célio perguntava pelo Oddish novo como se fosse o dele). A
linha (`inicialDex`) só vale pra save sem uid; o do que já morava na
casa saía sem, e ganha o uid na carga pela história dele
(`Estado.abrir`).

**Quem ficou em casa fala por `falaCasa(diz, tom, nota)`**, nunca por
`fala(nomeCasa(), …)`: o balão leva o nome da ficha e o rosto do
parentesco (`retratoDaCasa()`, de `RETRATO_DA_CASA`), e o contato da casa
no PokéNav também. O rosto não sai do nome porque o nome é de quem joga:
irmão que se chama Bruno ganhava o rosto do Bruno da Elite, e o sorteio
já deu Bruno e Otto (o rival) pra casa. O rosto é de quem está numa
despedida: a avó era a turista das sacolas (`touristf2`), que lia como
piada, e hoje é a senhora de chapéu num casaco ameixa com o novelo na
mão (`trainers/avo`, do `variar-rostos.py`), porque nenhuma senhora do
acervo estava livre. Os rostos de `RETRATO_DA_CASA`
são só da casa, e `NOMES_DE_CASA` não tem nome da história — o
`chk-rostos` confere os dois.

## A abertura
Foi pedido assim: uma interface única, dentro do tema, com coisa pega
da internet, e sem "aquele Pidgeot feio estático"; e depois, "eu
gostava do tema em pixel art, como o nome". A tela de título
(`UI.telaInicial`, `css/titulo.css`) é **Kanto na hora de quem joga,
em pixel art**: o relógio do computador (`periodoDaAbertura`:
madrugada, manhã, dia, tarde, noite) põe `data-periodo` na tela, e cada
período tem o céu e a terra dele (as variáveis no topo do
`titulo.css`). A paisagem é um **canvas em baixa resolução**
(`PaisagemPixel`, `js/ui/paisagem.js`), mostrado em escala inteira —
cada ponto do desenho é um quadrado de 2 a 5 px na tela, pela altura da
janela, com `image-rendering:pixelated` —, então todo canto é degrau e
nenhuma borda sai borrada:

- o céu vem em **faixas**, com uma linha pontilhada entre uma e outra;
  sol, sol baixo com as faixas de nuvem, lua com as crateras, nuvens e
  estrelas são desenhados ponto a ponto;
- o chão é um desenho de 1440×600 em caminhos (as duas serras, a vila
  no alto da serra de perto, a mata, o morro com a estrada e a placa,
  as árvores, o capim): cada camada é preenchida num rascunho e
  **cortada a 50% de cobertura** (`pintar`), sem meio-tom, e a névoa da
  serra é pontilhado ordenado (Bayer). Chão encostado embaixo,
  cobrindo a largura, como o `slice` do SVG;
- as cores saem das variáveis do período, lidas do `.tela-titulo`: o
  desenho é um só, e o `MutationObserver` do `data-periodo` redesenha;
- anda a 8 quadros por segundo (nuvens, os tufos do capim em duas
  posições, as estrelas, a cadente e os vagalumes de noite), só
  enquanto o canvas está na página (`parar` quando ele sai), e sem
  nada disso pra quem pede menos movimento. O estático (o céu com o
  astro, o chão, as duas posições do capim) só se desenha de novo
  quando muda o tamanho (`ResizeObserver`) ou o período;
- no celular o astro vai pro canto, pequeno e de halo curto, senão
  encosta no logo.

No alto o logo, na **letra de pixel dos 8 bits** (Press Start 2P), como
sempre foi: "Poké" em amarelo e "RPG" em branco, o contorno em degrau
de 3 px nas oito direções (2 no celular), a sombra funda, o brilho que
atravessa e a respiração em degrau. No meio, a **vitrine**, o **cartão
da jornada** e o **menu** (três colunas no computador; a vitrine e o
cartão em cima e o menu embaixo no meio-termo; uma coluna no celular,
com a vitrine pequena do lado da placa); embaixo, no capim, o seu time
vivo — ou, sem jornada, os de sempre (`DESFILE_DA_ABERTURA`).

- **A vitrine** é o "Quem é esse Pokémon?": um Pokémon de Kanto por vez
  (`VITRINE_DA_ABERTURA`, em `js/data/abertura.js`: os que qualquer um
  reconhece, sem lendário nem Mew), primeiro em silhueta, depois o
  clarão, o número e o nome, com os raios do anime girando atrás da
  lente. A arte é o **sprite animado de Black/White**
  (`UI.arteDaAbertura`): no arquivo único e na pasta, a GIF da luta; no
  artefato, que não leva as GIFs do jogo, as das duas listas vão
  embutidas à parte, em `abertura/ani/<dex>.gif`, pelo `build.py`, que
  lê as listas do arquivo (uns 1,3 MB; quem entra na lista pesa no
  artefato). No caminho da abertura elas não acendem a GIF do Pikachu na
  luta do artefato, onde todo o resto é parado. Um relógio só
  (`UI._vitrine`, `girarVitrine`) que para quando a abertura sai da
  tela. A troca é sempre no escuro: a silhueta entra antes da arte nova
  e o filtro só anima na revelação (`.revela`), senão o próximo
  aparecia colorido enquanto escurecia e a resposta vazava. Com menos
  movimento pedido, nada de silhueta: um por vez, parado.
- **Pixel só se amplia por inteiro** (`UI.zoomPixel`): cada ponto do
  sprite vira um quadrado de 2, 3, 4… pontos da tela, na conta da
  densidade da tela (num celular de 3x, ⅔ e 4/3 são inteiros, 1,5 não
  é). A vitrine cabe na lente (`zoomNaLente`), e o desfile de quem não
  tem jornada vai todo no mesmo zoom, o maior que cabe na largura, até
  3x (`zoomNoDesfile`); os dois refazem a conta quando a abertura muda
  de tamanho (o `aoMudar` da `PaisagemPixel`).
- No alto do cartão, **uma aba por jornada** (`.tt-slot`): nome e
  capítulo, ou "Vazia · começar aqui". Tocar escolhe a jornada em uso
  (`UI.escolherJornada`) e troca só o cartão, o menu e o chão
  (`partesDaAbertura`): o céu, a vitrine e a paisagem continuam, e o
  cartão novo entra sem a espera da abertura (`.tela-titulo.trocou`).
  O rosto do cartão fica num anel de Pokébola: o anel é a borda
  (`border-box`) e o fundo verde-mar o miolo (`padding-box`); num
  `::before` por baixo, o anel cobria o fundo.
- O botão da abertura é o dos jogos de 8 bits: canto quase reto, borda
  de 3 px, a espessura embaixo, na letra de pixel; o Começar e o
  Continuar no amarelo do logo.
- O cartão lê o save do navegador **cru e só pra mostrar**: nome, foto,
  capítulo, lugar, dias, o estojo das oito, catalogados, time e
  dinheiro, tudo pelo `esc` (o save pode ter vindo de arquivo de outra
  pessoa). Save que não abre ali ainda tem o Continuar. Sem jornada, o
  cartão conta o que espera (capítulos, finais e Pokémon contados do
  jogo, nunca escritos à mão) e tem o Começar.
- O menu é uma linha por coisa (`.tt-op`): Nova jornada (só com
  jornada), Carregar jogo, Tutorial, Regras, Códice de finais (com a
  conta) e Ajustes, cada uma com o desenho numa moeda da cor dele, que
  gira no hover (a linha não sobe: linha que sobe treme embaixo do mouse
  parado). No meio-termo vira grade de três; no celular, de dois, só
  desenho e nome, e o ímpar ocupa a linha.
- O meio fica no meio do que sobra (`margin-block:auto`), e em tela
  grande cresce (`zoom`). O `.json` do Salvar pode ser solto em
  qualquer lugar dela (`UI.soltarSave`).

Na abertura **ainda não tem jogo** (`Estado.dados` é nulo até o
Continuar): janela que o menu dela abre (Regras, Tutorial, Códice,
Ajustes, Carregar) não lê o jogo sem conferir. A folha de regras
quebrava ali, lendo os lendários de um jogo que não existia, e só abria
pra quem já tinha entrado numa jornada.

`chk-telas` abre a abertura com e sem jornada, cada janela do menu sem
jogo carregado, troca de aba e carrega um arquivo noutro lugar sem
apagar a jornada que já estava.

## A festa da vitória
Luta grande ganha tem festa antes da tela de resultado
(`js/ui/vitoria.js`, `css/vitoria.css`): ginásio, cada porta da Elite,
o Campeão, cada rodada do Torneio Aberto e da Conferência, e as finais
de torneio da história (luta de cena com `festa:{sub, legenda, trofeu,
cor, dinheiro, itens, frase}` no `batalha`, lida no `finalizarBatalha`;
o prêmio de verdade continua no `ef` da cena de vitória, a festa só
mostra). A tela inteira acende na cor da luta (`--vt`: o tipo do líder
ou da porta), o "Vitória!" bate, o rosto de quem perdeu entra numa
cápsula, e a peça do meio chega: a insígnia cai girando e acende a casa
dela no estojo das oito, a porta da Elite tem a placa do titular e leva
o carimbo "Vencida", o título vem com o troféu desenhado (ouro, prata)
e a rodada com a medalha de fita (bronze até as quartas, prata na semi),
com as etapas do chaveamento. Depois os prêmios, um cartão por vez.

- **A tela de resultado é desenhada antes**, e a festa vai por cima
  (`Vitoria.mostrar(o)` logo depois do `telaResultado…`): Continuar só
  tira a festa da frente, sem piscar a tela da luta.
- O compasso é por classe na raiz (`.f1`…`.f5`); adiantar (toque,
  Enter, espaço, A) põe `.ja`, que zera a duração de tudo que entra
  (`.vt-e`) e deixa o laço (raios, faíscas, brilho) seguindo. Animação
  de entrada nova leva `.vt-e`, senão o adiantar não pega.
- O tipo vai em `data-tipo`, nunca em classe `vt-<tipo>`: o título se
  chama `.vt-titulo` e a raiz com essa classe herdou itálico e sombra.
- A fanfarra é sintetizada (`Som.EFEITOS.fanfarra`, composição nossa),
  com `insignia` e `carimbo` na hora da peça; a trilha do lugar espera
  por `Som.segurar(true)` e volta quando a festa sai da página (um
  `MutationObserver` solta, saia como sair).
- Nada de placar nem de time de ninguém: só quem perdeu, o que você
  ganhou e onde você está no chaveamento.

`chk-telas` abre a festa de cada ginásio, porta, rodada, do Campeão e
das duas finais da história, adiantada até o fim.

## A tela de morte
`UI.telaGameOver(motivo)` fala o idioma da abertura (`css/titulo.css`,
`.tela-fim`): no meio da tela (`body.na-abertura`), Pokébola do fundo
apagada e rachada, título na letra de pixel dos 8 bits, o motivo numa caixa de
diálogo, o resumo em quadros (capítulo, dias, insígnias, reputação; o
valor grande e o rótulo do tamanho de ler, na letra do HUD — eram 11 px
de fonte de pixel e 10 px de rótulo), os
ícones de quem ficou no time e de quem morreu antes (com a causa), e o
botão da abertura. O save automático é apagado ali.

## Depois do fim
Foi pedido assim: depois do fim do modo história dá pra continuar, mas
do jeito que a pessoa escolheu — quem é procurado não volta pra casa.
Todo final tem "Continuar pela estrada" (`UI.telaFinal`,
`Jogo.continuarPelaEstrada`): a história fecha (`d.depoisDoFim`;
`Historia.proximoCapitulo` devolve `null`, então não tem chamado no
mapa, e o fio do Diário some) e o jogador volta pro mapa com o time, a
mochila e o dinheiro. Os finais contam anos; o que se joga é o tempo
logo depois do fim. O final continua no códice.

A situação mora em `js/story/depois.js` (`DEPOIS_DO_FIM`, pelo id do
final; quem não está lá é `livre`), e a tela do fim mostra o bloco
"Depois do fim" com ela antes do botão:
- **procurado** (`d.liga.detencao`): a casa fecha enquanto a ordem
  durar. Quem chega ao fim com ordem de detenção (lendário visto, o
  mandado do Foragido, `cm_foragido_3`) sai procurado em qualquer
  final, menos nos que resolvem isso (`limpa`: a rendição, o
  arrependimento). A Patrulha te para na estrada (ver "O lendário
  preso cobra"), e a custódia de quem se entrega fecha a ordem e abre
  a casa (`Depois.cumpriu`, situação `cumpriu`);
- **jurado** (o calote do Mercenário): a casa fecha, sem a Patrulha;
- **em casa** (`semLiga`): ginásio, ala, arena e Conferência fecham, e
  ele recomeça em casa;
- **licença suspensa** (a rendição do Foragido, um ano): Centro cobra
  como sem licença, o balcão não emite outra (`Cidade.cadastro`), a
  Liga não inscreve, e ela volta sozinha no dia (`Depois.conferir`, na
  tela do mapa);
- **lugar fechado** (`fecha`): o Planalto pra quem ficou na pedra da
  guarita, Celadon pra quem fugiu pela porta dos fundos — pela
  `travaDaPassagem`, e o mapa continua conexo sem eles;
- **cargo**, na Ficha, e o ginásio que é seu (`ginasio`) não se
  desafia: é a sua quadra, defendida (ver "O seu ginásio e a sua
  porta"); **sem troca** pra quem parou de trocar. Posto que espera um
  capítulo (`cap` em `CARGOS`) abre depois do fim (`capDoPosto`): quem
  terminou num final do 25 ficava com o capítulo parado ali, e
  Conselheiro, Elite e Professor nunca abriam.
Porta fechada fica na tela, apagada, com o motivo (`fechada` no
afazer, desenhada em `Exploracao.tela`), e o `Exploracao.fazer` não
abre por atalho. Final novo que muda a vida de quem joga entra na
tabela; a folha de regras ("Depois do fim") diz as regras, sem dizer
qual final faz o quê. `chk-telas` roda os finais um por um: o bloco, o
botão, o mapa sem capítulo e a porta de casa.

## O lendário preso cobra
Foi perguntado se capturar o Zapdos punia, e a resposta era quase só
reputação e texto: a ordem de detenção, os lendários "te caçando" e o
clima quebrado eram uma linha da Ficha. Hoje cada um morde:

- **A Patrulha te para na estrada** (`js/story/patrulha.js`): num
  trecho de rota (`Exploracao.viajar`, antes do treinador e do
  selvagem), na chance de `CHANCE_PATRULHA` pelo que a ficha cobra,
  uma vez por dia (`d.liga.paradaDia`), nunca em `SEM_PATRULHA`. Só
  com lendário que alguém viu entrar na Pokébola (`captura_vista_<dex>`)
  ou com ordem de detenção. Conversa e ordem de devolução: devolver
  fecha, recusar sobe um degrau (`Patrulha.subir`, com as marcas do
  `Captura.ligaReage`). Detenção: se entregar é a custódia
  (`Patrulha.custodia`: os dias vividos, a multa, o lendário
  apreendido — `apreender`, solto longe, o grupo para de caçar, sem
  fama pra você —, o time curado e a ordem fechada); lutar é
  `Jogo.patrulhaAtual`, olhado antes de tudo no `finalizarBatalha`,
  salvo pela `LutaSalva` e zerado em toda luta que começa, junto com
  o `redeAtual`. Desistir da briga é se entregar. Quem fala é `'o
  oficial da viatura'`, nunca `'o oficial de cinza'`: esse é o do
  capítulo 17, com memória e opinião.
- **A casa fecha com ordem de detenção**, na história também
  (`Depois.casaFechada`, lido pela porta e pelo `Exploracao.fazer`,
  que não abre porta fechada por atalho em hora nenhuma). O jurado
  fica de fora pra sempre; o procurado, até a custódia.
- **O segredo que alguém conta chega na Patrulha**: no
  `tickLendarios` a descoberta passa pelo `Captura.ligaReage`, e
  depois do fim o tick roda a cada `DIAS_DO_TICK_DEPOIS` dias
  (`Depois.conferir`), porque não tem mais virada de capítulo.
- **Quem te caça vem** (`Errantes.cacando`, em
  `lendarios-errantes.js`): solto e com `caçandoVoce`, em qualquer
  rota ou área especial, sem esperar a história, `CHANCE_CACANDO` por
  encontro (`CHANCE_CACANDO_ULTIMO` o último solto de um grupo que
  perdeu dois), no nível do seu time (`nivelDoCacador`). Quem confere
  lendário que você nunca viu lê `d.lendarios` direto: o
  `Estado.lend` cria a ficha dele, e a Ficha mostraria o lendário que
  a história ainda não mostrou.
- **O clima quebrado entra na luta com selvagem**
  (`Errantes.climaDaLuta`, `CHANCE_CLIMA_NA_LUTA`): o
  `Batalha.iniciar` aceita `clima`, e a luta começa com ele, pelas
  regras de sempre (cinco turnos). Sol só de dia; caverna e vulcão
  não têm céu. O nome do clima na tela sai de `NOME_DO_CLIMA` (o
  campo guarda `instavel` e `caotico`, sem acento).

Os números estão na folha de regras ("Lendário no cinto" e "Depois do
fim"). `chk-telas` para na estrada em cada degrau, devolve, recusa, se
entrega, briga e perde, abre e fecha a casa, solta o caçador e o clima;
`chk-lutas` roda a briga com a Patrulha nas duas fichas.

## As Ilhas Sevii (o pós-jogo)
Foi pedido assim: depois do fim, quem venceu a Liga fala com o Blue na
casa dele, em Pallet; ele conta do Torneio das Ilhas e entrega a
passagem; o S.S. Anne sai de Vermilion; nas ilhas, antes do torneio,
um roubo de Pokémon por umas gangues, que você resolve passando pelas
ilhas, investigando e lutando, com as escolhas e o jeito de quem joga
pesando como na história; um rival novo em potencial; e o torneio com
gente de Johto e de Hoenn, personagens com ficha e rosto, pra puxar
noutra região depois. Mora em `js/story/sevii*.js` e nos capítulos 33
a 38; o desenho de cada um do elenco está em `docs/SEVII.md`.

- **Os capítulos são `posJogo`** (33 A Passagem, 34 O Navio, 35 A
  Maré, 36 Os Faróis, 37 O Armazém, 38 O Torneio das Ilhas): fora da
  sequência (`proximoCapitulo` os pula), e depois do fim o próximo é
  `Sevii.proximo`, que pede o título de Campeão e não abre pra quem
  parou de competir no final (`Depois.ligaFechada`: a Liga fechada pra
  sempre, ou a licença suspensa até ela voltar), a não ser que o arco já
  tenha começado: um torneio contradiria o final. **A contagem das
  ilhas é nova e começa do 1** (foi pedido assim: o pós-jogo não faz
  parte da história principal; pode citar ela, mas conta à parte): na
  tela é "Ilhas Sevii · Capítulo 1" a "Capítulo 6"
  (`numeroDoCapitulo`, pelo `numeroDoPosJogo`), "Ilhas · 3" no Diário,
  na Rota e nas decisões (`capituloCurto`), "capítulo 3 das Ilhas
  Sevii" no PokéNav e no Sumário (`UI.navCapitulo`), o 3 na medalha
  das Missões, e o cartão da abertura mostra o capítulo das ilhas em
  andamento. Por dentro o número continua 33 a 38 (save, flags,
  `SEVII_CAPS`), e tela nova que mostra número de capítulo passa por
  essas funções, nunca pelo `cap.num` cru. Não chamam cena de linha (a
  história de Kanto fechou cada linha no epílogo). O número não é
  posição de jornada: `capNaJornada` dá 33 a 38, que é depois de tudo.
- **O relógio anda com o texto** (ver "Relógio e dia marcado"): o
  Anne sai às cinco da tarde (`_c34Zarpa`: quem sobe antes espera a
  bordo), o 35 começa de manhã e nunca no dia em que o Anne encostou
  (`chegouDia`, carimbado no `c34_o_fim`, e o Ziggy conta os dias dali),
  cada lugar que você pergunta no 35 leva duas horas, o farol do 36 é
  de noite pra quem esperou com o Brody e às onze pras pedras da Noa, o
  armazém do 37 é na madrugada de quarta pra quinta (o papel do farol
  diz QUINTA — 2H), e o livro do Magnus fecha ao meio-dia, antes da
  chave da uma. Cena que diz "de manhã" passa por `Sevii.deManha(h)`.
- **O Blue oferece o Pidgeot até o cais** (`c33_o_pidgeot`, duas horas
  de voo, `sai:'vermilion'`): Pallet fica no sudoeste e o Anne sai do
  outro lado de Kanto, e a pé eram o mapa inteiro e dias de jogo entre
  o 1 e o 2 das ilhas. Sair pela porta da frente continua valendo.
- **A balsa abre uma ilha de cada vez** (`Sevii.trava`, lido pela
  `travaDaPassagem`): a fase é quantos capítulos das ilhas fecharam, e
  `ILHA_ABRE_NA_FASE` diz quando cada lugar abre; a primeira travessia
  é a do Anne (`sv_chegou`). Sem a passagem, as ilhas não existem no
  mapa (`Sevii.conhecido`, no `Mundo.conhecido`).
- **A balsa direta** (`Sevii.balsa`, `embarcar`, `PORTOS_DA_BALSA`):
  foi pedido assim — depois do pós-jogo as ilhas são um mapa por onde
  se anda sempre. O cais da balsa é porta em Vermilion e na vila de
  cada ilha, depois da chegada, e leva direto a qualquer cais aberto,
  num período, sem descer nas ilhas do meio; o cais fechado fica na
  tela com o motivo (`portoFechado`: o `BALSA_FECHADA` da fase, ou o
  lugar que o final fechou). Depois do torneio, nada fecha.
- **O mapa tem duas páginas** (`Exploracao.mapa(origem, regiao)`): a
  aba Kanto / Ilhas Sevii, `MAPA_SEVII` e `terrenoSevii`, e a saída de
  balsa nas duas. **O voo atravessa o mar** (foi pedido assim: voar
  entre as ilhas): leva a qualquer cidade já pisada, das duas páginas,
  menos a que o final fechou (`vooFechado`, que o voo de Kanto também
  passou a respeitar), e a ficha do lugar do outro lado diz da balsa
  e do que o voo pede (`doOutroLado`). Lugar novo das ilhas entra em
  `MAPA_SEVII` e, se precisar, no rótulo.
- **A Patrulha de Kanto não atravessa o mar** (`Patrulha.talvez`):
  quem cuida das ilhas é a Guarda, o Sargento Lund, um homem só.
- **O elenco** (`ELENCO_SEVII`, em `sevii-elenco.js`): dezesseis fichas
  no molde da inscrição (traços, objetivo, o status forte, gostos,
  aparência, voz, jornada, por que veio, o gancho), time com golpe,
  natureza e item, e rosto só de cada um (`sevii_<id>.png`, de
  `variar-rostos.py`, com a aparência escrita pelo desenho). Ficha nova
  ou mudada roda `node ferramentas/fichas-sevii.js`, que gera o
  `docs/SEVII.md`. Hoenn só existe no time deles (`hoenn.js`): ninguém
  pega Pokémon de Hoenn. **Especialista num tipo são três** (foi pedido
  assim: "quero tipo 3 monotype apenas, quero mais variações"): a Etta
  (Inseto, que veio provar que inseto ganha torneio), o Soren (os
  dragões do clã que o recusou) e a Oona (Fantasma, com o Chimecho do
  cume do Monte Pyre). O resto tem `tipo:null` e time variado, no
  máximo três de um tipo, com o Pokémon que a história liga à pessoa (o
  Lapras do Gideon, o Blaziken da Petra, o Hariyama da Saskia, o
  Houndoom do Zev) e o que a vida juntou em volta, dito na jornada.
  Ninguém repete espécie de outro inscrito, menos o Pinsir e o Snorlax,
  que já eram de dois. Espécie de Hoenn nova pede arte (só tem arte quem
  já está num time); a de Kanto e Johto já tem.
- **O roubo** (`ROUBOS_DE_SEVII`): a Milotic da Esme, a mochila da
  Etta, a caixa de ovos do Florian e os Pokémon da turma do Brody. Cada
  um tem a flag de quando volta; o que não volta sai do time do dono no
  torneio (`Sevii.semDoDono`). O que escapa num capítulo tem segunda
  chance no armazém (`sv_*_subiu`, `_c37Volta`).
- **O pós-jogo não puxa a história principal** (foi pedido assim:
  "o pós game tem que abraçar qualquer tipo de final, no caso não puxa
  da própria história principal, quero que o pós game dê apenas o
  gancho de outra região"). Cada final deixa a Comissão de um jeito
  (fecha no caminho da Lei, continua menor e com outro nome no 28, ou
  com você sentado nela), então ela não aparece nas ilhas, nem nada que
  só existe em alguns finais. O que muda com a jornada é a reação de
  quem está na cena (o seu lado, por `daLei`, `daRede` e `procurado`, e
  o que o Blue diz do ginásio dele), nunca o enredo.
  Quem compra o que a Maré pega é a **Casa Aster**, uma casa de leilão
  pequena de Goldenrod (a dona, a filha e um homem que bate à máquina),
  que vende pra quem tem coleção com a procedência escrita à máquina:
  pra eles não é roubo, é peça. A lista batida à máquina aparece na
  fábrica (35, `sv_viu_a_lista`) e no farol (36,
  `sv_viu_a_lista_no_farol`), e no armazém (37) está o pedido original
  (`C37_PEDIDO`), com a procedência e o lance mínimo de cada um. O
  Penrose mostra o pedido se você pergunta (`c37_o_pedido`); senão ele
  fica embaixo do último caixote (`c37_os_caixotes`), menos pra quem
  aceita o dinheiro, que devolve a folha. A última linha do pedido é o
  gancho pra outra região, pequeno de propósito: REMESSA NORTE — ILHAS
  DO REDEMOINHO (Johto), que o fim do 38 lembra uma vez, se a folha
  ficou no bolso (`sv_pedido_no_bolso`, item `Folha do pedido`). Não
  diga mais que isso do norte nem da Casa Aster: o resto é da próxima
  região. Cena nova das ilhas não depende do que alguém viu ou deixou
  de ver na história de Kanto.
- **Quem você ouviu antes volta**: o jantar do Anne (`sv_conheceu_*`,
  três por noite) decide quem aparece pra ajudar no farol e no armazém
  (o Zev, pela opinião), e a pista da Ilha Seis (o Gideon contou do
  Magnus). O lado de quem joga (`Sevii.daLei`, `daRede`, `procurado`)
  abre opção na prancha do navio, na fábrica, no farol e no armazém.
- **A Noa é a rival em potencial** (`RIVAIS_EXTRA`, em `sevii.js`):
  nasce no fim do cais do 35 (entregar, ajudar ou deixar ir dá o arco
  dela), te para na saída do 35 e do 36, entra no torneio se estiver
  livre da gangue (`Sevii.noaInscrita`) e fica no cais da Ilha Um uma
  vez por semana depois do arco. Faixa: `oras-trainer`. O time dela
  cresce de luta em luta (`tamPorLuta`, lido no `timeRivalExtra` pelos
  encontros do registro: quatro, cinco e seis, e seis daí em diante):
  com seis desde a saída do 35, o jogador ingênuo vencia de 22% a 40%
  (`sim-rivais.js`, que anda os encontros junto) e um robô perdeu as
  seis; hoje a primeira fica de 84% a 87% e a segunda de 65% a 77%. A
  do fim do cais, que é luta de cena, tem quatro (55% a 73%).
- **O Torneio das Ilhas** (`sevii-torneio.js`, `CopaSevii`) é a
  terceira competição no motor da chave de dezesseis (`CHAVES.sevii`),
  sorteada na inscrição, com `Jogo.copaAtual` no save (`d.copaAberta`,
  na `LutaSalva`). Na história, a opção de cena com `copa:{vitoria,
  derrota}` abre a folha de inscrição (`CopaSevii.daHistoria`, que só
  marca a opção como feita quando a folha é entregue: voltar da folha
  devolve pra cena com a opção lá), e a chave devolve pra cena
  (`d.copaVolta`, que o `continuar` também lê). Depois do arco, todo
  domingo (`DIA_DA_COPA`), com inscrição paga. Luta pela
  `Veteranos.iniciarLuta` (`tipo:'copa'`), na quadra.
- **O formato é o dos torneios dos jogos** (foi pedido assim: até oito
  Pokémon, seis contra seis, um dos dois reservas por luta, e o nível
  deles pelo seu mais forte). A **folha de inscrição** (`montar`,
  `listaHTML`, `alternarInscrito`, `confirmarInscricao`) leva até
  `INSCRITOS_NA_COPA` (8) do cinto e do PC, sugeridos pelo `preSelecao`
  (o cinto como está e os mais fortes do PC); os `TIME_NA_COPA` (6)
  primeiros lutam e o resto fica no **banco** (`c.time`, `c.reservas`,
  `c.inscricao`). `abrirChave` guarda onde cada um estava
  (`c.emprestimo`), põe os seis no cinto e o resto no PC (`alinhar`,
  que o `lutar` repete antes de cada luta); quando a chave sai do save,
  pelo setter do `Jogo.copaAtual` (fim da tarde, desistência, chave
  largada no recarregar), `CopaSevii.devolver` põe cada um de volta no
  lugar. A **troca** (`trocar`, `confirmarTroca`, `desfazerTroca`):
  antes de cada luta, um do banco entra no lugar de um dos seis, uma
  vez por rodada (`c.troca.rodada`), e até entrar na arena ela se
  desfaz; o botão mora nas ações do chaveamento, depois da cura
  (`acaoExtra`, pra primeira tecla continuar sendo a luta), e o "Seu
  time" fica em cima da chave (`htmlDoTime`, no `extra` do
  `telaDaChave`). A cura dos vinte minutos cura a folha inteira. O robô
  entrega a folha como ela vem (`#copa-inscrever`). Quem está do outro
  lado leva a ficha inteira (seis, menos o que a gangue levou), e o
  **nível acompanha o seu mais forte** (`forteDaCopa`: o maior nível da
  folha, o banco incluído; `_inscrevendo` serve o sorteio, que monta a
  primeira luta antes da chave existir): o ás deles vem `SUBIDA_COPA`
  (14, 11, 7 e 4 abaixo) com o `ajuste` de cada ficha, que fica entre
  −8 e 8 pra o nível que aparece não se afastar do seu. A final é com
  tudo: só nela eles seguram o item da ficha (`ITENS_NA_COPA`) e gastam
  Vontade com a chance cheia (`VONTADE_IA_COPA`, que o
  `Veteranos.iniciarLuta` lê em `vontadeIA`), e o erro da IA desce de
  38% a 10% (`ERRO_IA_COPA`).
- **Foi medido no `sim-sevii.js`** com três jogadores, nos níveis 60,
  66 e 72: o ingênuo (o inicial e o mato das ilhas, golpe pelo poder),
  o da conta (`MODO=conta`, o mesmo time com o golpe pela conta de dano,
  como o robô) e o preparado (`JOGADOR=forte`: o inicial, Dragonite,
  Snorlax, Lapras, Gyarados e Alakazam, com três TMs cada). Seis contra
  seis é outro torneio: com a margem e o erro de antes, nem o preparado
  passava de 2% de título. Com -10/-8 e 30%/22% nas duas primeiras
  rodadas, quatro robôs caíram nas oitavas (o último com o time
  preparado, de 6 a 0, pra Etta), e o relatório da jogada pediu mais
  folga e mais erro ali, com a final como estava. Hoje o preparado vai
  de 75% a 83% nas oitavas, de 67% a 79% nas quartas, de 51% a 65% na
  semi e de 28% a 41% na final (de 7% a 17% de título); com o golpe
  pela conta, de 78% a 87%, de 69% a 86%, de 54% a 73% e de 29% a 46%
  (9% a 25%); o ingênuo, de 45% a 49%, de 35% a 42%, de 23% a 31% e de
  13% a 19% (1%). Quem chega à final e perde leva o título de Vice
  das Ilhas (`d.copasVice`). O
  que mexe é a Vontade e o item na final, o erro da IA e a margem, nessa
  ordem; o nível sozinho pesa pouco. Cada ficha foi acertada pelo
  `--cada` com o preparado (`SO=cada`, `QUEM=`, `AJ_ELENCO=0` pra medir
  sem o acerto): o Florian, que no seis contra seis leva o Snorlax de
  Curse e o Vaporeon de Acid Armor, ficava em 3% na final, e a Petra em
  83%. Com o acerto e a folga de hoje, as oitavas vão de 71% (o
  Florian) a 93% (a Petra e a Noa), a Etta fica em 82%, e a final vai
  de 12% (o Magnus) a 63%. O time preparado é um só, então quem é bom contra ele (os
  fantasmas da Morwen contra quatro golpes Normais) pesa mais ali que
  num time qualquer: o acerto por pessoa dos viajantes ficou de fora.
  O jogador simulado não gasta o Dream Eater em quem está acordado (o
  Gengar do mato dava ele pra sempre num Normal, e 43 lutas passavam
  dos 150 turnos); `LONGAS=1` diz quem estava na arena quando uma luta
  passa disso. `--historia` (com `SO=historia` e `CENA=`) mede as lutas
  de cena das ilhas: as gangues ficam entre 98% e 100%, o Jory de 63%
  a 90%, o Kaspar de 53% a 63%, o Dekker de 43% a 55% (com o Primeape
  eram cinco, e ele vencia uma vez em quatro) e o quintal do Blue, que
  é escolha, de 25% a 33%. Ficha que muda de time roda ali e o
  `fichas-sevii.js`.
- **Quem veio de longe vai embora, e quem te conhece leva o seu
  número** (foi pedido assim: o pós-jogo não é obrigatório, e quem
  pulou as ilhas não conhece ninguém dali; os do torneio "não vão te
  reconhecer nem você vai conhecê-los", e numa região nova as boas
  tarefas são de quem já se conhece). Os catorze de Johto e de Hoenn
  ficam `ESTADIA_DO_ELENCO` (7) dias depois da final (o `c38_fim`
  carimba `Sevii.reg(d).fimDoArco`; o save de antes ganha o dia na
  carga) e embarcam no S.S. Anne na Ilha Um (`sevii_despedida`, só no
  dia da partida): quem te conhece (`Sevii.conheceu`: memória em
  `d.npcs`, o jantar do Anne, a pousada) e não tem opinião negativa
  diz a `despedida` da ficha e grava o número (`sv_numero_<id>`, contato
  `ilhas_<id>`); quem tem, sobe sem parar; quem nunca falou com você
  nem olha. Quem faltou acha os números num envelope no balcão da
  pousada (`sevii_bilhete`). A pousada fecha com eles fora
  (`Sevii.presentes`). **Pra próxima região, quem te conhece é
  `Sevii.conhecidos(d)`**: nome, região, opinião e laço, as conversas
  da pousada, quem venceu quem na chave, se o roubo dele voltou, se o
  número está na agenda e se você foi ao cais. Lista vazia é jogador
  que não viveu as ilhas: ninguém de lá sabe quem ele é. Não guarde
  isso noutro lugar; o telefone mexe na opinião, e ela vai junto.
- **O contato de longe** (`contatosDoElenco`, `longe` no contato) liga
  e atende pelo tipo `longe` do `Recados` (`tipoDe`, `serve`): só os
  tópicos `longe` (`longe_casa`, com as três `deLonge` da ficha em
  ordem, e `longe_ilhas`) e os `tambemLonge` (`o_time`, `onde`,
  `rumo`), sem notícia de Kanto (`eventoPara`), sem recado com presente
  e sem pedido. A revanche aparece apagada, com o motivo (`longe` no
  `Estado.podeLigar`): "Voltou pra Blackthorn, em Johto". Tópico novo
  que serve de longe leva `tambemLonge`.
- **O domingo depois do Anne** é de quem atravessa de Kanto
  (`VIAJANTES_DA_COPA`, os inscritos de sempre do Torneio Aberto com
  falas daqui, montados por `quemNaCopa`), do Magnus e da Noa livre.
  Sem a ficha montada do elenco, o time das linhas deles cai fácil no
  mesmo nível, e o ás vem `AJUSTE_VIAJANTE` (10) acima da conta da
  rodada: medido no `sim-sevii.js` com `PARTIU=1`, o preparado vai de
  66% a 75% nas oitavas, de 63% a 70% nas quartas, de 57% a 64% na semi
  e de 41% a 44% na final (de 10% a 15% de título), o da conta fica em
  3% de título e o ingênuo em 1%. Rafe, Jett e Kian ficaram fora: o
  time deles cai fácil mesmo com seis. O ovo do
  Florian vem na primeira final a que você chega, como ele disse no
  jantar do Anne (`CopaSevii.ovoDoFlorian`, quando a semifinal cai), e
  só se a caixa térmica voltou; depois do Anne, só pra quem ele
  conheceu, com a dona da pousada.
- **Entre os capítulos, a ilha do meio conta alguma coisa**
  (`Sevii.afazeres`): o barco sem luz na Ilha Quatro, a Pokébola M. H.
  da Oona na Ilha Seis. Depois do arco, a pousada da arena, onde cada
  um do elenco senta com você uma vez por dia e conta a jornada em três
  conversas (a ficha é o texto). Depois do arco também, a **diária**
  (`Sevii.diaria`): uma noite na pousada por `DIARIA_DA_POUSADA`
  (2.500 ₽), uma por dia, que acorda às sete com o time curado e
  comido, o seu HP e a Vontade cheios e `MORAL_DA_DIARIA` (+5) de
  moral pra cada um, pela terma. É onde o prêmio do Campeão vira
  alguma coisa nas ilhas, como pediu o relatório da jogada.
- Música: cada vila tem o tema dela em `CALMAS`, as brigas da gangue
  tocam radical (`FAIXA_DE_SEVII`) e o torneio, `sm-trainer` (a final,
  `spl-elite4`).

`chk-lutas` roda cada um do elenco nas quatro rodadas e a chave da
história, além das lutas de cena dos capítulos; `chk-telas` anda as
fases (o chamado e a balsa), a balsa direta de cada cais em cada fase
(o cais fechado com o motivo, e nenhum depois do torneio), o voo por
cima do mar (de Kanto pra vila já pisada, de ilha em ilha, de volta, e
nunca pro lugar que o final fechou), as duas páginas do mapa, as pistas, a
pousada (cada um nas três conversas), a arena fora e dentro do
domingo, cada rodada ganhando e perdendo, a chave da história nos dois
fins e a Noa no cais.

## Os títulos
Foi pedido assim: quem vence o Torneio das Ilhas ganha o título de
Campeão das Ilhas, e o Cartão de Treinador ganha uma aba de títulos pra
escolher qual vai embaixo do nome. Mora em `js/story/titulos.js`
(`TITULOS`, `Titulos`), e o título **não se guarda**: cada um sai do
que você fez (`tem(d)`: o registro, o posto de agora, `campeao_de_kanto`,
`torneiosVencidos`, `conferenciasVencidas` e `copasVencidas`), e só a
escolha fica no save (`d.jogador.titulo`). Sem escolha, ou com uma que
não vale mais (o posto que você largou), o cartão mostra o de sempre:
o posto, o Campeão de Kanto ou o registro (`Titulos.idAtual`). O nome
vai com as marcas de gênero e passa pelo `UI.esc`.

O cartão (`UI.modalCartao(aba)`) tem as abas Cartão e Títulos
(`abasDoCartao`, `modalCartaoTitulos`): o título que você tem aparece
com o que você fez pra ter (`como`, que é memória, não dica), o que
falta fica fechado (`???`, como a insígnia que você não viu), e "Usar no
cartão" escolhe (`Titulos.escolher`). A primeira vitória de cada
torneio avisa o título novo (`Titulos.aviso`, tipo `titulo`, com o
desenho do cartão). Perder a final vale o de **Vice das Ilhas**
(`vice_ilhas`, por `d.copasVice`, contado no fim da chave), que o
relatório da jogada pediu: o título do campeão sai pra uns 7% a 25% de
quem tenta com um time preparado. Título novo entra em `TITULOS` com `id`, `nome`,
`tem` e `como`, e na folha de regras ("Títulos", que lê o tamanho da
lista); o `chk-telas` abre a aba, escolhe e confere a escolha que deixou
de valer.

## A Pokédex Nacional
O registro nacional (os 251, Johto no mato das Ilhas Sevii, as
evoluções da 2ª geração, os bebês da creche e o `ESTOQUE_NACIONAL` das
lojas) são duas marcas, `dex_nacional` e `johto_liberado`, e quem
liga as duas é `DexNacional.liberar` (`js/story/dex-nacional.js`),
nunca `Estado.marcar` solto. Vem por dois caminhos:
- **o título de Campeão** (`coroarCampeao`), como sempre;
- **o Professor, em Pallet** (afazer `dexnac`): com
  `CATALOGADAS_PRA_NACIONAL` espécies de Kanto (1 a 150) catalogadas,
  depois que a jornada chega ao Planalto (`oito_insignias` ou o
  capítulo `CAPITULO_DA_NACIONAL`, que abre até pra quem os ginásios
  recusaram). Antes disso o afazer não aparece; com a história lá e a
  Pokédex curta, ele fica fechado com o que o Professor pede.

Foi pedido assim depois da segunda rodada de robôs: a Elite virou o
muro, e só o Campeão tinha Johto. Catalogar é capturar ou apontar a
Pokédex na luta (`Batalha.escanear`, uma vez por luta, sem gastar o
turno) — os robôs que não apontavam terminaram com 8 a 25 catalogadas
e mais de cem vistas. Quem já trouxe a Nacional do laboratório e vira
Campeão não recebe de novo: a coroação só diz da passagem do norte.

## Como o projeto é montado
- HTML/CSS/JS puro, `<script>` comum, sem módulo ES: tem que abrir em `file://`
  offline. Nada de `import`/`export`.
- A ordem dos scripts está em `index.html`. Script novo entra lá.
- `python3 build.py` gera `pokerpg.html` e `artefato.html` (arquivo único
  com sprites, cenários, ícones, rostos, insígnias e gritos embutidos; o
  artefato leva também as GIFs da abertura), e pro artefato os pacotes
  de GIF (`pacotes-ani/`) e a lista do que publicar
  (`artefato-arquivos.json`), os dois fora do git. Rodar depois de
  qualquer mudança em js/ ou css/.
- O build cola os estilos **uma vez**, no lugar do primeiro `<link>`.
  O `re.sub` de antes punha todas as folhas no lugar de cada `<link>`:
  com sete folhas o CSS ia sete vezes, 3 MB a mais em cada arquivo, e
  foi assim que o artefato passou do teto de 16 MB quando os fundos de
  cidade cresceram. A troca é função, pra barra invertida do CSS não
  virar referência de grupo.
- O `artefato.html` é **só o miolo**: o `<meta name="viewport">` e o
  reset (`img{max-width:100%}`, `[hidden]`, body de 14 px) vêm da
  publicação. Aberto solto, o celular desenha a página com 980 px e
  encolhe, e tudo parece caber — o primeiro teste de celular deu 105
  telas limpas assim. `node ferramentas/chk-celular.js` (depois do
  build) abre ele dentro do mesmo esqueleto, a 320, 390 e 360 px, e
  passa pela abertura, pela inscrição, por um capítulo, pelas janelas,
  pela loja, pelo Centro, por uma luta e pela evolução. Tela nova entra
  ali.
- Texto do jogo em português do Brasil. Comentário de código também.

## Onde as coisas ficam
- `js/data/` — pokédex, golpes, learnsets, naturezas, afinidade, pokénav,
  nomes, porte, arenas, treinadores, tms, pokerole (gerado).
- `js/engine/` — estado, batalha, dados, mundo, captura, pokémon.
- `js/story/` — capítulos (`cap-01` a `cap-32`, e o pós-jogo das Ilhas Sevii, `cap-33` a `cap-38`; os de caminho em `caminhos/`), lugares, mercado, eventos, motor,
  estrada (treinadores de rota e o que surge nela), vasculhar (achado,
  falha e acampamento por ambiente e por lugar — texto novo de rota entra
  com o ambiente dele, senão aparece cerca no mar e tronco na caverna).
- `js/ui/interface.js` — todas as telas e modais; `js/ui/efeitos.js` — o
  turno encenado, a abertura e a entrada do seu Pokémon.

## A interface é a dos jogos de hoje
O pedido foi "deixar no formato de hoje o gráfico", e o modelo é o dos
jogos de Switch (Sword/Shield, Scarlet/Violet) levado pra arte de pixel
que o projeto tem:

- **A pele** (`css/pele.css`) é o acabamento de tudo: vidro
  (`backdrop-filter`) por cima do cenário do lugar, raio grande, sombra
  macia, e o desenho de cada linha numa ficha da cor dele (`--ac`,
  traço branco), como os ícones de menu de Scarlet/Violet. O
  `estilo.css` monta (grade, tamanho, estado, animação) e a pele veste:
  quem muda só a cara de uma coisa muda lá.
- **O tema Kanto** (`css/tema.css`, a última folha do `index.html`) é a
  identidade da abertura levada pro jogo inteiro, por cima da pele: o
  verde-mar como cor padrão, o ouro do logo; todo desenho que abre linha
  é uma **moeda redonda** (brilho no alto à esquerda, borda de baixo
  mais escura, gira um pouco quando a linha está na mira); botão é
  **pílula** com espessura, e o principal (`.btn.destaque`) é o ouro da
  abertura na letra de título; a tecla da opção é uma tampa redonda; o
  rosto de quem joga fica num **anel de Pokébola** no topo, como no
  cartão da abertura; as fichas de HP e a caixa de mensagem da luta são
  da tinta verde-mar. Desenho novo que abre linha entra na lista da
  moeda.
  O cenário da página morava atrás do fundo opaco do body e nunca
  aparecia; o `body.com-cenario` é contexto de empilhamento
  (`isolation:isolate`), senão a camada negativa some calada. Desenho
  novo que abre linha entra no `COR_DO_ICONE` com a cor da ficha dele.

- **Letra**: o jogo é de pixel art, e foi pedido assim: "eu gostava do
  tema em pixel art, como o nome". A interface (fichas da luta, topo,
  menus, rótulos) é **Nunito** (`--letra-hud`); o título é em pixel —
  **Pixelify Sans** (`--letra-titulo`), de largura normal, que se lê
  numa linha comprida, no nome do lugar e do capítulo, no título das
  janelas, no nome de quem joga, no nome da bolsa, nos comandos grandes
  da luta e no botão principal; e a **Press Start 2P**
  (`--letra-pixel`), a dos 8 bits, larga e quadrada, só no que é grande
  e curto: o logo, o "Vitória!", o "Fim da jornada", o título da ficha
  de inscrição e o botão da abertura. As três embutidas em
  `css/fonte-jogo.css` (OFL, em `fontes/`), pelas variáveis do `:root`.
  Letra de pixel nunca vai em texto de ler nem em rótulo miúdo: a
  etiqueta da reputação mora dentro do h1 do topo e herdava a Pixelify
  em 9 px (`.topo-rep` volta pra do HUD). A letra do HUD já morou só no topo e na luta, e tudo
  fora deles que pedia `var(--letra-hud, …)` caía calado na fonte do
  sistema — medido com `getComputedStyle`, não no olho. O menu do lugar
  (portas, o que fazer, para onde ir) e a ação de cena que não é frase
  (encarar, rolar, encerrar) também. O texto da história continua na
  fonte do sistema, que é a de ler, e a opção de cena que é frase vai
  junto com ele. A Lilita One e a Jost já foram a letra daqui e
  saíram.
- **Topo** (`UI.topo`): HUD em duas linhas — rosto, nome e título de
  quem joga com os sete botões de menu (cada um com o desenho de
  `icones.js`; no celular só o desenho, com `aria-label`), e embaixo os
  chips do que se carrega (lugar, hora, HP com barrinha, Vontade,
  dinheiro, Ração). No celular os chips andam numa linha de arrastar. O
  `.relogio` continua lá dentro pro `UI.pintarRelogio`. Ele gruda no alto
  quando a página rola, menos na luta em tela estreita (até 560 px) ou
  baixa (até 700 px): ali ele tapava um quarto da tela e cortava a
  mensagem do turno no iPhone SE, e na luta o Time e a Mochila do alto
  ficam trancados.
- **Placa do lugar**: o `.cap-cabecalho` é o letreiro de área — a arte
  do lugar (a mesma do fundo da página, pela `--cenario-lugar` que o
  `UI.pintarCenario` põe no body, na luz da hora) com a etiqueta, o
  título grande e o lugar por cima.
- **Luta**: cena grande; as fichas de HP **flutuam** nos cantos livres
  (a do de lá em cima à esquerda, a sua embaixo à direita), cápsula
  escura com a faixa da cor do lado. Em cima o que se lê de relance —
  nome, nível, condição, tipo, time, HP, Vontade; a parte de conferir
  (natureza, atributos, item, `.ficha-mais`) abre num toque na alça
  (`UI.alternarFicha`), e fica aberta entre turnos e lutas. Comandos
  grandes na cor dos jogos (Lutar vermelho, Mochila âmbar, Time verde,
  Fugir azul, Desistir cinza) e os do Pokérole menores (Vontade roxa,
  Pokédex na cor da tela dela). Golpe na cor do tipo, com a aba do tipo
  e, quando o tipo do outro lado é conhecido, o aviso de eficácia
  (super eficaz, pouco eficaz, sem efeito) — que está na folha de regras.
  No computador a caixa de mensagem ocupa a coluna da esquerda e a
  bandeja de dados mora embaixo dos comandos; no celular, mensagem,
  comandos e bandeja, nessa ordem. **A caixa de mensagem tem altura
  fixa** desde a primeira linha (132 px no celular; no computador o
  bloco inteiro, entre 282 e 360 px pelo que sobra da tela) e rola por
  dentro: o turno novo desce lá dentro e a tela da luta não anda. No
  computador a bandeja ocupa o que sobra embaixo dos comandos e rola
  também, e os quatro golpes com o Voltar cabem no bloco (abrir o
  Lutar não mexe na tela) — comando novo mais alto que a lista de
  golpes empurra a tela de novo. **A bandeja mostra só o último turno**:
  `Jogo.acaoBatalha` chama `UI.novaRodadaDeDados()`, e a primeira
  rolagem do turno tira as do anterior; turno que não rola nada deixa a
  bandeja como estava.

## A caixa de diálogo e o menu
Tela de história (capítulo, linha, cidade: todo painel com
`.cap-cabecalho`) lê numa **coluna só** de 48rem, placa, texto,
opções e campo livre com as mesmas bordas. O balão é a caixa de diálogo
dos jogos: o rosto fica **fora** do `.fala-quem`, à esquerda, numa
moldura na cor da pessoa (`.fala.com-rosto`, grade de duas colunas), e
quem repete a vez guarda o lugar com `.fala-retrato.vazio` pro texto
alinhar. O balão tem o tamanho da fala (`fit-content`). Quem confere
rosto (`chk-baloes`) procura a `img.fala-retrato` no balão inteiro.

Opção é menu: o número no botão é a **tecla** que escolhe (`Teclas`, no
fim de `interface.js`), contado na tela inteira por um `MutationObserver`
em `#app` (`data-tecla`, de 1 a 9; quem passa do nono fica com o
marcador). A cidade conta "O que fazer" e "Para onde ir" juntos. Tecla
não age com modal aberto nem dentro de campo de texto. Opção que é fala
sua (começa com aspas) ganha `.diz` e sai em itálico; opção de linha
pode ter `cond` (`Linhas.mostrar` pula a que não vale).

A linha de opção tem o jeito dos comandos da luta: espessura embaixo
(afunda quando aperta), brilho na diagonal, a tecla numa bolinha de
botão de controle e a seta à direita. A cor dela é `--ac`: dourada na
história, a da coisa no resto. Na janela (Centro) não tem tecla, e
quem abre a linha é o desenho, numa pastilha da cor dele (`svg.icone`
filho direto de `.escolha.com-icone`). "Qual Pokébola?" (`menuBolas`)
é cartão por bola: a bola da arena grande, quantas tem e o selo em
dados (um por sucesso possível; a Master "fecha sem rolar") — o selo é
da bola, nunca a conta contra o alvo, que só sai no log. Ação de cena que
não é frase ganha classe e desenho: `.luta` (Encarar, vermelho do
Lutar), `.teste` (rolar, ciano), `.vontade` (roxo), `.fim` (encerrar,
dourado), `.olhar`; as de serviço (`.utilitaria`, `.discreta`) ficam
tracejadas, um tom abaixo. Detalhe de uma opção vai em `<small>` dentro
de `.esc-rot` (`.esc-det` embaixo do nome; sem classe, etiqueta em
cima), motivo de porta fechada em `.esc-trava`, e custo numa etiqueta
`.esc-custo`.

A tela do lugar (`Exploracao.tela`) tem quatro seções com cabeçalho no
idioma do HUD (`h3.sec-*`: losango e linha na cor da seção — história
dourada, porta vermelha, ação verde, caminho azul). A descrição encosta
embaixo da placa como legenda (`.descricao-lugar`), com "como o lugar
te recebe" no rodapé. **Porta** é botão na cor da casa, como o ícone do
mapa dos jogos (Centro vermelho, loja azul, ginásio dourado, casa
verde): a cor sai do desenho, em `COR_DO_ICONE` (`icones.js`), e porta
nova com desenho novo entra lá com cor. As portas enchem a linha
(`--cols`: três numa, quatro em duas de duas), nenhuma sobra pela
metade. **O que fazer** é menu em letra de placa (`.escolha.menu`), e o
que vem depois de " — " no título vira a etiqueta de custo ("1 Ração").
**Para onde ir** é placa de estrada: a seta aponta pra onde o vizinho
fica no mapa (`Exploracao.rumo`, pelas quadras de `MAPA_GRADE`, em oito
rumos), e o rumo vai escrito ("Ir para · leste"); lugar novo sem quadra
fica sem seta. O capítulo que espera aqui é a missão dourada
(`.escolha.chamado`), com a exclamação pulsando e o número do capítulo.

**Janela** (`UI.modal`) tem o título em letra de placa, com o desenho
da janela numa moeda da cor dele (`ICONE_DA_JANELA`, pela classe da
janela; a cor vira o `--ac` da janela inteira). As janelas de ler
(`JANELAS_DE_LER`: regras, tutorial, ajustes, rota, diário, missões, códice)
ganham a classe `.folha`: seção com losango e linha, a conta em linhas
agrupadas numa ficha (a primeira e a última de cada grupo arredondam
sozinhas, por `:has`), o exemplo da folha de regras num cartão com o
dado. Ajustes tem a chave de liga e desliga no mudo e a régua de volume
que enche até o valor (`--v`, posto pelo `oninput`). A Rota é a trilha
dos capítulos, cada nó na cor do tom do capítulo, e o Diário é a ficha
de agora com a linha do tempo. O fim da jornada (`telaFinal`) usa a
mesma folha e põe os números em quadros. Janela nova de ler entra nas
duas listas.

O **Time** é a vaga dos jogos de hoje: cada cartão na cor do tipo do
Pokémon (`--t1`/`--t2`, postos no cartão pelo `cartaoDoTime`), o ícone
num disco de luz da mesma cor, o nível numa pílula, o HP numa barra
grossa com o rótulo, a borda dourada e o selo em quem está na frente,
e a marca da Pokébola na vaga vazia (`--marca-bola`, um SVG no `:root`
da pele). O **Sumário** leva as cores dos tipos na janela inteira (o
`UI.modal` recebe `--t1` e `--t2`): o nome numa pílula entre as setas,
o palco com a Pokébola em marca d'água, HP e XP com o rótulo na cor, as
abas num controle de segmentos e os golpes em duas colunas. A aba
escolhida é a pílula branca com o fio do tipo, não a pílula da cor do
tipo: letra branca no amarelo do Elétrico não se lê. No celular a
pílula do nome aperta o resto, senão o nome virava "Chari…". O
**Centro** tem a faixa vermelha do letreiro com a Pokébola em cima do
título.

Time, Sumário, Cartão e Ficha têm estrutura própria (o cartão e a ficha
com a cara de aparelho, na cor do cartão), mas a letra é a do HUD:
número (nível, HP, XP, atributo, a conta do golpe, dinheiro, registro)
na letra do HUD com algarismo de largura fixa, como na ficha de HP da
luta — dentro dessas quatro janelas `.mono` vira a letra do HUD —, nome, aba e rótulo
também, e o cabeçalho de seção com o losango (no sumário na cor do tipo
do Pokémon, `--t1`; na ficha na cor do cartão). O que fazer com um
Pokémon do time é menu com desenho, como o do lugar.

O **PC** é a carcaça bege com a tela de fósforo, e mora no Centro: o
topo é a barra do Centro (`UI.barraDoCentro`, "‹ Centro" de volta pro
balcão, como o "‹ Mochila" dos aparelhos). Na tela, nome, seção (o
losango na luz verde) e botão são letra do HUD; número (nível, HP, a faixa do
sistema) fica na letra de terminal. Golpe tem a faixa da cor do tipo,
como na luta, e os botões são tecla com espessura que afunda: Guardar
na caixa / Levar no cinto (desligado com o motivo embaixo) e Ver ficha,
que abre o Sumário com o Voltar levando de volta pro PC
(`UI._sumarioDe`; o time aberto pela mochila marca `'time'`). Tocar
num Pokémon, guardar e levar redesenham **só a tela de dentro**
(`modalPC(sel)` com o PC aberto): reconstruir a janela fazia ela entrar
de novo a cada toque e voltava a caixa rolada pro começo. No celular a
ficha mora embaixo das listas, e o toque rola só o que falta pra ela
aparecer.

**Aviso** (o que a escolha mudou, `UI.avisos`) é a caixa de "você
recebeu" dos jogos: o desenho numa pastilha da cor do tipo
(`iconeDoAviso`) — a moeda no que tem ₽, o próprio item em "Recebeu
N× X"/"Perdeu N× X", o coração na moral, um desenho por tipo no resto
— e o texto puxado pra cor de ler. Dinheiro que sai, item perdido e
moral que cai ganham `.perde` (vermelho), a moral `.moral` (rosa).
Tipo novo de aviso entra no `POR_TIPO`. No PokéNav o aviso fica na
tela clara do aparelho.

A **Liga** (`telaLiga`) é o corredor das quatro portas: madeira, a
placa de bronze com o nome que está nela desde sempre (LORELEI,
BRUNO…), quem senta atrás (rosto, tipo, níveis) só pra quem já sabe,
e o carimbo no pé da porta já atravessada (`elite_passou_<id>`, marcado
no `resultadoElite`; pra quem é Campeão, todas). Embaixo, o Salão do
Campeão; Torneio e Conferência com os prêmios em etiquetas. Entrar é
pelo menu numerado, com a porta fechada dizendo o que falta.
**Placar e prévia de time não aparecem em lugar nenhum** — foi pedido
assim: o rival te para sem quadro (o placar é coisa que ele diz, se
quiser), o resultado mostra o lugar, a Ficha e o diário não contam, e
o time de quem você enfrenta só se vê na arena. O **chaveamento** do
torneio e da Conferência é a chave de dezesseis (`chaveDoTorneio`, ver
"O Torneio Aberto"), numa tela só (`telaDaChave`): o quadro da sua luta
em cima (rosto, de onde vem, a bola fechada de cada Pokémon — quantos,
nunca quais — e o prêmio; o torneio diz a faixa de nível, a Conferência
não diz nada, e quem você nunca viu chega sem lugar), a chave e a
escada dos prêmios embaixo. A Conferência acende em azul (`.conf`). Na **Pokédex**, a casa tem duas linhas
(número e marca em cima, nome embaixo): na mesma linha, a etiqueta
"visto" cortava o nome. E `.linha .v` (a conta das linhas de valor) é
letra do HUD; só a Pokédex e o PC guardam a letra de tela deles (no PC,
só nos números).

Botão que entra animado entra com `animation-fill-mode` **backwards**,
nunca `both`. O `both` segura o último quadro, e animação manda mais
que regra: o hover não subia, o apertar não afundava, a opção fechada
não apagava, o aviso flutuante (`.recado`) não esmaecia ao sair e os
comandos desligados da luta ficavam inteiros. Foi medido com
`getComputedStyle`: o `transform` do hover saía matriz identidade.

Botão que **sobe no hover** (`translateY(-1px)`) treme com o mouse
parado na última linha de pixels dele: sobe, sai de baixo do mouse,
desce e sobe de novo, pra sempre, e o clique pode cair na descida. Os
robôs da quarta rodada pararam no Continuar assim ("element is not
stable", no Playwright). O comando da luta (`.mb-btn`, no `pele.css`)
leva, com o mouse em cima, uma faixa invisível embaixo (`::after`) que
cobre o lugar de onde ele saiu; como ele corta o que passa da borda, o
corte é `overflow:clip` com `overflow-clip-margin` (faixa cortada não
conta pro mouse) e o brilho ganha `border-radius:inherit`. A opção de
cena (`.escolha`) também sobe, mas os dois pseudo-elementos dela já
têm dono (a tecla e a seta): ali quem se cuida é o robô, que tira o
mouse pro canto antes de clicar. Botão novo que sobe no hover leva a
faixa.

A **evolução** (`UI.telaEvolucao`) toma a tela inteira: o palco na cor
dos tipos de quem evolui (`--t1`/`--t2` de `COR_TIPO`; o fundo da forma
nova acende por cima no fim), a aura azul e as bolhas do anime, e
embaixo a caixa de diálogo dos jogos com **B Parar** (o B e o Esc também
param) e **A Continuar**. Duas coisas que já morderam ali: botão com
`display` próprio precisa de `[hidden]{display:none}`, senão o atributo
não esconde e os dois ficam na tela; e quem a animação escala pelo
`transform` se centra pela propriedade `translate`, porque o
`commitStyles` do fim grava o `transform` por cima do centro. O
`bot-jogador` segue pelo `#evo-seguir:visible`.

## Convenções de texto
- **Tique de frase tem teto** (`ferramentas/chk-tiques.js`): "é a coisa
  mais X que você já…", ", e isso é…" no fim da frase e "do jeito de
  quem/que se…" chegaram a 195, 33 e 150 no jogo (dezessete "a coisa
  mais" só no 28), e de tanto voltar viraram muleta. Hoje cada um tem
  teto por arquivo e no jogo inteiro. Quase sempre o fecho sai sem fazer
  falta: "Leva quatro segundos e é a coisa mais fácil que você fez em
  Kanto" é "Leva quatro segundos. É fácil desse jeito." Refrão de
  propósito (o Ezra e a "coisa mais importante que já aconteceu")
  entra em `permitidos`. O "como quem" e o "de um jeito que" estão de
  olho, sem teto.
- **O ginásio não é "a casa"**: casa, no jogo, é a casa de quem joga ("Sua
  casa", quem ficou em casa). O tipo é **do tipo** Gelo ("Pokémon do
  tipo Gelo", "o ginásio agora é do tipo Gelo"), nunca "de tipo", e
  botão diz o que acontece ("Batalhar com dois Pokémon", "Entregar a
  insígnia sem batalhar"), sem jargão nosso: o "tipo da casa", a
  "ficha da casa" e o "Descer pra quadra" saíram da tela do ginásio
  assim. "Quadra" e "escalão" ficam onde já estavam (a narração da
  defesa, a folha da estrada).
- Fala de NPC: `fala(quem, diz, tom, nota)`. Tons válidos: `grita`, `baixo`, `riso`,
  `frio`. Frase inteira entre aspas numa linha de narração também vira balão sozinha.
- Aspas de ironia ("análise jurídica") continuam narração porque não terminam em
  pontuação — se for fala, termina a frase dentro das aspas. Fala com a
  vírgula do lado de fora (`"Foi sorte", ele diz.`) vira balão pela
  atribuição, e o balão ganha o ponto que a aspa não tinha.
- Número que alguém **diz em voz alta** vai por extenso: placar no masculino
  (`porExtenso`: "dois a um"), conta de vitória, vez e insígnia no feminino
  (`porExtensoF`, `insigniasDitas`: "duas pra você", "uma insígnia"), com
  `cap1` no começo da frase. Algarismo na fala ("1 a 2.", "Uma de 1.") lê
  como erro de digitação; os rivais falavam assim até alguém reparar.
- Quem fala numa aspa sem `fala()` é adivinhado, e a adivinhação alterna entre você
  e o outro. `"…", ele diz` / `"…" Ele concorda` manda no lado (ele/ela é o outro,
  você é você). Cena de conversa comprida ganha `falante:'…'` e, se precisar,
  `vozes:['P','N',…]` — uma letra por aspa, na ordem: `P` é o jogador, `N` o
  falante, qualquer outro texto é o nome de uma terceira pessoa. Balão sem nome
  é bug: o script `anonimos` do scratchpad (ou `render.js`) acha.
- Linha inteira entre `**…**` é coisa escrita (placa, bilhete, cabeçalho) e sai
  como papel, mesmo com aspas dentro; `**trecho**` no meio da frase é negrito.
  Nunca aparece asterisco na tela.
- Atribuição curta entre ou depois de aspas ("ele diz.", "ela pergunta",
  "Você diz.") **some da tela** (`_SO_ATRIBUICAO`): o nome já está em
  cima do balão, e solta ela lia como frase começando em minúscula. Ela
  continua valendo pra saber quem fala. A que diz mais alguma coisa
  ("ele diz, sem levantar os olhos") fica, com maiúscula.
- Papel no meio da frase (`_ESCRITO` antes das aspas e a frase continuando
  depois: "letra de criança escrevendo "AQUI TEM VULCÃO" em lugares…")
  fica dentro da frase (`.escrito-inline`), em vez de partir a frase em
  blocos. O grito de alguém no meio da narração ("a menina grita "não"")
  vai sem pontuação dentro da aspa, senão vira balão.
- Presságio (`ef.presagio`) sai em itálico sem aspas em volta: se ele cita uma
  fala, as aspas são dele.
- Cena em que **toda escolha tem `cond`** precisa de uma que sempre vale
  (ou de duas que se completam, `x` e `!x`): a lista de pendências de
  Celadon só tinha opção pra quem trouxe pendência, e quem chegava sem
  nenhuma ficava no banco de praça pra sempre. Se acontecer de novo, o
  motor não prende: mostra "Voltar." pra cena de onde a pessoa veio
  (`d.cenaDeAntes`, gravada no `Historia.ir`) ou pro começo do capítulo,
  e escreve `Cena sem saída: <cap>:<cena>` no console, que o robô
  (`bot-jogador.js`) registra como achado.
- Conversa de cidade (`CONVERSAS`, em `lugares.js`) pode ter linha que é
  função — quem é de lá, quantas insígnias, se o ginásio está fechado — e
  `{cond, texto}` pro que só vale às vezes, com `ef` se a conversa ensina
  alguma coisa (aplicado na primeira vez que ela é ouvida). Descoberta começa sempre por
  texto, que vai pro diário. Morador tem rótulo próprio da cidade: dois
  "o dono do bar" em lugares diferentes viram a mesma pessoa no dia em
  que o jogador pergunta o nome de um deles.
