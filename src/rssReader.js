const RSSParser = require('rss-parser');
const config = require('./config');

const parser = new RSSParser({
  timeout: 10000, // 10 segundos de timeout por feed
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; BotFutebol/1.0)',
  },
});

/**
 * Busca e normaliza os itens de uma fonte RSS.
 * Retorna array de { titulo, descricao, link, imagem, fonte }.
 */
async function lerFonte(fonte) {
  const feed = await parser.parseURL(fonte.url);

  return feed.items.map((item) => {
    // Tenta extrair URL de imagem de diferentes campos RSS
    const imagem =
      item.enclosure?.url ||
      item['media:content']?.$.url ||
      item['media:thumbnail']?.$.url ||
      null;

    // Limpa a descrição removendo tags HTML básicas
    const descricaoRaw = item.contentSnippet || item.summary || item.description || '';
    const descricao = descricaoRaw.replace(/<[^>]*>/g, '').trim().slice(0, 300);

    return {
      titulo: (item.title || '').trim(),
      descricao,
      link: item.link || item.guid || '',
      imagem,
      fonte: fonte.nome,
      dataPublicacao: item.isoDate || item.pubDate || null,
    };
  });
}

/**
 * Lê todas as fontes configuradas em paralelo.
 * Erros em fontes individuais são logados mas não interrompem as outras.
 */
async function lerTodasFontes() {
  const resultados = await Promise.allSettled(
    config.fontes.map((fonte) => lerFonte(fonte))
  );

  const noticias = [];
  let fontesComErro = 0;

  resultados.forEach((resultado, i) => {
    if (resultado.status === 'fulfilled') {
      noticias.push(...resultado.value);
    } else {
      fontesComErro++;
      console.error(
        `⚠️  Erro ao ler fonte "${config.fontes[i].nome}": ${resultado.reason?.message || resultado.reason}`
      );
    }
  });

  return { noticias, fontesComErro };
}

module.exports = { lerTodasFontes };
