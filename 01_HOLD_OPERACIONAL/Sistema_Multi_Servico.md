# Sistema Multi-Serviço

> "Um agente. Múltiplos produtos. Alocação dinâmica."

## Arquitetura Multi-Serviço

A holding opera múltiplos produtos (Obesidade, Estética, Dados & IA) compartilhando a mesma base de agentes. Cada agente atende múltiplos produtos com alocação variável.

```
                    ┌─────────────────────────┐
                    │      ORQUESTRADOR       │
                    │   Alocação Dinâmica     │
                    └──────────┬──────────────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         │                     │                     │
         ▼                     ▼                     ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   OBESIDADE     │  │    ESTÉTICA     │  │   DADOS & IA    │
│                 │  │                 │  │                 │
│ ┌─────────────┐ │  │ ┌─────────────┐ │  │ ┌─────────────┐ │
│ │ SDR (40%)   │ │  │ │ SDR (40%)   │ │  │ │ SDR (20%)   │ │
│ │ Closer (50%)│ │  │ │ Closer (30%)│ │  │ │ Closer (20%)│ │
│ │ Copy (35%)  │ │  │ │ Copy (35%)  │ │  │ │ Copy (30%)  │ │
│ │ Mídia (40%) │ │  │ │ Mídia (40%) │ │  │ │ Mídia (20%) │ │
│ │ Nutrição    │ │  │ │ Criativo    │ │  │ │ Analista    │ │
│ │ (100%)      │ │  │ │ (50%)       │ │  │ │ (40%)       │ │
│ └─────────────┘ │  │ └─────────────┘ │  │ └─────────────┘ │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

## Compartilhamento de Recursos

### Agentes Compartilhados
| Agente | Obesidade | Estética | Dados & IA | Total |
|--------|-----------|----------|------------|-------|
| SDR | 40% | 40% | 20% | 100% |
| Closer | 50% | 30% | 20% | 100% |
| Copywriter | 35% | 35% | 30% | 100% |
| Gestor Mídia | 40% | 40% | 20% | 100% |
| Criativo Visual | 30% | 50% | 20% | 100% |
| Analista Dados | 30% | 30% | 40% | 100% |

### Agentes Dedicados
| Agente | Produto | Alocação |
|--------|---------|----------|
| Nutrição | Obesidade | 100% |
| Estrategista Mídia | Geral | 100% |
| Automação Campanhas | Geral | 100% |
| CRM Marketing | Geral | 100% |
| Analista Métricas | Geral | 100% |
| Funis Conversão | Geral | 100% |

## Balanceamento de Carga

O Orquestrador rebalanceia a alocação a cada ciclo (5 min) baseado em:

```
alocacao(agente, produto) = (
    demanda_atual(produto) * 
    urgencia(produto) * 
    margem(produto)
) / capacidade_total(agente)
```

### Fatores de Ponderação

| Produto | Demanda | Urgência | Margem | Peso Total |
|---------|---------|----------|--------|------------|
| Obesidade | Alta | Média | Alta | 1.4 |
| Estética | Média | Alta | Alta | 1.3 |
| Dados & IA | Baixa | Baixa | Muito Alta | 1.0 |

## Isolamento de Contexto

Cada agente recebe o contexto correto baseado no produto:

```
Agente SDR recebe tarefa:
  produto: "obesidade"
  contexto: {
    persona: "Maria, 35 anos, IMC 32, já tentou 3 dietas"
    oferta: "Método Emagrecimento Definitivo"
    objeções_comuns: ["preço", "tempo", "resultado"]
    gatilhos: ["transformação", "prova social", "garantia"]
  }
```

## Estratégia de Preços por Produto

| Produto | Ticket Médio | Margem | Ciclo de Venda | Canal Principal |
|---------|-------------|--------|----------------|-----------------|
| Obesidade | R$ 197-997 | 60-80% | 3-14 dias | Meta Ads + WhatsApp |
| Estética | R$ 97-497 | 50-70% | 1-7 dias | Instagram + TikTok |
| Dados & IA | R$ 497-2.997 | 70-90% | 7-30 dias | Google Ads + Email |

## Sinergias entre Produtos

- **Obesidade → Estética:** Clientes que emagrecem viram clientes de estética (cross-sell)
- **Estética → Obesidade:** Clientes de estética interessados em saúde (up-sell)
- **Dados & IA → Ambos:** Infraestrutura de dados serve todos os produtos
- **Conteúdo:** Mesmo copywriter produz para todos, com adaptação de persona

---

`#multi-servico #arquitetura #produtos #alocacao #sinergia`
