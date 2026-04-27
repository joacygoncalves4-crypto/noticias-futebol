// Palavras-chave que indicam conteúdo de futebol/esporte
const PALAVRAS_FUTEBOL = [
  // Termos gerais
  'futebol', 'football', 'soccer',
  'gol', 'gols', 'placar', 'resultado',
  'partida', 'jogo', 'rodada', 'escalação', 'clássico',
  'vitória', 'derrota', 'empate', 'classificação', 'tabela',

  // Agentes
  'jogador', 'atleta', 'técnico', 'treinador', 'goleiro',
  'atacante', 'meia', 'zagueiro', 'lateral',

  // Estrutura
  'clube', 'equipe', 'elenco', 'torcida', 'estádio',

  // Competições BR
  'campeonato', 'torneio', 'copa', 'libertadores', 'champions',
  'brasileirão', 'série a', 'série b', 'série c',
  'sul-americana', 'copa do brasil', 'copa do mundo',
  'supercopa', 'recopa',

  // Competições internacionais
  'premier league', 'la liga', 'bundesliga', 'ligue 1', 'serie a',

  // Mercado
  'transferência', 'contratação', 'reforço', 'negociação', 'proposta',
  'mercado da bola', 'janela',

  // Times brasileiros
  'flamengo', 'palmeiras', 'corinthians', 'são paulo', 'santos',
  'grêmio', 'internacional', 'cruzeiro', 'atlético', 'vasco',
  'botafogo', 'fluminense', 'fortaleza', 'ceará', 'bahia',
  'athletico', 'bragantino', 'goiás', 'coritiba', 'cuiabá',
  'juventude', 'criciúma', 'mirassol', 'sport recife',

  // Times internacionais
  'real madrid', 'barcelona', 'manchester', 'liverpool', 'chelsea',
  'arsenal', 'psg', 'juventus', 'milan', 'inter de', 'bayern',
  'benfica', 'porto', 'sporting',
];

/**
 * Verifica se a notícia é relevante para futebol/esporte.
 * Retorna true se o título ou descrição contiver pelo menos uma palavra-chave.
 */
function isRelevante(noticia) {
  const texto = `${noticia.titulo} ${noticia.descricao}`.toLowerCase();
  return PALAVRAS_FUTEBOL.some((palavra) => texto.includes(palavra));
}

/**
 * Verifica se a notícia é recente (dentro do maxHoras configurado).
 * Se não tiver data de publicação, considera recente por padrão.
 */
function isRecente(noticia, maxHoras) {
  if (!noticia.dataPublicacao) return true; // sem data = aceita

  const dataNoticia = new Date(noticia.dataPublicacao);
  if (isNaN(dataNoticia.getTime())) return true; // data inválida = aceita

  const agora = new Date();
  const diferencaHoras = (agora - dataNoticia) / (1000 * 60 * 60);
  return diferencaHoras <= maxHoras;
}

module.exports = { isRelevante, isRecente };
