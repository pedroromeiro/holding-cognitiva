// ==================== REPORTS ====================
// Sistema unificado de reports (vendas + midia)

const path = require('path');
const { VAULT_ROOT, hoje, agora, writeMarkdownFile, listMarkdownFiles, readFile, parseFrontmatter } = require('./utils');

const REPORTS_PATH = path.join(VAULT_ROOT, '03_FACTORY_AGENTES', '_Reports');

function criarReport({ tipo, agente, titulo, produto, status, dados = {} }) {
  const data = hoje();
  const safeTitle = (titulo || 'report').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 50);
  const fileName = `Report_${safeTitle}_${data}.md`;
  const filePath = path.join('03_FACTORY_AGENTES', '_Reports', fileName);

  let yaml = `---
tipo: ${tipo}
agente: ${agente}
status: ${status || 'gerado'}
data: ${data}
hora: ${agora()}
produto: ${produto || 'geral'}
`;
  for (const [key, value] of Object.entries(dados)) {
    if (typeof value === 'string') yaml += `${key}: ${value}\n`;
    else if (typeof value === 'number' || typeof value === 'boolean') yaml += `${key}: ${value}\n`;
  }
  yaml += `---\n\n# Report: ${titulo}\n\n`;

  let body = '';
  for (const [key, value] of Object.entries(dados)) {
    if (typeof value === 'string' && value.length > 50) {
      body += `## ${key}\n${value}\n\n`;
    }
  }

  writeMarkdownFile(filePath, yaml + body);
  return { status: 'report_criado', report: filePath, tipo, agente };
}

function listarReports() {
  return listMarkdownFiles(REPORTS_PATH);
}

function lerReport(fileName) {
  const filePath = path.join(REPORTS_PATH, fileName);
  return readFile(filePath);
}

module.exports = {
  REPORTS_PATH,
  criarReport,
  listarReports,
  lerReport,
};
