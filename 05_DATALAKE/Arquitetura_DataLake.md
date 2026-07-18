# Arquitetura do DataLake — Memória Corporativa

> "O DataLake não é um banco de dados. É a memória de longo prazo da holding."

## Propósito

Centralizar, estruturar e disponibilizar todos os dados operacionais da holding para consumo por agentes, análises e aprendizado contínuo.

## Arquitetura em Camadas

```
┌────────────────────────────────────────────────────────────┐
│                   CAMADA DE CONSUMO                        │
│  Agentes | Relatórios | Dashboards | Insights             │
├────────────────────────────────────────────────────────────┤
│                   CAMADA DE SERVIÇO                        │
│  APIs | Webhooks | MCP Tools | Queries                    │
├────────────────────────────────────────────────────────────┤
│                   CAMADA DE PROCESSAMENTO                  │
│  ETL | Clusterização | Análise | Scoring                  │
├────────────────────────────────────────────────────────────┤
│                   CAMADA BRUTA (RAW)                       │
│  Leads | Vendas | Campanhas | Interações | Logs           │
└────────────────────────────────────────────────────────────┘
```

## Estrutura de Diretórios

```
05_DATALAKE/
├── Clientes/           → Dados mestres de clientes
│   ├── CRM/            → Interações no CRM
│   ├── Captacao/       → Leads por data
│   └── Segmentos/      → Grupos e clusters
├── Vendas/             → Transações comerciais
│   ├── Fechadas/       → Vendas concluídas
│   ├── Perdidas/       → Oportunidades perdidas
│   └── Funil/          → Estado do funil
├── Campanhas/          → Performance de mídia
│   ├── Meta/           → Meta Ads
│   ├── Google/         → Google Ads
│   ├── TikTok/         → TikTok Ads
│   └── Organico/       → Tráfego orgânico
├── Concorrentes/       → Inteligência competitiva
├── Mercado/            → Dados de mercado
├── Metricas/           → KPIs e indicadores
│   ├── Diarias/        → Métricas diárias
│   ├── Semanais/       → Métricas semanais
│   └── Mensais/        → Métricas mensais
└── Logs/               → Logs do sistema
```

## Schema de Dados

### Lead
```yaml
id: "LEAD-20260713-0001"
data_captura: "2026-07-13T10:30:00"
nome: "Maria Silva"
telefone: "11987654321"
email: "maria@email.com"
produto: "obesidade"  # obesidade | estetica | dados_ia
origem: "meta_ads"     # meta_ads | google_ads | tiktok | organico | indicacao
score: 72              # 0-100
status: "novo"         # novo | qualificado | nutrição | fechamento | convertido | perdido
observacoes: ""
```

### Venda
```yaml
id: "VENDA-20260713-0001"
data: "2026-07-13T14:00:00"
lead_id: "LEAD-20260713-0001"
produto: "obesidade"
plano: "Metodo_Definitivo"
valor: 497
forma_pagamento: "pix"
comissao_agente: "closer-001"
status: "confirmada"
```

### Campanha
```yaml
id: "CAMP-20260713-0001"
nome: "Obesidade_Q3_Meta"
plataforma: "meta_ads"
produto: "obesidade"
orcamento_diario: 200
orcamento_total: 6000
periodo_inicio: "2026-07-01"
periodo_fim: "2026-09-30"
segmentacao: "mulheres_25_45_sp"
status: "ativa"
metricas:
  impressoes: 150000
  cliques: 4500
  ctr: 0.03
  cpc: 0.44
  leads: 45
  cpl: 44.44
  vendas: 8
  receita: 3976
  roas: 3.31
```

## Política de Dados

| Aspecto | Regra |
|---------|-------|
| Retenção de leads não convertidos | 90 dias |
| Retenção de clientes | Indefinido (ativo permanente) |
| Retenção de logs | 30 dias |
| Backup | Diário automático |
| Privacidade | LGPD compliance (anonimizar após 90 dias sem conversão) |
| Acesso | Todos os agentes têm acesso de leitura |
| Escrita | Apenas o agente responsável pelo dado |

## Alimentação do DataLake

### Automática (via sistema)
- Leads de formulários → `Clientes/Captacao/`
- Vendas do checkout → `Vendas/Fechadas/`
- Métricas de campanhas → `Campanhas/[plataforma]/`
- Logs do sistema → `Logs/`

### Manual (via agentes)
- Insights → `../04_TREASURY_INTELECTUAL/04_Licoes_Aprendidas/`
- Análises → `Metricas/`
- Dados de concorrentes → `Concorrentes/`

## Consultas Úteis

```sql
-- Leads por produto hoje
SELECT produto, COUNT(*) FROM leads WHERE data = TODAY() GROUP BY produto

-- CAC por canal este mês
SELECT origem, SUM(gasto_midia) / COUNT(DISTINCT lead_id) as cac
FROM campanhas JOIN leads ON campanha.id = lead.campanha_id
WHERE mes = CURRENT_MONTH GROUP BY origem

-- ROAS por produto
SELECT produto, SUM(receita) / SUM(gasto_midia) as roas
FROM vendas JOIN campanhas ON venda.campanha_id = campanha.id
WHERE mes = CURRENT_MONTH GROUP BY produto
```

---

`#datalake #arquitetura #dados #memoria #core`
