const axios = require('axios');
const config = require('./config');

const { url, apiKey, instance, grupoId } = config.evolution;

const headers = { apikey: apiKey };

/** Aguarda N milissegundos */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Envia mensagem de texto para o grupo.
 */
async function enviarTexto(mensagem) {
  const endpoint = `${url}/message/sendText/${instance}`;
  const body = { number: grupoId, text: mensagem };

  const response = await axios.post(endpoint, body, { headers });
  return response.data;
}

/**
 * Envia imagem com legenda para o grupo.
 */
async function enviarImagem(urlImagem, legenda) {
  const endpoint = `${url}/message/sendMedia/${instance}`;
  const body = {
    number: grupoId,
    mediatype: 'image',
    media: urlImagem,
    caption: legenda,
  };

  const response = await axios.post(endpoint, body, { headers });
  return response.data;
}

/**
 * Formata e envia uma notícia classificada.
 * Usa imagem se disponível, texto caso contrário.
 * Retorna true em caso de sucesso.
 */
async function enviarNoticia(noticia, categoria) {
  const { titulo, descricao, link, imagem, fonte } = noticia;
  const { emoji, label } = categoria;

  let mensagem;

  if (label === 'GERAL') {
    mensagem = `${emoji} *${fonte}*\n\n*${titulo}*\n\n${descricao}\n\n🔗 ${link}`;
  } else {
    mensagem = `${emoji} *${label}* ${emoji}\n\n*${titulo}*\n\n${descricao}\n\n🔗 ${link}\n\n_Fonte: ${fonte}_`;
  }

  // URGENTE ganha destaque extra
  if (label === 'URGENTE') {
    mensagem = `🚨🚨🚨 *URGENTE* 🚨🚨🚨\n\n*${titulo}*\n\n${descricao}\n\n🔗 ${link}\n\n_Fonte: ${fonte}_`;
  }

  try {
    if (imagem) {
      await enviarImagem(imagem, mensagem);
    } else {
      await enviarTexto(mensagem);
    }

    // Delay anti-flood entre mensagens
    await sleep(config.delayEntreMensagens);
    return true;
  } catch (err) {
    const status = err.response?.status;
    const detalhe = err.response?.data ? JSON.stringify(err.response.data) : err.message;
    console.error(`❌ Falha ao enviar notícia [HTTP ${status || 'N/A'}]: ${detalhe}`);
    console.error(`   Título: ${titulo}`);
    return false;
  }
}

module.exports = { enviarNoticia };
