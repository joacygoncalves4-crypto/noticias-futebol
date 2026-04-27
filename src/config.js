require('dotenv').config();

// Valida variáveis de ambiente obrigatórias no boot
const requiredEnvVars = [
  'EVOLUTION_API_URL',
  'EVOLUTION_API_KEY',
  'EVOLUTION_INSTANCE',
  'GRUPO_ID',
];

const missingVars = requiredEnvVars.filter((v) => !process.env[v]);
if (missingVars.length > 0) {
  console.error('❌ Variáveis de ambiente faltando no .env:');
  missingVars.forEach((v) => console.error(`   - ${v}`));
  console.error('📄 Copie o .env.example para .env e preencha os valores.');
  process.exit(1);
}

const config = {
  evolution: {
    url: process.env.EVOLUTION_API_URL,
    apiKey: process.env.EVOLUTION_API_KEY,
    instance: process.env.EVOLUTION_INSTANCE,
    grupoId: process.env.GRUPO_ID,
  },

  // NewsAPI — opcional mas recomendado (imagens de alta qualidade)
  newsApi: {
    key: process.env.NEWS_API_KEY || null,
    // Chama a NewsAPI a cada N ciclos para não estourar o plano grátis (100 req/dia)
    // Padrão 2 = a cada 30 min = ~48 req/dia (bem abaixo do limite)
    intervaloCiclos: parseInt(process.env.NEWS_API_INTERVALO_CICLOS || '2', 10),
  },

  // Modo teste: loga as mensagens no console sem enviar para o WhatsApp
  modoTeste: process.env.MODO_TESTE === 'true',

  // Intervalo do cron em minutos (padrão: 15)
  intervaloMinutos: parseInt(process.env.INTERVALO_MINUTOS || '15', 10),

  // Máximo de notícias enviadas por ciclo (padrão: 5)
  maxNoticiasPorCiclo: parseInt(process.env.MAX_NOTICIAS_POR_CICLO || '5', 10),

  // Delay em ms entre cada mensagem enviada (evita flood/ban)
  delayEntreMensagens: parseInt(process.env.DELAY_MENSAGENS_MS || '3000', 10),

  // Máximo de links guardados no histórico
  maxHistorico: 500,

  // Idade máxima de uma notícia em horas (padrão: 48h)
  // Notícias mais antigas que isso são ignoradas mesmo que não tenham sido enviadas
  maxIdadeHoras: parseInt(process.env.MAX_IDADE_HORAS || '48', 10),

  // Fontes RSS — adicione ou remova entradas aqui
  fontes: [
    // === IMPRENSA ESPORTIVA ===
    {
      nome: 'ESPN Brasil',
      url: 'https://www.espn.com.br/espn/rss/noticias',
    },
    {
      nome: 'Metrópoles Futebol',
      url: 'https://www.metropoles.com/esportes/futebol/feed',
    },
    {
      nome: 'Gazeta Esportiva',
      url: 'https://www.gazetaesportiva.com/futebol/feed/',
    },
    {
      nome: 'Gazeta Mercado da Bola',
      url: 'https://www.gazetaesportiva.com/tag/mercado-da-bola/feed/',
    },
    {
      nome: 'Torcedores.com',
      url: 'https://www.torcedores.com/feed',
    },
    {
      nome: 'IG Esporte',
      url: 'https://esporte.ig.com.br/rss.xml',
    },
    {
      nome: 'Folha de S.Paulo Esporte',
      url: 'https://feeds.folha.uol.com.br/esporte/rss091.xml',
    },
    {
      nome: 'Transfermarkt BR',
      url: 'https://www.transfermarkt.com.br/rss/news',
    },
    {
      nome: 'Futebol Mais',
      url: 'https://www.futebolmais.com.br/feed/',
    },
    // === SITES DE TORCEDORES ===
    {
      nome: 'Palmeiras Online',
      url: 'https://palmeirasonline.com.br/feed/',
    },
    {
      nome: 'Verdazzo (Palmeiras)',
      url: 'https://verdazzo.com.br/feed/',
    },
    {
      nome: 'Netflu (Fluminense)',
      url: 'https://www.netflu.com.br/feed/',
    },
  ],
};

module.exports = config;
