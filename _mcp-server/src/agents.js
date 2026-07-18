// ==================== AGENTS ====================
// Registro de agentes e handlers

const path = require('path');
const { VAULT_ROOT, hoje, agora, writeMarkdownFile } = require('./utils');
const { criarTicket } = require('./tickets');
const { criarReport } = require('./reports');

const AGENTES_REGISTRY = {};

function registrarAgente(nome, handler) {
  AGENTES_REGISTRY[nome] = handler;
}

function getAgente(nome) {
  return AGENTES_REGISTRY[nome];
}

function listarAgentesRegistrados() {
  return Object.keys(AGENTES_REGISTRY);
}

// ==================== AGENTES DE VENDAS ====================

registrarAgente('Vendedor', async ({ lead, produto, valor, canal, observacoes }) => {
  const titulo = `Venda_${lead || 'lead'}`;
  return criarTicket({
    tipo: 'venda',
    agente: 'vendedor',
    titulo,
    produto: produto || 'geral',
    status: 'venda_registrada',
    prioridade: 'alta',
    dados: {
      lead: lead || 'nao_informado',
      valor: valor || 0,
      canal: canal || 'whatsapp',
      observacoes: observacoes || '',
    },
  });
});

registrarAgente('Closer', async ({ lead, produto, valor, etapa, observacoes }) => {
  const titulo = `Fechamento_${lead || 'lead'}`;
  return criarTicket({
    tipo: 'fechamento',
    agente: 'closer',
    titulo,
    produto: produto || 'geral',
    status: etapa || 'negociacao',
    prioridade: 'alta',
    dados: {
      lead: lead || 'nao_informado',
      valor: valor || 0,
      etapa: etapa || 'negociacao',
      observacoes: observacoes || '',
    },
  });
});

registrarAgente('PreQualificador', async ({ lead, produto, score, interesse, observacoes }) => {
  const titulo = `Qualificacao_${lead || 'lead'}`;
  return criarTicket({
    tipo: 'qualificacao',
    agente: 'pre_qualificador',
    titulo,
    produto: produto || 'geral',
    status: 'qualificado',
    prioridade: 'media',
    dados: {
      lead: lead || 'nao_informado',
      score: score || 0,
      interesse: interesse || 'medio',
      observacoes: observacoes || '',
    },
  });
});

// ==================== AGENTES DE OPERACOES ====================

registrarAgente('SDR', async ({ lead, produto, canal, observacoes }) => {
  const titulo = `SDR_${lead || 'lead'}`;
  return criarTicket({
    tipo: 'sdr',
    agente: 'sdr',
    titulo,
    produto: produto || 'geral',
    status: 'contato_iniciado',
    prioridade: 'alta',
    dados: {
      lead: lead || 'nao_informado',
      canal: canal || 'whatsapp',
      observacoes: observacoes || '',
    },
  });
});

registrarAgente('Analista', async ({ titulo, produto, dados, insights }) => {
  return criarReport({
    tipo: 'analise',
    agente: 'analista',
    titulo: titulo || 'Analise',
    produto: produto || 'geral',
    status: 'analise_gerada',
    dados: {
      dados: dados || '',
      insights: insights || '',
    },
  });
});

registrarAgente('Roteirista', async ({ titulo, produto, tipo_roteiro, conteudo }) => {
  return criarTicket({
    tipo: 'roteiro',
    agente: 'roteirista',
    titulo: titulo || 'Roteiro',
    produto: produto || 'geral',
    status: 'roteiro_criado',
    prioridade: 'media',
    dados: {
      tipo_roteiro: tipo_roteiro || 'vendas',
      conteudo: conteudo || '',
    },
  });
});

registrarAgente('CEO', async ({ titulo, decisao, contexto }) => {
  return criarReport({
    tipo: 'decisao_ceo',
    agente: 'ceo',
    titulo: titulo || 'Decisao CEO',
    produto: 'holding',
    status: 'decisao_registrada',
    dados: {
      decisao: decisao || '',
      contexto: contexto || '',
    },
  });
});

registrarAgente('Nutricao', async ({ lead, produto, etapa, acao }) => {
  return criarTicket({
    tipo: 'nutricao',
    agente: 'nutricao',
    titulo: `Nutricao_${lead || 'lead'}`,
    produto: produto || 'geral',
    status: etapa || 'em_nutricao',
    prioridade: 'media',
    dados: {
      lead: lead || 'nao_informado',
      etapa: etapa || 'nutricao',
      acao: acao || '',
    },
  });
});

registrarAgente('Monitor', async ({ titulo, alerta, metrica, valor }) => {
  return criarReport({
    tipo: 'monitor',
    agente: 'monitor',
    titulo: titulo || 'Alerta',
    produto: 'holding',
    status: 'alerta_emitido',
    dados: {
      alerta: alerta || '',
      metrica: metrica || '',
      valor: valor || '',
    },
  });
});

registrarAgente('Jarvis', async ({ comando, contexto, resultado }) => {
  return criarReport({
    tipo: 'jarvis',
    agente: 'jarvis',
    titulo: `Jarvis_${comando ? comando.slice(0, 30) : 'comando'}`,
    produto: 'holding',
    status: 'comando_executado',
    dados: {
      comando: comando || '',
      contexto: contexto || '',
      resultado: resultado || '',
    },
  });
});

// ==================== AGENTES DE MIDIA COPY ====================

registrarAgente('EstrategistaMidia', async ({ titulo, produto, canal, budget, publico_alvo, objetivo, observacoes }) => {
  const data = hoje();
  const fileName = `Estrategia_${(titulo || 'estrategia').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  const content = `---
tipo: ticket_midia
agente: estrategista_midia
status: estrategia_definida
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
canal: ${canal || 'multicanal'}
budget: ${budget || 'nao_definido'}
publico_alvo: ${publico_alvo || 'nao_definido'}
objetivo: ${objetivo || 'nao_definido'}
---

# Estrategia de Midia: ${titulo || 'Nova Estrategia'}

## Produto
${produto || 'Geral'}

## Canal Principal
${canal || 'A definir'}

## Budget
${budget || 'A definir'}

## Publico Alvo
${publico_alvo || 'A definir'}

## Objetivo
${objetivo || 'A definir'}

## Observacoes
${observacoes || 'Estrategia definida e pronta para execucao.'}
`;
  writeMarkdownFile(ticketPath, content);
  return { status: 'estrategia_definida', ticket: ticketPath, produto: produto || 'geral', canal: canal || 'multicanal' };
});

registrarAgente('CopywriterSenior', async ({ titulo, produto, canal, tom_voz, gatilho, headline, observacoes }) => {
  const data = hoje();
  const fileName = `Copy_${(titulo || 'copy').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  const content = `---
tipo: ticket_midia
agente: copywriter_senior
status: copy_produzida
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
canal: ${canal || 'multicanal'}
tom_voz: ${tom_voz || 'autoridade'}
gatilho: ${gatilho || 'prova_social'}
---

# Copy: ${titulo || 'Nova Copy'}

## Headline
${headline || 'A definir'}

## Canal
${canal || 'A definir'}

## Tom de Voz
${tom_voz || 'Autoridade'}

## Gatilho Mental
${gatilho || 'Prova Social'}

## Observacoes
${observacoes || 'Copy produzida e pronta para revisao.'}
`;
  writeMarkdownFile(ticketPath, content);
  return { status: 'copy_produzida', ticket: ticketPath, produto: produto || 'geral', canal: canal || 'multicanal' };
});

registrarAgente('CriativoVisual', async ({ titulo, produto, canal, formato, paleta_cores, estilo, observacoes }) => {
  const data = hoje();
  const fileName = `Criativo_${(titulo || 'criativo').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  const content = `---
tipo: ticket_midia
agente: criativo_visual
status: criativo_produzido
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
canal: ${canal || 'multicanal'}
formato: ${formato || 'imagem'}
paleta_cores: ${paleta_cores || 'padrao'}
estilo: ${estilo || 'moderno'}
---

# Criativo Visual: ${titulo || 'Novo Criativo'}

## Formato
${formato || 'Imagem'}

## Canal
${canal || 'A definir'}

## Paleta de Cores
${paleta_cores || 'Padrao da marca'}

## Estilo
${estilo || 'Moderno e clean'}

## Observacoes
${observacoes || 'Criativo produzido e pronto para aprovacao.'}
`;
  writeMarkdownFile(ticketPath, content);
  return { status: 'criativo_produzido', ticket: ticketPath, produto: produto || 'geral', formato: formato || 'imagem' };
});

registrarAgente('GestorTrafego', async ({ titulo, produto, canal, budget_diario, estrategia_lance, publico_alvo, observacoes }) => {
  const data = hoje();
  const fileName = `Campanha_${(titulo || 'campanha').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  const content = `---
tipo: ticket_midia
agente: gestor_trafego
status: campanha_configurada
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
canal: ${canal || 'meta_ads'}
budget_diario: ${budget_diario || 'nao_definido'}
estrategia_lance: ${estrategia_lance || 'cpa_alvo'}
publico_alvo: ${publico_alvo || 'nao_definido'}
---

# Campanha: ${titulo || 'Nova Campanha'}

## Canal
${canal || 'Meta Ads'}

## Budget Diario
${budget_diario || 'A definir'}

## Estrategia de Lance
${estrategia_lance || 'CPA Alvo'}

## Publico Alvo
${publico_alvo || 'A definir'}

## Observacoes
${observacoes || 'Campanha configurada e pronta para ativacao.'}
`;
  writeMarkdownFile(ticketPath, content);
  return { status: 'campanha_configurada', ticket: ticketPath, produto: produto || 'geral', canal: canal || 'meta_ads' };
});

registrarAgente('SocialMedia', async ({ titulo, produto, canal, tipo_post, hashtags, legenda, observacoes }) => {
  const data = hoje();
  const fileName = `Social_${(titulo || 'post').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  const content = `---
tipo: ticket_midia
agente: social_media
status: post_agendado
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
canal: ${canal || 'instagram'}
tipo_post: ${tipo_post || 'carrossel'}
hashtags: ${hashtags || ''}
---

# Post Social Media: ${titulo || 'Novo Post'}

## Canal
${canal || 'Instagram'}

## Tipo de Post
${tipo_post || 'Carrossel'}

## Legenda
${legenda || 'A definir'}

## Hashtags
${hashtags || 'A definir'}

## Observacoes
${observacoes || 'Post agendado e pronto para publicacao.'}
`;
  writeMarkdownFile(ticketPath, content);
  return { status: 'post_agendado', ticket: ticketPath, produto: produto || 'geral', canal: canal || 'instagram' };
});

registrarAgente('VideoEditorIA', async ({ titulo, produto, canal, tipo_video, duracao, formato, roteiro, observacoes }) => {
  const data = hoje();
  const fileName = `Video_${(titulo || 'video').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  const content = `---
tipo: ticket_midia
agente: video_editor_ia
status: video_produzido
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
canal: ${canal || 'tiktok'}
tipo_video: ${tipo_video || 'curto'}
duracao: ${duracao || '30s'}
formato: ${formato || '9:16'}
---

# Video: ${titulo || 'Novo Video'}

## Canal
${canal || 'TikTok / Reels'}

## Tipo de Video
${tipo_video || 'Curto'}

## Duracao
${duracao || '30 segundos'}

## Formato
${formato || '9:16 (vertical)'}

## Roteiro
${roteiro || 'A definir'}

## Observacoes
${observacoes || 'Video produzido e pronto para aprovacao.'}
`;
  writeMarkdownFile(ticketPath, content);
  return { status: 'video_produzido', ticket: ticketPath, produto: produto || 'geral', canal: canal || 'tiktok' };
});

registrarAgente('AnalistaMetricas', async ({ titulo, produto, periodo, metricas, insights, recomendacoes }) => {
  const data = hoje();
  const fileName = `Relatorio_Metricas_${(titulo || 'relatorio').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const reportPath = path.join('03_FACTORY_AGENTES', '_Reports', fileName);

  const metricasPadrao = metricas || {
    impressoes: 0, cliques: 0, ctr: '0%', cpc: 'R$ 0,00',
    conversoes: 0, cpa: 'R$ 0,00', roas: '0x', gasto_total: 'R$ 0,00',
  };

  const content = `---
tipo: report_midia
agente: analista_metricas
status: relatorio_gerado
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
periodo: ${periodo || 'diario'}
---

# Relatorio de Metricas: ${titulo || 'Relatorio'}

## Periodo
${periodo || 'Diario'}

## Metricas
- Impressoes: ${metricasPadrao.impressoes}
- Cliques: ${metricasPadrao.cliques}
- CTR: ${metricasPadrao.ctr}
- CPC: ${metricasPadrao.cpc}
- Conversoes: ${metricasPadrao.conversoes}
- CPA: ${metricasPadrao.cpa}
- ROAS: ${metricasPadrao.roas}
- Gasto Total: ${metricasPadrao.gasto_total}

## Insights
${insights || 'Nenhum insight gerado.'}

## Recomendacoes
${recomendacoes || 'Nenhuma recomendacao.'}
`;
  writeMarkdownFile(reportPath, content);
  return { status: 'relatorio_gerado', report: reportPath, produto: produto || 'geral', periodo: periodo || 'diario' };
});

registrarAgente('ArquitetoFunis', async ({ titulo, produto, etapa_funil, acoes, gatilhos, observacoes }) => {
  const data = hoje();
  const fileName = `Funil_${(titulo || 'funil').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  const content = `---
tipo: ticket_midia
agente: arquiteto_funis
status: funil_otimizado
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
etapa_funil: ${etapa_funil || 'topo'}
---

# Funil de Conversao: ${titulo || 'Novo Funil'}

## Etapa do Funil
${etapa_funil || 'Topo'}

## Acoes
${acoes || 'A definir'}

## Gatilhos
${gatilhos || 'A definir'}

## Observacoes
${observacoes || 'Funil otimizado e pronto para operacao.'}
`;
  writeMarkdownFile(ticketPath, content);
  return { status: 'funil_otimizado', ticket: ticketPath, produto: produto || 'geral', etapa: etapa_funil || 'topo' };
});

registrarAgente('CRMMarketing', async ({ titulo, produto, tipo_campanha, segmentacao, mensagem, canal_disparo, observacoes }) => {
  const data = hoje();
  const fileName = `CRM_${(titulo || 'campanha_crm').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  const content = `---
tipo: ticket_midia
agente: crm_marketing
status: crm_configurado
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
tipo_campanha: ${tipo_campanha || 'nutricao'}
canal_disparo: ${canal_disparo || 'email'}
---

# CRM: ${titulo || 'Nova Campanha CRM'}

## Tipo de Campanha
${tipo_campanha || 'Nutricao'}

## Segmentacao
${segmentacao || 'A definir'}

## Mensagem
${mensagem || 'A definir'}

## Canal de Disparo
${canal_disparo || 'Email'}

## Observacoes
${observacoes || 'Campanha CRM configurada e pronta para disparo.'}
`;
  writeMarkdownFile(ticketPath, content);
  return { status: 'crm_configurado', ticket: ticketPath, tipo: tipo_campanha || 'nutricao', canal: canal_disparo || 'email' };
});

registrarAgente('AutomacaoCampanhas', async ({ titulo, produto, acao, configuracao, observacoes }) => {
  const data = hoje();
  const fileName = `Automacao_${(titulo || 'automacao').replace(/\s+/g, '_').slice(0, 40)}_${data}.md`;
  const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', fileName);

  const content = `---
tipo: ticket_midia
agente: automacao_campanhas
status: automacao_configurada
produto: ${produto || 'geral'}
data: ${data}
hora: ${agora()}
acao: ${acao || 'integrar'}
---

# Automacao: ${titulo || 'Nova Automacao'}

## Acao: ${acao || 'Integrar sistemas'}

## Configuracao
${configuracao || 'Pipeline de automacao configurado:\n1. Trigger: Ticket criado em _Tickets/\n2. Acao: Notificar agente responsavel\n3. Validacao: Checklist de qualidade\n4. Registro: Resultado em _Reports/'}

## Observacoes
${observacoes || 'Automacao configurada e pronta para operar.'}
`;
  writeMarkdownFile(ticketPath, content);
  return { status: 'automacao_configurada', ticket: ticketPath, acao: acao || 'integrar' };
});

module.exports = {
  AGENTES_REGISTRY,
  registrarAgente,
  getAgente,
  listarAgentesRegistrados,
};
