---
tipo: workflow
hold: operacional
produto: todos
status: ativo
prioridade: p0
ultima_revisao: 2026-06-13
---

# Workflow de Vendas — Padrão Operacional

## Fluxo Completo

```
1. CAPTURA
   Lead chega (formulário, indicação, landing page)
   → API cria ticket em _Tickets/Lead_[Nome]_[Data].md
   
2. QUALIFICAÇÃO (SDR)
   → Lê ticket + Personas do produto + Playbook Prospecção
   → Aplica scoring O.A.S.I.S.
   → Atualiza ticket: score, status, observações
   
3. ROTEAMENTO (Orquestrador)
   → Monitora _Tickets/ com status "qualificado"
   → Aplica regra de produto + score
   → Atualiza: encaminhado para [Closer/Nutrição]
   
4. FECHAMENTO (Closer)
   → Lê ticket completo + Personas + Playbook Fechamento
   → Abordagem personalizada (WhatsApp/Email)
   → Resultado: vendido ou perdido
   
5. REGISTRO
   → Venda: nota com valor, produto, canal, lições
   → Perda: nota com motivo, objeção, sugestão reengajamento
```

## Gatilhos Temporais

| Evento | Ação | Agente |
|--------|------|--------|
| Lead novo | Qualificação imediata | SDR |
| Follow-up D+3 | Reengajamento automático | Nutrição |
| Lead parado D+7 | Alerta de oportunidade perdida | Orquestrador |
| Cliente D+30 | Pesquisa satisfação | Analista |
| Cliente D+90 | Upsell oportunidade | Closer |

## Canais de Venda
- WhatsApp (prioritário)
- Email (institucional)
- Landing Pages (captura)
- Indicação (viral)
