// Script de simulação: busca notícias reais e mostra como ficarão no WhatsApp
// Não envia nada, não grava histórico — apenas preview das mensagens formatadas
require('dotenv').config();
process.env.EVOLUTION_API_URL  = process.env.EVOLUTION_API_URL  || 'http://placeholder';
process.env.EVOLUTION_API_KEY  = process.env.EVOLUTION_API_KEY  || 'placeholder';
process.env.EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'placeholder';
process.env.GRUPO_ID           = process.env.GRUPO_ID           || 'placeholder@g.us';

const { lerTodasFontes } = require('./src/rssReader');
const { buscarNoticiasComFallback } = require('./src/newsApiReader');
const { classificar } = require('./src/classifier');

function formatarMensagem(noticia, categoria) {
  const { titulo, descricao, link, fonte } = noticia;
  const { emoji, label } = categoria;

  if (label === 'URGENTE') {
    return `🚨🚨🚨 *URGENTE* 🚨🚨🚨\n\n*${titulo}*\n\n${descricao}\n\n🔗 ${link}\n\n_Fonte: ${fonte}_`;
  }
  if (label === 'GERAL') {
    return `${emoji} *${fonte}*\n\n*${titulo}*\n\n${descricao}\n\n🔗 ${link}`;
  }
  return `${emoji} *${label}* ${emoji}\n\n*${titulo}*\n\n${descricao}\n\n🔗 ${link}\n\n_Fonte: ${fonte}_`;
}

async function simular() {
  const QTD = parseInt(process.argv[2] || '3', 10);
  console.log(`\n🧪 Simulando envio de ${QTD} notícia(s) (com imagem prioritizada)\n`);

  const [{ noticias: rss }, api] = await Promise.all([
    lerTodasFontes(),
    buscarNoticiasComFallback(),
  ]);

  const linksRss = new Set(rss.map((n) => n.link));
  const apiUnicas = api.filter((n) => !linksRss.has(n.link));
  const todas = [...rss, ...apiUnicas];

  // Prioriza com imagem
  const comImagem = todas.filter((n) => n.imagem);
  const semImagem = todas.filter((n) => !n.imagem);
  const ordenadas = [...comImagem, ...semImagem];

  const amostra = ordenadas.slice(0, QTD);

  amostra.forEach((n, i) => {
    const cat = classificar(n.titulo, n.descricao);
    const msg = formatarMensagem(n, cat);
    const sep = '═'.repeat(55);

    console.log(`${sep}`);
    console.log(`📨 MENSAGEM ${i + 1}/${QTD} — ${n.imagem ? '🖼️  COM IMAGEM' : '📝 SEM IMAGEM'}`);
    console.log(`${sep}`);
    if (n.imagem) {
      console.log(`🖼️  URL da imagem: ${n.imagem}`);
      console.log(`📝 Legenda / texto:`);
    }
    console.log(msg);
    console.log('');
  });

  const comImg = amostra.filter((n) => n.imagem).length;
  console.log(`\n📊 Resumo: ${comImg}/${QTD} terão imagem | Total disponível: ${todas.length} (${comImagem.length} com imagem)`);
}

simular().catch(console.error);
