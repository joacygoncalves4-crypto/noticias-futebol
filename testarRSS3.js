const RSSParser = require('rss-parser');

const parser = new RSSParser({
  timeout: 10000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BotFutebol/1.0)' },
});

const fontes = [
  // Portais grandes
  { nome: 'Superesportes',          url: 'https://www.superesportes.com.br/feed/' },
  { nome: 'Terra Esporte',          url: 'https://www.terra.com.br/esportes/feed/' },
  { nome: 'Terra Futebol',          url: 'https://www.terra.com.br/esportes/futebol/feed/' },
  { nome: 'Estadão Esporte',        url: 'https://www.estadao.com.br/esportes/feed/' },
  { nome: 'Folha Esporte',          url: 'https://feeds.folha.uol.com.br/esporte/rss091.xml' },
  { nome: 'O Globo Esporte',        url: 'https://oglobo.globo.com/esportes/rss.xml' },
  { nome: 'Veja Esporte',           url: 'https://veja.abril.com.br/esportes/feed/' },
  { nome: 'R7 Esportes',            url: 'https://noticias.r7.com/esportes/feed.xml' },
  { nome: 'IG Esporte',             url: 'https://esporte.ig.com.br/feed/' },
  // Sites de futebol independentes
  { nome: 'Planeta do Futebol',     url: 'https://www.planetadofutebol.com/feed/' },
  { nome: 'Futebol Interior',       url: 'https://www.futebolinterior.com.br/feed/' },
  { nome: 'Futebol Mais',           url: 'https://www.futebolmais.com.br/feed/' },
  { nome: 'Futebol Channels',       url: 'https://www.futebolchannels.com.br/feed/' },
  // Sites de torcedores
  { nome: 'Sangue Azul (Cruzeiro)', url: 'https://www.sangueazul.com.br/feed/' },
  { nome: 'Meu Galo (Atletico-MG)', url: 'https://meugalo.com.br/feed/' },
  { nome: 'Urubu Interativo (Fla)', url: 'https://urubuinterativo.com/feed/' },
  { nome: 'Só Corinthians',         url: 'https://www.socorinthians.com.br/feed/' },
  { nome: 'Resenha Gremista',       url: 'https://www.resenhagremista.com.br/feed/' },
  { nome: 'Alvinegro FC (Bota)',     url: 'https://alvinegro.fc.br/feed/' },
  { nome: 'Ferrovia News (Avaí)',    url: 'https://www.ferrovianews.com.br/feed/' },
  // Reddit
  { nome: 'Reddit r/futebol',       url: 'https://www.reddit.com/r/futebol.rss' },
  { nome: 'Reddit r/brasileirao',   url: 'https://www.reddit.com/r/brasileirao.rss' },
  // Internacionais com cobertura BR
  { nome: 'Transfermarkt BR',       url: 'https://www.transfermarkt.com.br/rss/news' },
  { nome: 'Sofascore Blog',         url: 'https://www.sofascore.com/news/feed/' },
];

async function testar() {
  console.log(`🔍 Testando ${fontes.length} feeds RSS...\n`);

  const ok = [];
  const falhou = [];

  for (const fonte of fontes) {
    try {
      const feed = await parser.parseURL(fonte.url);
      const item = feed.items[0];
      ok.push({ nome: fonte.nome, url: fonte.url, itens: feed.items.length });
      console.log(`✅ ${fonte.nome}`);
      console.log(`   📰 ${(item?.title || 'sem título').slice(0, 70)}`);
      console.log(`   📦 ${feed.items.length} itens | 🔗 ${fonte.url}\n`);
    } catch (err) {
      falhou.push({ nome: fonte.nome, erro: err.message });
      console.log(`❌ ${fonte.nome} — ${err.message}\n`);
    }
  }

  console.log('═══════════════════════════════════════');
  console.log(`\n✅ FUNCIONANDO (${ok.length}):`);
  ok.forEach(f => console.log(`   • ${f.nome} (${f.itens} itens) → ${f.url}`));
  console.log(`\n❌ COM ERRO (${falhou.length}):`);
  falhou.forEach(f => console.log(`   • ${f.nome}: ${f.erro}`));
}

testar();
