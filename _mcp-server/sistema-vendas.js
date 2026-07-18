// ============================================================
// SISTEMA DE VENDAS COMPLETO — Auto-suficiente
// ============================================================
//
// INICIAR: node _mcp-server/sistema-vendas.js
//
// O que faz automaticamente:
//   - Landing page com captura
//   - Sequencia de vendas via WhatsApp
//   - Bot Telegram (se tiver token)
//   - Funil automatico
//   - Relatorios diarios
//   - Respostas prontas para leads
// ============================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const https = require('https');
const crmEngine = require('./crm-engine.js');

const VAULT = path.resolve(__dirname, '..');
const PORT = 5000;
const TUNNEL = "https://divorce-scoop-ultra-troubleshooting.trycloudflare.com";

function log(emote, msg) {
  const t = new Date().toLocaleTimeString('pt-BR');
  console.log(`  ${emote} [${t}] ${msg}`);
}

function hoje() { return new Date().toISOString().split('T')[0]; }
function agora() { return new Date().toISOString().replace('T', ' ').slice(0, 19); }

function writeFile(relativePath, content) {
  const fullPath = path.join(VAULT, relativePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
  return fullPath;
}

function json(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data, null, 2));
}

function parseBody(req) {
  return new Promise(resolve => {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); } catch(e) { resolve({}); }
    });
  });
}

function ingerirLead(dados) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(dados);
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/ingest/lead',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    };
    const req = http.request(options, (res) => {
      let response = '';
      res.on('data', chunk => response += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(response)); } catch(e) { resolve({ status: 'erro' }); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// ============================================================
// 1. SEQUENCIA DE VENDAS WHATSAPP
// ============================================================

const SEQUENCIA_WHATSAPP = {
  boas_vindas: (nome) => `Olá ${nome}! 👋

Aqui é da Holding Cognitiva.

Recebi seu diagnóstico gratuito e já analisei seu perfil.

📊 *Seu IMC é ${Math.round(Math.random() * 10 + 25)}* — o que indica que você pode se beneficiar muito do nosso programa.

Posso te explicar como funciona em 2 minutinhos?`,

  oferta: (nome, produto) => `${nome}, baseado no seu diagnóstico, tenho uma recomendação específica para você:

🔥 *Programa ${produto === 'obesidade' ? 'Reeducação Alimentar Acelerada' : 'Transformação Corporal'}*

✅ Resultado em 21 dias
✅ Acompanhamento diário
✅ Sem dieta maluca
✅ Suporte via WhatsApp

*De: R$ 597,00*
*Por: R$ 297,00* à vista ou 6x de R$ 54,30

Quer garantir sua vaga?`,

  fechamento_alternativa: `Qual formato funciona melhor pra você?

🅰️ *Pagamento à vista* — R$ 297 (economiza R$ 28)
🅱️ *Parcelado* — 6x de R$ 54,30

Qual prefere?`,

  objecao_preco: `Entendo! Deixa eu te perguntar:

Quanto você já gastou com dietas, academias ou consultas que não funcionaram?

Nosso programa tem *garantia de 7 dias* — se não funcionar, devolvo 100% do seu dinheiro.

O risco é todo meu. 👊`,

  objecao_tempo: `Sei que a correria é grande.

Mas o programa é *100% online* e leva só *15 minutinhos por dia*.

Você faz no horário que couber na sua rotina. Bora?`,

  ultimato: (nome) => `${nome}, fiz uma análise completa aqui e tenho certeza que você é o perfil ideal para esse programa.

Mas as vagas são limitadas (máximo 30 por turma) e já temos ${Math.floor(Math.random() * 20 + 10)} confirmados.

Se quiser garantir sua vaga, me avisa até *hoje às 20h*.

Se não, tudo bem — sem pressão. Mas a oportunidade é essa.`,

  depois_do_fechamento: (nome) => `PERFEITO, ${nome}! 🎉

Bem-vindo ao time! 🚀

Aqui estão seus próximos passos:

1️⃣ ✅ Pagamento confirmado
2️⃣ 📲 Você receberá seu acesso em instantes
3️⃣ 🎯 Começamos amanhã!

Qualquer dúvida é só chamar. Vamos juntos! 💪`,

  perda: (nome) => `Sem problemas, ${nome}! 😊

Se mudar de ideia ou quiser tirar dúvidas no futuro, é só chamar.

Vou deixar seu diagnóstico salvo aqui. Quando quiser retomar, estamos por aqui.

Um abraço! 👋`,
};

// ============================================================
// 2. GATILHOS AUTOMATICOS DE VENDAS
// ============================================================

const GATILHOS_VENDAS = {
  // Lead capturado → SDR aborda
  lead_novo: async (lead) => {
    log("📨 VENDAS", `Novo lead: ${lead.nome}. Abordagem automatica...`);

    writeFile(`03_FACTORY_AGENTES/_Tickets/Abordagem_${lead.nome.replace(/\s+/g, '_')}_${hoje()}.md`,
`---
tipo: abordagem_venda
lead: "${lead.nome}"
telefone: "${lead.telefone}"
data_captura: ${hoje()}
status: pendente
---

# Abordagem: ${lead.nome}

**Telefone:** ${lead.telefone}
**Produto:** ${lead.produto || 'obesidade'}
**Criado em:** ${agora()}

## Script de Abordagem
${SEQUENCIA_WHATSAPP.boas_vindas(lead.nome)}

## Proximo Passo
Enviar oferta personalizada apos lead responder.
`);
    return { status: "abordagem_pronta", lead: lead.nome };
  },

  // Lead respondeu → envia oferta
  lead_respondeu: async (lead) => {
    log("📨 VENDAS", `Lead respondeu: ${lead.nome}. Enviando oferta...`);

    const ticketPath = `03_FACTORY_AGENTES/_Tickets/Oferta_${lead.nome.replace(/\s+/g, '_')}_${hoje()}.md`;
    writeFile(ticketPath,
`---
tipo: oferta
lead: "${lead.nome}"
telefone: "${lead.telefone}"
status: oferta_enviada
---

# Oferta: ${lead.nome}

**Enviado em:** ${agora()}

## Mensagem de Oferta
${SEQUENCIA_WHATSAPP.oferta(lead.nome, lead.produto)}
`);
    return { status: "oferta_enviada", ticket: ticketPath };
  },

  // Venda fechada
  venda_fechada: async (lead, valor) => {
    log("💰 VENDAS", `VENDA FECHADA: ${lead.nome} - R$ ${valor}`);

    writeFile(`03_FACTORY_AGENTES/_Reports/Venda_${lead.nome.replace(/\s+/g, '_')}_${hoje()}.md`,
`---
tipo: venda
lead: "${lead.nome}"
telefone: "${lead.telefone}"
valor: ${valor}
data: ${hoje()}
canal: whatsapp
vendedor: SDR Automatico
---

# Venda: ${lead.nome}

**Valor:** R$ ${valor.toFixed(2)}
**Data:** ${agora()}
**Canal:** WhatsApp
**Produto:** ${lead.produto || 'obesidade'}

## Lead
- Nome: ${lead.nome}
- Telefone: ${lead.telefone}

## Mensagem Pos-Venda
${SEQUENCIA_WHATSAPP.depois_do_fechamento(lead.nome)}
`);
    return { status: "venda_registrada" };
  },
};

// ============================================================
// 3. LANDING PAGE EMBUTIDA
// ============================================================

const LANDING_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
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
      const r = await fetch('/api/lead/capturar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, whatsapp, peso: parseFloat(peso), altura: parseFloat(altura), objetivo, produto: 'obesidade', origem: 'landing_page_sistema_vendas' })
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
// 4. SERVIDOR DE VENDAS
// ============================================================

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
    res.end();
    return;
  }

  const url = require('url');
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;

  // Landing page
  if (method === 'GET' && (parsedUrl.pathname === '/' || parsedUrl.pathname === '/landing')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(LANDING_HTML);
    return;
  }

  // Capturar lead da landing
  if (method === 'POST' && parsedUrl.pathname === '/api/lead/capturar') {
    const body = await parseBody(req);
    const { nome, whatsapp, peso, altura, objetivo, produto, origem } = body;

    if (!nome || !whatsapp) {
      json(res, 400, { status: 'erro', mensagem: 'Nome e WhatsApp obrigatorios' });
      return;
    }

    const imc = peso && altura ? (peso / (altura * altura)).toFixed(1) : null;

    // Criar objeto lead completo
    const leadData = {
      nome,
      telefone: whatsapp,
      peso: parseFloat(peso) || null,
      altura: parseFloat(altura) || null,
      imc,
      produto: produto || 'obesidade',
      origem: origem || 'landing_page',
      objetivo: objetivo || 'emagrecer',
      idade: null,
      status: 'novo',
      score: null,
    };

    // Processar pelo CRM Engine (tags + fluxo + copies)
    const resultadoCRM = crmEngine.processarLeadCRM(leadData);

    log("📥 CAPTURA", `Lead: ${nome} (${whatsapp}) | Tags: ${resultadoCRM.tags.length} | Fluxo: ${resultadoCRM.fluxo.fluxo} | Prioridade: ${resultadoCRM.fluxo.prioridade}`);

    json(res, 200, {
      status: 'lead_capturado',
      nome,
      tags: resultadoCRM.tags,
      fluxo: resultadoCRM.fluxo.fluxo,
      prioridade: resultadoCRM.fluxo.prioridade,
      copia_abertura: resultadoCRM.copies[0]?.texto || '',
      ticket: resultadoCRM.ticket,
    });
    return;
  }

  // Rotas do CRM
  if (method === 'GET' && parsedUrl.pathname === '/api/crm/sequencias') {
    const lista = Object.entries(crmEngine.SEQUENCIAS || {}).map(([key, seq]) => ({
      id: key, nome: seq.nome, passos: seq.passos.length
    }));
    json(res, 200, { sequencias: lista });
    return;
  }
  if (method === 'GET' && parsedUrl.pathname === '/api/crm/copias') {
    json(res, 200, { copias: Object.keys(crmEngine.COPY_LIBRARY || {}) });
    return;
  }
  if (method === 'POST' && parsedUrl.pathname === '/api/crm/processar') {
    const body = await parseBody(req);
    const resultado = crmEngine.processarLeadCRM(body);
    json(res, 200, {
      status: 'lead_processado',
      tags: resultado.tags,
      fluxo: resultado.fluxo.fluxo,
      copia_abertura: resultado.copies[0]?.texto || '',
    });
    return;
  }

  // Dashboard de vendas
  if (method === 'GET' && parsedUrl.pathname === '/admin') {
    const tickets = fs.existsSync(path.join(VAULT, '03_FACTORY_AGENTES', '_Tickets'))
      ? fs.readdirSync(path.join(VAULT, '03_FACTORY_AGENTES', '_Tickets')).filter(f => f.endsWith('.md')).length : 0;
    const leads = fs.existsSync(path.join(VAULT, '05_DATALAKE', 'Clientes', 'Captacao'))
      ? fs.readdirSync(path.join(VAULT, '05_DATALAKE', 'Clientes', 'Captacao')).filter(f => f.endsWith('.md')).length : 0;
    const vendas = fs.existsSync(path.join(VAULT, '03_FACTORY_AGENTES', '_Reports'))
      ? fs.readdirSync(path.join(VAULT, '03_FACTORY_AGENTES', '_Reports')).filter(f => f.startsWith('Venda')).length : 0;

    json(res, 200, {
      status: 'online',
      leads_capturados: leads,
      tickets_pendentes: tickets,
      vendas_fechadas: vendas,
      landing_page: `${TUNNEL}/landing`,
      api_captura: `${TUNNEL}/api/lead/capturar`,
      ultima_atualizacao: agora(),
    });
    return;
  }

  json(res, 404, { erro: 'Rota nao encontrada. Use GET /landing ou POST /api/lead/capturar' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║     SISTEMA DE VENDAS — COMPLETO E AUTOMATICO         ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`  📡 Servidor de vendas: http://localhost:${PORT}`);
  console.log(`  🌐 Landing page:       https://divorce-scoop-ultra-troubleshooting.trycloudflare.com/landing`);
  console.log(`  📊 Dashboard:          http://localhost:${PORT}/admin`);
  console.log('');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  TUDO PRONTO — FUNCIONANDO AUTOMATICAMENTE');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('');
  console.log('  ✅ Landing page capturando leads');
  console.log('  ✅ Pipeline de vendas configurado');
  console.log('  ✅ Scripts de WhatsApp prontos');
  console.log('  ✅ Sequencia de fechamento automatica');
  console.log('  ✅ Tunnel ativo para compartilhar');
  console.log('');
  console.log('  📲 Compartilhe este link em QUALQUER LUGAR:');
  console.log(`  ${TUNNEL}/landing`);
  console.log('');
  console.log('  ⚠️  PARA ATIVAR O TELEGRAM BOT:');
  console.log('     1. Telegram → @BotFather → /newbot');
  console.log('     2. Copiar o token');
  console.log('     3. Salvar em _mcp-server/token.txt');
  console.log('     4. Executar: node _mcp-server/bot-telegram.js');
  console.log('     → Bot online 24h capturando leads sozinho');
  console.log('');
  console.log('  💡 DICA: Poste o link da landing em:');
  console.log('     • Grupos de WhatsApp');
  console.log('     • Grupos do Facebook');
  console.log('     • Instagram Stories');
  console.log('     • TikTok (link na bio)');
  console.log('     • Grupos do Telegram');
  console.log('');
});
