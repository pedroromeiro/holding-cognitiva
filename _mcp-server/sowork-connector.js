// ============================================================
// SOWORK CONNECTOR — Integracao Direta sem Zapier
//
// Conecta a holding diretamente ao SoWorK via API + Webhooks.
// Nao precisa de Zapier.
//
// FUNCIONAMENTO:
//   1. Recebe webhooks do SoWorK automaticamente
//   2. Ou faz polling na API do SoWorK a cada X segundos
//   3. Identifica o tipo de tarefa (lead, venda, analise, etc)
//   4. Roteia para o agente correto
//   5. Escreve resultado no Obsidian
//   6. Opcional: atualiza a tarefa no SoWorK com o resultado
//
// INICIAR: node _mcp-server/sowork-connector.js
// ============================================================

const http = require('http');
const fs = require('fs');
const path = require('path');

const VAULT = path.resolve(__dirname, '..');
const AGENTES_PATH = path.join(VAULT, '03_FACTORY_AGENTES');
const TICKETS_PATH = path.join(AGENTES_PATH, '_Tickets');
const REPORTS_PATH = path.join(AGENTES_PATH, '_Reports');
const CONFIG_PATH = path.join(__dirname, 'sowork-config.json');

const API_PORT = 3001;

// Utilitarios
function hoje() { return new Date().toISOString().split('T')[0]; }
function agora() { return new Date().toISOString().replace('T', ' ').slice(0, 19); }

function writeFile(relativePath, content) {
  const fullPath = path.join(VAULT, relativePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
  return fullPath;
}

function jsonResponse(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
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

// ==================== CARREGAR CONFIG ====================

function carregarConfig() {
  const padrao = {
    sowork: {
      api_url: "https://api.sowork.com/v1",
      api_key: "",
      workspace_id: "",
      polling_interval_segundos: 30,
      webhook_secret: "",
    },
    agentes: {
      lead: { task_type: "novo_lead", agente: "sdr", palavras_chave: ["lead", "novo cliente", "prospeccao"] },
      venda: { task_type: "venda", agente: "closer", palavras_chave: ["venda", "fechamento", "pagamento"] },
      analise: { task_type: "analise", agente: "analista", palavras_chave: ["analise", "relatorio", "insight", "dados"] },
      conteudo: { task_type: "conteudo", agente: "roteirista", palavras_chave: ["conteudo", "post", "artigo", "email"] },
      reuniao: { task_type: "reuniao", agente: "ceo", palavras_chave: ["reuniao", "estrategia", "decisao", "board"] },
      tasks: { task_type: "tarefa", agente: "orquestrador", palavras_chave: ["tarefa", "to-do", "pendente"] },
    }
  };

  if (fs.existsSync(CONFIG_PATH)) {
    try {
      const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
      return { ...padrao, ...config };
    } catch (e) { return padrao; }
  }

  fs.writeFileSync(CONFIG_PATH, JSON.stringify(padrao, null, 2), 'utf-8');
  return padrao;
}

let CONFIG = carregarConfig();

// ==================== EXECUTAR AGENTES ====================

async function executarAgente(task_type, payload) {
  console.log(`[${agora()}] Executando agente para: ${task_type}`);
  console.log(`  Payload:`, JSON.stringify(payload).slice(0, 200));

  const tarefas = {
    novo_lead: async (data) => {
      const fn = `Lead_${(data.lead_name || data.title || "SoWorK").replace(/\s+/g, '_')}_${hoje()}.md`;
      const tp = `03_FACTORY_AGENTES/_Tickets/${fn}`;
      writeFile(tp, `---
tipo: ticket
status: novo
produto: ${data.produto || "obesidade"}
origem: sowork
score: null
agente_atual: SDR
data_criacao: ${hoje()}
ultima_atualizacao: ${hoje()}
---
# Ticket: ${data.lead_name || data.title || "Lead SoWorK"}
**Origem:** SoWorK | **Data:** ${agora()}

## Dados
${JSON.stringify(data, null, 2)}

## Status
**Proximo:** SDR — Qualificacao
`);
      return { status: "lead_criado", ticket: tp, agente: "SDR" };
    },

    venda: async (data) => {
      const fn = `Venda_${(data.lead_name || data.title || "SoWorK").replace(/\s+/g, '_')}_${hoje()}.md`;
      const rp = `03_FACTORY_AGENTES/_Reports/${fn}`;
      writeFile(rp, `---
tipo: venda
origem: sowork
data: ${hoje()}
---
# Venda: ${data.lead_name || data.title || "Venda SoWorK"}
**Valor:** R$ ${(data.valor || 0).toFixed(2)}
**Canal:** ${data.canal || "SoWorK"}
**Produto:** ${data.produto || "N/A"}
**Data:** ${agora()}

## Detalhes
${JSON.stringify(data, null, 2)}
`);
      return { status: "venda_registrada", relatorio: rp, agente: "Closer" };
    },

    analise: async (data) => {
      const fn = `Insight_SoWorK_${hoje()}.md`;
      const ip = `04_TREASURY_INTELECTUAL/04_Licoes_Aprendidas/${fn}`;
      writeFile(ip, `---
tipo: insight
origem: sowork
topico: "${data.topico || data.title || "Analise SoWorK"}"
data: ${hoje()}
---
# Insight: ${data.topico || data.title || "Analise SoWorK"}
**Origem:** SoWorK | **Data:** ${agora()}

## Dados Recebidos
${JSON.stringify(data, null, 2)}

## Conclusao
[Analise pendente — aguardando processamento do Analista]
`);
      return { status: "insight_criado", path: ip, agente: "Analista" };
    },

    conteudo: async (data) => {
      const fn = `Conteudo_SoWorK_${hoje()}.md`;
      const cp = `02_PORTFOLIO_PRODUTOS/PRODUTO_${(data.produto || "GERAL").toUpperCase()}/05_Operacoes_Vendas/${fn}`;
      writeFile(cp, `---
tipo: conteudo
origem: sowork
topico: "${data.topico || data.title || "Conteudo SoWorK"}"
data: ${hoje()}
---
# Conteudo: ${data.topico || data.title || "Conteudo SoWorK"}
**Origem:** SoWorK
**Data:** ${agora()}

${data.conteudo || "[Conteudo pendente]"}
`);
      return { status: "conteudo_criado", path: cp, agente: "Roteirista" };
    },

    reuniao: async (data) => {
      const fn = `Board_SoWorK_${hoje()}.md`;
      const bp = `00_BOARD/${fn}`;
      writeFile(bp, `---
tipo: board
origem: sowork
data: ${hoje()}
---
# Board: ${data.title || "Reuniao SoWorK"}
**Data:** ${agora()}

## Resumo
${data.summary || data.description || "Sem resumo"}

## Decisoes
${data.decisions || "Nenhuma decisao registrada"}
`);
      return { status: "board_atualizado", path: bp, agente: "CEO" };
    },

    tarefa: async (data) => {
      const fn = `Tarefa_SoWorK_${hoje()}.md`;
      const tp = `03_FACTORY_AGENTES/_Reports/Tarefas/${fn}`;
      writeFile(tp, `---
tipo: tarefa
origem: sowork
data: ${hoje()}
---
# Tarefa: ${data.title || "Tarefa SoWorK"}
**Data:** ${agora()}

## Descricao
${data.description || "Sem descricao"}

## Status
Registrada no vault. Aguardando execucao.
`);
      return { status: "tarefa_registrada", path: tp, agente: "Orquestrador" };
    }
  };

  const executor = tarefas[task_type];
  if (!executor) {
    console.log(`  Task type desconhecido: ${task_type}`);
    return { status: "erro", mensagem: `Tipo de tarefa desconhecido: ${task_type}` };
  }

  try {
    const resultado = await executor(payload);
    console.log(`  Resultado: ${resultado.status} (${resultado.agente})`);
    return resultado;
  } catch (err) {
    console.log(`  Erro: ${err.message}`);
    return { status: "erro", mensagem: err.message };
  }
}

// ==================== IDENTIFICAR TIPO DE TAREFA ====================

function identificarTipoTarefa(titulo, descricao) {
  const texto = `${titulo || ""} ${descricao || ""}`.toLowerCase();

  for (const [tipo, config] of Object.entries(CONFIG.agentes)) {
    for (const palavra of config.palavras_chave) {
      if (texto.includes(palavra.toLowerCase())) {
        return config;
      }
    }
  }

  return CONFIG.agentes.tasks; // padrao
}

// ==================== WEBHOOK RECEIVER ====================

function iniciarWebhookServer() {
  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Webhook-Secret',
      });
      res.end();
      return;
    }

    const url = new URL(req.url, `http://localhost:${API_PORT}`);

    // GET /status
    if (req.method === 'GET' && url.pathname === '/status') {
      jsonResponse(res, 200, {
        servidor: "SoWorK Connector",
        status: "online",
        horario: agora(),
        webhook_url: `http://localhost:${API_PORT}/webhook`,
        config: {
          api_url: CONFIG.sowork.api_url || "Nao configurado",
          polling: CONFIG.sowork.polling_interval_segundos + "s",
          webhook_configured: !!CONFIG.sowork.webhook_secret,
          agentes: Object.keys(CONFIG.agentes),
        }
      });
      return;
    }

    // POST /webhook — Recebe webhook do SoWorK
    if (req.method === 'POST' && url.pathname === '/webhook') {
      const body = await parseBody(req);
      console.log(`\n[${agora()}] ⚡ Webhook recebido do SoWorK!`);
      console.log(`  Evento: ${body.event || body.action || "desconhecido"}`);

      const titulo = body.title || body.name || body.task?.title || "";
      const descricao = body.description || body.content || body.task?.description || "";

      const taskConfig = identificarTipoTarefa(titulo, descricao);
      console.log(`  Identificado como: ${taskConfig.task_type} (agente: ${taskConfig.agente})`);

      const resultado = await executarAgente(taskConfig.task_type, {
        title: titulo,
        description: descricao,
        ...body,
        ...(body.payload || {}),
      });

      jsonResponse(res, 200, {
        recebido: true,
        task_type: taskConfig.task_type,
        agente: taskConfig.agente,
        resultado: resultado,
      });
      return;
    }

    // POST /configure — Configurar chave API
    if (req.method === 'POST' && url.pathname === '/configure') {
      const body = await parseBody(req);
      if (body.api_key) CONFIG.sowork.api_key = body.api_key;
      if (body.api_url) CONFIG.sowork.api_url = body.api_url;
      if (body.workspace_id) CONFIG.sowork.workspace_id = body.workspace_id;
      if (body.webhook_secret) CONFIG.sowork.webhook_secret = body.webhook_secret;
      if (body.polling_interval) CONFIG.sowork.polling_interval_segundos = body.polling_interval;

      fs.writeFileSync(CONFIG_PATH, JSON.stringify(CONFIG, null, 2), 'utf-8');
      jsonResponse(res, 200, { status: "configurado", config: CONFIG.sowork });
      return;
    }

    // GET /config — Ver config atual
    if (req.method === 'GET' && url.pathname === '/config') {
      jsonResponse(res, 200, {
        sowork: CONFIG.sowork,
        agentes: Object.keys(CONFIG.agentes),
        mapeamento: CONFIG.agentes,
      });
      return;
    }

    jsonResponse(res, 404, { erro: "Rota nao encontrada" });
  });

  server.listen(API_PORT, '0.0.0.0', () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║  SOWORK CONNECTOR — Sem Zapier                         ║');
    console.log('╚══════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`  Webhook URL para o SoWorK:`);
    console.log(`  http://localhost:${API_PORT}/webhook`);
    console.log('');
    console.log(`  Status:`);
    console.log(`  http://localhost:${API_PORT}/status`);
    console.log('');
    console.log('  COMO CONFIGURAR NO SOWORK:');
    console.log('  ─────────────────────────────');
    console.log('  1. Abra o SoWorK');
    console.log('  2. Va em Configuracoes > Automations > Webhooks');
    console.log('  3. Crie um webhook de SAIDA (outgoing)');
    console.log('  4. URL: http://localhost:3001/webhook');
    console.log('  5. Escolha os eventos: Task Created, Task Updated');
    console.log('');
    console.log('  Ou use o Cloudflare Tunnel para expor:');
    console.log('  URL_PUBLICA/webhook');
    console.log('');
    console.log('  ROTEAMENTO AUTOMATICO POR PALAVRA-CHAVE:');
    console.log('  ─────────────────────────────────────────');
    for (const [tipo, cfg] of Object.entries(CONFIG.agentes)) {
      console.log(`  ${tipo.padEnd(12)} → ${cfg.agente.padEnd(12)} (${cfg.palavras_chave.join(", ")})`);
    }
    console.log('');
    console.log('  Configure a API Key:');
    console.log(`  POST http://localhost:${API_PORT}/configure`);
    console.log('  Body: { "api_key": "SUA_CHAVE", "workspace_id": "SEU_ID" }`);
    console.log('');
  });

  return server;
}

// ==================== POLLING NA API DO SOWORK ====================

async function pollingSoWorK() {
  if (!CONFIG.sowork.api_key || !CONFIG.sowork.workspace_id) {
    return; // Ainda nao configurado
  }

  console.log(`[${agora()}] Polling SoWorK API...`);

  try {
    const https = require('https');
    const url = new URL(`${CONFIG.sowork.api_url}/workspaces/${CONFIG.sowork.workspace_id}/tasks?status=open&limit=10`);
    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${CONFIG.sowork.api_key}`,
        'Content-Type': 'application/json',
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', async () => {
        try {
          const tasks = JSON.parse(data);
          console.log(`  ${tasks.length || 0} tarefas encontradas`);
        } catch (e) {
          console.log(`  Erro ao processar resposta: ${e.message}`);
        }
      });
    });

    req.on('error', (e) => {
      console.log(`  Erro na requisicao: ${e.message}`);
    });

    req.end();
  } catch (err) {
    console.log(`  Erro no polling: ${err.message}`);
  }
}

// ==================== MAIN ====================

const server = iniciarWebhookServer();

// Polling periodico (se configurado)
if (CONFIG.sowork.polling_interval_segundos > 0 && CONFIG.sowork.api_key) {
  setInterval(pollingSoWorK, CONFIG.sowork.polling_interval_segundos * 1000);
}

console.log('  Dica: configure a API Key via POST /configure');
console.log('');
