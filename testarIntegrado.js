// Teste integrado: RSS + NewsAPI + Classificador
require('dotenv').config();
process.env.NEWS_API_KEY = 'f4e8b4fc8e2444ea91461d79b508ecc5';

// Simula as vars obrigatórias pra não travar no config
process.env.EVOLUTION_API_URL  = process.env.EVOLUTION_API_URL  || 'http://placeholder';
process.env.EVOLUTION_API_KEY  = process.env.EVOLUTION_API_KEY  || 'placeholder';
process.env.EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'placeholder';
process.env.GRUPO_ID           = process.env.GRUPO_ID           || 'placeholder@g.us';

const { lerTodasFontes } = require('./src/rssReader');
const { buscarNoticiasComFallback } = require('./src/newsApiReader');
const { classificar } = require('./src/classifier');

async function testar() {
  console.log('🚀 Teste integrado RSS + NewsAPI\n');

  const [{ noticias: rss, fontesComErro }, api] = await Promise.all([
    lerTodasFontes(),
    buscarNoticiasComFallback(),
  ]);

  const linksRss = new Set(rss.map((n) => n.link));
  const apiUnicas = api.filter((n) => !linksRss.has(n.link));
  const todas = [...rss, ...apiUnicas];

  console.log(`📡 RSS: ${rss.length} notícias (${fontesComErro} fontes com erro)`);
  console.log(`📰 NewsAPI: ${api.length} notícias (${apiUnicas.length} únicas após dedup)`);
  console.log(`📦 Total combinado: ${todas.length} notícias\n`);

  // Contagem por categoria
  const categorias = {};
  const comImagem = todas.filter((n) => n.imagem).length;

  todas.forEach((n) => {
    const cat = classificar(n.titulo, n.descricao);
    categorias[cat.label] = (categorias[cat.label] || 0) + 1;
  });

  console.log('📊 Distribuição por categoria:');
  Object.entries(categorias)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, qtd]) => console.log(`   ${cat}: ${qtd}`));

  console.log(`\n🖼️  Com imagem: ${comImagem}/${todas.length} (${Math.round(comImagem/todas.length*100)}%)`);

  console.log('\n🔍 Amostra das 5 primeiras (com imagem prioritizadas):');
  const amostra = [...todas].sort((a, b) => (b.imagem ? 1 : 0) - (a.imagem ? 1 : 0)).slice(0, 5);
  amostra.forEach((n, i) => {
    const cat = classificar(n.titulo, n.descricao);
    console.log(`\n[${i+1}] ${cat.emoji} ${cat.label}`);
    console.log(`    Título:  ${n.titulo.slice(0, 70)}`);
    console.log(`    Fonte:   ${n.fonte}`);
    console.log(`    Imagem:  ${n.imagem ? '✅ ' + n.imagem.slice(0, 60) + '...' : '❌ sem imagem'}`);
  });
}

testar().catch(console.error);
