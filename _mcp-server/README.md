# MCP Server — Holding IA

Servidor MCP (Model Context Protocol) da Holding IA. Orquestra 20 agentes de IA especializados em vendas, mídia copy e operações.

## Estrutura

```
_mcp-server/
├── server.js              # Servidor MCP principal (stdio)
├── holding-full.js         # Servidor HTTP (porta 3000) com LLM
├── src/
│   ├── agents.js           # Registro de 20 agentes
│   ├── handlers.js         # Roteamento de tools → agentes
│   ├── tickets.js          # Criação/leitura de tickets
│   ├── reports.js          # Criação/leitura de reports
│   ├── vault.js            # Acesso ao Obsidian Vault
│   ├── utils.js            # Utilitários (datas, paths)
│   └── tools/
│       └── index.js        # Definição das tools MCP
├── crm-engine.js           # Engine de CRM (ingestão de leads)
├── ingest-leads.js         # Ingestão de leads CSV
├── crew_agents/            # Agentes CrewAI (Python)
└── server.log              # Log de execução
```

## Agentes (20)

### Vendas (3)
- **Vendedor** — Registra vendas
- **Closer** — Registra fechamentos
- **PreQualificador** — Qualifica leads

### Operações (7)
- **SDR** — Inicia contato com leads
- **Analista** — Gera análises de dados
- **Roteirista** — Cria roteiros
- **CEO** — Registra decisões executivas
- **Nutricao** — Gerencia nutrição de leads
- **Monitor** — Emite alertas
- **Jarvis** — Comandos gerais

### Mídia Copy (10)
- **EstrategistaMidia** — Define estratégias de mídia
- **CopywriterSenior** — Produz copies
- **CriativoVisual** — Gera criativos visuais
- **GestorTrafego** — Configura campanhas pagas
- **SocialMedia** — Gerencia mídia orgânica
- **VideoEditorIA** — Edita vídeos
- **AnalistaMetricas** — Analisa métricas
- **ArquitetoFunis** — Otimiza funis
- **CRMMarketing** — Executa campanhas de CRM
- **AutomacaoCampanhas** — Orquestra pipeline

## Barramentos

- **_Tickets/** — Tickets unificados (vendas + mídia)
- **_Reports/** — Reports unificados (vendas + mídia)

## Tools MCP

| Tool | Descrição |
|------|-----------|
| `holding_diagnostico` | Diagnóstico completo do sistema |
| `holding_listar_agentes` | Lista agentes registrados |
| `holding_listar_produtos` | Lista produtos |
| `holding_listar_tickets` | Lista tickets |
| `holding_listar_reports` | Lista reports |
| `holding_ler_nota` | Lê nota do vault |
| `holding_criar_nota` | Cria nota no vault |
| `agente_*_executar` | Executa agente específico |
| `orquestrador_executar` | Roteia demanda automaticamente |

## Como rodar

```bash
# Servidor MCP (stdio)
node server.js

# Servidor HTTP com LLM
node holding-full.js
```
