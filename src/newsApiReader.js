const axios = require('axios');
const config = require('./config');

const BASE_URL = 'https://newsapi.org/v2/everything';

// Termos focados em futebol — evita pegar notícias políticas/gerais com nomes de times
const QUERY_FUTEBOL = [
  'futebol',
  'transferência',
  '"mercado da bola"',
  'Brasileirão',
  '"Copa do Brasil"',
  '"Champions League"',
  '"Libertadores"',
  '"Sul-Americana"',
  '"Premier League"',
  'reforço',
  '"gol"',
].join(' OR ');

// Domínios confiáveis de esporte para priorizar
const DOMINIOS_ESPORTE = [
  'espn.com.br',
  'ge.globo.com',
  'lance.com.br',
  'gazetaesportiva.com',
  'metropoles.com',
  'torcedores.com',
  'transfermarkt.com.br',
  'goal.com',
  'terra.com.br',
  'uol.com.br',
  'folha.uol.com.br',
  'oglobo.globo.com',
  'futebolmais.com.br',
].join(',');

/**
 * Busca notícias de futebol na NewsAPI.
 * Retorna array no mesmo formato do rssReader para fácil integração.
 */
async function buscarNoticias() {
  if (!config.newsApi?.key) {
    throw new Error('NEWS_API_KEY não configurada no .env');
  }

  const response = await axios.get(BASE_URL, {
    params: {
      q: QUERY_FUTEBOL,
      language: 'pt',
      sortBy: 'publishedAt',
      pageSize: 30, // busca mais para compensar filtros
      domains: DOMINIOS_ESPORTE,
      apiKey: config.newsApi.key,
    },
    timeout: 10000,
  });

  const artigos = response.data.articles || [];

  // Normaliza para o mesmo formato do RSS
  return artigos
    .filter((a) => a.title && a.title !== '[Removed]' && a.url)
    .map((a) => ({
      titulo: a.title.trim(),
      descricao: (a.description || '').replace(/<[^>]*>/g, '').trim().slice(0, 300),
      link: a.url,
      imagem: a.urlToImage || null,
      fonte: `NewsAPI · ${a.source?.name || 'Desconhecida'}`,
      dataPublicacao: a.publishedAt || null,
    }));
}

/**
 * Versão com fallback: se a busca por domínios retornar poucos resultados,
 * faz uma segunda busca sem restrição de domínio.
 */
async function buscarNoticiasComFallback() {
  if (!config.newsApi?.key) {
    console.warn('⚠️  NEWS_API_KEY não configurada — NewsAPI desativada.');
    return [];
  }

  try {
    const noticias = await buscarNoticias();

    // Se retornou poucos, busca sem restrição de domínio
    if (noticias.length < 5) {
      const response = await axios.get(BASE_URL, {
        params: {
          q: QUERY_FUTEBOL,
          language: 'pt',
          sortBy: 'publishedAt',
          pageSize: 20,
          apiKey: config.newsApi.key,
        },
        timeout: 10000,
      });

      const extras = (response.data.articles || [])
        .filter((a) => a.title && a.title !== '[Removed]' && a.url)
        .map((a) => ({
          titulo: a.title.trim(),
          descricao: (a.description || '').replace(/<[^>]*>/g, '').trim().slice(0, 300),
          link: a.url,
          imagem: a.urlToImage || null,
          fonte: `NewsAPI · ${a.source?.name || 'Desconhecida'}`,
          dataPublicacao: a.publishedAt || null,
        }));

      return extras;
    }

    return noticias;
  } catch (err) {
    const msg = err.response?.data?.message || err.message;
    console.error(`⚠️  Erro na NewsAPI: ${msg}`);
    return [];
  }
}

module.exports = { buscarNoticiasComFallback };
