// ==================== HANDLERS ====================
// Roteamento de chamadas de tools para os agentes

const { AGENTES_REGISTRY } = require('./agents');
const { listarAgentes, listarProdutos, listarNotas, lerNota, criarNota, listarArquivosRecursivo, AGENTES_PATH, PRODUTOS_PATH, DATALAKE_PATH, TREASURY_PATH, BOARD_PATH, HOLD_PATH } = require('./vault');
const { listarTickets, listarTicketsPendentes } = require('./tickets');
const { listarReports } = require('./reports');
const { hoje, agora } = require('./utils');
const fs = require('fs');
const path = require('path');

function logToolCall(name, args) {
  const ts = new Date().toISOString();
  const logLine = `[${ts}] TOOL: ${name} | args: ${JSON.stringify(args || {}).slice(0, 200)}\n`;
  try { fs.appendFileSync(path.join(__dirname, '..', 'server.log'), logLine); } catch (_) {}
}

function logError(name, err) {
  const ts = new Date().toISOString();
  const errLine = `[${ts}] ERRO: ${name} | ${err.message}\n`;
  try { fs.appendFileSync(path.join(__dirname, '..', 'server.log'), errLine); } catch (_) {}
}

async function safeHandler(name, args, fn) {
  try {
    return await fn(args);
  } catch (err) {
    logError(name, err);
    return {
      erro: true,
      mensagem: `Falha ao executar ${name}: ${err.message}`,
      tool: name,
      timestamp: new Date().toISOString(),
    };
  }
}

async function handleToolCall(name, args) {
  logToolCall(name, args);
  try {
  switch (name) {
    // ==================== DIAGNOSTICO ====================
    case 'holding_diagnostico': {
      const allFiles = listarArquivosRecursivo(AGENTES_PATH);
      const agentes = listarAgentes();
      const produtos = listarProdutos();
      const tickets = listarTickets();
      const reports = listarReports();
      const pending = listarTicketsPendentes();

      const ticketsMidia = tickets.filter(t => t.includes('Estrategia_') || t.includes('Copy_') || t.includes('Criativo_') || t.includes('Campanha_') || t.includes('Social_') || t.includes('Video_') || t.includes('Funil_') || t.includes('CRM_') || t.includes('Automacao_'));
      const reportsMidia = reports.filter(r => r.includes('Relatorio_Metricas_'));

      return {
        diagnostico: {
          data: hoje(),
          horario: agora(),
          estrutura: {
            notas_total: allFiles.length,
            funcionarios_ia: agentes.length,
            produtos: produtos.length,
            tickets_criados: tickets.length,
            reports_gerados: reports.length,
          },
          operacao: {
            tickets_pendentes: pending.length,
            tickets_detalhes: pending,
            status_geral: pending.length === 0 ? 'OPERACAO LIMPA' : `${pending.length} tickets aguardando`,
          },
          agentes: Object.keys(AGENTES_REGISTRY),
          midia_copy: {
            agentes_midia: ['EstrategistaMidia', 'CopywriterSenior', 'CriativoVisual', 'GestorTrafego', 'SocialMedia', 'VideoEditorIA', 'AnalistaMetricas', 'ArquitetoFunis', 'CRMMarketing', 'AutomacaoCampanhas'],
            tickets_midia_pendentes: ticketsMidia.length,
            tickets_midia_detalhes: ticketsMidia,
            reports_midia_gerados: reportsMidia.length,
            reports_midia_detalhes: reportsMidia,
            pipeline_status: ticketsMidia.length === 0 && reportsMidia.length === 0 ? 'OCIOSO (sem demandas)' : `${ticketsMidia.length} tickets e ${reportsMidia.length} reports aguardando processamento`,
          },
          proxima_fase: 'Infraestrutura consolidada — tickets e reports unificados',
        },
      };
    }

    // ==================== CONSULTAS ====================
    case 'holding_listar_agentes':
      return { agentes: listarAgentes() };

    case 'holding_listar_produtos':
      return { produtos: listarProdutos() };

    case 'holding_listar_tickets': {
      const tickets = listarTickets();
      if (args?.status) {
        const filtered = [];
        for (const t of tickets) {
          const content = fs.readFileSync(path.join(require('./tickets').TICKETS_PATH, t), 'utf-8');
          const match = content.match(/^status:\s*(.*)$/m);
          if (match && match[1].trim() === args.status) filtered.push(t);
        }
        return { tickets: filtered, filtro: args.status };
      }
      return { tickets, pendentes: listarTicketsPendentes() };
    }

    case 'holding_listar_reports':
      return { reports: listarReports() };

    case 'holding_ler_nota':
      return { conteudo: lerNota(args.caminho) };

    case 'holding_criar_nota':
      criarNota(args.caminho, args.conteudo);
      return { status: 'nota_criada', caminho: args.caminho };

    // ==================== AGENTES DE VENDAS ====================
    case 'agente_vendedor_executar':
      return await AGENTES_REGISTRY['Vendedor'](args);

    case 'agente_closer_executar':
      return await AGENTES_REGISTRY['Closer'](args);

    case 'agente_pre_qualificador_executar':
      return await AGENTES_REGISTRY['PreQualificador'](args);

    // ==================== AGENTES DE OPERACOES ====================
    case 'agente_sdr_executar':
      return await AGENTES_REGISTRY['SDR'](args);

    case 'agente_analista_executar':
      return await AGENTES_REGISTRY['Analista'](args);

    case 'agente_roteirista_executar':
      return await AGENTES_REGISTRY['Roteirista'](args);

    case 'agente_ceo_executar':
      return await AGENTES_REGISTRY['CEO'](args);

    case 'agente_nutricao_executar':
      return await AGENTES_REGISTRY['Nutricao'](args);

    case 'agente_monitor_executar':
      return await AGENTES_REGISTRY['Monitor'](args);

    case 'agente_jarvis_executar':
      return await AGENTES_REGISTRY['Jarvis'](args);

    // ==================== AGENTES DE MIDIA COPY ====================
    case 'agente_estrategista_midia_executar':
      return await AGENTES_REGISTRY['EstrategistaMidia'](args);

    case 'agente_copywriter_senior_executar':
      return await AGENTES_REGISTRY['CopywriterSenior'](args);

    case 'agente_criativo_visual_executar':
      return await AGENTES_REGISTRY['CriativoVisual'](args);

    case 'agente_gestor_trafego_executar':
      return await AGENTES_REGISTRY['GestorTrafego'](args);

    case 'agente_social_media_executar':
      return await AGENTES_REGISTRY['SocialMedia'](args);

    case 'agente_video_editor_ia_executar':
      return await AGENTES_REGISTRY['VideoEditorIA'](args);

    case 'agente_analista_metricas_executar':
      return await AGENTES_REGISTRY['AnalistaMetricas'](args);

    case 'agente_arquiteto_funis_executar':
      return await AGENTES_REGISTRY['ArquitetoFunis'](args);

    case 'agente_crm_marketing_executar':
      return await AGENTES_REGISTRY['CRMMarketing'](args);

    case 'agente_automacao_campanhas_executar':
      return await AGENTES_REGISTRY['AutomacaoCampanhas'](args);

    // ==================== ORQUESTRADOR ====================
    case 'orquestrador_executar': {
      const d = (args.demanda || '').toLowerCase();
      const dados = args.dados || '';

      if (d.includes('venda') || d.includes('vender') || d.includes('fechar')) {
        return await AGENTES_REGISTRY['Vendedor']({ lead: dados, produto: 'geral' });
      }
      if (d.includes('qualificar') || d.includes('lead') || d.includes('score')) {
        return await AGENTES_REGISTRY['PreQualificador']({ lead: dados, produto: 'geral' });
      }
      if (d.includes('estrategia') || d.includes('planejamento') || d.includes('midia')) {
        return await AGENTES_REGISTRY['EstrategistaMidia']({ titulo: dados || 'Estrategia', produto: 'geral' });
      }
      if (d.includes('copy') || d.includes('texto') || d.includes('headline') || d.includes('anuncio texto')) {
        return await AGENTES_REGISTRY['CopywriterSenior']({ titulo: dados || 'Copy', produto: 'geral' });
      }
      if (d.includes('criativo') || d.includes('imagem') || d.includes('banner') || d.includes('design')) {
        return await AGENTES_REGISTRY['CriativoVisual']({ titulo: dados || 'Criativo', produto: 'geral' });
      }
      if (d.includes('trafego') || d.includes('anuncio') || d.includes('campanha paga') || d.includes('meta ads') || d.includes('google ads')) {
        return await AGENTES_REGISTRY['GestorTrafego']({ titulo: dados || 'Campanha Paga', produto: 'geral' });
      }
      if (d.includes('social media') || d.includes('instagram') || d.includes('tiktok') || d.includes('post organico') || d.includes('engajamento')) {
        return await AGENTES_REGISTRY['SocialMedia']({ titulo: dados || 'Post Social Media', produto: 'geral' });
      }
      if (d.includes('video') || d.includes('reels') || d.includes('youtube') || d.includes('edicao')) {
        return await AGENTES_REGISTRY['VideoEditorIA']({ titulo: dados || 'Video', produto: 'geral' });
      }
      if (d.includes('metrica') || d.includes('relatorio') || d.includes('analise') || d.includes('dashboard')) {
        return await AGENTES_REGISTRY['AnalistaMetricas']({ titulo: dados || 'Relatorio', produto: 'geral' });
      }
      if (d.includes('funil') || d.includes('conversao') || d.includes('otimizar')) {
        return await AGENTES_REGISTRY['ArquitetoFunis']({ titulo: dados || 'Funil', produto: 'geral' });
      }
      if (d.includes('crm') || d.includes('email') || d.includes('whatsapp') || d.includes('nutricao')) {
        return await AGENTES_REGISTRY['CRMMarketing']({ titulo: dados || 'CRM', produto: 'geral' });
      }
      if (d.includes('automacao') || d.includes('pipeline') || d.includes('integracao') || d.includes('zapier')) {
        return await AGENTES_REGISTRY['AutomacaoCampanhas']({ titulo: dados || 'Automacao', produto: 'geral' });
      }

      return { status: 'nao_roteado', mensagem: 'Nenhum agente encontrado para esta demanda. Use um agente especifico.', demanda: args.demanda };
    }

    default:
      return { erro: `Tool desconhecida: ${name}` };
  }
  } catch (err) {
    logError(name, err);
    return {
      erro: true,
      mensagem: `Erro interno ao processar ${name}: ${err.message}`,
      tool: name,
      timestamp: new Date().toISOString(),
    };
  }
}

module.exports = { handleToolCall };
