const fs = require('fs');
const path = require('path');
const config = require('./config');

const DATA_DIR = path.join(__dirname, '..', 'data');
const ARQUIVO = path.join(DATA_DIR, 'enviadas.json');

// Garante que a pasta data/ e o arquivo existem
function garantirArquivo() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ARQUIVO)) {
    fs.writeFileSync(ARQUIVO, JSON.stringify([]), 'utf-8');
  }
}

function carregar() {
  garantirArquivo();
  try {
    const conteudo = fs.readFileSync(ARQUIVO, 'utf-8');
    return JSON.parse(conteudo);
  } catch {
    return [];
  }
}

function salvar(links) {
  garantirArquivo();
  // Mantém apenas os últimos N links para não inflar o arquivo
  const recentes = links.slice(-config.maxHistorico);
  fs.writeFileSync(ARQUIVO, JSON.stringify(recentes, null, 2), 'utf-8');
}

function foiEnviada(link) {
  const enviadas = carregar();
  return enviadas.includes(link);
}

function marcarComoEnviada(link) {
  const enviadas = carregar();
  if (!enviadas.includes(link)) {
    enviadas.push(link);
    salvar(enviadas);
  }
}

/**
 * Marca vários links de uma vez sem enviar (usado no primeiro boot
 * para evitar flood de notícias antigas).
 */
function marcarLoteComoVistas(links) {
  const enviadas = carregar();
  const novas = links.filter((l) => !enviadas.includes(l));
  salvar([...enviadas, ...novas]);
  return novas.length;
}

function estaVazio() {
  const enviadas = carregar();
  return enviadas.length === 0;
}

module.exports = {
  foiEnviada,
  marcarComoEnviada,
  marcarLoteComoVistas,
  estaVazio,
};
