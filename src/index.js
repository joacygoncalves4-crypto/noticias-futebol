require('dotenv').config();
const cron = require('node-cron');
const config = require('./config');
const { lerTodasFontes } = require('./rssReader');
const { buscarNoticiasComFallback } = require('./newsApiReader');
const { classificar } = require('./classifier');
const { foiEnviada, marcarComoEnviada, marcarLoteComoVistas, estaVazio } = require('./storage');
const { enviarNoticia } = require('./whatsappSender');
const { isRelevante, isRecente } = require('./filter');

// Controle de ciclos para limitar chamadas à NewsAPI (plano grátis: 100 req/dia)
let numeroCiclo = 0;
const NEWS_API_A_CADA_CICLOS = config.newsApi.intervaloCiclos; // padrão: 2 = a cada 30 min

/**
 * Decide se deve chamar a NewsAPI neste ciclo.
 * Chama no primeiro ciclo e depois a cada N ciclos.
 */
function deveUsarNewsApi() {
  return config.newsApi.key && (numeroCiclo === 0 || numeroCiclo % NEWS_API_A_CADA_CICLOS === 0);
}

/**
 * Ordena as notícias priorizando as que têm imagem.
 * Dentro de cada grupo (com/sem imagem), mantém a ordem original (mais recentes primeiro).
 */
function ordenarPorImagem(noticias) {
  const comImagem = noticias.filter((n) => n.imagem);
  const semImagem = noticias.filter((n) => !n.imagem);
  return [...comImagem, ...semImagem];
}

/**
 * Executa um ciclo completo: busca notícias → filtra novas → envia.
 */
async function executarCiclo() {
  const agora = new Date().toLocaleTimeString('pt-BR');
  const usarApi = deveUsarNewsApi();
  console.log(`\n⏰ [${agora}] Ciclo #${numeroCiclo + 1} iniciando... ${usarApi ? '📰 (com NewsAPI)' : '📡 (só RSS)'}`);

  try {
    // Busca RSS sempre; NewsAPI só quando for o ciclo certo
    const [{ noticias: noticiasRss, fontesComErro }, noticiasApi] = await Promise.all([
      lerTodasFontes(),
      usarApi ? buscarNoticiasComFallback() : Promise.resolve([]),
    ]);

    // Remove duplicatas entre RSS e API
    const linksRss = new Set(noticiasRss.map((n) => n.link));
    const noticiasApiUnicas = noticiasApi.filter((n) => !linksRss.has(n.link));

    // Junta e prioriza notícias COM imagem no topo
    const todasOrdenadas = ordenarPorImagem([...noticiasRss, ...noticiasApiUnicas]);

    console.log(
      `📡 RSS: ${noticiasRss.length}` +
      (fontesComErro > 0 ? ` (${fontesComErro} com erro)` : '') +
      (usarApi ? ` | NewsAPI: ${noticiasApiUnicas.length} únicas` : '') +
      ` | Total: ${todasOrdenadas.length}` +
      ` | 🖼️  ${todasOrdenadas.filter((n) => n.imagem).length} com imagem`
    );

    // Aplica filtros de relevância e data
    const semFutebol = todasOrdenadas.filter((n) => !isRelevante(n));
    const antigas = todasOrdenadas.filter((n) => isRelevante(n) && !isRecente(n, config.maxIdadeHoras));
    const todasFiltradas = todasOrdenadas.filter((n) => isRelevante(n) && isRecente(n, config.maxIdadeHoras));

    if (semFutebol.length > 0 || antigas.length > 0) {
      console.log(
        `🗑️  Filtradas: ${semFutebol.length} sem futebol` +
        (antigas.length > 0 ? ` | ${antigas.length} antigas (>${config.maxIdadeHoras}h)` : '') +
        ` → ${todasFiltradas.length} válidas`
      );
    }

    // Primeiro boot: marca tudo como visto sem enviar
    if (estaVazio()) {
      const links = todasFiltradas.map((n) => n.link).filter(Boolean);
      const marcados = marcarLoteComoVistas(links);
      console.log(
        `🆕 Primeiro boot! ${marcados} notícias marcadas sem envio.\n` +
        `   Próximo ciclo enviará apenas notícias NOVAS.`
      );
      numeroCiclo++;
      return;
    }

    // Filtra apenas as ainda não enviadas (já filtradas por relevância e data)
    const novas = todasFiltradas.filter((n) => n.link && !foiEnviada(n.link));
    console.log(`🔍 ${novas.length} novas (${novas.filter((n) => n.imagem).length} com imagem)`);

    if (novas.length === 0) {
      console.log('✅ Nenhuma notícia nova. Aguardando próximo ciclo.');
      numeroCiclo++;
      return;
    }

    // Modo teste: limita a 1 envio por ciclo para não spammar durante testes
    const limite = config.modoTeste ? 1 : config.maxNoticiasPorCiclo;
    const paraEnviar = novas.slice(0, limite);

    if (config.modoTeste) {
      console.log(`🧪 MODO TESTE ativo — enviando apenas 1 notícia por ciclo`);
    } else if (novas.length > limite) {
      console.log(`⚡ Limite de ${limite}/ciclo. ${novas.length - limite} ficam para o próximo.`);
    }

    let enviadas = 0;
    for (const noticia of paraEnviar) {
      const categoria = classificar(noticia.titulo, noticia.descricao);
      const temImagem = !!noticia.imagem;

      if (config.modoTeste) {
        // No modo teste, só loga a mensagem formatada sem enviar de verdade
        console.log(`\n📋 [SIMULAÇÃO] Mensagem que seria enviada:`);
        console.log(`   Categoria: ${categoria.emoji} ${categoria.label}`);
        console.log(`   Título: ${noticia.titulo}`);
        console.log(`   Fonte: ${noticia.fonte}`);
        console.log(`   Imagem: ${temImagem ? '✅ ' + noticia.imagem : '❌ sem imagem'}`);
        console.log(`   Link: ${noticia.link}`);
        marcarComoEnviada(noticia.link);
        enviadas++;
      } else {
        const sucesso = await enviarNoticia(noticia, categoria);
        if (sucesso) {
          marcarComoEnviada(noticia.link);
          enviadas++;
          console.log(`✉️  [${temImagem ? '🖼️ ' : '📝'}] ${categoria.emoji} ${noticia.titulo.slice(0, 55)}...`);
        }
      }
    }

    console.log(`✅ Ciclo #${numeroCiclo + 1} concluído: ${enviadas}/${paraEnviar.length} enviadas.`);
  } catch (err) {
    console.error(`💥 Erro no ciclo: ${err.message}`);
  }

  numeroCiclo++;
}

// Inicializa e agenda o bot
(async () => {
  console.log('🤖 Bot de Notícias de Futebol iniciando...');
  console.log(`⚙️  Intervalo: ${config.intervaloMinutos} min | Máx/ciclo: ${config.maxNoticiasPorCiclo}`);
  console.log(`📰 NewsAPI: a cada ${NEWS_API_A_CADA_CICLOS} ciclos (~${NEWS_API_A_CADA_CICLOS * config.intervaloMinutos} min) → ~${Math.floor(1440 / (NEWS_API_A_CADA_CICLOS * config.intervaloMinutos))} req/dia`);
  if (config.modoTeste) console.log(`🧪 MODO TESTE ativo — nenhuma mensagem real será enviada`);
  console.log(`🎯 Grupo: ${config.evolution.grupoId}\n`);

  await executarCiclo();

  const expressaoCron = `*/${config.intervaloMinutos} * * * *`;
  cron.schedule(expressaoCron, executarCiclo);
  console.log(`\n🕐 Cron: "${expressaoCron}" — bot rodando.`);
})();
