// ==================== TOOLS ====================
// Definicoes das tools MCP expostas pelo servidor

const { listarAgentesRegistrados } = require('../agents');

function getToolDefinitions() {
  return [
    {
      name: 'holding_diagnostico',
      description: 'Diagnostico completo da holding — estrutura, agentes, tickets, reports e status operacional.',
      inputSchema: { type: 'object', properties: {}, required: [] },
    },
    {
      name: 'holding_listar_agentes',
      description: 'Lista todos os agentes IA registrados na holding.',
      inputSchema: { type: 'object', properties: {}, required: [] },
    },
    {
      name: 'holding_listar_produtos',
      description: 'Lista todos os produtos do portfolio.',
      inputSchema: { type: 'object', properties: {}, required: [] },
    },
    {
      name: 'holding_listar_tickets',
      description: 'Lista todos os tickets (vendas e midia) no sistema unificado.',
      inputSchema: {
        type: 'object',
        properties: {
          status: { type: 'string', description: 'Filtrar por status (pendente, concluido, etc.)' },
        },
        required: [],
      },
    },
    {
      name: 'holding_listar_reports',
      description: 'Lista todos os reports gerados.',
      inputSchema: { type: 'object', properties: {}, required: [] },
    },
    {
      name: 'holding_ler_nota',
      description: 'Le o conteudo de uma nota do vault.',
      inputSchema: {
        type: 'object',
        properties: {
          caminho: { type: 'string', description: 'Caminho relativo da nota no vault' },
        },
        required: ['caminho'],
      },
    },
    {
      name: 'holding_criar_nota',
      description: 'Cria uma nova nota no vault.',
      inputSchema: {
        type: 'object',
        properties: {
          caminho: { type: 'string', description: 'Caminho relativo da nota' },
          conteudo: { type: 'string', description: 'Conteudo da nota em markdown' },
        },
        required: ['caminho', 'conteudo'],
      },
    },
    // Agentes de Vendas
    {
      name: 'agente_vendedor_executar',
      description: 'Executa o agente Vendedor — registra uma venda.',
      inputSchema: {
        type: 'object',
        properties: {
          lead: { type: 'string', description: 'Nome do lead' },
          produto: { type: 'string', description: 'Produto vendido' },
          valor: { type: 'number', description: 'Valor da venda' },
          canal: { type: 'string', description: 'Canal da venda' },
          observacoes: { type: 'string', description: 'Observacoes' },
        },
        required: [],
      },
    },
    {
      name: 'agente_closer_executar',
      description: 'Executa o agente Closer — registra um fechamento.',
      inputSchema: {
        type: 'object',
        properties: {
          lead: { type: 'string' },
          produto: { type: 'string' },
          valor: { type: 'number' },
          etapa: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_pre_qualificador_executar',
      description: 'Executa o agente Pre-Qualificador — qualifica um lead.',
      inputSchema: {
        type: 'object',
        properties: {
          lead: { type: 'string' },
          produto: { type: 'string' },
          score: { type: 'number' },
          interesse: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    // Agentes de Operacoes
    {
      name: 'agente_sdr_executar',
      description: 'Executa o agente SDR — inicia contato com lead.',
      inputSchema: {
        type: 'object',
        properties: {
          lead: { type: 'string' },
          produto: { type: 'string' },
          canal: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_analista_executar',
      description: 'Executa o agente Analista — gera analise de dados.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          dados: { type: 'string' },
          insights: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_roteirista_executar',
      description: 'Executa o agente Roteirista — cria roteiros.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          tipo_roteiro: { type: 'string' },
          conteudo: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_ceo_executar',
      description: 'Executa o agente CEO — registra decisao executiva.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          decisao: { type: 'string' },
          contexto: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_nutricao_executar',
      description: 'Executa o agente Nutricao — gerencia nutricao de leads.',
      inputSchema: {
        type: 'object',
        properties: {
          lead: { type: 'string' },
          produto: { type: 'string' },
          etapa: { type: 'string' },
          acao: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_monitor_executar',
      description: 'Executa o agente Monitor — emite alertas.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          alerta: { type: 'string' },
          metrica: { type: 'string' },
          valor: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_jarvis_executar',
      description: 'Executa o agente Jarvis — comando geral.',
      inputSchema: {
        type: 'object',
        properties: {
          comando: { type: 'string' },
          contexto: { type: 'string' },
          resultado: { type: 'string' },
        },
        required: [],
      },
    },
    // Agentes de Midia Copy
    {
      name: 'agente_estrategista_midia_executar',
      description: 'Executa o agente Estrategista de Midia — define estrategia de campanha.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          canal: { type: 'string' },
          budget: { type: 'string' },
          publico_alvo: { type: 'string' },
          objetivo: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_copywriter_senior_executar',
      description: 'Executa o agente Copywriter Senior — produz copy.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          canal: { type: 'string' },
          tom_voz: { type: 'string' },
          gatilho: { type: 'string' },
          headline: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_criativo_visual_executar',
      description: 'Executa o agente Criativo Visual — produz imagens e banners.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          canal: { type: 'string' },
          formato: { type: 'string' },
          paleta_cores: { type: 'string' },
          estilo: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_gestor_trafego_executar',
      description: 'Executa o agente Gestor de Trafego — configura campanhas pagas.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          canal: { type: 'string' },
          budget_diario: { type: 'number' },
          estrategia_lance: { type: 'string' },
          publico_alvo: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_social_media_executar',
      description: 'Executa o agente Social Media — agenda posts organicos.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          canal: { type: 'string' },
          tipo_post: { type: 'string' },
          hashtags: { type: 'string' },
          legenda: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_video_editor_ia_executar',
      description: 'Executa o agente Video Editor IA — produz videos.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          canal: { type: 'string' },
          tipo_video: { type: 'string' },
          duracao: { type: 'string' },
          formato: { type: 'string' },
          roteiro: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_analista_metricas_executar',
      description: 'Executa o agente Analista de Metricas — gera relatorio de performance.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          periodo: { type: 'string' },
          metricas: { type: 'object' },
          insights: { type: 'string' },
          recomendacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_arquiteto_funis_executar',
      description: 'Executa o agente Arquiteto de Funis — otimiza funis de conversao.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          etapa_funil: { type: 'string' },
          acoes: { type: 'string' },
          gatilhos: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_crm_marketing_executar',
      description: 'Executa o agente CRM Marketing — configura campanhas de relacionamento.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          tipo_campanha: { type: 'string' },
          segmentacao: { type: 'string' },
          mensagem: { type: 'string' },
          canal_disparo: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    {
      name: 'agente_automacao_campanhas_executar',
      description: 'Executa o agente Automacao de Campanhas — configura pipelines.',
      inputSchema: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          produto: { type: 'string' },
          acao: { type: 'string' },
          configuracao: { type: 'string' },
          observacoes: { type: 'string' },
        },
        required: [],
      },
    },
    // Orquestrador
    {
      name: 'orquestrador_executar',
      description: 'Orquestrador — roteia demandas para o agente correto baseado em linguagem natural.',
      inputSchema: {
        type: 'object',
        properties: {
          demanda: { type: 'string', description: 'Descricao da demanda em linguagem natural' },
          dados: { type: 'string', description: 'Dados adicionais para o agente' },
        },
        required: ['demanda'],
      },
    },
  ];
}

module.exports = { getToolDefinitions };
