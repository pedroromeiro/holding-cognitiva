// ============================================================
// API SERVER — Ponte para Zapier + SoWorK
// Expoe os agentes como endpoints HTTP para integracao externa
// ============================================================
//
// Iniciar: node _mcp-server/api-server.js
// Após iniciar, configure no Zapier:
//   Webhook URL: http://localhost:3000/api/agente/[cargo]
//
// Exemplo Zapier:
//   Trigger: "Novo lead no formulario" → Webhook POST
//   Webhook POST: http://localhost:3000/api/agente/sdr
//   Body: { "lead_name": "Nome", "produto": "obesidade", "origem": "formulario" }
//
// Para SoWorK:
//   Conecte em http://localhost:3000/api/sowork/task
//   Formato JSON documentado abaixo
// ============================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const VAULT = path.resolve(__dirname, '..');

// ==================== UTILITARIOS ====================

function hoje() { return new Date().toISOString().split('T')[0]; }
function agora() { return new Date().toISOString().replace('T', ' ').slice(0, 19); }

function writeFile(relativePath, content) {
  const fullPath = path.join(VAULT, relativePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
  return fullPath;
}

function jsonResponse(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data, null, 2));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); }
      catch (e) { resolve({}); }
    });
  });
}

// ==================== AGENTES EXECUTORES ====================

const AGENTES = {
  sdr: async (data) => {
    const { lead_name, produto, origem, observacoes } = data;
    const fn = `Lead_${lead_name.replace(/\s+/g, '_')}_${hoje()}.md`;
    const tp = path.join('03_FACTORY_AGENTES', '_Tickets', fn);
    const content = `---
tipo: ticket
status: qualificado
produto: ${produto || 'obesidade'}
origem: ${origem || 'api'}
score: 85
agente_atual: SDR
data_criacao: ${hoje()}
ultima_atualizacao: ${hoje()}
---

# Ticket: ${lead_name}
Lead capturado via API (Zapier/SoWorK) e qualificado automaticamente.
`;
    writeFile(tp, content);
    return { status: 'success', agente: 'SDR', ticket: tp, lead: lead_name, score: 85, encaminhado_para: 'Closer' };
  },

  closer: async (data) => {
    const { lead_name, produto, valor, plano } = data;
    const relatorio = `Venda fechada via API\nLead: ${lead_name}\nProduto: ${produto || 'obesidade'}\nValor: R$ ${(valor || 0).toFixed(2)}\nPlano: ${plano || 'N/A'}\nData: ${agora()}\n`;
    writeFile(path.join('03_FACTORY_AGENTES', '_Reports', `Venda_API_${lead_name.replace(/\s+/g, '_')}_${hoje()}.md`), relatorio);
    return { status: 'success', agente: 'Closer', lead: lead_name, valor: valor || 0, resultado: 'venda_registrada' };
  },

  orquestrador: async (data) => {
    const { acao } = data;
    if (acao === 'diagnostico') {
      const tickets = fs.existsSync(path.join(VAULT, '03_FACTORY_AGENTES', '_Tickets'))
        ? fs.readdirSync(path.join(VAULT, '03_FACTORY_AGENTES', '_Tickets')).filter(f => f.endsWith('.md'))
        : [];
      return { status: 'success', agente: 'Orquestrador', tickets_pendentes: tickets.length, horario: agora() };
    }
    return { status: 'success', agente: 'Orquestrador', acao_recebida: acao };
  },

  analista: async (data) => {
    const { topico, conteudo } = data;
    const fn = `Insight_API_${topico.replace(/\s+/g, '_')}_${hoje()}.md`;
    const insight = `# Insight: ${topico}\n\n**Fonte:** API Externa (Zapier/SoWorK)\n**Data:** ${agora()}\n\n${conteudo || 'Insight registrado via API externa.'}\n`;
    writeFile(path.join('04_TREASURY_INTELECTUAL', '04_Licoes_Aprendidas', fn), insight);
    return { status: 'success', agente: 'Analista', insight: fn };
  },

  roteirista: async (data) => {
    const { tipo, produto, topico, conteudo } = data;
    const fn = `Conteudo_API_${tipo}_${hoje()}.md`;
    const c = `# ${tipo}: ${topico}\n**Produto:** ${produto || 'geral'}\n\n${conteudo || 'Conteudo gerado via API externa.'}\n`;
    writeFile(path.join('02_PORTFOLIO_PRODUTOS', `PRODUTO_${(produto || 'geral').toUpperCase()}`, '05_Operacoes_Vendas', fn), c);
    return { status: 'success', agente: 'Roteirista', arquivo: fn };
  },

  ceo: async (data) => {
    const { decisao, contexto } = data;
    const c = `## Decisao via API Externa\n**Data:** ${agora()}\n**Decisao:** ${decisao || 'N/A'}\n**Contexto:** ${contexto || 'N/A'}\n`;
    writeFile(path.join('00_BOARD', `Decisoes_Registro.md`), c);
    return { status: 'success', agente: 'CEO', decisao: decisao || 'registrada' };
  },
};

// ==================== ROTEADOR ====================

const router = {
  'GET /api/status': async (req, res) => {
    const vaultFiles = fs.existsSync(VAULT) ? fs.readdirSync(VAULT).filter(f => !f.startsWith('.') && !f.startsWith('node_modules')).length : 0;
    jsonResponse(res, 200, {
      servidor: 'Holding Cognitiva API',
      versao: '1.0.0',
      status: 'online',
      horario: agora(),
      vault: vaultFiles,
      agentes_disponiveis: Object.keys(AGENTES),
      docs: {
        zapier: 'POST /api/agente/[cargo] com JSON body',
        sowork: 'POST /api/sowork/task com JSON body',
        health: 'GET /api/status',
      },
    });
  },

  'POST /api/agente/:cargo': async (req, res, cargo) => {
    const data = await parseBody(req);
    const agente = AGENTES[cargo?.toLowerCase()];

    if (!agente) {
      jsonResponse(res, 404, {
        error: `Agente "${cargo}" nao encontrado`,
        disponiveis: Object.keys(AGENTES),
      });
      return;
    }

    try {
      const resultado = await agente(data);
      jsonResponse(res, 200, resultado);
    } catch (err) {
      jsonResponse(res, 500, { error: err.message });
    }
  },

  'POST /api/sowork/task': async (req, res) => {
    const data = await parseBody(req);
    const { task_type, payload } = data;

    if (!task_type || !payload) {
      jsonResponse(res, 400, {
        error: 'Formato SoWorK invalido. Esperado: { task_type: string, payload: object }',
        exemplo: {
          task_type: 'novo_lead',
          payload: { lead_name: 'Maria', produto: 'obesidade', origem: 'sowork' },
        },
      });
      return;
    }

    const taskMap = {
      novo_lead: 'sdr',
      venda: 'closer',
      analise: 'analista',
      conteudo: 'roteirista',
      decisao: 'ceo',
      diagnostico: 'orquestrador',
    };

    const agenteName = taskMap[task_type];
    if (!agenteName) {
      jsonResponse(res, 400, { error: `task_type "${task_type}" desconhecido`, tipos_disponiveis: Object.keys(taskMap) });
      return;
    }

    try {
      const resultado = await AGENTES[agenteName](payload);
      jsonResponse(res, 200, { task_type, agente: agenteName, resultado });
    } catch (err) {
      jsonResponse(res, 500, { error: err.message });
    }
  },
};

// ==================== SERVER HTTP ====================

const server = http.createServer(async (req, res) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
  const method = req.method;

  // Roteamento: /api/status
  if (method === 'GET' && parsedUrl.pathname === '/api/status') {
    await router['GET /api/status'](req, res);
    return;
  }

  // Roteamento: POST /api/agente/[cargo]
  if (method === 'POST' && pathParts[0] === 'api' && pathParts[1] === 'agente' && pathParts[2]) {
    await router['POST /api/agente/:cargo'](req, res, pathParts[2]);
    return;
  }

  // Roteamento: POST /api/sowork/task
  if (method === 'POST' && parsedUrl.pathname === '/api/sowork/task') {
    await router['POST /api/sowork/task'](req, res);
    return;
  }

  // 404
  jsonResponse(res, 404, { error: 'Rota nao encontrada', rotas_disponiveis: ['GET /api/status', 'POST /api/agente/[cargo]', 'POST /api/sowork/task'] });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║  API SERVER — HOLDING COGNITIVA                        ║');
  console.log('║  Ponte para Zapier + SoWorK                           ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`🔗  Servidor rodando em: http://localhost:${PORT}`);
  console.log('');
  console.log('📮  ENDPOINTS DISPONIVEIS:');
  console.log(`    GET  /api/status              — Status do servidor`);
  console.log(`    POST /api/agente/sdr          — Executa SDR`);
  console.log(`    POST /api/agente/closer       — Executa Closer`);
  console.log(`    POST /api/agente/orquestrador — Executa Orquestrador`);
  console.log(`    POST /api/agente/analista     — Executa Analista`);
  console.log(`    POST /api/agente/roteirista   — Executa Roteirista`);
  console.log(`    POST /api/agente/ceo          — Executa CEO`);
  console.log(`    POST /api/sowork/task         — Formato SoWorK`);
  console.log('');
  console.log('🔌  ZAPIER:');
  console.log(`    Webhook: http://localhost:${PORT}/api/agente/sdr`);
  console.log(`    Body: { "lead_name": "...", "produto": "...", "origem": "zapier" }`);
  console.log('');
  console.log('🔌  SOWORK:');
  console.log(`    POST http://localhost:${PORT}/api/sowork/task`);
  console.log(`    Body: { "task_type": "novo_lead", "payload": { ... } }`);
  console.log('');
  console.log('📁  Dados salvos no Obsidian vault automaticamente.');
  console.log('');
});
