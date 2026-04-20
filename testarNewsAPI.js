const axios = require('axios');

const API_KEY = 'f4e8b4fc8e2444ea91461d79b508ecc5';
const BASE = 'https://newsapi.org/v2';

async function testar() {
  console.log('🔍 Testando NewsAPI...\n');

  // Teste 1: futebol em português
  try {
    const r1 = await axios.get(`${BASE}/everything`, {
      params: {
        q: 'futebol OR transferência OR "mercado da bola"',
        language: 'pt',
        sortBy: 'publishedAt',
        pageSize: 5,
        apiKey: API_KEY,
      },
    });
    console.log(`✅ /everything (pt) — ${r1.data.totalResults} resultados totais`);
    r1.data.articles.forEach((a, i) => {
      console.log(`\n  [${i + 1}] ${a.title}`);
      console.log(`       Fonte:   ${a.source?.name}`);
      console.log(`       Imagem:  ${a.urlToImage || 'sem imagem'}`);
      console.log(`       Descrição: ${(a.description || '').slice(0, 80)}`);
      console.log(`       Link:    ${a.url}`);
    });
  } catch (err) {
    console.log(`❌ /everything (pt): ${err.response?.data?.message || err.message}`);
  }

  console.log('\n' + '═'.repeat(60) + '\n');

  // Teste 2: top headlines esportes Brasil
  try {
    const r2 = await axios.get(`${BASE}/top-headlines`, {
      params: {
        category: 'sports',
        country: 'br',
        pageSize: 5,
        apiKey: API_KEY,
      },
    });
    console.log(`✅ /top-headlines (sports BR) — ${r2.data.totalResults} resultados`);
    r2.data.articles.forEach((a, i) => {
      console.log(`\n  [${i + 1}] ${a.title}`);
      console.log(`       Fonte:  ${a.source?.name}`);
      console.log(`       Imagem: ${a.urlToImage || 'sem imagem'}`);
    });
  } catch (err) {
    console.log(`❌ /top-headlines (sports BR): ${err.response?.data?.message || err.message}`);
  }

  console.log('\n' + '═'.repeat(60) + '\n');

  // Teste 3: busca por times brasileiros
  try {
    const r3 = await axios.get(`${BASE}/everything`, {
      params: {
        q: 'Flamengo OR Corinthians OR Palmeiras OR "São Paulo" OR Fluminense OR Vasco OR Botafogo OR Grêmio OR Internacional OR "Atlético Mineiro"',
        language: 'pt',
        sortBy: 'publishedAt',
        pageSize: 5,
        apiKey: API_KEY,
      },
    });
    console.log(`✅ /everything (times BR) — ${r3.data.totalResults} resultados totais`);
    r3.data.articles.forEach((a, i) => {
      console.log(`\n  [${i + 1}] ${a.title}`);
      console.log(`       Fonte:  ${a.source?.name}`);
      console.log(`       Imagem: ${a.urlToImage || 'sem imagem'}`);
    });
  } catch (err) {
    console.log(`❌ /everything (times BR): ${err.response?.data?.message || err.message}`);
  }
}

testar();
