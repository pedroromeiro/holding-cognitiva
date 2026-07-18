// ============================================================
// INGESTAO DE LEADS — Pipeline de Captura para SP
// Recebe leads de multiplas fontes e joga no barramento
//
// Fontes:
//   - POST /api/ingest/lead       (formularios, landing pages)
//   - POST /api/ingest/csv        (lotes de CSV)
//   - POST /api/ingest/webhook    (SoWorK, Zapier, RD Station)
//   - POST /api/sowork/task       (SoWorK nativo)
//
// USO: As rotas sao integradas no holding-full.js
// ============================================================

const fs = require('fs');
const path = require('path');

const VAULT = path.resolve(__dirname, '..');
const BASE_DIR = path.join(VAULT, '05_DATALAKE', 'Clientes');

function hoje() { return new Date().toISOString().split('T')[0]; }
function agora() { return new Date().toISOString().replace('T', ' ').slice(0, 19); }
function log(emote, msg) { console.log(`  ${emote} [${new Date().toLocaleTimeString('pt-BR')}] ${msg}`); }

function writeFile(relativePath, content) {
  const fullPath = path.join(VAULT, relativePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
  return fullPath;
}

// Gera ID sequencial
let _idCounter = Date.now();
function gerarID() {
  _idCounter++;
  return `LEAD-${hoje().replace(/-/g, '')}-${String(_idCounter).slice(-4)}`;
}

// ============================================================
// VALIDACAO DE LEAD
// ============================================================
function validarLead(data) {
  const erros = [];

  if (!data.nome && !data.lead_name && !data.name && !data.title) {
    erros.push("Nome do lead é obrigatorio");
  }

  if (data.telefone) {
    const tel = data.telefone.replace(/\D/g, '');
    if (tel.length < 10 || tel.length > 11) {
      erros.push("Telefone invalido: deve ter 10-11 digitos");
    }
    // Se for SP, prefixo deve ser 11
    if (data.estado === 'SP' && !tel.startsWith('11') && data.cidade === 'Sao Paulo') {
      erros.push("Telefone de SP capital deve comecar com 11");
    }
  }

  if (data.email && !data.email.includes('@')) {
    erros.push("Email invalido");
  }

  return erros;
}

// ============================================================
// NORMALIZAR LEAD
// ============================================================
function normalizarLead(data) {
  const nome = data.nome || data.lead_name || data.name || data.title || "Lead sem nome";
  const telefone = data.telefone || data.phone || data.whatsapp || data.celular || data.telephone || "";
  const email = data.email || data.mail || "";
  const cidade = data.cidade || data.city || data.cidade || "Sao Paulo";
  const estado = data.estado || data.state || "SP";
  const produto = data.produto || data.produto_interesse || data.product || "obesidade";
  const origem = data.origem || data.source || data.origin || "api";
  const idade = data.idade || data.age || null;
  const peso = data.peso || data.weight || null;
  const altura = data.altura || data.height || null;
  const imc = data.imc || null;
  const observacoes = data.observacoes || data.obs || data.notes || data.description || "";

  // Calcular IMC se tiver peso e altura
  let imcFinal = imc;
  if (!imcFinal && peso && altura) {
    imcFinal = (peso / (altura * altura)).toFixed(1);
  }

  return {
    id: gerarID(),
    nome,
    telefone: telefone.replace(/\D/g, ''),
    email,
    cidade,
    estado: estado.toUpperCase(),
    idade,
    peso,
    altura,
    imc: imcFinal,
    interesse: data.interesse || (produto === 'obesidade' ? 'emagrecimento' : 'estetica'),
    produto,
    origem,
    data_captura: hoje(),
    hora_captura: agora(),
    score: null,
    status: 'novo',
    observacoes,
  };
}

// ============================================================
// SALVAR LEAD NO VAULT
// ============================================================
function salvarLead(lead) {
  const hojeStr = hoje();
  const dataDir = path.join('05_DATALAKE', 'Clientes', 'Captacao', hojeStr);
  const fileName = `lead_${lead.nome.replace(/\s+/g, '_').toLowerCase()}_${lead.id}.md`;
  const filePath = `${dataDir}/${fileName}`;

  const content = `---
id: "${lead.id}"
tipo: lead
status: novo
produto: ${lead.produto}
origem: ${lead.origem}
cidade: "${lead.cidade}"
estado: ${lead.estado}
telefone: "${lead.telefone}"
email: "${lead.email}"
score: null
data_captura: ${lead.data_captura}
hora_captura: ${lead.hora_captura}
imc: ${lead.imc || "null"}
idade: ${lead.idade || "null"}
---

# Lead: ${lead.nome}

## Contato
- **Telefone:** ${lead.telefone || "Nao informado"}
- **Email:** ${lead.email || "Nao informado"}
- **Cidade:** ${lead.cidade} - ${lead.estado}

## Perfil
- **Idade:** ${lead.idade || "Nao informado"}
- **Peso:** ${lead.peso ? lead.peso + 'kg' : "Nao informado"}
- **Altura:** ${lead.altura ? lead.altura + 'm' : "Nao informado"}
- **IMC:** ${lead.imc || "Nao calculado"}
- **Produto:** ${lead.produto}
- **Interesse:** ${lead.interesse}

## Origem
- **Fonte:** ${lead.origem}
- **Data:** ${lead.hora_captura}
- **ID:** ${lead.id}

## Observacoes
${lead.observacoes || "Nenhuma"}

## Status
- **Score:** Pendente
- **Status:** NOVO
- **Proximo:** SDR — Qualificacao

---

_Metadados automaticos_
_Lead criado em: ${agora()}_
_Origem: ${lead.origem}_
`;

  writeFile(filePath, content);

  // Tambem cria ticket no barramento para o SDR pegar
  const ticketName = `Lead_${lead.nome.replace(/\s+/g, '_')}_${hojeStr}.md`;
  const ticketPath = `03_FACTORY_AGENTES/_Tickets/${ticketName}`;

  const ticket = `---
tipo: ticket
status: novo
produto: ${lead.produto}
origem: ${lead.origem}
score: null
agente_atual: SDR
data_criacao: ${hojeStr}
ultima_atualizacao: ${hojeStr}
telefone: "${lead.telefone}"
email: "${lead.email}"
cidade: "${lead.cidade}"
imc: ${lead.imc || "null"}
---

# Ticket: ${lead.nome}

**Telefone:** ${lead.telefone || "N/A"}
**Email:** ${lead.email || "N/A"}
**Cidade:** ${lead.cidade} - ${lead.estado}
**Produto:** ${lead.produto}
**IMC:** ${lead.imc || "N/A"}
**Origem:** ${lead.origem}
**Data:** ${lead.hora_captura}

## Observacoes
${lead.observacoes || "Aguardando qualificacao SDR"}

## Status
- **Proximo:** SDR — Qualificacao
`;

  writeFile(ticketPath, ticket);

  return { lead_file: filePath, ticket_file: ticketPath, lead_id: lead.id };
}

// ============================================================
// INGERIR LEAD (funcao principal)
// ============================================================
function ingerirLead(data) {
  const erros = validarLead(data);
  if (erros.length > 0) {
    return { status: "erro", erros };
  }

  const lead = normalizarLead(data);
  const saved = salvarLead(lead);

  log("📥 LEAD", `"${lead.nome}" de ${lead.cidade}/${lead.estado} - ${lead.produto} (${lead.origem})`);

  return {
    status: "lead_capturado",
    id: lead.id,
    nome: lead.nome,
    cidade: lead.cidade,
    estado: lead.estado,
    produto: lead.produto,
    imc: lead.imc,
    origem: lead.origem,
    arquivo: saved.lead_file,
    ticket: saved.ticket_file,
    encaminhado_para: "SDR",
  };
}

// ============================================================
// INGERIR LOTE DE LEADS (CSV ou JSON array)
// ============================================================
function ingerirLote(leads) {
  const resultados = [];
  let sucesso = 0;
  let erros = 0;

  for (const data of leads) {
    try {
      const r = ingerirLead(data);
      if (r.status === "lead_capturado") {
        sucesso++;
        resultados.push(r);
      } else {
        erros++;
        resultados.push(r);
      }
    } catch (e) {
      erros++;
      resultados.push({ status: "erro", erro: e.message, data });
    }
  }

  log("📦 LOTE", `${sucesso} leads importados, ${erros} erros`);

  return {
    status: "lote_processado",
    total: leads.length,
    sucesso,
    erros,
    resultados,
  };
}

// ============================================================
// PARSE DE CSV
// ============================================================
function parseCSV(csvContent) {
  const lines = csvContent.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const leads = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length !== headers.length) continue;

    const lead = {};
    for (let j = 0; j < headers.length; j++) {
      lead[headers[j]] = values[j];
    }
    leads.push(lead);
  }

  return leads;
}

module.exports = { ingerirLead, ingerirLote, parseCSV, validarLead, normalizarLead, gerarID };
