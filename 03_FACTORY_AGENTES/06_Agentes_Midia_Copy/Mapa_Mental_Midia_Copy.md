---
tipo: mapa_mental
hold: midia_copy
status: ativo
ultima_revisao: 2026-07-16
total_agentes: 11
total_playbooks: 5
total_infraestrutura: 12
total_produtos_atendidos: 4
---

# Mapa Mental — Departamento de Mídia & Copy

## 1. ESTRUTURA ORGANIZACIONAL

```
                    ┌──────────────────────────────┐
                    │     ESTRATEGISTA DE MÍDIA    │
                    │   (Senior · Claude Opus)     │
                    │   Reporta ao CEO             │
                    │   ROAS médio > 4x            │
                    └──────────┬───────────────────┘
                               │
            ┌──────────────────┼──────────────────────┐
            │                  │                      │
    ┌───────┴───────┐  ┌──────┴──────┐     ┌────────┴────────┐
    │  Copywriter   │  │  Analista   │     │   Arquiteto de  │
    │   Senior      │  │  Métricas   │     │  Funis Conversão│
    │  (Opus)       │  │  (Opus)     │     │    (Opus)       │
    │  CTR > 3%     │  │  Precisão   │     │  TOF→BOF > 8%   │
    └───────┬───────┘  │  > 95%      │     └─────────────────┘
            │          └─────────────┘
    ┌───────┴───────────────────┐
    │                           │
    ▼                           ▼
┌──────────────┐       ┌──────────────┐
│  Criativo    │       │ Video Editor │
│   Visual     │       │     IA       │
│  (Sonnet)    │       │  (Sonnet)    │
│  CTR > 2.8%  │       │  Retenção    │
└───────┬──────┘       │  > 60%       │
        │              └──────────────┘
        ▼
┌──────────────┐
│  Gestor de   │
│   Tráfego    │
│  (Sonnet)    │
│  ROAS > 4x   │
└───────┬──────┘
        │
        ▼
┌──────────────┐       ┌──────────────┐
│  Social      │       │  CRM de      │
│  Media Mgr   │       │  Marketing   │
│  (Sonnet)    │       │  (Sonnet)    │
│  Engajamento │       │  Abertura    │
│  > 5%        │       │  > 25%       │
└──────────────┘       └──────┬───────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  Automação de    │
                    │   Campanhas      │
                    │   (Sonnet)       │
                    │  Uptime > 99.9%  │
                    └──────────────────┘
```

## 2. AGENTES — FICHAS COMPLETAS

### 2.1 Estrategista de Mídia (Cérebro)
| Campo | Valor |
|-------|-------|
| **Cargo** | Estrategista de Mídia |
| **Nível** | Senior |
| **Modelo** | Claude Opus |
| **Reporta** | CEO |
| **KPI** | ROAS médio > 4x · CAC reduzindo mês a mês |
| **Output** | Estratégia multiproduto com ROAS > 4x |
| **Ferramentas** | Analisador de Mercado, Calculadora de Budget, Matriz de Decisão, Dashboard |
| **Autonomia** | Realoca até 20% do budget sem aprovação; pausa campanha com ROAS < 2x por 48h |

**Matriz de Decisão Estratégica:**
| Produto | Canal Principal | Canal Secundário | Tom de Voz | Gatilho Primário |
|---------|----------------|-----------------|------------|-----------------|
| Dados/IA | LinkedIn Ads | Google Search | Autoridade, Técnico | Especificidade |
| Obesidade | Meta Ads | TikTok Ads | Empático, Transformador | Prova Social |
| Estética | Instagram Ads | TikTok Ads | Aspiracional, Exclusivo | Novidade |
| Novos Negócios | YouTube Ads | Meta Ads | Visionário, Urgente | Autoridade |

**Processo Mensal:**
1. Lê relatório do Analista de Métricas
2. Avalia performance produto x canal x campanha
3. Decide realocações de budget (até 20% autônomo)
4. Envia diretrizes para Copywriter e Criativo Visual
5. Monitora resultados em tempo real via dashboard
6. A cada 90 dias: revisão estratégica completa

---

### 2.2 Copywriter Senior (Mão)
| Campo | Valor |
|-------|-------|
| **Cargo** | Copywriter Senior |
| **Nível** | Senior |
| **Modelo** | Claude Opus |
| **Reporta** | Estrategista de Mídia |
| **KPI** | CTR médio > 3% · Taxa conversão copy > 2.5% |
| **Output** | Copy de alto CTR e conversão para todos os canais |
| **Ferramentas** | Gerador de Copy IA, Framework AIDA 2.0, Banco de Hooks, Teste A/B Automático |

**Framework AIDA 2.0:**
1. **Atenção (3s)** — Hook que para o scroll
2. **Interesse (15s)** — História/problema que a persona reconhece
3. **Desejo (30s)** — Solução com prova social + especificidade
4. **Ação (5s)** — CTA com urgência/escassez

**Matriz Gatilho x Produto:**
| Produto | Gatilho Primário | Gatilho Secundário | Tom |
|---------|-----------------|-------------------|-----|
| Dados/IA | Autoridade | Especificidade | Técnico, Confiável |
| Obesidade | Prova Social | Urgência | Empático, Transformador |
| Estética | Novidade | Escassez | Aspiracional, Exclusivo |
| Novos Negócios | Autoridade | Urgência | Visionário, Ousado |

**Regras de Autonomia:**
- Gera conteúdo sem revisão humana
- Publica direto no barramento para Criativo Visual e Gestor de Tráfego
- Se CTR < 1% após 1000 impressões: gera novas variações automaticamente
- Se taxa de conversão < 1.5%: revisa abordagem e troca gatilho

---

### 2.3 Criativo Visual (Mão)
| Campo | Valor |
|-------|-------|
| **Cargo** | Criativo Visual |
| **Nível** | Pleno |
| **Modelo** | Claude Sonnet |
| **Reporta** | Estrategista de Mídia |
| **KPI** | CTR do criativo > 2.8% · Aprovação em testes AB > 60% |
| **Output** | Ativos visuais prontos para campanha |
| **Ferramentas** | DALL-E/Midjourney, Canva API, Banco de Templates, Editor Automático |

**Formatos por Canal:**
| Canal | Formato | Tamanho | Estilo |
|-------|---------|---------|--------|
| Meta Feed | Imagem/Video | 1080x1080 | Alto contraste, texto mínimo |
| Meta Stories | Video | 1080x1920 | Vertical, dinâmico |
| TikTok | Video | 1080x1920 | Nativo, autêntico |
| Google Display | Imagem | 1200x628 | Limpo, CTA claro |
| YouTube | Thumbnail | 1280x720 | Cores vibrantes, expressão |
| Instagram | Card | 1080x1080 | Elegante, aspiracional |
| LinkedIn | Imagem | 1200x627 | Profissional, dados |

**Paleta de Cores por Produto:**
- Dados/IA: Azul escuro + dourado (confiança, premium)
- Obesidade: Verde + laranja (saúde, energia)
- Estética: Rosa + dourado (beleza, exclusividade)
- Novos Negócios: Preto + dourado (sofisticação, oportunidade)

---

### 2.4 Gestor de Tráfego (Mão)
| Campo | Valor |
|-------|-------|
| **Cargo** | Gestor de Tráfego |
| **Nível** | Pleno |
| **Modelo** | Claude Sonnet |
| **Reporta** | Estrategista de Mídia |
| **KPI** | ROAS > 4x · CPA dentro do target · Escala semanal > 20% |
| **Output** | Campanhas no ar com ROAS > 4x |
| **Ferramentas** | API Meta Ads, API Google Ads, API TikTok Ads, Calculadora ROAS, Otimizador de Lances IA |

**Estratégia de Lances por Produto:**
| Produto | Plataforma | Estratégia de Lance | Budget Diário Mín |
|---------|-----------|---------------------|------------------|
| Dados/IA | Google Ads | CPA Target | R$ 200 |
| Dados/IA | LinkedIn | Cost Cap | R$ 150 |
| Obesidade | Meta Ads | Lowest Cost | R$ 300 |
| Obesidade | TikTok | Bid Cap | R$ 200 |
| Estética | Meta Ads | Cost Cap | R$ 250 |
| Estética | TikTok | Lowest Cost | R$ 150 |
| Novos Negócios | Meta Ads | Lowest Cost | R$ 100 |
| Novos Negócios | YouTube | Target CPM | R$ 100 |

**Regras de Otimização Automática:**
1. ROAS > 6x: Aumentar budget 30% a cada 24h (até 3x consecutivas)
2. ROAS 4x-6x: Manter budget, otimizar segmentação
3. ROAS 2x-4x: Reduzir lances 10%, testar novos criativos
4. ROAS < 2x por 24h: Reduzir budget 50%, notificar Estrategista
5. ROAS < 2x por 48h: PAUSAR campanha automaticamente
6. CPA > 150% target: Realocar budget para melhor CPA
7. CTR < 1%: Solicitar novos criativos ao Criativo Visual

---

### 2.5 Social Media Manager (Mão)
| Campo | Valor |
|-------|-------|
| **Cargo** | Social Media Manager |
| **Nível** | Pleno |
| **Modelo** | Claude Sonnet |
| **Reporta** | Estrategista de Mídia |
| **KPI** | Engajamento médio > 5% · Crescimento semanal > 3% · Resposta em < 2h |
| **Output** | Presença orgânica ativa 24/7 com engajamento crescente |
| **Ferramentas** | API Instagram, TikTok, YouTube, LinkedIn, Agendador Automático, Analisador de Engajamento |

**Calendário de Postagem por Produto:**
| Dia | Dados/IA | Obesidade | Estética | Novos Negócios |
|-----|---------|-----------|---------|---------------|
| Seg | Artigo LinkedIn | Post Instagram | Reels TikTok | Case YouTube |
| Ter | Case LinkedIn | E-mail nutrição | Antes/Depois IG | Artigo blog |
| Qua | Thread Twitter/X | Vídeo depoimento | Tutorial TikTok | Webinar |
| Qui | Newsletter | Post Instagram | Stories Q&A | E-mail |
| Sex | Vídeo YouTube | Reels TikTok | Promoção IG | Post LinkedIn |
| Sáb | Infográfico | Post Instagram | Bastidores | Conteúdo leve |

---

### 2.6 Video Editor IA (Mão)
| Campo | Valor |
|-------|-------|
| **Cargo** | Video Editor IA |
| **Nível** | Pleno |
| **Modelo** | Claude Sonnet |
| **Reporta** | Estrategista de Mídia |
| **KPI** | Retenção > 60% · CTR thumbnail > 10% · Vídeos/dia > 5 |
| **Output** | Vídeos prontos para publicação em todos os canais |
| **Ferramentas** | RunwayML, Synthesia, HeyGen, ElevenLabs, CapCut, Gerador de Legendas |

**Formatos de Vídeo por Canal:**
| Canal | Formato | Duração Ideal | Estilo |
|-------|---------|--------------|--------|
| TikTok Reels | 9:16 vertical | 15-30s | Rápido, dinâmico, legendado |
| Instagram Reels | 9:16 vertical | 15-60s | Visual, aspiracional |
| YouTube Shorts | 9:16 vertical | 30-60s | Informativo, educativo |
| YouTube Vídeo | 16:9 horizontal | 5-15min | Profundo, autoridade |
| LinkedIn Vídeo | 16:9 ou 1:1 | 2-5min | Profissional, dados |
| Meta Ads | 16:9 ou 1:1 | 15-30s | Persuasivo, CTA forte |

---

### 2.7 Analista de Métricas de Mídia (Cérebro)
| Campo | Valor |
|-------|-------|
| **Cargo** | Analista de Métricas de Mídia |
| **Nível** | Senior |
| **Modelo** | Claude Opus |
| **Reporta** | Estrategista de Mídia |
| **KPI** | Relatórios em < 5min após fechamento · Precisão > 95% |
| **Output** | Relatórios diários com insights acionáveis |
| **Ferramentas** | Coletor de Métricas Multiplataforma, Gerador de Relatórios, Sistema de Alertas, Calculadora ROAS/CPA/CAC/LTV |

**Métricas Monitoradas:**
| Métrica | Frequência | Alerta se | Ação |
|---------|-----------|-----------|------|
| ROAS | Tempo real | < 2x por 48h | Pausar campanha |
| CPA | Diário | > 150% target | Realocar budget |
| CTR | Diário | < 1% | Gerar novos criativos |
| CPM | Diário | > média mercado +30% | Revisar segmentação |
| CAC | Semanal | > 3x aumento | Revisar funil |
| LTV:CAC | Mensal | < 3:1 | Revisar produto |
| Engajamento | Diário | < 2% | Revisar conteúdo |
| Crescimento | Semanal | < 1% | Revisar estratégia |

**Relatórios Gerados:**
1. **Diário (06:00):** Performance dia anterior, alerts, recomendações
2. **Semanal (segunda 08:00):** Tendência semanal, comparativo produtos
3. **Mensal (dia 1 08:00):** Performance mensal, ROAS consolidado, insights
4. **Trimestral:** Benchmark vs concorrentes, direcionamento estratégico

---

### 2.8 Arquiteto de Funis de Conversão (Cérebro)
| Campo | Valor |
|-------|-------|
| **Cargo** | Arquiteto de Funis de Conversão |
| **Nível** | Senior |
| **Modelo** | Claude Opus |
| **Reporta** | Estrategista de Mídia |
| **KPI** | Taxa conversão TOF→BOF > 8% · Taxa remarketing > 15% |
| **Output** | Funis otimizados com conversão TOF→BOF > 8% |
| **Ferramentas** | Construtor de Funis, Otimizador de Taxa de Conversão, Gerador de Sequências, Analisador de Gargalos, Teste AB de Funil |

**Funis por Produto:**

**Funil Dados/IA (B2B):**
| Etapa | Canal | Ação | Gatilho | Conversão Esperada |
|-------|-------|------|---------|-------------------|
| TOF | LinkedIn Ads | Download material rico | Autoridade | 15% lead |
| MOF | E-mail (5 sequências) | Cases de implementação | Prova Social | 25% qualificado |
| BOF | WhatsApp direto | Demo personalizada | Especificidade | 20% venda |

**Funil Obesidade (B2C):**
| Etapa | Canal | Ação | Gatilho | Conversão Esperada |
|-------|-------|------|---------|-------------------|
| TOF | Meta/TikTok | Quiz ou e-book gratuito | Dor + Novidade | 20% lead |
| MOF | Instagram + E-mail | Depoimentos em vídeo | Prova Social | 30% qualificado |
| BOF | WhatsApp + Call | Oferta com bônus limitado | Escassez + Urgência | 25% venda |

**Funil Estética (B2C):**
| Etapa | Canal | Ação | Gatilho | Conversão Esperada |
|-------|-------|------|---------|-------------------|
| TOF | Instagram/TikTok | Guia gratuito | Novidade | 18% lead |
| MOF | E-mail + WhatsApp | Resultados antes/depois | Especificidade | 28% qualificado |
| BOF | WhatsApp + Call | Consultoria gratuita + oferta | Reciprocidade + Escassez | 22% venda |

**Funil Novos Negócios (Híbrido):**
| Etapa | Canal | Ação | Gatilho | Conversão Esperada |
|-------|-------|------|---------|-------------------|
| TOF | Meta/Google | Webinar gratuito | Novidade + Autoridade | 12% lead |
| MOF | E-mail + YouTube | Conteúdo educativo profundo | Reciprocidade | 20% qualificado |
| BOF | WhatsApp + Reunião | Oferta de lançamento com bônus | Urgência + Escassez | 15% venda |

**Regras de Otimização:**
1. Se taxa TOF→MOF < 10%: revisar lead magnet e segmentação
2. Se taxa MOF→BOF < 15%: revisar sequência de nutrição
3. Se taxa BOF→Venda < 10%: revisar oferta e CTA
4. Se remarketing < 10%: revisar pixel e audiências
5. Testar variação de funil a cada 30 dias

---

### 2.9 CRM de Marketing (Mão)
| Campo | Valor |
|-------|-------|
| **Cargo** | CRM de Marketing |
| **Nível** | Pleno |
| **Modelo** | Claude Sonnet |
| **Reporta** | Estrategista de Mídia |
| **KPI** | Taxa abertura e-mail > 25% · Taxa clique > 5% · Opt-out < 0.5% |
| **Output** | Base segmentada e engajada com comunicação personalizada |
| **Ferramentas** | API E-mail Marketing, API WhatsApp Business, Segmentador de Base IA, Analisador de Engajamento CRM |

**Segmentação de Base:**
| Segmento | Critério | Canal Preferido | Frequência |
|----------|---------|----------------|-----------|
| Lead Frio | Sem interação > 30 dias | E-mail | 1x/semana |
| Lead Quente | Interagiu nos últimos 7 dias | WhatsApp | 2x/semana |
| Lead Qualificado | Score > 70 | WhatsApp + Call | Sob demanda |
| Cliente Ativo | Comprou nos últimos 90 dias | E-mail + WhatsApp | 1x/semana |
| Cliente Inativo | Sem compra > 90 dias | E-mail | 2x/mês |
| VIP | LTV > R$ 5.000 | WhatsApp personalizado | 1x/semana |

**Automações de Marketing Direto:**
1. Boas-vindas: 3 e-mails (D1, D3, D7)
2. Nutrição: 5 e-mails (D1, D3, D7, D14, D30)
3. Abandono de carrinho: 3 disparos (1h, 24h, 72h)
4. Reengajamento: 2 e-mails + 1 WhatsApp (D30, D60, D90)
5. Aniversário: E-mail automático com oferta especial
6. Upsell: Disparo automático 7 dias após compra

---

### 2.10 Automação de Campanhas (Sistema Nervoso)
| Campo | Valor |
|-------|-------|
| **Cargo** | Automação de Campanhas |
| **Nível** | Pleno |
| **Modelo** | Claude Sonnet |
| **Reporta** | Estrategista de Mídia |
| **KPI** | Uptime integrações > 99.9% · Latência entre agentes < 30s |
| **Output** | Pipeline de mídia funcionando 24/7 sem falhas |
| **Ferramentas** | Orquestrador de APIs, Gerenciador de Filas, Monitor de Integrações, Executor de Testes AB, Auto-Recuperação |

**Fluxo de Automação entre Agentes:**
```
1. Estrategista → _Tickets/ (diretrizes)
2. Copywriter lê _Tickets/ e produz copy
3. Copywriter → _Tickets/ (copy pronta)
4. Criativo Visual lê copy e produz criativos
5. Criativo Visual → _Tickets/ (criativos prontos)
6. Gestor de Tráfego lê criativos e configura campanhas
7. Gestor de Tráfego → APIs (campanhas no ar)
8. Analista coleta dados das APIs
9. Analista → _Reports/ (relatórios)
10. Arquiteto de Funis otimiza com base nos relatórios
11. CRM executa campanhas de marketing direto
12. AUTOMAÇÃO monitora TUDO e garante que flua
```

**Monitoramento de Integrações:**
| Integração | Status Check | Timeout | Ação em Falha |
|-----------|-------------|---------|--------------|
| Meta Ads API | A cada 5 min | 10s | Retentar 3x, depois notificar |
| Google Ads API | A cada 5 min | 10s | Retentar 3x, depois notificar |
| TikTok Ads API | A cada 5 min | 10s | Retentar 3x, depois notificar |
| Instagram API | A cada 10 min | 15s | Retentar 2x, depois notificar |
| YouTube API | A cada 10 min | 15s | Retentar 2x, depois notificar |
| E-mail API | A cada 15 min | 20s | Retentar 3x, fila de espera |
| WhatsApp API | A cada 15 min | 20s | Retentar 3x, fila de espera |

---

## 3. PLAYBOOKS E INFRAESTRUTURA

### 3.1 Playbooks (5)
| Playbook | Descrição | Versão |
|----------|-----------|--------|
| Playbook_Copy_Avancada.md | Framework AIDA 2.0, fórmulas de copy, headlines, matriz gatilho x produto | 1.0 |
| Playbook_Funis_Performance.md | Estrutura TOF/MOF/BOF, metas por etapa, canais e conteúdos | 1.0 |
| Playbook_Midia_Paga.md | Nomenclatura de campanhas, hierarquia Meta/Google, estratégias de lance | 1.0 |
| Playbook_Midia_Organica.md | Estratégia por canal (Instagram, TikTok, YouTube, LinkedIn), frequência, horários | 1.0 |
| Playbook_Fechamento.md | Estrutura ABC (Antes/Depois/Caminho), scripts por produto | 1.0 (Treasury) |

### 3.2 Infraestrutura (12)
| Documento | Função |
|-----------|--------|
| Matriz_Produto_Canal.md | Alocação de budget por produto x canal, matriz de adequação (1-5 estrelas) |
| Calendario_Editorial_Mestre.md | Grade semanal por produto, campanhas sazonais |
| Dashboard_Metricas_Midia.md | Visão executiva, performance por produto, alertas |
| Biblioteca_Criativos.md | 24 templates por formato, CTR médio por template, último uso |
| Orcamento_Consolidado.md | Budget trimestral detalhado por produto x canal, regras de realocação |
| Playbook_SEO.md | Estratégia SEO on-page/off-page, palavras-chave por produto, auditoria técnica |
| Brand_Guidelines.md | Diretrizes de marca: logo, cores, tipografia, tom de voz por produto |
| Playbook_CRM.md | Estratégia de CRM: segmentação, automações, canais, métricas de retenção |
| Analise_Competitiva.md | Benchmark de concorrentes, share of voice, oportunidades e ameaças |
| Playbook_Blog.md | Calendário editorial de blog, estrutura de posts, distribuição e métricas |
| Gestao_Crise_Midia_Paga.md | Níveis de urgência, protocolos de pausa/reativação, matriz de decisão rápida |
| Integracoes_Entre_Agentes.md | 12 fluxos de trabalho integrados, matriz de comunicação, dependências |
| Dashboard_Performance.md | Template de dashboard com KPIs em tempo real, funil, criativos, alertas |

### 3.3 Matriz de Alocação de Budget
| Produto | Meta Ads | Google Ads | TikTok Ads | YouTube Ads | LinkedIn Ads | Orgânico |
|---------|----------|------------|------------|-------------|-------------|----------|
| Dados/IA | 15% | 30% | 0% | 15% | 30% | 10% |
| Obesidade | 40% | 10% | 25% | 5% | 0% | 20% |
| Estética | 35% | 5% | 30% | 5% | 0% | 25% |
| Novos Negócios | 25% | 20% | 10% | 20% | 10% | 15% |

---

## 4. FLUXO DE TRABALHO COMPLETO

### 4.1 Pipeline Diário de Mídia
```
05:00 — Analista de Métricas coleta dados (fechamento dia anterior)
05:30 — Analista processa e calcula métricas
06:00 — Analista gera relatório diário → Estrategista
06:00 — Gestor de Tráfego verifica performance noturna
06:30 — Gestor aplica otimizações conforme regras
07:00 — Gestor publica novos criativos recebidos
08:00 — Social Media publica post matinal
08:00-18:00 — Social Media monitora engajamento
10:00 — Gestor verifica picos de horário e ajusta lances
12:00 — Social Media publica post almoço
12:00 — Analista checkpoint meio-dia
14:00 — Gestor segunda rodada de otimizações
18:00 — Social Media publica post noturno
18:00 — Gestor prepara campanhas para período noturno
18:00 — Analista checkpoint noturno
22:00 — Analista pré-fechamento do dia
22:00 — Social Media relatório de engajamento
```

### 4.2 Fluxo de Criação (Copy → Criativo → Tráfego)
```
1. Estrategista define diretriz (produto + canal + persona + objetivo)
2. Copywriter lê persona + aplica gatilho mental → 3 variações de copy
3. Copywriter → _Tickets/ (copy com metadados: formato, tamanho, tom)
4. Criativo Visual lê copy + consulta Biblioteca de Criativos → 3 variações visuais
5. Criativo Visual → _Tickets/ (criativos prontos)
6. Gestor de Tráfego configura campanhas nas APIs
7. Automação de Campanhas executa teste A/B (24h ou 1000 impressões)
8. Variação vencedora recebe 80% do budget
9. Perdedoras recebem 20% para confirmação
10. Aprendizado registrado no Treasury
```

### 4.3 Ciclo de Otimização Contínua
```
Dados (Analista Métricas)
    → Insights (Analista Métricas)
        → Decisão (Estrategista)
            → Execução (Copywriter → Criativo → Tráfego)
                → Resultado (APIs)
                    → Dados (Analista Métricas) [LOOP]
```

---

## 5. INTEGRAÇÃO COM OUTROS DEPARTAMENTOS

### 5.1 Vendas (SDR → Closer → Nutrição)
- Leads capturados via mídia paga/orgânica → _Tickets/
- SDR qualifica → Closer fecha → Nutrição faz follow-up
- CRM de Marketing nutre leads frios/quentes automaticamente
- Arquiteto de Funis desenha jornada TOF→BOF

### 5.2 Operações (Orquestrador → Monitor)
- Automação de Campanhas reporta saúde das integrações
- Orquestrador recebe alerts se pipeline quebrar
- Monitor vigia métricas 24/7

### 5.3 Dados (Analista → Clusterizador → Coletor)
- Analista de Métricas consome dados do Datalake
- Coletor varre concorrência e mercado
- Clusterizador segmenta audiências

### 5.4 Conteúdo (Roteirista → Distribuidor)
- Roteirista cria conteúdo de autoridade
- Social Media distribui organicamente
- Copywriter adapta para mídia paga

### 5.5 Executivos (CEO → CFO → JARVIS)
- Estrategista reporta ao CEO
- CFO monitora ROI de mídia
- JARVIS é consultor para decisões complexas

---

## 6. BARREIRAS E GARGALHOS IDENTIFICADOS

### 6.1 Gargalos Potenciais
| Gargalo | Risco | Mitigação |
|---------|-------|-----------|
| Copywriter produz 3 variações por peça | Pode atrasar campanhas urgentes | Priorizar por ROAS esperado |
| Criativo Visual depende da entrega do Copy | Pipeline sequencial = latência | Automação de Campanhas gerencia fila |
| Gestor de Tráfego opera 7 plataformas | Complexidade operacional | Regras de automação claras (ROAS < 2x = pausa) |
| Analista gera 4 relatórios/dia | Volume alto de dados | Relatórios automáticos sem intervenção |
| CRM gerencia 6 segmentos | Base pequena = segmentação limitada | Enriquecimento contínuo de base |

### 6.2 Dependências Críticas
1. **Copywriter → Criativo Visual:** Criativo não começa sem copy pronta
2. **Criativo Visual → Gestor de Tráfego:** Campanha não sobe sem criativo
3. **Analista → Estrategista:** Decisão estratégica depende de dados
4. **Estrategista → Copywriter:** Diretriz define direção criativa
5. **Automação → Todas APIs:** Se API cair, pipeline para

---

## 7. OKRs DO DEPARTAMENTO

### Alinhados com OKRs da Holding (2026 Q2)
| Objetivo | KR | Responsável |
|----------|-----|-------------|
| Operação 100% aumentada por IA | 80% leads processados sem intervenção | Automação + CRM |
| Receita escalável | Pipeline 3x maior, CAC -40% | Estrategista + Funis |
| Base de conhecimento vivo | Ciclo aprendizado < 48h | Analista + Treasury |

### KPIs Internos do Departamento
| KPI | Meta | Frequência | Responsável |
|-----|------|-----------|-------------|
| ROAS médio | > 4x | Tempo real | Gestor Tráfego |
| CTR médio | > 3% | Diário | Copywriter |
| CTR criativo | > 2.8% | Diário | Criativo Visual |
| Engajamento orgânico | > 5% | Diário | Social Media |
| Retenção vídeos | > 60% | Diário | Video Editor |
| Conversão TOF→BOF | > 8% | Semanal | Arquiteto Funis |
| Abertura e-mail | > 25% | Diário | CRM Marketing |
| Uptime integrações | > 99.9% | Tempo real | Automação |
| Precisão relatórios | > 95% | Diário | Analista Métricas |

---

## 8. RECURSOS E FERRAMENTAS

### APIs de Plataformas
- Meta Ads API (Facebook/Instagram)
- Google Ads API (Search, Display, YouTube, Shopping)
- TikTok Ads API
- Instagram Graph API
- YouTube Data API
- LinkedIn API

### Ferramentas de Criação
- DALL-E / Midjourney (imagens)
- RunwayML / Synthesia / HeyGen (vídeos)
- ElevenLabs (locução)
- Canva API (templates)
- CapCut (edição)

### Ferramentas de Gestão
- Calculadora de ROAS/CPA/CAC/LTV
- Sistema de Alertas Inteligentes
- Otimizador de Lances IA
- Segmentador de Base IA
- Teste AB Automático

### Infraestrutura
- Barramento _Tickets/ (comunicação entre agentes)
- Barramento _Reports/ (relatórios)
- Biblioteca de Criativos (24 templates)
- Calendário Editorial Mestre
- Dashboard de Métricas

---

## 9. ÁRVORE DE DECISÃO RÁPIDA

```
Lead/Cliente chega?
    ├── Lead novo → SDR qualifica → CRM nutre → Closer fecha
    ├── Lead frio (>30d) → CRM reengaja via e-mail
    ├── Lead quente (<7d) → CRM nutre via WhatsApp
    └── Cliente ativo → CRM upsell D+7

Campanha no ar?
    ├── ROAS > 6x → Gestor escala +30% a cada 24h
    ├── ROAS 4-6x → Gestor mantém e otimiza
    ├── ROAS 2-4x → Gestor reduz lances 10%
    ├── ROAS < 2x (24h) → Gestor reduz 50% budget
    └── ROAS < 2x (48h) → PAUSA AUTOMÁTICA

CTR baixo?
    ├── CTR < 3% → Copywriter gera novas variações
    ├── CTR < 2.8% → Criativo Visual gera novos visuais
    └── CTR < 1% → Ambos + notificação Estrategista

Funil travou?
    ├── TOF→MOF < 10% → Revisar lead magnet
    ├── MOF→BOF < 15% → Revisar nutrição
    └── BOF→Venda < 10% → Revisar oferta

Integração falhou?
    ├── Tentativa 1: retentar
    ├── Tentativa 2: retentar com backoff
    ├── Tentativa 3: retentar com backoff
    └── Falhou 3x: notificar + log
```

---

## 10. GLOSSÁRIO DO DEPARTAMENTO

| Termo | Significado |
|-------|-------------|
| TOF | Topo de Funil (atração) |
| MOF | Meio de Funil (nutrição) |
| BOF | Fundo de Funil (conversão) |
| ROAS | Return on Ad Spend (receita / gasto) |
| CPA | Custo por Aquisição |
| CAC | Custo de Aquisição de Cliente |
| CPM | Custo por Mil Impressões |
| CPC | Custo por Clique |
| CTR | Click-Through Rate (taxa de clique) |
| CPL | Custo por Lead |
| LTV | Lifetime Value (valor do cliente ao longo da vida) |
| AIDA | Atenção, Interesse, Desejo, Ação |
| CTA | Call to Action (chamada para ação) |
| SOP | Standard Operating Procedure |
| KPI | Key Performance Indicator |
| OKR | Objectives and Key Results |

---

*Mapa Mental gerado em 2026-07-16 · 11 agentes mapeados · 5 playbooks · 12 infraestruturas · 4 produtos · 7 integrações de API*
