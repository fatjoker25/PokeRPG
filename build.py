#!/usr/bin/env python3
"""Gera pokerpg.html: um arquivo único com tudo embutido."""
import re, os

html = open('index.html', encoding='utf-8').read()
css = re.findall(r'<link rel="stylesheet" href="([^"]+)"', html)
js  = re.findall(r'<script src="([^"]+)"></script>', html)

estilos  = ['<style>\n' + open(c, encoding='utf-8').read() + '\n</style>' for c in css]
scripts  = ['/* ===== ' + j + ' ===== */\n' + open(j, encoding='utf-8').read() for j in js]

# ---- sprites: o arquivo único carrega as artes dentro dele ----
# Sem isso, pokerpg.html deixaria de funcionar sozinho:
# a promessa é abrir em qualquer lugar, sem pasta do lado.
import base64, json
SPRITES_DIR = 'sprites_nds'
# Pastas que ficaram na árvore mas ninguém mais pede: embuti-las
# custaria megabytes de data URI no arquivo único sem nada aparecer.
# Sai daqui quando voltar a ser usada em js/data/sprites.js.
SPRITES_FORA = ('sprites_nds/battle/back/', 'sprites_nds/battle/back_shiny/',
                'sprites_nds/battle/front/', 'sprites_nds/battle/front_shiny/')
# As GIFs animadas de Black/White (33 MB; 22 MB com o shiny pela paleta,
# mais abaixo) entram só no arquivo único que fica no repositório, e que
# tem que ficar abaixo dos 50 MB do aviso do GitHub; o artefato publicado
# tem teto de 16 MB e sai sem elas embutidas — lá elas vão do lado da
# página (ver "o que o artefato leva do lado da página", mais abaixo), e
# a que faltar cai sozinha na arte parada.
SPRITES_SO_NO_UNICO = ('sprites_nds/battle/front_ani/', 'sprites_nds/battle/back_ani/',
                       'sprites_nds/battle/front_ani_shiny/', 'sprites_nds/battle/back_ani_shiny/')
sprites = {}
animadas = {}
if os.path.isdir(SPRITES_DIR):
    for raiz, _, arqs in os.walk(SPRITES_DIR):
        pasta = raiz.replace(os.sep, '/').rstrip('/') + '/'
        if pasta.startswith(SPRITES_FORA):
            continue
        if pasta.startswith(SPRITES_SO_NO_UNICO):
            for a in sorted(arqs):
                if a.endswith('.gif'):
                    caminho = os.path.join(raiz, a).replace(os.sep, '/')
                    animadas[caminho] = 'data:image/gif;base64,' + base64.b64encode(open(caminho, 'rb').read()).decode('ascii')
            continue
        for a in sorted(arqs):
            # png de sprite e efeito; jpg só nos fundos de golpe do Showdown
            if not a.endswith(('.png', '.jpg')):
                continue
            caminho = os.path.join(raiz, a).replace(os.sep, '/')
            dados = base64.b64encode(open(caminho, 'rb').read()).decode('ascii')
            tipo = 'image/jpeg' if a.endswith('.jpg') else 'image/png'
            sprites[caminho] = 'data:' + tipo + ';base64,' + dados
    # os gritos vão no mesmo dicionário: o jogo procura qualquer
    # arquivo pelo caminho relativo, seja imagem ou som
    if os.path.isdir('sons'):
        for raiz, _, arqs in os.walk('sons'):
            # a trilha é de quem joga, fica do lado do arquivo, nunca dentro
            if raiz.replace(os.sep, '/').startswith('sons/musica'):
                continue
            for a in sorted(arqs):
                if not a.endswith('.ogg'):
                    continue
                caminho = os.path.join(raiz, a).replace(os.sep, '/')
                dados = base64.b64encode(open(caminho, 'rb').read()).decode('ascii')
                sprites[caminho] = 'data:audio/ogg;base64,' + dados
    print(f'sprites embutidos: {len(sprites)} arquivos (+ {len(animadas)} GIFs animadas só no arquivo único)')
else:
    print('sprites_nds/ ausente — o arquivo único sai sem as artes')

# ---- o shiny animado que é o normal com outra paleta ----
# Quase todo GIF shiny é o GIF normal byte a byte, menos as tabelas de
# cor. Esses vão só com as tabelas (SPRITES_PALETA), e o jogo monta o
# arquivo na primeira vez que alguém pede (js/data/sprites.js): o
# mesmo arquivo, byte a byte, por uma fração do peso. O que difere em
# outra coisa (quadro, tempo, recorte) vai inteiro, como sempre foi.
def tabelas_de_cor(b):
    """onde ficam as tabelas de cor (global e locais) de um GIF"""
    if b[:6] not in (b'GIF87a', b'GIF89a'):
        return None
    tabs, i = [], 13
    if b[10] & 0x80:
        n = 3 * (2 ** ((b[10] & 7) + 1))
        tabs.append((i, i + n)); i += n
    while i < len(b):
        c = b[i]
        if c == 0x3B:
            return tabs
        if c == 0x21:
            i += 2
        elif c == 0x2C:
            fl = b[i + 9]; i += 10
            if fl & 0x80:
                n = 3 * (2 ** ((fl & 7) + 1))
                tabs.append((i, i + n)); i += n
            i += 1
        else:
            return None
        while True:              # os sub-blocos, até o de tamanho zero
            t = b[i]; i += 1
            if t == 0:
                break
            i += t
    return tabs

def sem_tabelas(b, tabs):
    partes, pos = [], 0
    for a, z in tabs:
        partes.append(b[pos:a]); pos = z
    return b''.join(partes) + b[pos:]

paletas = {}
for caminho in sorted(animadas):
    if '_ani_shiny/' not in caminho:
        continue
    normal = caminho.replace('_ani_shiny/', '_ani/')
    if normal not in animadas:
        continue
    n, s = open(normal, 'rb').read(), open(caminho, 'rb').read()
    tn, ts = tabelas_de_cor(n), tabelas_de_cor(s)
    if not tn or tn != ts or sem_tabelas(n, tn) != sem_tabelas(s, ts):
        continue
    paletas[caminho] = [normal, [[a, base64.b64encode(s[a:z]).decode('ascii')] for a, z in ts]]
for caminho in paletas:
    del animadas[caminho]
if paletas:
    print(f'shiny animado pela paleta: {len(paletas)} GIFs montados no jogo, {len(animadas)} GIFs inteiros')

# ---- a abertura do artefato anima ----
# O artefato não leva as GIFs do jogo, mas a abertura é feita delas: a
# vitrine e o desfile de quem ainda não tem jornada (as duas listas de
# js/data/abertura.js). Essas vão à parte, no caminho da abertura
# (sprites_nds/abertura/ani/<dex>.gif), e só no artefato: no arquivo
# único a GIF de sempre já está embutida, e o jogo procura uma e depois
# a outra (UI.arteDaAbertura). No caminho da abertura elas não acendem
# a GIF do Pikachu na luta do artefato, onde todo o resto é parado.
def lista_da_abertura():
    txt = open('js/data/abertura.js', encoding='utf-8').read()
    nums = set()
    for nome in ('VITRINE_DA_ABERTURA', 'DESFILE_DA_ABERTURA'):
        m = re.search(nome + r'\s*=\s*\[([^\]]*)\]', txt)
        if m:
            nums.update(int(x) for x in re.findall(r'\d+', m.group(1)))
    return sorted(nums)
da_abertura = {}
for dex in lista_da_abertura():
    k = f'{SPRITES_DIR}/battle/front_ani/{dex}.gif'
    if k in animadas:
        da_abertura[f'{SPRITES_DIR}/abertura/ani/{dex}.gif'] = animadas[k]
if da_abertura:
    print(f'abertura do artefato: {len(da_abertura)} GIFs, {sum(len(v) for v in da_abertura.values())/1024:.0f} KB')

def montar(dados, paletas=None, ani_ao_lado=False):
    # Os estilos entram uma vez, no lugar do primeiro <link>, e os outros
    # <link> saem. O re.sub com o texto de troca punha TODOS os estilos no
    # lugar de CADA <link>: com sete folhas, o CSS ia sete vezes (3 MB a
    # mais em cada arquivo), e o artefato passou do teto de 16 MB. A troca
    # é função pra barra invertida do CSS não virar referência de grupo.
    juntos = '\n'.join(estilos)
    vez = [0]
    def troca(m):
        vez[0] += 1
        return juntos if vez[0] == 1 else ''
    s = re.sub(r'<link rel="stylesheet" href="[^"]+">', troca, html)
    s = re.sub(r'<script src="[^"]+"></script>\s*', '', s)
    blocos = list(scripts)
    if paletas:
        blocos.insert(0, '/* ===== shiny animado pela paleta (' + str(len(paletas)) + ') ===== */\n'
                         'const SPRITES_PALETA = ' + json.dumps(paletas, separators=(',', ':')) + ';')
    if ani_ao_lado:
        blocos.insert(0, '/* as GIFs da luta vão do lado da página publicada (caminhoSpriteAni, AniDeFora) */\n'
                         'const SPRITES_ANI_AO_LADO = ' + json.dumps(ani_ao_lado, separators=(',', ':')) + ';')
    if dados:
        blocos.insert(0, '/* ===== sprites embutidos (' + str(len(dados)) + ') ===== */\n'
                         'const SPRITES_DATA = ' + json.dumps(dados, separators=(',', ':')) + ';')
    return s.replace('</body>', '<script>\n' + '\n\n'.join(blocos) + '\n</script>\n</body>')

saida = montar(dict(sprites, **animadas), paletas)

open('pokerpg.html', 'w', encoding='utf-8').write(saida)
print(f'pokerpg.html — {os.path.getsize("pokerpg.html")/1024:.0f} KB '
      f'({len(css)} css, {len(js)} scripts)')
if os.path.getsize('pokerpg.html') > 50 * 1024 * 1024:
    print('  ATENÇÃO: passou de 50 MB, o GitHub avisa a cada push (ver CLAUDE.md, "A arte é de corpo inteiro")')

# ---- o que o artefato leva do lado da página ----
# Uma versão do artefato guarda no máximo 512 arquivos, e as GIFs são
# mais de mil. As normais de frente e de costas dos 251 vão como
# arquivos, no caminho da pasta (502), e carregam como qualquer <img>.
# O resto chega por fetch na primeira vez que aparece (AniDeFora, em
# js/data/sprites.js): o shiny que é o normal com outra paleta monta-se
# em cima do arquivo normal, com as tabelas que vão na página, e o shiny
# que difere em outra coisa e os de Hoenn vão em pacotes JSON
# (pacotes-ani/, um base64 por GIF, gerados aqui e fora do git).
# artefato-arquivos.json é a lista do que publicar.
from itertools import groupby
TETO_DE_ARQUIVOS = 512
AO_LADO = (f'{SPRITES_DIR}/battle/front_ani/', f'{SPRITES_DIR}/battle/back_ani/')
ATE_AO_LADO = 251
PASTA_DOS_PACOTES = 'pacotes-ani'
TETO_DO_PACOTE = int(1.75 * 2**20)   # bytes de GIF por pacote, antes do base64

def dex_do(caminho):
    return int(caminho.rsplit('/', 1)[1].split('.')[0])

ao_lado = sorted((c for c in animadas if c.startswith(AO_LADO) and dex_do(c) <= ATE_AO_LADO),
                 key=lambda c: (AO_LADO.index(c[:c.rindex('/') + 1]), dex_do(c)))
fica = set(ao_lado)
fora_do_lado = [c for c in animadas if c not in fica]
# os de Hoenn juntos (aparecem juntos, nos times das ilhas); o shiny
# inteiro por número, com a frente e as costas do mesmo no mesmo pacote
grupos = [('hoenn', sorted((c for c in fora_do_lado if '_shiny/' not in c), key=dex_do)),
          ('brilho', sorted((c for c in fora_do_lado if '_shiny/' in c), key=lambda c: (dex_do(c), c)))]
pacotes, pacote_de = {}, {}
for nome, lista in grupos:
    partes, peso = [[]], 0
    for _, grupo in groupby(lista, key=dex_do):
        grupo = list(grupo)
        b = sum(len(animadas[c]) for c in grupo)
        if partes[-1] and peso + b > TETO_DO_PACOTE * 4 / 3:
            partes.append([]); peso = 0
        partes[-1].extend(grupo); peso += b
    for i, parte in enumerate(x for x in partes if x):
        arq = f'{PASTA_DOS_PACOTES}/{nome}-{i + 1}.json'
        pacotes[arq] = {c: animadas[c].split(',', 1)[1] for c in parte}
        for c in parte:
            pacote_de[c] = arq
sem_normal = [c for c, (n, _) in paletas.items() if n not in fica]
if sem_normal:
    raise SystemExit(f'shiny pela paleta sem o normal do lado da página: {sem_normal[:3]}')
if os.path.isdir(PASTA_DOS_PACOTES):
    for a in os.listdir(PASTA_DOS_PACOTES):
        if a.endswith('.json'):
            os.remove(os.path.join(PASTA_DOS_PACOTES, a))
if pacotes:
    os.makedirs(PASTA_DOS_PACOTES, exist_ok=True)
    for arq, conteudo in pacotes.items():
        open(arq, 'w', encoding='utf-8').write(json.dumps(conteudo, separators=(',', ':')))
do_lado = {'arquivos': list(AO_LADO), 'ate': ATE_AO_LADO, 'pacotes': pacote_de, 'paletas': paletas}

# variante para publicação como Artifact: sem doctype/html/body (o host envolve)
# e sem as GIFs, que não cabem no teto de 16 MB — menos as da abertura. As
# da luta vão do lado da página, como diz o bloco acima, e o jogo pede
# cada uma quando ela aparece (SPRITES_ANI_AO_LADO)
saida = montar(dict(sprites, **da_abertura), ani_ao_lado=do_lado)
titulo = '<title>Pok\u00e9RPG</title>'
# a descrição que a busca da publicação lê, logo depois do título
titulo += ('\n<meta name="claude:search" content="Pok\u00e9RPG \u00e9 um RPG de texto em Kanto, '
           'com lutas por turnos no sistema Pok\u00e9role e a arte dos jogos de DS. Quem joga cria '
           'um treinador, escolhe o rumo da hist\u00f3ria em cap\u00edtulos, captura e treina Pok\u00e9mon '
           'e enfrenta gin\u00e1sios, a Elite dos Quatro e o Torneio das Ilhas. Lembra um livro-jogo '
           'misturado com os jogos de Pok\u00e9mon de Game Boy e DS.">')
estilo = '\n'.join(re.findall(r'<style>.*?</style>', saida, re.S))
corpo  = re.search(r'<body[^>]*>(.*?)</body>', saida, re.S).group(1)
estilo = estilo.replace('html,body{margin:0;padding:0}', 'body{margin:0}')
estilo = estilo.replace('body[data-tom=', 'html[data-tom=')
corpo  = corpo.replace('<div id="app"></div>', '<div id="app" data-tom="leve"></div>')
corpo  = corpo.replace("tom(t){ document.body.setAttribute('data-tom', t || 'leve'); }",
                       "tom(t){ document.documentElement.setAttribute('data-tom', t || 'leve'); }")
open('artefato.html', 'w', encoding='utf-8').write(titulo + '\n' + estilo + '\n' + corpo.strip() + '\n')
print(f'artefato.html — {os.path.getsize("artefato.html")/1024:.0f} KB (para publicar)')
if os.path.getsize('artefato.html') > 16 * 2**20:
    print('  ATENÇÃO: passou do teto de 16 MB da publicação')

# a lista do que publicar: a página, as GIFs do lado e os pacotes, cada
# um no caminho em que a página pede (publish_files leva 256 por vez)
publicar = ([{'as': 'index.html', 'path': os.path.abspath('artefato.html')}]
            + [{'as': c, 'path': os.path.abspath(c)} for c in ao_lado]
            + [{'as': a, 'path': os.path.abspath(a)} for a in pacotes])
open('artefato-arquivos.json', 'w', encoding='utf-8').write(
    '[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in publicar) + '\n]\n')
print(f'  do lado da página: {len(ao_lado)} GIFs, {len(pacotes)} pacotes '
      f'({sum(os.path.getsize(a) for a in pacotes)/2**20:.1f} MB, {len(pacote_de)} GIFs) e {len(paletas)} shiny '
      f'pela paleta — {len(publicar)} arquivos pra publicar (artefato-arquivos.json, teto de {TETO_DE_ARQUIVOS})')
if len(publicar) > TETO_DE_ARQUIVOS:
    print(f'  ATENÇÃO: passou do teto de {TETO_DE_ARQUIVOS} arquivos de uma versão do artefato')
