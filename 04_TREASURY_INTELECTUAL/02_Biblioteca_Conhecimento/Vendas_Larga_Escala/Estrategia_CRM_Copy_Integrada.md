---
tipo: estrategia
hold: treasury
area: vendas_larga_escala
status: ativo
ultima_atualizacao: 2026-06-14
nivel: integrado
---

# ESTRATÉGIA INTEGRADA: CRM + AUTOMAÇÃO + COPY + AGENTES IA

## 1. ARQUITETURA DO FUNIL COMPLETO

```
                    ┌─────────────────────────┐
                    │    TOPO DE FUNIL        │
                    │  (Atração + Captura)    │
                    └───────────┬─────────────┘
                                │
                    ┌───────────▼─────────────┐
                    │   LEAD CAPTURADO        │
                    │   Landing / Bot / Zap   │
                    └───────────┬─────────────┘
                                │
                    ┌───────────▼─────────────┐
                    │   CRM → AUTOMAÇÃO       │
                    │   Lead entra na base    │
                    │   Tag: origem/produto   │
                    │   Score calculado       │
                    └───────────┬─────────────┘
                                │
              ┌─────────────────┼─────────────────┐
              │                 │                 │
    ┌─────────▼────────┐ ┌─────▼───────┐ ┌───────▼──────┐
    │  SDR (IA)        │ │  NUTRIÇÃO   │ │  DESCARTE    │
    │  WhatsApp/Email  │ │  Sequência  │ │  Motivo      │
    │  Score > 70      │ │  Score 40-70│ │  Score < 40  │
    └─────────┬────────┘ └─────┬───────┘ └──────────────┘
              │                │
              └───────┬────────┘
                      │
            ┌─────────▼─────────┐
            │  CLOSER (IA)      │
            │  WhatsApp         │
            │  Fechamento       │
            └─────────┬─────────┘
                      │
              ┌───────▼───────┐
              │   PÓS-VENDA   │
              │  Onboarding   │
              │  Upsell D+30  │
              │  Indicação    │
              └───────────────┘
```

## 2. SISTEMA DE CRM — AUTOMAÇÃO COMPLETA

### 2.1 Tags e Segmentação Automática

Cada lead recebe TAGS automaticamente no momento da captura:

| Tag | Como é atribuída | Dispara |
|-----|------------------|---------|
| `origem:landing_page` | Webhook da landing | SDR Imediato |
| `origem:telegram_bot` | Bot Telegram | SDR Imediato |
| `origem:indicacao` | Campo indicação no form | SDR + Bônus |
| `origem:meta_ads` | Webhook do Facebook | SDR + Tag de mídia |
| `origem:organico` | Link na bio | SDR + Lead orgânico |
| `produto:obesidade` | Seleção do lead | Script específico |
| `produto:estetica` | Seleção do lead | Script específico |
| `imc:acima_30` | Calculado automaticamente | Abordagem urgente |
| `imc:25_30` | Calculado automaticamente | Abordagem preventiva |
| `horario:noturno` | Lead após 20h | Agendamento p/ manhã |

### 2.2 Automação de Fluxo por Tag

```javascript
// Lógica de automação que roda no servidor
const AUTOMACAO_CRM = {
  // LEAD NOVO → SDR IMEDIATO
  "origem:landing_page + produto:obesidade + imc:acima_30": {
    acao: "prioridade_maxima",
    script: "urgencia_saude",
    prazo: "5 minutos",
    agente: "SDR",
  },
  // LEAD NOVO → SDR PADRÃO
  "origem:landing_page + produto:obesidade": {
    acao: "abordagem_padrao",
    script: "boas_vindas_oferta",
    prazo: "30 minutos",
    agente: "SDR",
  },
  // LEAD NOVO → NUTRIÇÃO
  "score:40_70": {
    acao: "nutrir",
    sequencia: "5_passos",
    prazo: "D+1",
    agente: "Nutricao",
  },
  // LEAD NOVO → CLOSER DIRETO
  "score:acima_70": {
    acao: "fechamento",
    script: "fechamento_rapido",
    prazo: "imediato",
    agente: "Closer",
  },
};
```

### 2.3 Timeline do Lead no CRM

```
T+0s   → Lead capturado → Tag automática → Log no Obsidian
T+30s  → SDR recebe ticket → Abordagem inicia
T+5min → Primeira mensagem enviada (WhatsApp)
T+15min→ Lead visualizou? → Se sim, próximo passo
T+1h   → Lead não respondeu? → Reabordagem automática
T+24h  → Lead sem resposta → Nutrição assume
T+D+3  → Sequência de nutrição inicia
T+D+7  → Reavaliação de score
T+D+14 → Lead quente de novo? → Closer
T+D+30 → Cliente? → Upsell / Indicação
T+D+90 → Cliente inativo? → Reengajamento
```

## 3. COPY — ESTRATÉGIA POR PERSONA

### 3.1 Matriz de Copy por Persona + Produto

```markdown
| Persona | Produto | Gatilho | Abordagem | Tom |
|---------|---------|---------|-----------|-----|
| Carla (Transformadora) | Obesidade | Prova Social | "Veja o resultado da Maria" | Acolhedor |
| Roberto (Saúde First) | Obesidade | Autoridade | "Segundo estudos..." | Técnico |
| Juliana (Estética) | Obesidade | Escassez | "Últimas vagas" | Aspiracional |
| Fernanda (Preventiva) | Estética | Novidade | "Novo procedimento" | Educativo |
| Luciana (Corretiva) | Estética | Especificidade | "Resultado em X dias" | Empático |
```

### 3.2 Biblioteca de Copy — Sequência Completa de Vendas

```
═══════════════════════════════════════════════════════════
  COPY 1: ABERTURA (assim que o lead chega)
═══════════════════════════════════════════════════════════

>>> Para IMC acima de 30 (URGENTE):

"Oi {nome}, tudo bem? Aqui é da Holding.

Vi seu diagnóstico e seu IMC deu {imc} — isso é um alerta.

Mas calma, porque a boa notícia é que você está no lugar certo.

Já ajudamos mais de 500 pessoas em SP a saírem dessa situação.

Me responde: qual seu maior medo quando o assunto é emagrecer?"

>>> Para IMC entre 25-30 (PREVENTIVO):

"Oi {nome}! Tudo bem?

Recebi seu diagnóstico e já analisei seu perfil.

Vi que você está buscando melhorar a saúde e o corpo — e tenho uma boa notícia: o momento de agir é agora, antes que vire uma bola de neve.

Me conta: o que você já tentou fazer que não deu certo?"

═══════════════════════════════════════════════════════════
  COPY 2: APÓS LEAD RESPONDER
═══════════════════════════════════════════════════════════

"Entendo, {nome}. E você não está sozinho nessa.

A maioria das pessoas que chegam até aqui já tentou de tudo: dieta, academia, jejum, remédio... e nada funcionou a longo prazo.

A diferença do nosso programa é que a gente não trata sintoma — trata a causa.

Nosso método tem 3 pilares:

1️⃣ {pilar1}
2️⃣ {pilar2}
3️⃣ {pilar3}

Resultado em 21 dias ou seu dinheiro de volta.

Quer que eu te explique como funciona?"

═══════════════════════════════════════════════════════════
  COPY 3: OFERTA
═══════════════════════════════════════════════════════════

"Então, {nome}, deixa eu resumir o que eu tenho pra você:

📦 {nome_do_programa}
⏱ {duracao}
✅ {beneficio_principal}
💰 {valor} à vista ou {parcelas}x de {valor_parcela}

E mais: garantia de 7 dias. Se não funcionar, devolvo 100%.

O risco é todo meu.

Me diz, qual forma de pagamento é melhor pra você?

A) À vista por R$ {valor} (economiza R$ {economia})
B) Parcelado em {parcelas}x de R$ {valor_parcela}"

═══════════════════════════════════════════════════════════
  COPY 4: OBJEÇÃO DE PREÇO
═══════════════════════════════════════════════════════════

"Entendo, {nome}. Parece investimento.

Mas deixa eu te perguntar:

Quanto você já gastou com coisas que não funcionaram?

Se eu te garantir resultado em {prazo}, esse valor vale a pena?

O que pesa mais: o valor ou continuar do jeito que está?"

═══════════════════════════════════════════════════════════
  COPY 5: FECHAMENTO POR ESCASSEZ
═══════════════════════════════════════════════════════════

"{nome}, vou ser sincero com você.

Nosso programa tem LIMITE DE VAGAS — máximo 30 por turma.

Neste momento, temos {vagas_restantes} vagas disponíveis.

Quando lotar, só no próximo mês.

Se quiser garantir sua vaga nesta turma, me avisa até {horario_limite} que eu já preparo seu acesso.

Se não rolar agora, sem problema — é só esperar a próxima turma.

Mas a decisão é sua. 😊"

═══════════════════════════════════════════════════════════
  COPY 6: PÓS-FECHAMENTO
═══════════════════════════════════════════════════════════

"🎉 FECHOU, {nome}!

Seja bem-vindo ao time! 🚀

Aqui está seu passo a passo:

1️⃣ ✅ Pagamento confirmado
2️⃣ 📲 Em instantes você receberá seu acesso
3️⃣ 🎯 Começamos amanhã

Qualquer dúvida é só chamar. Vamos juntos! 💪"

═══════════════════════════════════════════════════════════
  COPY 7: NUTRIÇÃO (D+1)
═══════════════════════════════════════════════════════════

"Oi {nome}! Passando pra saber se você conseguiu pensar sobre o que conversamos.

Sei que é uma decisão importante e não quero te pressionar.

Mas queria te mostrar o resultado de uma cliente sua conhecida:

{imagem_resultado}

Se quiser, posso te explicar como ela conseguiu em 5 minutos.

Sem compromisso."

═══════════════════════════════════════════════════════════
  COPY 8: NUTRIÇÃO (D+3) — CASE STUDY
═══════════════════════════════════════════════════════════

"{nome}, sabe a {nome_cliente}?

Ela chegou aqui com {peso_antes}kg, já tinha tentado {n_tentativas} dietas diferentes.

Em {prazo}, ela perdeu {peso_perdido}kg.

O segredo? Não foi força de vontade. Foi método.

Quer saber como? É rapidinho, me chama aí."

═══════════════════════════════════════════════════════════
  COPY 9: NUTRIÇÃO (D+7) — OFERTA FINAL
═══════════════════════════════════════════════════════════

"{nome}, essa é minha última mensagem sobre o programa.

(Não gosto de ficar enchendo o saco.)

Só queria deixar claro que a porta continua aberta.

Quando você decidir que é hora de mudar, é só me chamar.

Prometo que não vou falar "eu te avisei". 😉

Um abraço e boa semana!"

═══════════════════════════════════════════════════════════
  COPY 10: INDICAÇÃO (D+30)
═══════════════════════════════════════════════════════════

"Ei {nome}, tudo bem?

Espero que esteja aproveitando os resultados! 🎉

Queria te fazer um convite:

Temos um programa de INDICAÇÃO onde você ganha {bonus} para cada amigo que entrar e emagrecer junto com você.

É só compartilhar esse link:

{link_indicacao}

Vamos crescer juntos! 💪"
```

### 3.3 Gatilhos de Copy por Status do Lead

| Status | Copy | Gatilho | Tempo |
|--------|------|---------|-------|
| Lead novo + IMC alto | Copy 1 (urgente) | Score > 50 + IMC > 30 | Imediato |
| Lead novo + IMC medio | Copy 1 (preventivo) | Score > 50 + IMC 25-30 | Imediato |
| Lead respondeu | Copy 2 | Lead enviou msg | Imediato |
| Lead interessado | Copy 3 | Lead pediu info | 5 min |
| Lead objecao preco | Copy 4 | Lead falou "caro" | Imediato |
| Lead indeciso | Copy 5 | Lead falou "pensar" | Imediato |
| Venda fechada | Copy 6 | Pagamento | Imediato |
| Lead sumiu D+1 | Copy 7 | Timer D+1 | 24h |
| Lead sumiu D+3 | Copy 8 | Timer D+3 | 72h |
| Lead sumiu D+7 | Copy 9 | Timer D+7 | 7 dias |
| Cliente D+30 | Copy 10 | Timer D+30 | 30 dias |

## 4. INTEGRAÇÃO COM OS AGENTES IA

### 4.1 Como os Agentes Usam a Estratégia

```
SDR (CrewAI + DeepSeek)
├── Lê a tag do lead no ticket
├── Escolhe a Copy correta baseada no perfil
├── Personaliza com dados reais do lead
├── Envia a mensagem (registra no Obsidian)
└── Atualiza status do lead

Closer (CrewAI + DeepSeek)
├── Recebe lead com score > 70
├── Identifica objeção primária
├── Aplica a Copy de fechamento adequada
├── Usa técnica de alternativa ou escassez
├── Registra venda ou motivo da perda
└── Atualiza pipeline

Nutricao (CrewAI + DeepSeek)
├── Recebe lead para follow-up
├── Dispara sequência temporal (D+1, D+3, D+7)
├── Personaliza com dados do lead
├── Reavalia score após cada interação
└── Devolve para SDR/Closer se reengajar
```

### 4.2 Integração Técnica

```javascript
// Função que integra copy + CRM + agente
async function processarLead(lead) {
  // 1. Criar lead no CRM
  const leadCriado = await criarLeadCRM(lead);

  // 2. Aplicar tags automaticas
  const tags = gerarTags(lead);
  await aplicarTags(leadCriado.id, tags);

  // 3. Determinar fluxo
  const fluxo = determinarFluxo(tags, lead.score);

  // 4. Escolher copy baseada no perfil
  const copy = selecionarCopy(fluxo, lead.persona, lead.objetivo);

  // 5. Disparar agente
  if (fluxo === "sdr_imediato") {
    return dispararSDR(lead, copy);
  } else if (fluxo === "nutricao") {
    return agendarNutricao(lead, copy, "D+1");
  }

  // 6. Registrar tudo no Obsidian
  return registrarLog(lead, fluxo, copy);
}
```

## 5. INDICADORES DE PERFORMANCE (KPIs do Funil)

| Métrica | Fórmula | Meta | Frequência |
|---------|---------|------|------------|
| Taxa de Captura | Leads / Visitantes | > 15% | Diário |
| Taxa de Qualificação | Qualificados / Capturados | > 60% | Diário |
| Taxa de Conversão | Vendas / Qualificados | > 25% | Diário |
| Tempo até 1º contato | Captura → 1ª msg | < 5 min | Tempo real |
| Taxa de Abertura | Msg visualizada / Enviada | > 80% | Diário |
| Taxa de Resposta | Responderam / Visualizaram | > 50% | Diário |
| Ticket Médio | Receita / Vendas | > R$ 297 | Mensal |
| CAC | Investimento / Vendas | < R$ 50 | Mensal |
| LTV | Receita total / Cliente | > R$ 800 | Trimestral |
| ROI de Copy | Conversão c/ copy vs sem | > 2x | Semanal |

## 6. CICLO DE MELHORIA CONTÍNUA (A/B Testing)

```markdown
Semanalmente:
├── Pega as 3 copys com menor conversão
├── Gera 2 variações de cada
├── Testa 10 leads com variação A e 10 com B
├── Mantém a vencedora
└── Arquiva a perdedora

Template de teste A/B:
┌─────────────────────────────────────────┐
│ COPY A: "Emagreça em 21 dias"           │
│ vs                                      │
│ COPY B: "Descubra seu novo corpo"       │
├─────────────────────────────────────────┤
│ Resultado: A converteu 30%, B 18%       │
│ Vencedora: A → entra no arsenal         │
└─────────────────────────────────────────┘
```
