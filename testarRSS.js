const RSSParser = require('rss-parser');

const parser = new RSSParser({
  timeout: 10000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BotFutebol/1.0)' },
});

const fontes = [
  { nome: 'ESPN Brasil',           url: 'https://www.espn.com.br/espn/rss/noticias' },
  { nome: 'Trivela',               url: 'https://trivela.com.br/feed' },
  { nome: 'Metrópoles Futebol',    url: 'https://www.metropoles.com/esportes/futebol/feed' },
  { nome: 'Gazeta Esportiva',      url: 'https://www.gazetaesportiva.com/futebol/feed/' },
  { nome: 'Gazeta Mercado da Bola',url: 'https://www.gazetaesportiva.com/tag/mercado-da-bola/feed/' },
];

async function testar() {
  console.log('🔍 Testando feeds RSS...\n');

  for (const fonte of fontes) {
    try {
      const feed = await parser.parseURL(fonte.url);
      const item = feed.items[0];
      console.log(`✅ ${fonte.nome}`);
      console.log(`   📰 Título:    ${item?.title?.slice(0, 70) || 'N/A'}`);
      console.log(`   🔗 Link:      ${item?.link?.slice(0, 70) || 'N/A'}`);
      console.log(`   📝 Descrição: ${(item?.contentSnippet || item?.summary || '').slice(0, 80) || 'N/A'}`);
      console.log(`   🖼️  Imagem:    ${item?.enclosure?.url || item?.['media:content']?.$?.url || 'sem imagem'}`);
      console.log(`   📦 Total de itens: ${feed.items.length}\n`);
    } catch (err) {
      console.log(`❌ ${fonte.nome}`);
      console.log(`   Erro: ${err.message}\n`);
    }
  }
}

testar();
