// ==================== VAULT ====================
// Operacoes de leitura/escrita no Obsidian Vault

const path = require('path');
const { VAULT_ROOT, readFile, writeFile, parseFrontmatter, listMarkdownFiles } = require('./utils');

const AGENTES_PATH = path.join(VAULT_ROOT, '03_FACTORY_AGENTES');
const PRODUTOS_PATH = path.join(VAULT_ROOT, '02_PORTFOLIO_PRODUTOS');
const DATALAKE_PATH = path.join(VAULT_ROOT, '05_DATALAKE');
const TREASURY_PATH = path.join(VAULT_ROOT, '04_TREASURY_INTELECTUAL');
const BOARD_PATH = path.join(VAULT_ROOT, '00_BOARD');
const HOLD_PATH = path.join(VAULT_ROOT, '01_HOLD_OPERACIONAL');

function listarAgentes() {
  const dirs = ['01_Agentes_Vendas', '02_Agentes_Operacoes', '03_Agentes_Dados', '04_Agentes_Conteudo', '05_Agentes_Executivos', '06_Agentes_Midia_Copy'];
  const agentes = [];
  for (const d of dirs) {
    const full = path.join(AGENTES_PATH, d);
    if (!require('fs').existsSync(full)) continue;
    for (const f of require('fs').readdirSync(full).filter(f => f.endsWith('.md'))) {
      const content = readFile(path.join(full, f));
      const { data } = parseFrontmatter(content);
      agentes.push({ nome: f.replace('.md', ''), diretorio: d, tipo: data.tipo || 'desconhecido', cargo: data.cargo || 'nao_definido' });
    }
  }
  return agentes;
}

function listarProdutos() {
  return listMarkdownFiles(PRODUTOS_PATH);
}

function listarNotas(dirPath) {
  return listMarkdownFiles(dirPath);
}

function lerNota(filePath) {
  return readFile(filePath);
}

function criarNota(filePath, content) {
  return writeFile(filePath, content);
}

function listarArquivosRecursivo(dirPath) {
  const fullPath = path.isAbsolute(dirPath) ? dirPath : path.join(VAULT_ROOT, dirPath);
  const allFiles = [];
  function walk(dir) {
    if (!require('fs').existsSync(dir)) return;
    for (const entry of require('fs').readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.md')) allFiles.push(full);
    }
  }
  walk(fullPath);
  return allFiles;
}

module.exports = {
  AGENTES_PATH,
  PRODUTOS_PATH,
  DATALAKE_PATH,
  TREASURY_PATH,
  BOARD_PATH,
  HOLD_PATH,
  listarAgentes,
  listarProdutos,
  listarNotas,
  lerNota,
  criarNota,
  listarArquivosRecursivo,
};
