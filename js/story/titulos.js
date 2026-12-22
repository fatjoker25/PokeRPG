/* ============================================================
   TÍTULOS — o que vai escrito embaixo do nome, no Cartão de Treinador
   Foi pedido assim: quem vence o Torneio das Ilhas ganha o título de
   Campeão das Ilhas, e o cartão ganha uma aba de títulos pra escolher
   qual aparece nele. Título não se guarda: sai do que você fez (o posto
   de agora, a Liga, o Torneio Aberto, a Conferência, as Ilhas), e só a
   escolha fica no save (`d.jogador.titulo`). Sem escolha, ou com uma que
   não vale mais (o posto que você largou), o cartão mostra o de sempre:
   o posto, o Campeão de Kanto ou o registro.
   ============================================================ */
const TITULOS = [
  {id:'registro', nome:'{Treinador registrado|Treinadora registrada}', tem:() => true,
   como:'O que o cartão diz desde o primeiro dia.'},
  {id:'posto', nome:d => (d.jogador && d.jogador.cargo) || '', tem:d => !!(d.jogador && d.jogador.cargo),
   como:'O posto que você ocupa hoje.'},
  {id:'kanto', nome:'{Campeão|Campeã} de Kanto',
   tem:d => !!(d.flags && d.flags.campeao_de_kanto) || (d.insignias || []).includes('Campeão de Kanto'),
   como:'Venceu o Campeão, no Salão do Planalto.'},
  {id:'aberto', nome:'{Campeão|Campeã} do Torneio Aberto', tem:d => (d.torneiosVencidos || 0) > 0,
   como:d => `Levou a chave do Torneio Aberto ${Titulos.vezes(d.torneiosVencidos)}.`},
  {id:'conferencia', nome:'{Campeão|Campeã} da Conferência', tem:d => (d.conferenciasVencidas || 0) > 0,
   como:d => `Levou a chave da Conferência do Planalto Indigo ${Titulos.vezes(d.conferenciasVencidas)}.`},
  {id:'vice_ilhas', nome:'Vice das Ilhas', tem:d => (d.copasVice || 0) > 0,
   como:d => `Chegou à final do Torneio das Ilhas e saiu dela com a prata, ${Titulos.vezes(d.copasVice)}.`},
  {id:'ilhas', nome:'{Campeão|Campeã} das Ilhas',
   tem:d => (d.copasVencidas || 0) > 0 || !!(d.flags && d.flags.sv_campeao_das_ilhas),
   como:d => `Levou a chave do Torneio das Ilhas, na Ilha Sete, ${Titulos.vezes(d.copasVencidas || 1)}.`}
];

const Titulos = {
  def(id){ return TITULOS.find(t => t.id === id) || null; },
  nome(t, d){ return t ? (typeof t.nome === 'function' ? t.nome(d) : t.nome) : ''; },
  como(t, d){ return t ? (typeof t.como === 'function' ? t.como(d) : t.como) : ''; },
  vezes(n){ return n === 1 ? 'uma vez' : `${porExtensoF(n)} vezes`; },
  vale(t, d){ return !!(t && d && t.tem(d) && this.nome(t, d)); },
  /* os títulos que você tem, na ordem da lista */
  ganhos(d){
    d = d || Estado.dados;
    return d ? TITULOS.filter(t => this.vale(t, d)) : [];
  },
  /* qual está no cartão: a escolha, se ainda vale; senão o de sempre */
  idAtual(d){
    d = d || Estado.dados;
    if (!d) return 'registro';
    const esc = d.jogador && d.jogador.titulo;
    if (esc && this.vale(this.def(esc), d)) return esc;
    if (this.vale(this.def('posto'), d)) return 'posto';
    if (this.vale(this.def('kanto'), d)) return 'kanto';
    return 'registro';
  },
  atual(d){
    d = d || Estado.dados;
    return d ? this.nome(this.def(this.idAtual(d)), d) : '';
  },
  escolher(id){
    const d = Estado.dados, t = this.def(id);
    if (!d || !this.vale(t, d)) return;
    d.jogador.titulo = id;
    Estado.salvar('auto');
    UI.modalCartao('titulos');
  },
  /* o aviso de quando um título entra no cartão pela primeira vez */
  aviso(id){
    const d = Estado.dados, t = this.def(id);
    return t ? {tipo:'titulo', texto:`Novo título no Cartão de Treinador: ${this.nome(t, d)}.`} : null;
  }
};
