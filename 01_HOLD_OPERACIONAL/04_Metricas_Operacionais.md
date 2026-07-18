---
tipo: kpi
hold: operacional
status: ativo
ultima_revisao: 2026-07-13
---

# Métricas Operacionais — Dashboard da Holding

> "O que não é medido não é gerenciado. O que não é automatizado não escala."

## Painel de KPIs

```dataview
TABLE 
    cargo as "Agente",
    kpi_principal as "KPI",
    status as "Status"
FROM "/03_FACTORY_AGENTES"
WHERE tipo = "funcionario_agente"
SORT status ASC
```

## Métricas de Vendas

| Métrica | Frequência | Fórmula | Saudável | Alerta | Crítico |
|---------|-----------|---------|----------|--------|---------|
| Leads/dia | Tempo real | Contagem | > 50 | < 30 | < 15 |
| Leads qualificados/dia | Tempo real | Score > 70 | > 15 | < 10 | < 5 |
| Vendas/dia | Tempo real | Contagem | > 5 | < 3 | < 1 |
| Receita/dia | Tempo real | Soma | > R$ 2.500 | < R$ 1.500 | < R$ 500 |
| Ticket médio | Semanal | Receita/Vendas | > R$ 200 | < R$ 150 | < R$ 100 |
| Taxa de conversão | Semanal | Vendas/Leads | > 10% | < 5% | < 3% |

## Métricas de Marketing

| Métrica | Frequência | Fórmula | Saudável | Alerta | Crítico |
|---------|-----------|---------|----------|--------|---------|
| CPL (Custo por Lead) | Diário | Gasto/Leads | < R$ 15 | > R$ 25 | > R$ 40 |
| CAC (Custo Aquisição) | Semanal | Gasto Total/Vendas | < R$ 50 | > R$ 80 | > R$ 120 |
| ROAS | Diário | Receita/Gasto | > 3x | < 2x | < 1.5x |
| CTR | Diário | Cliques/Impressões | > 2% | < 1.5% | < 1% |
| CPC | Diário | Gasto/Cliques | < R$ 1.00 | > R$ 1.50 | > R$ 2.00 |
| Impressões/dia | Diário | Contagem | > 50.000 | < 30.000 | < 15.000 |

## Métricas de Agentes

| Métrica | Frequência | Fórmula | Saudável | Alerta | Crítico |
|---------|-----------|---------|----------|--------|---------|
| Taxa de ocupação | 5 min | Ocupados/Total | 60-80% | > 85% | > 95% |
| Tempo médio de resposta | 5 min | Ticket → Início | < 5 min | > 15 min | > 30 min |
| Tarefas processadas/hora | 5 min | Contagem | > 50 | < 30 | < 15 |
| Taxa de erro | 5 min | Erros/Total | < 5% | > 10% | > 20% |
| Agentes no pool | 5 min | Contagem | > 3 | < 2 | < 1 |

## Métricas por Departamento

### Vendas
- Leads processados/dia
- Taxa de qualificação (SDR)
- Taxa de conversão (Closer)
- Tempo médio qualificação → fechamento
- CAC (Custo de Aquisição)
- Ticket médio

### Operações
- Tickets processados/dia
- Tempo médio de resolução
- Taxa de escalação (L0 → L1 → L2 → L3)
- % de operação automatizada

### Dados
- Fontes de dados coletadas/dia
- Insights gerados/semana
- Precisão das predições

### Conteúdo
- Peças geradas/semana
- Taxa de engajamento
- Testes A/B executados

## Dashboard Consolidado

```
┌────────────────────────────────────────────────────────────┐
│  HOLDING DASHBOARD                    Atualizado: [TIME]   │
├────────────────────────────────────────────────────────────┤
│  RECEITA TOTAL      VENDAS         LEADS         CAC       │
│  R$ XX.XXX          XXX            X.XXX         R$ XX     │
│  ▲ XX% vs ontem     ▲ XX%         ▲ XX%         ▼ XX%     │
├────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐  │
│  │  ROAS por Produto                                    │  │
│  │  ████████████████ Obesidade: 3.2x                    │  │
│  │  ██████████████████ Estética: 4.1x                   │  │
│  │  ██████████ Dados & IA: 2.1x                        │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Agentes: 🟢 18 ativos | 🟡 2 standby | 🔴 0 erro  │  │
│  │  Fila: 📨 3 leads | ⏳ 2 análises | ✅ 0 bloqueado │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

## Alertas Automáticos

| Alerta | Canal | Destinatário | Ação |
|--------|-------|-------------|------|
| ROAS < 2x | Notificação | Estrategista | Revisar campanhas |
| CAC > R$ 80 | Notificação | CEO | Revisar alocação |
| Taxa de erro > 10% | Notificação | Orquestrador | Verificar agentes |
| Fila > 30 min | Notificação | Orquestrador | Ativar pool |
| Vendas/dia = 0 | Alerta crítico | CEO + Humano | Intervenção |
| Lead novo (score > 80) | Notificação | Closer | Priorizar |

## Relatórios Automáticos

| Relatório | Frequência | Agente | Destino |
|-----------|-----------|--------|---------|
| Resumo diário de vendas | Diário 08:00 | Analista | Board |
| Performance de campanhas | Diário 09:00 | Analista Métricas | Estrategista |
| Relatório semanal | Segunda 08:00 | Analista | CEO + Board |
| Análise de tendências | Mensal 01 | Analista | Treasury |
| OKR review | Quinzenal | CEO | Board + Humano |

## Health Score da Holding

`Health = (% Automação × 0.4) + (Conversão × 0.3) + (ROI Cognitivo × 0.3)`

Health > 80 = Operação saudável
Health 60-80 = Precisa de ajustes
Health < 60 = Modo crítica — revisão imediata

---

`#metricas #dashboard #kpi #operacional #monitoramento`
