---
tipo: template
hold: operacional
status: ativo
ultima_revisao: 2026-06-13
---

# Template: Ticket de Lead

## Uso
Criado automaticamente pelos agentes quando um novo lead entra no sistema.

```yaml
---
tipo: ticket
status: novo
produto: [obesidade|estetica|dados_ia]
origem: [formulario|whatsapp|indicacao|landing_page]
score: null
agente_atual: null
data_criacao: {{date:YYYY-MM-DD}}
ultima_atualizacao: {{date:YYYY-MM-DD}}
---
```

# Ticket: Lead [Nome do Lead]

## Dados do Lead
- **Nome:**
- **Telefone/Email:**
- **Produto de Interesse:**
- **Origem:**
- **Observações iniciais:**

## Histórico de Interações
| Data | Agente | Ação | Resultado |
|------|--------|------|-----------|
|      |        |      |           |

## Status Atual
- **Score:**
- **Status:** [novo|qualificado|nutricao|encaminhado_closer|vendido|perdido]
- **Agente Responsável:**
- **Próximo Passo:**

## Insights (preenchido se perdido)
- **Motivo da perda:**
- **Objeção principal:**
- **Sugestão de reengajamento:**
