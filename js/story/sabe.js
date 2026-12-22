/* ============================================================
   O QUE VOCÊ SABE — as pistas que já se cruzam
   Foi o relatório da jogada que pediu: até o 18 cada cidade é um
   mistério quase solto, e quem joga em várias sessões perde o que liga
   uma cidade à outra (o fio das Missões vale só dentro do capítulo).
   O Diário ganha um quadro com os fios que já atravessaram capítulos:
   a mesma sala, o mesmo nome, a mesma palavra num papel de lá e num de
   cá. Cada fio é uma coisa que aparece escrita nas duas pontas, e não
   uma ligação que o jogo faz por você.

   Cada pista é a linha de diário (o `registrar`) da cena em que você
   soube dela, e conta quando a cena aconteceu (`cenasAplicadas`, que
   não some como o diário, que guarda as últimas quatrocentas). O fio
   só aparece com pistas de dois capítulos ou mais. É memória: nada diz
   o que fazer nem o que aquilo quer dizer, e o que você não viu não
   aparece. Cena nova que repete um desses fios entra na lista dele,
   com o capítulo onde ela mora (o número de verdade: o c23_ do 28).
   ============================================================ */
const FIOS_DA_JORNADA = [
  {id:'sala704', nome:'Saffron, sala 704', cenas:[
    [6, 'c6_leu_tudo'], [8, 'c8_levou_a_ficha'],
    [18, 'c18_quintela_achou'], [18, 'c18_direto_na_704'], [18, 'c18_vigia_o_predio'],
    [19, 'c19_passou_direto'], [19, 'c19_leva_presidente'],
    [20, 'c20_ab_a_banca'], [20, 'c20_mesa'], [20, 'c20_bonfim_livro'],
    [24, 'c24_exigiu_o_visor'],
    [29, 'c29_quem_paga'], [29, 'c29_pegou_o_envelope'],
    [30, 'c30_quem_manda_a_lista'],
    [25.01, 'cl3_a_busca']
  ]},
  /* o nome inteiro só depois que alguém disse o nome inteiro */
  {id:'colman', nome:d => ['c18_quem_assina', 'c18_hemero_o_que_ela_pediu', 'c18_liga_quem_assinou'].some(id => Historia.aconteceuNo(18, id))
      ? 'Hester Colman' : 'H. Colman', cenas:[
    [6, 'c6_leu_tudo'],
    [9, 'c9_anotou_certificado'], [9, 'c9_quem_e_renno'], [9, 'c9_busca_renno'], [9, 'c9_os_dois_juntos'],
    [18, 'c18_quem_assina'], [18, 'c18_hemero_o_que_ela_pediu'], [18, 'c18_liga_quem_assinou'],
    [25.01, 'cl3_a_porta']
  ]},
  {id:'estacoes', nome:'As estações', cenas:[
    [5, 'c5_atras_da_parede'],
    [18, 'c18_anexo_campo'], [18, 'c18_seguiu_a_caixa'], [18, 'c18_ex_funcionaria'], [18, 'c18_terceira_segunda_via'],
    [19, 'c19_ab_o_que_faz'], [19, 'c19_ab_a_vizinhanca'], [19, 'c19_ficha_do_g3'],
    [19.01, 'cl2_dentro'], [19.03, 'cc2_o_frasco'],
    [25.01, 'cl3_a_busca']
  ]},
  {id:'cadernos', nome:'Os cadernos do Dr. Fuji', cenas:[
    [11, 'c11_abriu_a_parede'], [11, 'c11_leu_o_caderno'],
    [14, 'c14_as_cinco_caixas'], [14, 'c14_o_sete_falso'], [14, 'c14_caderno'], [14, 'c14_garrafa'],
    [19, 'c19_gaveta_cin88'],
    [28, 'c23_a_gaveta'], [28, 'c23_como_conseguiu']
  ]},
  {id:'tanques', nome:'Os tanques', cenas:[
    [8, 'c8_cinnabar_conta'],
    [11, 'c11_onze'], [11, 'c11_porque_eu'],
    [14, 'c14_selma'], [14, 'c14_subsolo'], [14, 'c14_viu_o_tanque'],
    [15, 'c15_nao_tem_mais_nada']
  ]},
  {id:'bau', nome:'O caminhão-baú', cenas:[
    [11, 'c11_teve_porta'],
    [12.01, 'cl1_o_portao'], [12.01, 'cl1_carroceria'],
    [18, 'c18_as_onze'], [18, 'c18_o_motorista'],
    [32, 'c32_seguiu_o_bau']
  ]}
];
/* pistas por capítulo num fio, no máximo: o quadro é pra lembrar, não
   pra reler o diário */
const PISTAS_POR_CAPITULO = 3;

const Sabe = {
  /* a linha da cena, como o diário guardou */
  linha(cap, id){
    const c = (typeof Historia !== 'undefined') && Historia.capitulo(cap);
    const cena = c && c.cenas && c.cenas[id];
    const r = cena && cena.ef && cena.ef.registrar;
    if (!r) return '';
    try { return String(typeof r === 'function' ? r(Estado.dados) : r); } catch(e){ return ''; }
  },
  /* os fios que já se cruzaram, cada um com as pistas na ordem da jornada */
  fios(d){
    d = d || Estado.dados;
    if (!d) return [];
    const out = [];
    for (const f of FIOS_DA_JORNADA){
      const porCap = new Map();
      for (const [cap, id] of f.cenas){
        if (!Historia.aconteceuNo(cap, id)) continue;
        const l = porCap.get(cap) || [];
        if (l.length >= PISTAS_POR_CAPITULO) continue;
        const t = this.linha(cap, id);
        if (t && !l.includes(t)) l.push(t);
        porCap.set(cap, l);
      }
      const caps = [...porCap.keys()].filter(c => porCap.get(c).length);
      if (caps.length < 2) continue;
      caps.sort((a, b) => capNaJornada({capitulo:a}) - capNaJornada({capitulo:b}));
      out.push({id:f.id, nome: typeof f.nome === 'function' ? f.nome(d) : f.nome,
        pistas: caps.flatMap(c => porCap.get(c).map(texto => ({cap:c, texto})))});
    }
    return out;
  },
  html(d){
    const fios = this.fios(d);
    if (!fios.length) return '';
    return `<h3>O que você sabe</h3><div class="sabe">${fios.map(f => `
      <section class="sabe-fio"><h4>${UI.esc(f.nome)}</h4>
        <ol class="diario-lista">${f.pistas.map(p => `<li><span class="dl-quando">${UI.esc(capituloCurto(p.cap))}</span><span class="dl-texto">${UI.esc(p.texto)}</span></li>`).join('')}</ol>
      </section>`).join('')}</div>`;
  }
};
