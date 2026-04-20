// Envia uma amostra real de cada categoria + fontes variadas pro grupo
require('dotenv').config();

const axios = require('axios');
const { lerTodasFontes } = require('./src/rssReader');
const { buscarNoticiasComFallback } = require('./src/newsApiReader');
const { classificar } = require('./src/classifier');

const base     = process.env.EVOLUTION_API_URL;
const key      = process.env.EVOLUTION_API_KEY;
const instance = encodeURIComponent(process.env.EVOLUTION_INSTANCE);
const grupo    = process.env.GRUPO_ID;
const headers  = { apikey: key };

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function formatarMensagem(noticia, categoria) {
  const { titulo, descricao, link, fonte } = noticia;
  const { emoji, label } = categoria;
  if (label === 'URGENTE')
    return `🚨🚨🚨 *URGENTE* 🚨🚨🚨\n\n*${titulo}*\n\n${descricao}\n\n🔗 ${link}\n\n_Fonte: ${fonte}_`;
  if (label === 'GERAL')
    return `${emoji} *${fonte}*\n\n*${titulo}*\n\n${descricao}\n\n🔗 ${link}`;
  return `${emoji} *${label}* ${emoji}\n\n*${titulo}*\n\n${descricao}\n\n🔗 ${link}\n\n_Fonte: ${fonte}_`;
}

async function enviar(noticia, categoria) {
  const texto = formatarMensagem(noticia, categoria);
  try {
    if (noticia.imagem) {
      await axios.post(`${base}/message/sendMedia/${instance}`,
        { number: grupo, mediatype: 'image', media: noticia.imagem, caption: texto },
        { headers });
    } else {
      await axios.post(`${base}/message/sendText/${instance}`,
        { number: grupo, text: texto },
        { headers });
    }
    return true;
  } catch (e) {
    console.error('Erro ao enviar:', e.response?.status, e.response?.data?.message || e.message);
    return false;
  }
}

async function main() {
  console.log('🔍 Buscando notícias...');
  const [{ noticias: rss }, api] = await Promise.all([
    lerTodasFontes(),
    buscarNoticiasComFallback(),
  ]);

  const linksRss = new Set(rss.map(n => n.link));
  const todas = [...rss, ...api.filter(n => !linksRss.has(n.link))];

  // Classifica todas
  const classificadas = todas
    .filter(n => n.titulo && n.link)
    .map(n => ({ ...n, categoria: classificar(n.titulo, n.descricao) }));

  // Pega 1 representante de cada categoria, priorizando com imagem
  const categorias = ['URGENTE', 'TRANSFERÊNCIA', 'POLÊMICA', 'MERCADO DA BOLA', 'GERAL'];
  const selecionadas = [];

  for (const cat of categorias) {
    const doCat = classificadas.filter(n => n.categoria.label === cat);
    const comImg = doCat.find(n => n.imagem);
    const semImg = doCat.find(n => !n.imagem);
    const escolhida = comImg || semImg;
    if (escolhida) selecionadas.push(escolhida);
  }

  // Também pega 2 de fontes variadas (para mostrar variação de fonte)
  const fontesUsadas = new Set(selecionadas.map(n => n.fonte));
  const extras = classificadas
    .filter(n => !fontesUsadas.has(n.fonte) && n.imagem)
    .slice(0, 2);
  selecionadas.push(...extras);

  console.log(`\n📨 Enviando ${selecionadas.length} mensagens de demonstração...\n`);

  // Aviso inicial no grupo
  await axios.post(`${base}/message/sendText/${instance}`, {
    number: grupo,
    text: `🧪 *DEMONSTRAÇÃO DO BOT*\n\nVeja abaixo ${selecionadas.length} exemplos reais de como as notícias chegam — uma de cada categoria + fontes variadas.\n\n_Isso é apenas um teste. O bot envia automaticamente a cada 15 min._`
  }, { headers });
  await sleep(3000);

  for (const n of selecionadas) {
    const { categoria } = n;
    console.log(`  ${categoria.emoji} [${categoria.label}] ${n.imagem ? '🖼️' : '📝'} ${n.fonte}`);
    console.log(`     ${n.titulo.slice(0, 65)}`);
    await enviar(n, categoria);
    await sleep(4000);
  }

  console.log('\n✅ Demonstração concluída! Verifique o grupo.');
}

main().catch(console.error);
