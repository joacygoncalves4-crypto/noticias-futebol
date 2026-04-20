const RSSParser = require('rss-parser');

const parser = new RSSParser({
  timeout: 10000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BotFutebol/1.0)' },
});

const fontes = [
  // Flamengo
  { nome: 'Coluna do Fla',         url: 'https://colunadofla.com/feed/' },
  { nome: 'Flamengo Oficial',      url: 'https://www.flamengo.com.br/feed' },
  // Corinthians
  { nome: 'Meu Timão',             url: 'https://www.meutimao.com.br/rss/noticias' },
  { nome: 'Fiel Torcida',          url: 'https://www.fieltorcida.com.br/feed/' },
  // Palmeiras
  { nome: 'Verdazzo',              url: 'https://verdazzo.com.br/feed/' },
  { nome: 'Palmeiras Online',      url: 'https://palmeirasonline.com.br/feed/' },
  // São Paulo
  { nome: 'Arquibancada Tricolor', url: 'https://arquibancadatricolor.com/feed/' },
  { nome: 'SPFC Net',              url: 'https://www.spfc.net/feed' },
  // Fluminense
  { nome: 'Netflu',                url: 'https://www.netflu.com.br/feed/' },
  // Vasco
  { nome: 'NetVasco',              url: 'https://www.netvasco.com.br/feed/' },
  // Botafogo
  { nome: 'Fogão Net',             url: 'https://www.fogaonet.com.br/feed/' },
  // Grêmio
  { nome: 'Imortal Tricolor',      url: 'https://imortaltricolor.com/feed/' },
  // Internacional
  { nome: 'ColoradoMania',         url: 'https://coloradomania.com.br/feed/' },
  // Atlético Mineiro
  { nome: 'Itatiaia Galo',         url: 'https://www.itatiaia.com.br/rss/galo' },
  // Independentes/Agregadores
  { nome: 'Trivela',               url: 'https://trivela.com.br/feed/' },
  { nome: 'Torcedores.com',        url: 'https://www.torcedores.com/feed' },
  { nome: '90min Brasil',          url: 'https://www.90min.com/pt-BR/rss' },
  { nome: 'OneFootball BR',        url: 'https://onefootball.com/pt-br/feed' },
];

async function testar() {
  console.log(`🔍 Testando ${fontes.length} feeds RSS...\n`);

  const ok = [];
  const falhou = [];

  for (const fonte of fontes) {
    try {
      const feed = await parser.parseURL(fonte.url);
      const item = feed.items[0];
      ok.push(fonte.nome);
      console.log(`✅ ${fonte.nome}`);
      console.log(`   📰 ${item?.title?.slice(0, 70) || 'N/A'}`);
      console.log(`   📦 ${feed.items.length} itens\n`);
    } catch (err) {
      falhou.push({ nome: fonte.nome, erro: err.message });
      console.log(`❌ ${fonte.nome} — ${err.message}\n`);
    }
  }

  console.log('═══════════════════════════════════════');
  console.log(`✅ Funcionando (${ok.length}): ${ok.join(', ')}`);
  console.log(`❌ Com erro   (${falhou.length}): ${falhou.map(f => f.nome).join(', ')}`);
}

testar();
