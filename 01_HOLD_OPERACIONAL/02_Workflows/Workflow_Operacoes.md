---
tipo: workflow
hold: operacional
status: ativo
prioridade: p1
ultima_revisao: 2026-06-13
---

# Workflow de Operações

## Ciclo Diário

```
06:00 — Agente Coletor: varre concorrência, mercado, tendências
06:30 — Agente Analista: processa dados → insights
07:00 — Agente Orquestrador: distribui tarefas do dia
08:00 — Agentes Vendas: iniciam ciclo de prospecção
12:00 — Checkpoint: Orquestrador verifica progresso
14:00 — Agente Conteúdo: gera material para campanhas
18:00 — Agente Relatorios: consolida métricas do dia
20:00 — Agente CEO: revisa KPIs e ajusta estratégia
```

## Ciclo Semanal

| Dia | Atividade | Agente Responsável |
|-----|-----------|-------------------|
| Seg | Planejamento semanal + Revisão pipeline | Orquestrador |
| Ter | Operação normal | Todos |
| Qua | Deep dive dados concorrência | Analista |
| Qui | Operação normal | Todos |
| Sex | Relatório semanal + Ajustes | CEO + Orquestrador |

## Protocolo de Escalação
1. Agente tenta resolver com contexto disponível no Obsidian
2. Se não resolve: cria _Tickets/_Duvidas/[duvida].md
3. Orquestrador revisa e busca solução no Treasury
4. Se ainda sem solução: marca para revisão humana
5. Após solução: atualiza Treasury com aprendizado
