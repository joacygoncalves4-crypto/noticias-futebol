// Categorias em ordem de prioridade — a primeira que bater é usada
const CATEGORIAS = [
  {
    emoji: '🚨',
    label: 'URGENTE',
    palavras: [
      'urgente', 'é oficial', 'bomba', 'exclusivo',
      'confirmado', 'oficial:', 'agora', 'breaking',
    ],
  },
  {
    emoji: '💰',
    label: 'TRANSFERÊNCIA',
    palavras: [
      'transferência', 'contratação', 'acerta', 'acerto',
      'assina', 'assinou', 'negocia', 'negociação', 'proposta',
      'venda', 'compra', 'reforço', 'contrata',
    ],
  },
  {
    emoji: '⚠️',
    label: 'POLÊMICA',
    palavras: [
      'polêmica', 'briga', 'confusão', 'discussão',
      'declaração', 'critica', 'criticou', 'bate boca',
      'tretou', 'treta', 'expulso', 'punição', 'suspenso',
    ],
  },
  {
    emoji: '🔥',
    label: 'MERCADO DA BOLA',
    palavras: [
      'mercado', 'janela', 'interesse', 'sonda', 'sondagem',
      'na mira', 'pode', 'deve contratar', 'quer',
    ],
  },
];

/**
 * Verifica se o texto contém uma das palavras/frases da lista.
 * Usa boundary simples: checa palavra isolada case-insensitive.
 */
function contemPalavra(texto, palavras) {
  const textoNorm = texto.toLowerCase();
  return palavras.some((palavra) => {
    // Frases com espaço: busca substring simples
    if (palavra.includes(' ')) {
      return textoNorm.includes(palavra.toLowerCase());
    }
    // Palavras únicas: usa regex com word boundary
    const regex = new RegExp(`\\b${palavra.toLowerCase()}\\b`);
    return regex.test(textoNorm);
  });
}

/**
 * Classifica uma notícia com base no título e descrição.
 * Retorna { emoji, label } da categoria encontrada.
 */
function classificar(titulo = '', descricao = '') {
  const texto = `${titulo} ${descricao}`;

  for (const categoria of CATEGORIAS) {
    if (contemPalavra(texto, categoria.palavras)) {
      return categoria;
    }
  }

  // Fallback: categoria geral
  return { emoji: '📰', label: 'GERAL' };
}

module.exports = { classificar };
