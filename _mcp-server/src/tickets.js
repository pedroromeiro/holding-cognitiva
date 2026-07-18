// ==================== TICKETS ====================
// Sistema unificado de tickets (vendas + midia)

const path = require('path');
const { VAULT_ROOT, hoje, agora, writeMarkdownFile, listMarkdownFiles, readFile, parseFrontmatter } = require('./utils');

const TICKETS_PATH = path.join(VAULT_ROOT, '03_FACTORY_AGENTES', '_Tickets');

function criarTicket({ tipo, agente, titulo, produto, status, prioridade, dados = {} }) {
  const data = hoje();
  const safeTitle = (titulo || 'ticket').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 50);
  const fileName = `${tipo}_${safeTitle}_${data}.md`;
  const filePath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  let yaml = `---
tipo: ${tipo}
agente: ${agente}
status: ${status || 'pendente'}
data: ${data}
hora: ${agora()}
produto: ${produto || 'geral'}
prioridade: ${prioridade || 'media'}
`;
  for (const [key, value] of Object.entries(dados)) {
    if (typeof value === 'string') yaml += `${key}: ${value}\n`;
    else if (typeof value === 'number' || typeof value === 'boolean') yaml += `${key}: ${value}\n`;
  }
  yaml += `---\n\n# ${tipo}: ${titulo}\n\n`;

  let body = '';
  for (const [key, value] of Object.entries(dados)) {
    if (typeof value === 'string' && value.length > 100) {
      body += `## ${key}\n${value}\n\n`;
    }
  }

  writeMarkdownFile(filePath, yaml + body);
  return { status: 'ticket_criado', ticket: filePath, tipo, agente };
}

function listarTickets() {
  return listMarkdownFiles(TICKETS_PATH);
}

function listarTicketsPendentes() {
  const tickets = listarTickets();
  const pending = [];
  for (const t of tickets) {
    const content = readFile(path.join(TICKETS_PATH, t));
    const { data } = parseFrontmatter(content);
    if (data.status && data.status !== 'concluido' && data.status !== 'finalizado') {
      pending.push({ arquivo: t, ...data });
    }
  }
  return pending;
}

function lerTicket(fileName) {
  const filePath = path.join(TICKETS_PATH, fileName);
  return readFile(filePath);
}

module.exports = {
  TICKETS_PATH,
  criarTicket,
  listarTickets,
  listarTicketsPendentes,
  lerTicket,
};
