---
tipo: sop
hold: operacional
status: ativo
ultima_revisao: 2026-06-13
---

# SOP — Escalação de Problemas

## Níveis de Escalação

| Nível | Quem resolve | Tempo máx | Como |
|-------|-------------|-----------|------|
| L0 | Agente atual | Imediato | Contexto do Obsidian |
| L1 | Orquestrador | 1h | Redistribui ou busca Treasury |
| L2 | CEO (IA) | 4h | Decisão estratégica |
| L3 | Humano | 24h | Exceção — fora do escopo dos agentes |

## Gatilhos de Escalação

- Agente não consegue executar após 3 tentativas → L1
- Ticket parado > 24h sem atualização → L1
- Decisão fora do escopo definido na ficha → L2
- Conflito entre agentes sobre同一 ticket → L2
- Situação não documentada em nenhum playbook → L3

## Formato de Nota de Escalação

```yaml
---
tipo: escalacao
nivel: L1
origem: "[[Funcionario_Agente]]"
ticket: "[[_Tickets/Ticket_Original]]"
motivo: "string"
timestamp: 2026-06-13
---
```

## Pós-Escalação
1. Registrar o caso em `04_TREASURY_INTELECTUAL/04_Licoes_Aprendidas/`
2. Se aplicável, atualizar playbook ou SOP
3. Fechar ticket de escalação com solução
