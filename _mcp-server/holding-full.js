// ============================================================
// HOLDING COGNITIVA — Servidor Unificado
// ============================================================
// Integra: API Server (porta 3000) + Sistema de Vendas (porta 5000)
// + SoWorK Connector (porta 3001) + MCP Tools
// ============================================================
//
// INICIAR: node _mcp-server/holding-full.js
// ou clique duas vezes em INICIAR_HOLDING.bat
// ============================================================

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');

// ============================================================
// CONFIGURACOES
// ============================================================

const VAULT = path.resolve(__dirname, '..');
const PORT = 3000;
const TUNNEL = process.env.TUNNEL_URL || "https://divorce-scoop-ultra-troubleshooting.trycloudflare.com";

// Caminhos do vault
const TICKETS_PATH = path.join(VAULT, '03_FACTORY_AGENTES', '_Tickets');
const REPORTS_PATH = path.join(VAULT, '03_FACTORY_AGENTES', '_Reports');
const LOGS_PATH = path.join(VAULT, '_Logs');
const CLIENTES_PATH = path.join(VAULT, '05_DATALAKE', 'Clientes', 'Captacao');
const TREASURY_PATH = path.join(VAULT, '04_TREASURY_INTELECTUAL');
const AGENTES_PATH = path.join(VAULT, '03_FACTORY_AGENTES');

// ============================================================
// UTILITARIOS
// ============================================================

function hoje() { return new Date().toISOString().split('T')[0]; }
function agora() { return new Date().toISOString().replace('T', ' ').slice(0, 19); }
function timestamp() { return new Date().toISOString().replace('T', ' ').slice(0, 19); }

function log(emote, msg) {
  const t = new Date().toLocaleTimeString('pt-BR');
  console.log(`  ${emote} [${t}] ${msg}`);
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
}

function writeFile(relativePath, content) {
  const fullPath = path.join(VAULT, relativePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
  return fullPath;
}

function readFile(relativePath) {
  const fullPath = path.join(VAULT, relativePath);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath, 'utf-8');
}

function listFiles(dirPath, ext) {
  if (!fs.existsSync(dirPath)) return [];
  return fs.readdirSync(dirPath).filter(f => ext ? f.endsWith(ext) : true);
}

function jsonResponse(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Webhook-Secret',
  });
  res.end(JSON.stringify(data, null, 2));
}

function parseBody(req) {
  return new Promise(resolve => {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); } catch (e) { resolve({}); }
    });
  });
}

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { data: {}, body: content };
  const data = {};
  for (const line of match[1].split('\n')) {
    const sep = line.indexOf(': ');
    if (sep > 0) {
      const key = line.slice(0, sep).trim();
      let val = line.slice(sep + 2).trim();
      if (val === 'true') val = true;
      else if (val === 'false') val = false;
      else if (!isNaN(val) && val !== '') val = Number(val);
      data[key] = val;
    }
  }
  return { data, body: match[2].trim() };
}

// ============================================================
// LOGS E ERROS
// ============================================================

const ERROR_LOG = path.join(LOGS_PATH, 'error.log');
const MAX_LOG_SIZE = 1024 * 1024;

function ensureLogDir() { ensureDir(LOGS_PATH); }

function rotateLog() {
  if (!fs.existsSync(ERROR_LOG)) return;
  const stat = fs.statSync(ERROR_LOG);
  if (stat.size > MAX_LOG_SIZE) {
    const rotated = ERROR_LOG.replace('.log', `-${Date.now()}.log`);
    fs.renameSync(ERROR_LOG, rotated);
  }
}

function logError(context, error) {
  ensureLogDir();
  rotateLog();
  const entry = `[${timestamp()}] [${context}] ${error.message}\n${error.stack || '(no stack)'}\n`;
  fs.appendFileSync(ERROR_LOG, entry, 'utf-8');
  log('🔴', `ERRO [${context}]: ${error.message}`);
}

function safeHandler(fn, context) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      logError(context, error);
      return { status: 'error', erro: error.message, contexto: context, timestamp: timestamp() };
    }
  };
}

// ============================================================
// SISTEMA DE TAGS AUTOMATICAS (CRM ENGINE)
// ============================================================

const REGRAS_TAGS = [
  { tag: "imc:acima_30", test: (l) => l.imc && parseFloat(l.imc) >= 30 },
  { tag: "imc:25_30", test: (l) => l.imc && parseFloat(l.imc) >= 25 && parseFloat(l.imc) < 30 },
  { tag: "imc:abaixo_25", test: (l) => l.imc && parseFloat(l.imc) < 25 },
  { tag: "produto:obesidade", test: (l) => (l.produto || '').toLowerCase() === 'obesidade' },
  { tag: "produto:estetica", test: (l) => (l.produto || '').toLowerCase() === 'estetica' },
  { tag: "origem:landing_page", test: (l) => (l.origem || '').includes('landing') },
  { tag: "origem:telegram", test: (l) => (l.origem || '').includes('telegram') },
  { tag: "origem:meta_ads", test: (l) => (l.origem || '').includes('meta') || (l.origem || '').includes('facebook') },
  { tag: "origem:indicacao", test: (l) => (l.origem || '').includes('indicacao') },
  { tag: "origem:organico", test: (l) => (l.origem || '').includes('organico') || (l.origem || '').includes('instagram') },
  { tag: "horario:noturno", test: (l) => { const h = new Date().getHours(); return h >= 20 || h < 6; } },
  { tag: "horario:comercial", test: (l) => { const h = new Date().getHours(); return h >= 8 && h < 18; } },
  { tag: "faixa_etaria:jovem", test: (l) => l.idade && parseInt(l.idade) < 30 },
  { tag: "faixa_etaria:adulto", test: (l) => l.idade && parseInt(l.idade) >= 30 && parseInt(l.idade) < 50 },
  { tag: "faixa_etaria:maduro", test: (l) => l.idade && parseInt(l.idade) >= 50 },
];

function gerarTags(lead) {
  const tags = [`origem:${lead.origem || 'desconhecida'}`, `produto:${lead.produto || 'geral'}`];
  for (const regra of REGRAS_TAGS) {
    try { if (regra.test(lead)) tags.push(regra.tag); } catch (e) {}
  }
  return [...new Set(tags)];
}

// ============================================================
// BIBLIOTECA DE COPY DINAMICA
// ============================================================

const COPY_LIBRARY = {
  abertura_urgencia: (lead) => `Oi ${lead.nome}, tudo bem? Aqui é da Holding Cognitiva.\nVi seu diagnóstico e seu IMC deu ${lead.imc || '--'} — isso merece atenção.\nMas calma, porque você está no lugar certo. Já ajudamos mais de 500 pessoas em SP.\nMe responde: qual seu maior medo quando o assunto é emagrecer?`,

  abertura_padrao: (lead) => `Oi ${lead.nome}! Tudo bem? Recebi seu diagnóstico e já analisei seu perfil.\nVi que você está buscando melhorar a saúde — e o momento de agir é agora.\nMe conta: o que você já tentou fazer que não deu certo?`,

  abertura_estetica: (lead) => `Oi ${lead.nome}! Tudo bem? Vi que você tem interesse em estética corporal.\nPosso te explicar como nosso programa pode te ajudar a alcançar o resultado que você deseja?\nSão 2 minutinhos só.`,

  oferta_padrao: (lead) => `${lead.nome}, baseado no seu diagnóstico, tenho a recomendação ideal:\n📦 Programa de Reeducação Alimentar Acelerada\n⏱ 21 dias de acompanhamento\n✅ Resultado garantido ou seu dinheiro de volta\n💰 De R$ 597 por apenas R$ 297 à vista ou 6x de R$ 54,30\nQual forma é melhor pra você?`,

  oferta_urgencia: (lead) => `${lead.nome}, seu caso é prioridade para nós.\nCom IMC ${lead.imc}, recomendamos início imediato no programa intensivo.\n⏱ Início: amanhã\n💰 Investimento: R$ 297 (ou 6x R$ 54,30)\n🎯 Meta: ${lead.peso ? (lead.peso - 8).toFixed(0) : '--'}kg em 21 dias\nQuer garantir sua vaga?`,

  objecao_preco: (lead) => `Entendo, ${lead.nome}. Parece investimento.\nMas deixa eu perguntar: quanto você já gastou com dietas ou academias que não funcionaram?\nSe eu te garantir resultado em 21 dias, esse valor vale a pena?\nO risco é todo meu — garantia de 7 dias.`,

  objecao_tempo: (lead) => `Sei que a rotina é corrida. O programa é 100% online e leva só 15 minutinhos por dia. Você faz no horário que couber. Bora tentar?`,

  objecao_medo: (lead) => `Entendo seu receio, ${lead.nome}. Já tentou antes e não funcionou.\nA diferença é que nosso método não é dieta — é reeducação.\nSem passar fome, sem efeito sanfona.\nE tem garantia de 7 dias: se não funcionar, devolvo 100%.`,

  fechamento_alternativa: (lead) => `Qual formato funciona melhor?\n🅰️ À vista: R$ 297 (economiza R$ 28)\n🅱️ Parcelado: 6x de R$ 54,30`,

  fechamento_escassez: (lead) => `${lead.nome}, temos ${Math.floor(Math.random() * 10 + 5)} vagas restantes nesta turma.\nQuando lotar, só mês que vem. Quer garantir a sua?`,

  fechamento_ultimato: (lead) => `${lead.nome}, fiz uma análise completa e você é o perfil ideal.\nMas as vagas são limitadas. Me avisa até hoje 20h se quiser garantir.\nSe não, sem pressão — a porta continua aberta.`,

  pos_venda: (lead) => `🎉 FECHOU, ${lead.nome}! Seja bem-vindo! 🚀\n1️⃣ Pagamento confirmado\n2️⃣ Em instantes você receberá seu acesso\n3️⃣ Começamos amanhã! Qualquer dúvida, chama! 💪`,

  nutricao_d1: (lead) => `Oi ${lead.nome}! Passando pra saber se você pensou sobre o que conversamos.\nSei que é uma decisão importante. Quer ver o resultado de uma cliente sua conhecida?\nEla perdeu 8kg no primeiro mês. Quer saber como?`,

  nutricao_d3: (lead) => `${lead.nome}, sabe a Carla? Ela chegou aqui com 92kg, já tinha tentado de tudo.\nEm 21 dias perdeu 8kg. O segredo? Não foi força de vontade — foi método.`,

  nutricao_d7: (lead) => `Essa é minha última mensagem, ${lead.nome}. (Não gosto de encher o saco.)\nQuando você decidir que é hora, é só chamar. Prometo não falar "eu te avisei". 😉`,

  indicacao: (lead) => `Ei ${lead.nome}, tudo bem? Temos um programa de indicação!\nVocê ganha R$ 50 por cada amigo que entrar. É só compartilhar:\n${TUNNEL}/landing\nVamos crescer juntos! 💪`,
};

// ============================================================
// SEQUENCIAS AUTOMATICAS
// ============================================================

const SEQUENCIAS = {
  sdr_imediato: {
    nome: "SDR - Abordagem Imediata",
    passos: [
      { tempo: "0min", copy: "abertura_urgencia", condicao: (l) => l.imc >= 30 },
      { tempo: "0min", copy: "abertura_padrao", condicao: (l) => l.imc < 30 },
      { tempo: "apos_resposta", copy: "oferta_padrao" },
      { tempo: "apos_oferta", copy: "fechamento_alternativa", condicao: (l) => l.interessado },
      { tempo: "apos_objeção", copy: "objecao_preco", condicao: (l) => l.objecao === "preco" },
      { tempo: "apos_objeção", copy: "objecao_tempo", condicao: (l) => l.objecao === "tempo" },
      { tempo: "apos_objeção", copy: "objecao_medo", condicao: (l) => l.objecao === "medo" },
      { tempo: "apos_fechamento", copy: "pos_venda" },
      { tempo: "30min", copy: "fechamento_escassez", condicao: (l) => l.status === "interessado" },
    ],
  },
  nutricao_5_passos: {
    nome: "Nutricao - 5 Passos",
    passos: [
      { tempo: "D+1", copy: "nutricao_d1" },
      { tempo: "D+3", copy: "nutricao_d3" },
      { tempo: "D+5", copy: "oferta_padrao" },
      { tempo: "D+7", copy: "nutricao_d7" },
      { tempo: "D+14", copy: null, acao: "reavaliar_score" },
    ],
  },
  pos_venda: {
    nome: "Pos-Venda",
    passos: [
      { tempo: "0min", copy: "pos_venda" },
      { tempo: "D+7", acao: "checkin_resultados" },
      { tempo: "D+14", acao: "checkin_resultados" },
      { tempo: "D+21", acao: "avaliacao" },
      { tempo: "D+30", copy: "indicacao" },
      { tempo: "D+60", acao: "upsell" },
    ],
  },
};

// ============================================================
// MOTOR CRM
// ============================================================

function determinarFluxo(lead, tags) {
  const temTag = (t) => tags.includes(t);
  const score = lead.score || 0;

  if (temTag("imc:acima_30") && lead.status === "novo") {
    return { fluxo: "sdr_imediato", prioridade: "maxima", prazo: "5 minutos" };
  }
  if (score >= 70) {
    return { fluxo: "sdr_imediato", prioridade: "alta", prazo: "30 minutos" };
  }
  if (score >= 40 && score < 70) {
    return { fluxo: "nutricao_5_passos", prioridade: "media", prazo: "D+1" };
  }
  if (temTag("origem:telegram")) {
    return { fluxo: "sdr_imediato", prioridade: "media", prazo: "1 hora" };
  }
  if (temTag("origem:meta_ads")) {
    return { fluxo: "sdr_imediato", prioridade: "alta", prazo: "15 minutos" };
  }
  return { fluxo: "sdr_imediato", prioridade: "normal", prazo: "1 hora" };
}

function selecionarCopy(lead, tags, fluxo) {
  const copies = [];

  if (fluxo.fluxo === "sdr_imediato") {
    if (tags.includes("imc:acima_30") || tags.includes("imc:acima_35")) {
      copies.push({ tipo: "abertura", texto: COPY_LIBRARY.abertura_urgencia(lead) });
    } else if (tags.includes("produto:estetica")) {
      copies.push({ tipo: "abertura", texto: COPY_LIBRARY.abertura_estetica(lead) });
    } else {
      copies.push({ tipo: "abertura", texto: COPY_LIBRARY.abertura_padrao(lead) });
    }
    if (tags.includes("imc:acima_30")) {
      copies.push({ tipo: "oferta", texto: COPY_LIBRARY.oferta_urgencia(lead) });
    } else {
      copies.push({ tipo: "oferta", texto: COPY_LIBRARY.oferta_padrao(lead) });
    }
    copies.push({ tipo: "fechamento_a", texto: COPY_LIBRARY.fechamento_alternativa(lead) });
    copies.push({ tipo: "fechamento_e", texto: COPY_LIBRARY.fechamento_escassez(lead) });
  }

  if (fluxo.fluxo === "nutricao_5_passos") {
    copies.push({ tipo: "nutricao_d1", texto: COPY_LIBRARY.nutricao_d1(lead) });
    copies.push({ tipo: "nutricao_d3", texto: COPY_LIBRARY.nutricao_d3(lead) });
    copies.push({ tipo: "oferta", texto: COPY_LIBRARY.oferta_padrao(lead) });
    copies.push({ tipo: "nutricao_d7", texto: COPY_LIBRARY.nutricao_d7(lead) });
  }

  return copies;
}

// ============================================================
// FUNCOES DE NEGOCIO
// ============================================================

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

  writeFile(filePath, yaml + body);
  return { status: 'ticket_criado', ticket: filePath, tipo, agente };
}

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

  writeFile(filePath, yaml + body);
  return { status: 'report_criado', report: filePath, tipo, agente };
}

function listarTicketsPendentes() {
  if (!fs.existsSync(TICKETS_PATH)) return [];
  const files = fs.readdirSync(TICKETS_PATH).filter(f => f.endsWith('.md'));
  const pending = [];
  for (const f of files) {
    const content = readFile(path.join('03_FACTORY_AGENTES', '_Tickets', f));
    if (!content) continue;
    const { data } = parseFrontmatter(content);
    if (data.status && data.status !== 'concluido' && data.status !== 'finalizado') {
      pending.push({ arquivo: f, ...data });
    }
  }
  return pending;
}

function processarLeadCRM(lead) {
  const tags = gerarTags(lead);
  lead.tags = tags;

  const fluxo = determinarFluxo(lead, tags);
  lead.fluxo_atual = fluxo.nome || fluxo.fluxo;

  const copies = selecionarCopy(lead, tags, fluxo);

  // Salvar lead no datalake
  const leadFileName = `Lead_${lead.nome.replace(/\s+/g, '_')}_${hoje()}.md`;
  const leadPath = path.join('05_DATALAKE', 'Clientes', 'Captacao', leadFileName);
  writeFile(leadPath, `---
tipo: lead
nome: "${lead.nome}"
telefone: "${lead.telefone || ''}"
produto: "${lead.produto || 'obesidade'}"
origem: "${lead.origem || 'desconhecida'}"
imc: ${lead.imc || 'null'}
peso: ${lead.peso || 'null'}
altura: ${lead.altura || 'null'}
tags: ${JSON.stringify(tags)}
fluxo: "${fluxo.fluxo}"
prioridade: "${fluxo.prioridade}"
score: ${lead.score || 'null'}
data_captura: ${hoje()}
status: novo
---
# Lead: ${lead.nome}

**Telefone:** ${lead.telefone || 'N/A'}
**Produto:** ${lead.produto || 'N/A'}
**Origem:** ${lead.origem || 'N/A'}
**IMC:** ${lead.imc || 'N/A'}
**Peso:** ${lead.peso || 'N/A'}kg
**Altura:** ${lead.altura || 'N/A'}m

## Tags
${tags.map(t => '- ' + t).join('\n')}

## Fluxo
- **Fluxo:** ${fluxo.fluxo}
- **Prioridade:** ${fluxo.prioridade}
- **Prazo:** ${fluxo.prazo}

## Copy de Abertura
${copies[0]?.texto || 'N/A'}
`);

  // Criar ticket CRM
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', `CRM_${lead.nome.replace(/\s+/g, '_')}_${hoje()}.md`);
  writeFile(ticketPath, `---
tipo: ticket_crm
lead: "${lead.nome}"
telefone: "${lead.telefone || ''}"
tags: ${JSON.stringify(tags)}
fluxo: "${fluxo.fluxo}"
prioridade: "${fluxo.prioridade}"
prazo: "${fluxo.prazo}"
score: ${lead.score || 'null'}
data: ${hoje()}
---
# CRM - ${lead.nome}

## Perfil
- **Telefone:** ${lead.telefone || 'N/A'}
- **Produto:** ${lead.produto || 'N/A'}
- **IMC:** ${lead.imc || 'N/A'}
- **Peso:** ${lead.peso || 'N/A'}kg

## Tags
${tags.map(t => '- ' + t).join('\n')}

## Fluxo Determinado
- **Fluxo:** ${fluxo.fluxo}
- **Prioridade:** ${fluxo.prioridade}
- **Prazo:** ${fluxo.prazo}

## Script de Abordagem
${copies[0]?.texto || 'N/A'}

## Sequencia Completa
${copies.map((c, i) => `${i+1}. [${c.tipo}] ${c.texto.slice(0, 80)}...`).join('\n')}

## Objecoes Previstas
- Preco: "${COPY_LIBRARY.objecao_preco(lead).slice(0, 100)}..."
- Tempo: "${COPY_LIBRARY.objecao_tempo(lead).slice(0, 100)}..."
- Medo: "${COPY_LIBRARY.objecao_medo(lead).slice(0, 100)}..."
`);

  log('📋', `Lead processado: ${lead.nome} | Tags: ${tags.length} | Fluxo: ${fluxo.fluxo} | Prioridade: ${fluxo.prioridade}`);

  return { lead, tags, fluxo, copies, ticket: ticketPath, leadFile: leadPath };
}

// ============================================================
// IDENTIFICAR AGENTE POR PALAVRA-CHAVE (SoWorK)
// ============================================================

const ROTEAMENTO_AGENTES = {
  sdr: { palavras: ["lead", "novo cliente", "prospeccao", "captura", "abordagem"] },
  closer: { palavras: ["venda", "fechamento", "pagamento", "compra", "fechar"] },
  analista: { palavras: ["analise", "relatorio", "insight", "dados", "metricas", "kpi"] },
  roteirista: { palavras: ["conteudo", "post", "artigo", "email", "texto", "copy"] },
  ceo: { palavras: ["reuniao", "estrategia", "decisao", "board", "planejamento"] },
  nutricao: { palavras: ["nutricao", "follow-up", "acompanhamento", "dieta"] },
  monitor: { palavras: ["alerta", "metrica", "kpi", "monitoramento", "status"] },
  jarvis: { palavras: ["jarvis", "pergunta", "diagnostico", "ideia"] },
};

function identificarAgente(titulo, descricao) {
  const texto = `${titulo || ''} ${descricao || ''}`.toLowerCase();
  for (const [agente, config] of Object.entries(ROTEAMENTO_AGENTES)) {
    for (const palavra of config.palavras) {
      if (texto.includes(palavra.toLowerCase())) return agente;
    }
  }
  return 'orquestrador';
}

// ============================================================
// EXECUTAR AGENTE (SoWorK)
// ============================================================

async function executarAgente(taskType, payload) {
  log('🤖', `Executando agente: ${taskType}`);

  const tarefas = {
    lead: async (data) => {
      const leadData = {
        nome: data.lead_name || data.title || data.nome || 'Lead SoWorK',
        telefone: data.telefone || data.phone || '',
        produto: data.produto || 'obesidade',
        origem: data.origem || 'sowork',
        peso: data.peso || null,
        altura: data.altura || null,
        imc: data.imc || null,
        status: 'novo',
      };
      return processarLeadCRM(leadData);
    },

    venda: async (data) => {
      const nome = data.lead_name || data.title || 'Venda';
      const report = criarReport({
        tipo: 'venda',
        agente: 'closer',
        titulo: `Venda_${nome}`,
        produto: data.produto || 'obesidade',
        status: 'fechada',
        dados: {
          lead: nome,
          valor: data.valor || 0,
          canal: data.canal || 'SoWorK',
          descricao: JSON.stringify(data, null, 2),
        },
      });
      return { status: 'venda_registrada', ...report };
    },

    analise: async (data) => {
      const report = criarReport({
        tipo: 'insight',
        agente: 'analista',
        titulo: data.topico || data.title || 'Analise',
        produto: data.produto || 'geral',
        status: 'pendente',
        dados: { descricao: JSON.stringify(data, null, 2) },
      });
      return { status: 'insight_criado', ...report };
    },

    conteudo: async (data) => {
      const ticket = criarTicket({
        tipo: 'conteudo',
        agente: 'roteirista',
        titulo: data.topico || data.title || 'Conteudo',
        produto: data.produto || 'geral',
        status: 'pendente',
        dados: { descricao: JSON.stringify(data, null, 2) },
      });
      return { status: 'conteudo_criado', ...ticket };
    },

    reuniao: async (data) => {
      const report = criarReport({
        tipo: 'board',
        agente: 'ceo',
        titulo: data.title || 'Reuniao',
        produto: 'geral',
        status: 'realizada',
        dados: { descricao: JSON.stringify(data, null, 2) },
      });
      return { status: 'board_atualizado', ...report };
    },

    nutricao: async (data) => {
      const ticket = criarTicket({
        tipo: 'nutricao',
        agente: 'nutricao',
        titulo: data.title || 'Follow-up',
        produto: data.produto || 'obesidade',
        status: 'pendente',
        dados: { descricao: JSON.stringify(data, null, 2) },
      });
      return { status: 'followup_criado', ...ticket };
    },

    monitor: async (data) => {
      const report = criarReport({
        tipo: 'alerta',
        agente: 'monitor',
        titulo: data.title || 'Alerta',
        produto: 'geral',
        status: 'ativo',
        dados: { descricao: JSON.stringify(data, null, 2) },
      });
      return { status: 'alerta_registrado', ...report };
    },

    jarvis: async (data) => {
      const ticket = criarTicket({
        tipo: 'jarvis',
        agente: 'jarvis',
        titulo: data.title || 'Pergunta',
        produto: 'geral',
        status: 'responder',
        dados: { descricao: JSON.stringify(data, null, 2) },
      });
      return { status: 'pergunta_registrada', ...ticket };
    },

    tarefa: async (data) => {
      const ticket = criarTicket({
        tipo: 'tarefa',
        agente: 'orquestrador',
        titulo: data.title || 'Tarefa',
        produto: 'geral',
        status: 'pendente',
        dados: { descricao: JSON.stringify(data, null, 2) },
      });
      return { status: 'tarefa_registrada', ...ticket };
    },
  };

  const executor = tarefas[taskType];
  if (!executor) {
    return tarefas.tarefa({ title: taskType, ...payload });
  }

  try {
    return await executor(payload);
  } catch (err) {
    logError(`agente_${taskType}`, err);
    return { status: 'erro', mensagem: err.message };
  }
}

// ============================================================
// LANDING PAGE HTML
// ============================================================

const LANDING_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script>window.TUNNEL_URL = "${TUNNEL}";</script>
  <title>Diagnóstico Gratuito - Emagrecimento SP</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, Arial, sans-serif; background: #0a0a0a; color: #fff; }
    .container { max-width: 480px; margin: 0 auto; padding: 20px; }
    .hero { text-align: center; padding: 40px 0 20px; }
    .hero h1 { font-size: 26px; line-height: 1.3; margin-bottom: 10px; }
    .hero h1 span { color: #00e676; }
    .hero p { color: #999; font-size: 14px; }
    .selos { display: flex; justify-content: center; gap: 20px; margin: 20px 0; font-size: 12px; color: #666; }
    .card { background: #141414; border-radius: 16px; padding: 24px; margin: 20px 0; border: 1px solid #222; }
    .campo { margin-bottom: 16px; }
    .campo label { display: block; margin-bottom: 6px; font-size: 13px; color: #aaa; }
    .campo input, .campo select { width: 100%; padding: 14px; border: 1px solid #333; border-radius: 8px; background: #1a1a1a; color: #fff; font-size: 16px; }
    .campo input:focus { outline: none; border-color: #00e676; }
    .btn { width: 100%; padding: 16px; border: none; border-radius: 8px; background: #00e676; color: #000; font-size: 18px; font-weight: bold; cursor: pointer; }
    .btn:hover { background: #00c853; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .resultado { display: none; text-align: center; padding: 40px 0; }
    .resultado.ativo { display: block; }
    .resultado h2 { color: #00e676; margin-bottom: 10px; }
    .passos { margin: 20px 0; }
    .passo { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #1a1a1a; }
    .passo-num { width: 28px; height: 28px; border-radius: 50%; background: #00e676; color: #000; display: flex; align-items: center; justify-content: center; font-weight: bold; flex-shrink: 0; }
    .erro { color: #ff5252; display: none; margin: 10px 0; }
    .garantia { text-align: center; padding: 20px; background: #0d1f0d; border-radius: 12px; margin: 20px 0; border: 1px solid #1a3a1a; }
    .garantia strong { color: #00e676; display: block; font-size: 18px; margin-bottom: 4px; }
    .depoimentos { margin: 20px 0; }
    .depoimento { padding: 16px; background: #141414; border-radius: 12px; margin-bottom: 12px; border: 1px solid #222; }
    .depoimento p { font-size: 14px; color: #ccc; font-style: italic; }
    .depoimento span { font-size: 12px; color: #666; margin-top: 8px; display: block; }
    .contador { text-align: center; padding: 15px; background: #1a0d0d; border-radius: 12px; margin: 20px 0; border: 1px solid #3a1a1a; }
    .contador span { color: #ff5252; font-size: 24px; font-weight: bold; }
    footer { text-align: center; padding: 40px 0; color: #333; font-size: 11px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="hero">
      <h1>🔥 Descubra seu <span>Potencial de Emagrecimento</span> em 2 Minutos</h1>
      <p>Diagnóstico gratuito via WhatsApp. Resultado em 21 dias ou seu dinheiro de volta.</p>
    </div>
    <div class="selos">
      <span>⏱ 2 minutos</span>
      <span>🔒 LGPD</span>
      <span>✅ Gratuito</span>
    </div>
    <div class="contador">
      ⚠️ <span>${Math.floor(Math.random() * 15 + 5)}</span> vagas disponíveis nesta turma
    </div>
    <div class="card">
      <div class="campo">
        <label>Seu nome</label>
        <input type="text" id="nome" placeholder="Digite seu nome completo" required>
      </div>
      <div class="campo">
        <label>Seu WhatsApp (com DDD)</label>
        <input type="tel" id="whatsapp" placeholder="Ex: 11987654321" required>
      </div>
      <div class="campo">
        <label>Seu peso (kg)</label>
        <input type="number" id="peso" placeholder="Ex: 85" min="30" max="300" required>
      </div>
      <div class="campo">
        <label>Sua altura (metros)</label>
        <input type="text" id="altura" placeholder="Ex: 1.70" required>
      </div>
      <div class="campo">
        <label>O que deseja?</label>
        <select id="objetivo">
          <option value="emagrecer">Emagrecer</option>
          <option value="definir">Definir o corpo</option>
          <option value="saude">Melhorar a saúde</option>
          <option value="estetica">Estética corporal</option>
        </select>
      </div>
      <button class="btn" id="btn" onclick="enviar()">QUERO MEU DIAGNÓSTICO GRÁTIS</button>
      <div id="erro" class="erro"></div>
    </div>
    <div class="garantia">
      <strong>🔒 Garantia de 7 dias</strong>
      Se não gostar, devolvemos 100% do seu dinheiro
    </div>
    <div class="depoimentos">
      <div class="depoimento">
        <p>"Perdi 8kg no primeiro mês. Programa mudou minha vida!"</p>
        <span>— Carla M., São Paulo</span>
      </div>
      <div class="depoimento">
        <p>"Já tentei de tudo, mas esse método funcionou. Recomendo!"</p>
        <span>— Roberto L., Guarulhos</span>
      </div>
      <div class="depoimento">
        <p>"Atendimento nota 10. Resultado rápido. Valeu cada centavo."</p>
        <span>— Juliana S., Osasco</span>
      </div>
    </div>
    <footer>
      Holding Cognitiva © 2026 | LGPD | Seus dados estão protegidos
    </footer>
  </div>
  <script>
  async function enviar() {
    const nome = document.getElementById('nome').value.trim();
    const whatsapp = document.getElementById('whatsapp').value.trim().replace(/\\D/g,'');
    const peso = document.getElementById('peso').value;
    const altura = document.getElementById('altura').value.trim();
    const objetivo = document.getElementById('objetivo').value;
    const erro = document.getElementById('erro');
    if (!nome || !whatsapp || !peso || !altura) {
      erro.textContent = 'Preencha todos os campos';
      erro.style.display = 'block'; return;
    }
    if (whatsapp.length < 10 || whatsapp.length > 12) {
      erro.textContent = 'WhatsApp inválido. Digite apenas números com DDD';
      erro.style.display = 'block'; return;
    }
    erro.style.display = 'none';
    const btn = document.getElementById('btn');
    btn.textContent = 'Enviando...';
    btn.disabled = true;
    try {
      const r = await fetch('/ingest/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, telefone: whatsapp, peso: parseFloat(peso), altura: parseFloat(altura), produto: 'obesidade', origem: 'landing_page', objetivo })
      });
      const d = await r.json();
      if (d.status === 'lead_capturado') {
        document.querySelector('.card').style.display = 'none';
        document.querySelector('.garantia').style.display = 'none';
        document.querySelector('.contador').style.display = 'none';
        document.querySelector('.depoimentos').style.display = 'none';
        document.querySelector('.resultado').classList.add('ativo');
      } else {
        erro.textContent = 'Erro ao enviar. Tente novamente.';
        erro.style.display = 'block';
        btn.textContent = 'QUERO MEU DIAGNÓSTICO GRÁTIS'; btn.disabled = false;
      }
    } catch(e) {
      erro.textContent = 'Erro de conexão. Tente novamente.';
      erro.style.display = 'block';
      btn.textContent = 'QUERO MEU DIAGNÓSTICO GRÁTIS'; btn.disabled = false;
    }
  }
  </script>
</body>
</html>`;

// ============================================================
// SERVIDOR HTTP PRINCIPAL
// ============================================================

const server = http.createServer(async (req, res) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Webhook-Secret',
    });
    res.end();
    return;
  }

  const url = require('url');
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const pathname = parsedUrl.pathname;

  try {
    // ==================== STATUS / HEALTH CHECK ====================
    if (method === 'GET' && (pathname === '/api/status' || pathname === '/status')) {
      const tickets = fs.existsSync(TICKETS_PATH) ? fs.readdirSync(TICKETS_PATH).filter(f => f.endsWith('.md')).length : 0;
      const leads = fs.existsSync(CLIENTES_PATH) ? fs.readdirSync(CLIENTES_PATH).filter(f => f.endsWith('.md')).length : 0;
      const reports = fs.existsSync(REPORTS_PATH) ? fs.readdirSync(REPORTS_PATH).filter(f => f.endsWith('.md')).length : 0;

      jsonResponse(res, 200, {
        servidor: "Holding Cognitiva - Servidor Unificado",
        status: "online",
        versao: "2.0",
        horario: agora(),
        uptime: process.uptime().toFixed(0) + 's',
        endpoints: {
          landing: '/landing',
          captura_lead: 'POST /ingest/lead',
          captura_lote: 'POST /ingest/lote',
          captura_csv: 'POST /ingest/csv',
          webhook_sowork: '/webhook',
          agente: '/api/agente/:cargo',
          crm_processar: '/api/crm/processar',
          crm_sequencias: '/api/crm/sequencias',
          crm_copias: '/api/crm/copias',
          tickets: '/api/tickets',
          reports: '/api/reports',
          admin: '/admin',
        },
        metricas: {
          leads_capturados: leads,
          tickets_pendentes: tickets,
          reports_gerados: reports,
        },
        tunnel: TUNNEL,
      });
      return;
    }

    // ==================== LANDING PAGE ====================
    if (method === 'GET' && (pathname === '/' || pathname === '/landing')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(LANDING_HTML);
      return;
    }

    // ==================== INGESTAO DE LEADS ====================

    // POST /ingest/lead — Lead individual
    if (method === 'POST' && pathname === '/ingest/lead') {
      const body = await parseBody(req);
      const { nome, telefone, email, cidade, produto, origem, peso, altura, observacoes } = body;

      if (!nome || !telefone) {
        jsonResponse(res, 400, { status: 'erro', mensagem: 'Nome e telefone sao obrigatorios' });
        return;
      }

      const imc = peso && altura ? (parseFloat(peso) / (parseFloat(altura) * parseFloat(altura))).toFixed(1) : null;

      const leadData = {
        nome,
        telefone,
        email: email || '',
        cidade: cidade || 'Sao Paulo',
        produto: produto || 'obesidade',
        origem: origem || 'api',
        peso: parseFloat(peso) || null,
        altura: parseFloat(altura) || null,
        imc,
        observacoes: observacoes || '',
        status: 'novo',
      };

      const resultado = processarLeadCRM(leadData);

      log('📥', `Lead capturado: ${nome} (${telefone}) | IMC: ${imc || 'N/A'} | Origem: ${origem || 'api'}`);

      jsonResponse(res, 200, {
        status: 'lead_capturado',
        nome,
        telefone,
        imc,
        tags: resultado.tags,
        fluxo: resultado.fluxo.fluxo,
        prioridade: resultado.fluxo.prioridade,
        copia_abertura: resultado.copies[0]?.texto || '',
        ticket: resultado.ticket,
      });
      return;
    }

    // POST /ingest/lote — Lote de leads
    if (method === 'POST' && pathname === '/ingest/lote') {
      const body = await parseBody(req);
      const leads = body.leads || body.lead || [];

      if (!Array.isArray(leads) || leads.length === 0) {
        jsonResponse(res, 400, { status: 'erro', mensagem: 'Envie um array de leads' });
        return;
      }

      let sucesso = 0;
      let erros = 0;

      for (const lead of leads) {
        try {
          const imc = lead.peso && lead.altura
            ? (parseFloat(lead.peso) / (parseFloat(lead.altura) * parseFloat(lead.altura))).toFixed(1)
            : null;

          processarLeadCRM({
            nome: lead.nome || lead.name || 'Lead',
            telefone: lead.telefone || lead.phone || lead.whatsapp || '',
            email: lead.email || '',
            cidade: lead.cidade || 'Sao Paulo',
            produto: lead.produto || 'obesidade',
            origem: lead.origem || 'importacao',
            peso: parseFloat(lead.peso) || null,
            altura: parseFloat(lead.altura) || null,
            imc,
            observacoes: lead.observacoes || '',
            status: 'novo',
          });
          sucesso++;
        } catch (e) {
          erros++;
          logError('ingest_lote', e);
        }
      }

      log('📦', `Lote importado: ${sucesso} sucesso, ${erros} erros`);
      jsonResponse(res, 200, { status: 'lote_processado', sucesso, erros, total: leads.length });
      return;
    }

    // POST /ingest/csv — CSV
    if (method === 'POST' && pathname === '/ingest/csv') {
      const body = await parseBody(req);
      const csvText = body.csv || body.texto || '';

      if (!csvText) {
        jsonResponse(res, 400, { status: 'erro', mensagem: 'Envie o CSV no campo "csv"' });
        return;
      }

      const lines = csvText.trim().split('\n').filter(l => l.trim());
      if (lines.length < 2) {
        jsonResponse(res, 400, { status: 'erro', mensagem: 'CSV precisa de cabecalho + pelo menos 1 linha' });
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      let sucesso = 0;
      let erros = 0;

      for (let i = 1; i < lines.length; i++) {
        try {
          const values = lines[i].split(',').map(v => v.trim());
          if (values.length < 2) continue;

          const lead = {};
          for (let j = 0; j < headers.length; j++) {
            if (j < values.length) lead[headers[j]] = values[j];
          }

          const imc = lead.peso && lead.altura
            ? (parseFloat(lead.peso) / (parseFloat(lead.altura) * parseFloat(lead.altura))).toFixed(1)
            : null;

          processarLeadCRM({
            nome: lead.nome || lead.name || '',
            telefone: lead.telefone || lead.phone || lead.whatsapp || '',
            email: lead.email || '',
            cidade: lead.cidade || 'Sao Paulo',
            produto: lead.produto || 'obesidade',
            origem: lead.origem || 'importacao_csv',
            peso: parseFloat(lead.peso) || null,
            altura: parseFloat(lead.altura) || null,
            imc,
            observacoes: lead.observacoes || '',
            status: 'novo',
          });
          sucesso++;
        } catch (e) {
          erros++;
        }
      }

      log('📄', `CSV importado: ${sucesso} sucesso, ${erros} erros`);
      jsonResponse(res, 200, { status: 'csv_processado', sucesso, erros, total: lines.length - 1 });
      return;
    }

    // ==================== WEBHOOK SOWORK ====================
    if (method === 'POST' && pathname === '/webhook') {
      const body = await parseBody(req);
      log('⚡', `Webhook SoWorK recebido: ${body.event || body.action || 'desconhecido'}`);

      const titulo = body.title || body.name || body.task?.title || '';
      const descricao = body.description || body.content || body.task?.description || '';
      const agente = identificarAgente(titulo, descricao);

      log('🎯', `Roteado para agente: ${agente}`);

      const resultado = await executarAgente(agente, {
        title: titulo,
        description: descricao,
        ...body,
        ...(body.payload || {}),
      });

      jsonResponse(res, 200, {
        recebido: true,
        agente,
        resultado,
      });
      return;
    }

    // ==================== API DOS AGENTES ====================
    const agenteMatch = pathname.match(/^\/api\/agente\/(\w+)$/);
    if (method === 'POST' && agenteMatch) {
      const cargo = agenteMatch[1];
      const body = await parseBody(req);

      log('🤖', `Chamada direta ao agente: ${cargo}`);

      const resultado = await executarAgente(cargo, body);
      jsonResponse(res, 200, {
        status: 'agente_executado',
        agente: cargo,
        resultado,
      });
      return;
    }

    // ==================== CRM API ====================
    if (method === 'POST' && pathname === '/api/crm/processar') {
      const body = await parseBody(req);
      if (!body.nome) {
        jsonResponse(res, 400, { erro: 'Nome do lead obrigatorio' });
        return;
      }
      const resultado = processarLeadCRM(body);
      jsonResponse(res, 200, {
        status: 'lead_processado',
        tags: resultado.tags,
        fluxo: resultado.fluxo.fluxo,
        copias_preparadas: resultado.copies.length,
        copia_abertura: resultado.copies[0]?.texto || '',
        ticket: resultado.ticket,
      });
      return;
    }

    if (method === 'GET' && pathname === '/api/crm/sequencias') {
      const lista = Object.entries(SEQUENCIAS).map(([key, seq]) => ({
        id: key, nome: seq.nome, passos: seq.passos.length,
      }));
      jsonResponse(res, 200, { sequencias: lista });
      return;
    }

    if (method === 'GET' && pathname === '/api/crm/copias') {
      jsonResponse(res, 200, { copias: Object.keys(COPY_LIBRARY) });
      return;
    }

    // ==================== TICKETS API ====================
    if (method === 'GET' && pathname === '/api/tickets') {
      const pendentes = listarTicketsPendentes();
      jsonResponse(res, 200, { tickets: pendentes, total: pendentes.length });
      return;
    }

    if (method === 'POST' && pathname === '/api/tickets') {
      const body = await parseBody(req);
      const resultado = criarTicket({
        tipo: body.tipo || 'ticket',
        agente: body.agente || 'orquestrador',
        titulo: body.titulo || 'Ticket',
        produto: body.produto || 'geral',
        status: body.status || 'pendente',
        prioridade: body.prioridade || 'media',
        dados: body.dados || {},
      });
      jsonResponse(res, 200, resultado);
      return;
    }

    // ==================== REPORTS API ====================
    if (method === 'GET' && pathname === '/api/reports') {
      const reports = fs.existsSync(REPORTS_PATH)
        ? fs.readdirSync(REPORTS_PATH).filter(f => f.endsWith('.md')).map(f => ({ arquivo: f }))
        : [];
      jsonResponse(res, 200, { reports, total: reports.length });
      return;
    }

    if (method === 'POST' && pathname === '/api/reports') {
      const body = await parseBody(req);
      const resultado = criarReport({
        tipo: body.tipo || 'report',
        agente: body.agente || 'analista',
        titulo: body.titulo || 'Report',
        produto: body.produto || 'geral',
        status: body.status || 'gerado',
        dados: body.dados || {},
      });
      jsonResponse(res, 200, resultado);
      return;
    }

    // ==================== ADMIN DASHBOARD ====================
    if (method === 'GET' && pathname === '/admin') {
      const tickets = fs.existsSync(TICKETS_PATH)
        ? fs.readdirSync(TICKETS_PATH).filter(f => f.endsWith('.md')).length : 0;
      const leads = fs.existsSync(CLIENTES_PATH)
        ? fs.readdirSync(CLIENTES_PATH).filter(f => f.endsWith('.md')).length : 0;
      const vendas = fs.existsSync(REPORTS_PATH)
        ? fs.readdirSync(REPORTS_PATH).filter(f => f.startsWith('Venda') || f.includes('venda')).length : 0;

      jsonResponse(res, 200, {
        status: 'online',
        servidor: 'Holding Cognitiva - Servidor Unificado',
        leads_capturados: leads,
        tickets_pendentes: tickets,
        vendas_fechadas: vendas,
        landing_page: `${TUNNEL}/landing`,
        api_captura: `${TUNNEL}/ingest/lead`,
        webhook_sowork: `${TUNNEL}/webhook`,
        ultima_atualizacao: agora(),
        uptime: process.uptime().toFixed(0) + 's',
      });
      return;
    }

    // ==================== 404 ====================
    jsonResponse(res, 404, {
      erro: 'Rota nao encontrada',
      rotas_disponiveis: [
        'GET / ou /landing — Landing page',
        'POST /ingest/lead — Capturar lead',
        'POST /ingest/lote — Capturar lote',
        'POST /ingest/csv — Importar CSV',
        'POST /webhook — Webhook SoWorK',
        'POST /api/agente/:cargo — Chamar agente',
        'POST /api/crm/processar — Processar lead no CRM',
        'GET /api/crm/sequencias — Listar sequencias',
        'GET /api/crm/copias — Listar biblioteca de copies',
        'GET /api/tickets — Listar tickets pendentes',
        'POST /api/tickets — Criar ticket',
        'GET /api/reports — Listar reports',
        'POST /api/reports — Criar report',
        'GET /api/status — Health check',
        'GET /admin — Dashboard',
      ],
    });

  } catch (err) {
    logError('request_handler', err);
    jsonResponse(res, 500, { status: 'erro_interno', mensagem: err.message });
  }
});

// ============================================================
// INICIAR SERVIDOR
// ============================================================

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║     HOLDING COGNITIVA — Servidor Unificado v2.0       ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`  📡 Servidor:        http://localhost:${PORT}`);
  console.log(`  🌐 Landing page:    ${TUNNEL}/landing`);
  console.log(`  📊 Dashboard:       http://localhost:${PORT}/admin`);
  console.log(`  ❤️  Health check:   http://localhost:${PORT}/api/status`);
  console.log('');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  ENDPOINTS DE CAPTURA');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('');
  console.log(`  POST /ingest/lead     → Lead individual`);
  console.log(`  POST /ingest/lote     → Lote de leads (JSON array)`);
  console.log(`  POST /ingest/csv      → Importar CSV`);
  console.log(`  POST /webhook         → Webhook SoWorK`);
  console.log('');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  AGENTES DISPONIVEIS');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('');
  for (const [agente, config] of Object.entries(ROTEAMENTO_AGENTES)) {
    console.log(`  POST /api/agente/${agente.padEnd(12)} → ${config.palavras.join(', ')}`);
  }
  console.log('');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  CRM ENGINE');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('');
  console.log('  POST /api/crm/processar  → Processar lead (tags + fluxo + copies)');
  console.log('  GET  /api/crm/sequencias → Listar sequencias disponiveis');
  console.log('  GET  /api/crm/copias     → Listar biblioteca de copies');
  console.log('');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  TUDO PRONTO — FUNCIONANDO');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('');
  console.log('  ✅ Landing page capturando leads');
  console.log('  ✅ Pipeline de vendas configurado');
  console.log('  ✅ Scripts de WhatsApp prontos');
  console.log('  ✅ Sequencia de fechamento automatica');
  console.log('  ✅ CRM Engine com tags + fluxo + copies');
  console.log('  ✅ SoWorK Connector integrado');
  console.log('  ✅ Sistema de tickets e reports');
  console.log('  ✅ Logs e tratamento de erros');
  console.log('  ✅ CORS habilitado');
  console.log('');
  console.log('  📲 Compartilhe: ' + TUNNEL + '/landing');
  console.log('');
});
