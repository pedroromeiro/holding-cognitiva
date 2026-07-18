---
tipo: workflow
hold: operacional
status: ativo
prioridade: p0
ultima_revisao: 2026-07-13
---

# Orquestrador Central — Sistema Adaptativo Multi-Serviço

## Propósito

Coordenar todos os agentes da holding como uma engrenagem única, adaptativa e de implantação simples. O Orquestrador não executa tarefas — ele garante que a tarefa certa chegue ao agente certo no momento certo.

## Arquitetura do Orquestrador

```
Evento Externo → Fila Global → Roteador Inteligente → Pool de Agentes → Execução → DataLake
                                                           │
                                                    Feedback Loop
                                                    (aprendizado contínuo)
```

## Modos de Operação

### Modo 1: Orquestração por Evento (Reativo)
Um evento externo dispara um workflow.

```
trigger: "lead.captured"
ação: rotear para SDR
se SDR ocupado → fila
se fila > 5 → clonar SDR
```

### Modo 2: Orquestração por Schedule (Proativo)
Tarefas recorrentes executadas em horários definidos.

```
trigger: "cron 0 8 * * 1-5"
ação: "Relatório Diário de Vendas"
agente: Analista
destino: Board
```

### Modo 3: Orquestração por Métrica (Adaptativo)
Quando uma métrica cruza threshold, o sistema se reconfigura.

```
trigger: "cac > 50"
ação: "Revisar campanhas de mídia"
agente: Estrategista + Analista
meta: "Reduzir CAC em 20% em 48h"
```

## Algoritmo de Roteamento Inteligente

```
function rotear(tarefa):
    tipo = classificar(tarefa.descricao)
    agente = pool.buscarDisponivel(tipo)
    
    if not agente:
        if fila[tipo].length < 5:
            fila[tipo].push(tarefa)
            return { status: "enfileirado", posicao: fila[tipo].length }
        else:
            pool.clonar(tipo)
            return rotear(tarefa)
    
    agente.atribuir(tarefa)
    return { status: "executando", agente: agente.id }
```

## Matriz de Roteamento

| Palavra-Chave | Agente | Prioridade | SLA |
|--------------|--------|------------|-----|
| lead, novo cliente, prospeccao | SDR | Alta | 5 min |
| venda, fechamento, pagamento | Closer | Alta | 5 min |
| analise, relatorio, insight | Analista | Média | 30 min |
| conteudo, post, artigo | Roteirista | Média | 60 min |
| reuniao, estrategia, decisao | CEO | Crítica | 2 min |
| nutricao, follow-up | Nutricao | Alta | 10 min |
| alerta, metrica, kpi | Monitor | Crítica | 1 min |
| jarvis, pergunta | Jarvis | Média | 5 min |
| midia, anuncio, campanha | Estrategista | Alta | 15 min |
| copy, texto, legenda | Copywriter | Média | 30 min |
| design, arte, imagem | Criativo | Média | 45 min |
| video, edicao | Video Editor | Baixa | 120 min |

## Ciclo de Orquestração (Heartbeat)

A cada 5 minutos, o Orquestrador executa:

1. **Verificar filas** — há tarefas esperando > 10 min?
2. **Verificar agentes** — algum agente ocioso > 30 min?
3. **Verificar métricas** — algum threshold foi cruzado?
4. **Rebalancear** — ajustar alocação se necessário
5. **Reportar** — registrar estado no DataLake

## Auto-Recuperação

Se um agente falha 3x consecutivas:

```
1. Isolar agente com problema
2. Re-ro tear tarefa para agente reserva
3. Diagnosticar causa (log analysis)
4. Se falha de prompt → reconfigurar
5. Se falha de API → notificar humano
6. Relançar agente após correção
```

## Como Tudo se Conecta

```
ENTRADA (Lead/Pedido/Dado)
       │
       ▼
┌─────────────────────────────────────────────┐
│           BARREMENTO _Tickets/              │
│  (Pasta monitorada por TODOS os agentes)    │
└─────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────┐
│         AGENTE ORQUESTRADOR                │
│  Lê: _Tickets/ → Roteia para agente certo  │
│  Regras: score, produto, disponibilidade   │
└─────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────┐
│         AGENTE EXECUTOR                    │
│  Lê: Ficha própria + Playbooks + Personas  │
│  Executa: qualifica, vende, analisa, cria  │
│  Escreve: resultado em _Tickets/[ticket]   │
└─────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────┐
│         CICLO DE APRENDIZADO               │
│  Perda → Insight → Treasury → Playbook     │
│  Venda → Métrica → Dashboard               │
└─────────────────────────────────────────────┘
```

## Regras de Orquestração

| Condição | Ação |
|----------|------|
| Lead novo + score > 70 | Roteia para Closer |
| Lead novo + score 40-70 | Roteia para Nutrição |
| Lead novo + score < 40 | Descarta com feedback |
| Ticket parado > 24h | Escala para supervisor |
| Agente com erro > 3x seguidas | Pausa e notifica CEO |

## Fluxo de Mídia Copy (Pipeline Automatizado)

```
_Tickets/ (demanda de midia — barramento unificado)
       │
       ▼
Estrategista de Mídia (diretrizes)
       │
       ▼
Copywriter Sênior (copy + scripts)
       │
       ▼
Criativo Visual + Video Editor IA (ativos)
       │
       ▼
Gestor de Tráfego + Social Media (publicação)
       │
       ▼
Analista de Métricas (dados + relatórios)
       │
       ▼
Arquiteto de Funis + CRM Marketing (otimização)
       │
       ▼
Automação de Campanhas (orquestração técnica)
       │
       ▼
_Reports/ (resultados — barramento unificado)
```

---

`#orquestrador #core #adaptativo #workflow #heartbeat`
