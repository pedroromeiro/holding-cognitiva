---
tipo: plano_operacao
produto: obesidade
regiao: SP
status: ativo
ultima_atualizacao: 2026-06-14
meta_diaria_leads: 50
orcamento_diario: 500
cac_maximo: 40
---

# PLANO DE OPERACAO — CAPTURA DE LEADS EM SP

## ESTRATÉGIA DE CAPTURA

```
META ADS (R$ 300/dia)    → Landing Page → Lead → Webhook → Holding
GOOGLE ADS (R$ 150/dia)  → Site         → Lead → Webhook → Holding
INDICAÇÃO (R$ 50/dia)    → WhatsApp     → Lead → Webhook → Holding
ORGANICO (R$ 0/dia)      → Bio Instagram → Lead → Webhook → Holding
```

## INTEGRAÇÃO COM META ADS

### Configurar Conversões no Meta:

1. Criar Lead Form no Meta Ads Manager
2. Campos do formulário:
   - Nome
   - WhatsApp (obrigatório)
   - Idade
   - Peso atual
   - Objetivo (emagrecer / ganhar massa / estética)
3. Webhook de lead: configurar para enviar para:
   ```
   https://divorce-scoop-ultra-troubleshooting.trycloudflare.com/ingest/lead
   ```
4. Ou usar Zapier/Integromat:
   ```
   Meta Lead → Webhook → https://divorce-scoop-ultra-troubleshooting.trycloudflare.com/ingest/lead
   ```

### Público-Alvo (Segmentação SP):
- Idade: 25-55 anos
- Localização: São Paulo (capital + Grande SP)
- Interesses: emagrecimento, dieta, nutrição, estética, academia
- Comportamento: engajado com páginas de saúde e bem-estar
- Gênero: 70% Feminino, 30% Masculino

## LANDING PAGE

### Estrutura da Landing:
```
1. HEADLINE: "O Método Que Já Ajudou [X] Pessoas a Emagrecer em SP"
2. SUBTÍTULO: "Resultado em 21 dias ou seu dinheiro de volta"
3. FORMULÁRIO: Nome + WhatsApp + Peso
4. PROVA SOCIAL: Depoimentos + Números
5. CTA: "QUERO MEU DIAGNÓSTICO GRÁTIS"
```

### Webhook da Landing Page:
```javascript
// Script para enviar lead para a holding
fetch('https://divorce-scoop-ultra-troubleshooting.trycloudflare.com/ingest/lead', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    nome: nome.value,
    telefone: whatsapp.value,
    peso: peso.value,
    produto: 'obesidade',
    origem: 'landing_page',
    cidade: 'Sao Paulo',
    estado: 'SP'
  })
});
```

## WHATSAPP BOT — CAPTURA AUTOMÁTICA

### Fluxo do WhatsApp:
```
1. Lead envia "QUERO" para o número
2. Bot pergunta: "Qual seu nome?"
3. Bot pergunta: "Qual seu peso e altura?"
4. Bot pergunta: "Qual seu objetivo?"
5. Bot envia: { lead_name, telefone, peso, objetivo } → /ingest/lead
6. SDR (IA) assume a qualificação em < 30 segundos
```

### Número para Configurar:
- WhatsApp Business API
- Ou usar ferramenta como Z-API, Evolution API, ou similar
- Webhook de mensagens → holding

## ORÇAMENTO DIÁRIO (SP)

| Canal | Investimento/dia | Leads estimados | Custo por lead |
|-------|-----------------|-----------------|----------------|
| Meta Ads (Facebook/Instagram) | R$ 300 | 25 | R$ 12 |
| Google Ads (Pesquisa) | R$ 150 | 10 | R$ 15 |
| Indicação (incentivo) | R$ 50 | 10 | R$ 5 |
| Orgânico (TikTok/Reels) | R$ 0 | 5 | R$ 0 |
| **TOTAL** | **R$ 500/dia** | **50 leads/dia** | **R$ 10/lead** |

### CAC Máximo Aceitável por Produto:
- Obesidade: R$ 40/lead (conversão esperada 8% → CAC cliente R$ 500)
- Estética: R$ 30/lead
- Ticket médio: R$ 297
- Breakeven: 2 vendas para pagar o dia de mídia

## MÉTRICAS DA OPERAÇÃO

```dataview
TABLE 
    nome as "Lead",
    telefone as "Tel",
    imc as "IMC",
    produto as "Produto",
    score as "Score",
    status as "Status"
FROM "/05_DATALAKE/Clientes/Captacao"
WHERE tipo = "lead"
SORT file.ctime DESC
LIMIT 20
```

## PRÓXIMOS PASSOS

- [ ] Criar landing page com webhook apontando para a holding
- [ ] Configurar formulário de lead no Meta Ads
- [ ] Conectar WhatsApp Business ao pipeline
- [ ] Criar 3 variações de anúncio para teste A/B
- [ ] Definir orçamento inicial e liberar campanha
- [ ] Monitorar primeiros 50 leads e ajustar
