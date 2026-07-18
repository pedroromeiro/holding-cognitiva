// ============================================================
// CRM ENGINE — Automacao Inteligente de Vendas
// Integra: Tags + Copy + Agentes IA + Sequencias
// ============================================================
//
// USO: Este modulo e carregado pelo sistema-vendas.js
// ============================================================

const fs = require('fs');
const path = require('path');
const http = require('http');

const VAULT = path.resolve(__dirname, '..');

function hoje() { return new Date().toISOString().split('T')[0]; }
function agora() { return new Date().toISOString().replace('T', ' ').slice(0, 19); }

function writeFile(relativePath, content) {
  const fullPath = path.join(VAULT, relativePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
}
function log(msg) { console.log(`  🧠 [${new Date().toLocaleTimeString('pt-BR')}] ${msg}`); }

// ============================================================
// 1. SISTEMA DE TAGS AUTOMATICAS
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
    try {
      if (regra.test(lead)) tags.push(regra.tag);
    } catch(e) {}
  }
  return [...new Set(tags)];
}

// ============================================================
// 2. BIBLIOTECA DE COPY DINAMICA
// ============================================================

const COPY_LIBRARY = {
  // --- ABERTURAS ---
  abertura_urgencia: (lead) => `Oi ${lead.nome}, tudo bem? Aqui é da Holding Cognitiva.
Vi seu diagnóstico e seu IMC deu ${lead.imc || '--'} — isso merece atenção.
Mas calma, porque você está no lugar certo. Já ajudamos mais de 500 pessoas em SP.
Me responde: qual seu maior medo quando o assunto é emagrecer?`,

  abertura_padrao: (lead) => `Oi ${lead.nome}! Tudo bem? Recebi seu diagnóstico e já analisei seu perfil.
Vi que você está buscando melhorar a saúde — e o momento de agir é agora.
Me conta: o que você já tentou fazer que não deu certo?`,

  abertura_estetica: (lead) => `Oi ${lead.nome}! Tudo bem? Vi que você tem interesse em estética corporal.
Posso te explicar como nosso programa pode te ajudar a alcançar o resultado que você deseja?
São 2 minutinhos só.`,

  // --- OFERTAS ---
  oferta_padrao: (lead) => `${lead.nome}, baseado no seu diagnóstico, tenho a recomendação ideal:
📦 Programa de Reeducação Alimentar Acelerada
⏱ 21 dias de acompanhamento
✅ Resultado garantido ou seu dinheiro de volta
💰 De R$ 597 por apenas R$ 297 à vista ou 6x de R$ 54,30
Qual forma é melhor pra você?`,

  oferta_urgencia: (lead) => `${lead.nome}, seu caso é prioridade para nós.
Com IMC ${lead.imc}, recomendamos início imediato no programa intensivo.
⏱ Início: amanhã
💰 Investimento: R$ 297 (ou 6x R$ 54,30)
🎯 Meta: ${lead.peso ? (lead.peso - 8).toFixed(0) : '--'}kg em 21 dias
Quer garantir sua vaga?`,

  // --- OBJECOES ---
  objecao_preco: (lead) => `Entendo, ${lead.nome}. Parece investimento.
Mas deixa eu perguntar: quanto você já gastou com dietas ou academias que não funcionaram?
Se eu te garantir resultado em 21 dias, esse valor vale a pena?
O risco é todo meu — garantia de 7 dias.`,

  objecao_tempo: (lead) => `Sei que a rotina é corrida. O programa é 100% online e leva só 15 minutinhos por dia. Você faz no horário que couber. Bora tentar?`,

  objecao_medo: (lead) => `Entendo seu receio, ${lead.nome}. Já tentou antes e não funcionou.
A diferença é que nosso método não é dieta — é reeducação.
Sem passar fome, sem efeito sanfona.
E tem garantia de 7 dias: se não funcionar, devolvo 100%.`,

  // --- FECHAMENTO ---
  fechamento_alternativa: (lead) => `Qual formato funciona melhor?
🅰️ À vista: R$ 297 (economiza R$ 28)
🅱️ Parcelado: 6x de R$ 54,30`,

  fechamento_escassez: (lead) => `${lead.nome}, temos ${Math.floor(Math.random() * 10 + 5)} vagas restantes nesta turma.
Quando lotar, só mês que vem. Quer garantir a sua?`,

  fechamento_ultimato: (lead) => `${lead.nome}, fiz uma análise completa e você é o perfil ideal.
Mas as vagas são limitadas. Me avisa até hoje 20h se quiser garantir.
Se não, sem pressão — a porta continua aberta.`,

  // --- POS-VENDA ---
  pos_venda: (lead) => `🎉 FECHOU, ${lead.nome}! Seja bem-vindo! 🚀
1️⃣ Pagamento confirmado
2️⃣ Em instantes você receberá seu acesso
3️⃣ Começamos amanhã! Qualquer dúvida, chama! 💪`,

  // --- NUTRICAO ---
  nutricao_d1: (lead) => `Oi ${lead.nome}! Passando pra saber se você pensou sobre o que conversamos.
Sei que é uma decisão importante. Quer ver o resultado de uma cliente sua conhecida?
Ela perdeu 8kg no primeiro mês. Quer saber como?`,

  nutricao_d3: (lead) => `${lead.nome}, sabe a Carla? Ela chegou aqui com 92kg, já tinha tentado de tudo.
Em 21 dias perdeu 8kg. O segredo? Não foi força de vontade — foi método.`,

  nutricao_d7: (lead) => `Essa é minha última mensagem, ${lead.nome}. (Não gosto de encher o saco.)
Quando você decidir que é hora, é só chamar. Prometo não falar "eu te avisei". 😉`,

  // --- INDICACAO ---
  indicacao: (lead) => `Ei ${lead.nome}, tudo bem? Temos um programa de indicação!
Você ganha R$ 50 por cada amigo que entrar. É só compartilhar:
${'https://divorce-scoop-ultra-troubleshooting.trycloudflare.com/landing'}
Vamos crescer juntos! 💪`,
};

// ============================================================
// 3. SEQUENCIAS AUTOMATICAS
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
// 4. MOTOR DE AUTOMACAO
// ============================================================

function determinarFluxo(lead, tags) {
  const temTag = (t) => tags.includes(t);
  const score = lead.score || 0;

  // Prioridade maxima: IMC alto + acabou de chegar
  if (temTag("imc:acima_30") && lead.status === "novo") {
    return { fluxo: "sdr_imediato", prioridade: "maxima", prazo: "5 minutos" };
  }

  // Lead quente: score alto
  if (score >= 70) {
    return { fluxo: "sdr_imediato", prioridade: "alta", prazo: "30 minutos" };
  }

  // Lead morno: nutricao
  if (score >= 40 && score < 70) {
    return { fluxo: "nutricao_5_passos", prioridade: "media", prazo: "D+1" };
  }

  // Lead frio: depende da origem
  if (temTag("origem:telegram")) {
    return { fluxo: "sdr_imediato", prioridade: "media", prazo: "1 hora" };
  }
  if (temTag("origem:meta_ads")) {
    return { fluxo: "sdr_imediato", prioridade: "alta", prazo: "15 minutos" };
  }

  // Fallback
  return { fluxo: "sdr_imediato", prioridade: "normal", prazo: "1 hora" };
}

function selecionarCopy(lead, tags, fluxo, contexto) {
  const copies = [];

  // Baseado no fluxo, seleciona a copy de abertura
  if (fluxo.fluxo === "sdr_imediato") {
    if (tags.includes("imc:acima_30") || tags.includes("imc:acima_35")) {
      copies.push({ tipo: "abertura", texto: COPY_LIBRARY.abertura_urgencia(lead) });
    } else if (tags.includes("produto:estetica")) {
      copies.push({ tipo: "abertura", texto: COPY_LIBRARY.abertura_estetica(lead) });
    } else {
      copies.push({ tipo: "abertura", texto: COPY_LIBRARY.abertura_padrao(lead) });
    }

    // Ja prepara a oferta
    if (tags.includes("imc:acima_30")) {
      copies.push({ tipo: "oferta", texto: COPY_LIBRARY.oferta_urgencia(lead) });
    } else {
      copies.push({ tipo: "oferta", texto: COPY_LIBRARY.oferta_padrao(lead) });
    }

    // Prepara tecnicas de fechamento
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
// 5. REGISTRAR ACAO NO CRM (OBSIDIAN)
// ============================================================

function registrarAcaoCRM(lead, tipo, conteudo) {
  const data = hoje();
  const nomeArquivo = `CRM_${lead.nome.replace(/\s+/g, '_')}_${data}.md`;
  const pasta = `05_DATALAKE/Clientes/CRM`;

  writeFile(`${pasta}/${nomeArquivo}`, `---
tipo: acao_crm
lead: "${lead.nome}"
telefone: "${lead.telefone || ''}"
acao: "${tipo}"
data: ${data}
hora: ${agora()}
---

# CRM - ${lead.nome} - ${tipo}

**Data:** ${agora()}

## Conteudo da Acao
${conteudo}

## Tags
${(lead.tags || []).map(t => `- ${t}`).join('\n')}

## Fluxo
${lead.fluxo_atual || 'Nao definido'}
`);

  log(`CRM: ${tipo} para ${lead.nome}`);
}

// ============================================================
// 6. FUNCAO PRINCIPAL — Processar Lead no CRM
// ============================================================

function processarLeadCRM(lead) {
  // 1. Gerar tags
  const tags = gerarTags(lead);
  lead.tags = tags;

  // 2. Determinar fluxo
  const fluxo = determinarFluxo(lead, tags);
  lead.fluxo_atual = fluxo.nome || fluxo.fluxo;

  // 3. Selecionar copies
  const copies = selecionarCopy(lead, tags, fluxo, {});

  // 4. Registrar no CRM
  registrarAcaoCRM(lead, "lead_capturado",
    `Lead capturado via ${lead.origem}\nTags: ${tags.join(', ')}\nFluxo: ${fluxo.fluxo}\nPrioridade: ${fluxo.prioridade}\nPrazo: ${fluxo.prazo}\n\nCopy de abertura:\n${copies[0]?.texto || 'N/A'}`
  );

  // 5. Criar ticket detalhado para o SDR
  const ticketPath = `03_FACTORY_AGENTES/_Tickets/CRM_${lead.nome.replace(/\s+/g, '_')}_${hoje()}.md`;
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

## Script de Abordagem (Copy #1)
${copies[0]?.texto || 'N/A'}

## Sequencia Completa
${copies.map((c, i) => `${i+1}. [${c.tipo}] ${c.texto.slice(0, 80)}...`).join('\n')}

## Objecoes Previstas
- Preco: "${COPY_LIBRARY.objecao_preco(lead).slice(0, 100)}..."
- Tempo: "${COPY_LIBRARY.objecao_tempo(lead).slice(0, 100)}..."
- Medo: "${COPY_LIBRARY.objecao_medo(lead).slice(0, 100)}..."
`);

  return {
    lead,
    tags,
    fluxo,
    copies,
    ticket: ticketPath,
  };
}

// ============================================================
// 7. API DO CRM (chamado pelo sistema-vendas.js)
// ============================================================

function criarRotasCRM(server) {
  const url = require('url');

  // POST /api/crm/processar — Processar lead no CRM
  server.on('request-crm', async (req, res, parsedUrl, method, body, jsonFn) => {
    if (method === 'POST' && parsedUrl.pathname === '/api/crm/processar') {
      if (!body || !body.nome) {
        jsonFn(res, 400, { erro: 'Nome do lead obrigatorio' });
        return;
      }
      const resultado = processarLeadCRM(body);
      jsonFn(res, 200, {
        status: 'lead_processado',
        tags: resultado.tags,
        fluxo: resultado.fluxo.fluxo,
        copias_preparadas: resultado.copies.length,
        copia_abertura: resultado.copies[0]?.texto || '',
        ticket: resultado.ticket,
      });
      return true;
    }

    // GET /api/crm/sequencias — Listar sequencias disponiveis
    if (method === 'GET' && parsedUrl.pathname === '/api/crm/sequencias') {
      const lista = Object.entries(SEQUENCIAS).map(([key, seq]) => ({
        id: key,
        nome: seq.nome,
        passos: seq.passos.length,
      }));
      jsonFn(res, 200, { sequencias: lista });
      return true;
    }

    // GET /api/crm/copias — Listar biblioteca de copias
    if (method === 'GET' && parsedUrl.pathname === '/api/crm/copias') {
      jsonFn(res, 200, { copias: Object.keys(COPY_LIBRARY) });
      return true;
    }

    return false;
  });
}

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  processarLeadCRM,
  gerarTags,
  determinarFluxo,
  selecionarCopy,
  registrarAcaoCRM,
  COPY_LIBRARY,
  SEQUENCIAS,
  criarRotasCRM,
};
