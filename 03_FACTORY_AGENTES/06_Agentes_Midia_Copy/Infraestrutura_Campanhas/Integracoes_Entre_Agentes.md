---
tipo: infraestrutura
categoria: integracoes
status: ativo
ultima_revisao: 2026-07-16
agentes_envolvidos:
  - "[[Funcionario_Estrategista_Midia]]"
  - "[[Funcionario_Copywriter_Senior]]"
  - "[[Funcionario_Criativo_Visual]]"
  - "[[Funcionario_Gestor_Trafego]]"
  - "[[Funcionario_Social_Media]]"
  - "[[Funcionario_Video_Editor_IA]]"
  - "[[Funcionario_Analista_Metricas]]"
  - "[[Funcionario_Funis_Conversao]]"
  - "[[Funcionario_CRM_Marketing]]"
  - "[[Funcionario_Automacao_Campanhas]]"
fluxos: 12
---

# Integracoes Entre Agentes de Midia Copy

## 1. Fluxos de Trabalho Integrados

### Fluxo 1: Planejamento de Campanha
```
Estrategista Midia -> Copywriter Senior -> Criativo Visual -> Gestor Trafego
```
1. Estrategista define estrategia, budget e publico
2. Copywriter produz copy alinhada ao tom de voz
3. Criativo Visual cria assets visuais
4. Gestor de Trafego configura e ativa campanha

**Gatilho**: Nova estrategia trimestral ou campanha especifica
**Documento**: Ticket de estrategia em _Tickets/

### Fluxo 2: Producao de Conteudo para Redes Sociais
```
Estrategista Midia -> Copywriter Senior -> Criativo Visual -> Social Media
```
1. Estrategista define tema e objetivo
2. Copywriter escreve legenda e CTA
3. Criativo Visual produz arte do post
4. Social Media agenda e publica

**Gatilho**: Calendario editorial semanal
**Documento**: Post agendado em _Tickets/

### Fluxo 3: Producao de Video
```
Copywriter Senior -> Video Editor IA -> Social Media
```
1. Copywriter produz roteiro do video
2. Video Editor IA produz o video
3. Social Media publica no canal adequado

**Gatilho**: Demanda de video para campanha ou conteudo organico
**Documento**: Ticket de video em _Tickets/

### Fluxo 4: Otimizacao de Campanha
```
Gestor Trafego -> Analista Metricas -> Estrategista Midia
```
1. Gestor de Trafego coleta dados de performance
2. Analista de Metricas gera relatorio com insights
3. Estrategista decide ajustes na estrategia

**Gatilho**: Relatorio semanal de metricas
**Documento**: Relatorio em _Reports/

### Fluxo 5: CRM e Nutricao
```
Analista Metricas -> Arquiteto Funis -> CRM Marketing
```
1. Analista identifica gargalos no funil
2. Arquiteto de Funis desenha nova jornada
3. CRM Marketing configura automacao de disparo

**Gatilho**: Gargalo identificado no funil de conversao
**Documento**: Ticket de funil + campanha CRM em _Tickets/

### Fluxo 6: Automacao de Processos
```
Automacao Campanhas -> Todos os agentes
```
1. Automacao monitora eventos no vault
2. Dispara notificacoes para agente responsavel
3. Registra acoes e resultados

**Gatilho**: Eventos pre-definidos (novo lead, campanha pausada, etc.)
**Documento**: Log de automacao em _Tickets/

### Fluxo 7: Revisao de Copy e Criativos
```
Copywriter Senior -> Criativo Visual -> Copywriter Senior
```
1. Copywriter produz texto
2. Criativo Visual cria arte com base no texto
3. Copywriter revisa se a comunicacao esta coerente

**Gatilho**: Producao de novo anuncio
**Documento**: Ticket de copy + criativo em _Tickets/

### Fluxo 8: Analise de Concorrencia
```
Analista Metricas -> Estrategista Midia -> Todos os agentes
```
1. Analista coleta dados de concorrentes
2. Estrategista define contra-estrategia
3. Demais agentes ajustam execucao

**Gatilho**: Relatorio trimestral de concorrencia
**Documento**: Relatorio em _Reports/

### Fluxo 9: Gestao de Crise
```
Gestor Trafego -> Estrategista Midia -> Copywriter Senior -> Criativo Visual
```
1. Gestor identifica anomalia e pausa campanha
2. Estrategista avalia impacto e define acao
3. Copywriter e Criativo produzem novos assets
4. Gestor reativa com ajustes

**Gatilho**: Alerta de crise (CPA alto, denuncia, erro)
**Documento**: Ticket de crise em _Tickets/

### Fluxo 10: Funil Completo (Topo ao Fundo)
```
Social Media -> Arquiteto Funis -> CRM Marketing -> Gestor Trafego
```
1. Social Media atrai publico no topo do funil
2. Arquiteto de Funis desenha jornada de conversao
3. CRM Marketing nutre leads no meio do funil
4. Gestor de Trafego capta leads quentes no fundo

**Gatilho**: Campanha de aquisicao integrada
**Documento**: Tickets encadeados em _Tickets/

### Fluxo 11: Relatorio Executivo
```
Analista Metricas -> Estrategista Midia -> CEO
```
1. Analista consolida metricas de todos os canais
2. Estrategista interpreta e recomenda acoes
3. CEO aprova ou redireciona estrategia

**Gatilho**: Relatorio mensal de performance
**Documento**: Relatorio executivo em _Reports/

### Fluxo 12: Teste A/B e Inovacao
```
Estrategista Midia -> Gestor Trafego -> Analista Metricas -> Estrategista Midia
```
1. Estrategista define hipotese de teste
2. Gestor configura teste A/B na campanha
3. Analista avalia resultados estatisticos
4. Estrategista decide vencedor e escala

**Gatilho**: Nova hipotese de otimizacao
**Documento**: Ticket de teste em _Tickets/

## 2. Matriz de Comunicacao

| Emissor \ Receptor | Estrategista | Copywriter | Criativo | Gestor | Social Media | Video Editor | Analista | Arquiteto | CRM | Automacao |
|-------------------|-------------|-----------|---------|-------|-------------|-------------|---------|----------|-----|----------|
| Estrategista | - | Estrategia | Briefing | Budget | Tema | Briefing | OKRs | Funil | Campanha | Regras |
| Copywriter | Copy | - | Texto | - | Legenda | Roteiro | - | - | - | - |
| Criativo | - | Arte | - | Assets | Arte | - | - | - | - | - |
| Gestor | Dados | - | - | - | - | - | Dados | - | - | Config |
| Social Media | Relatorio | - | - | - | - | - | - | - | - | - |
| Video Editor | - | - | - | - | Video | - | - | - | - | - |
| Analista | Insights | - | - | Recomendacao | - | - | - | Dados | Dados | - |
| Arquiteto | Funil | - | - | - | - | - | - | - | Jornada | Trigger |
| CRM | Resultado | - | - | - | - | - | - | - | - | Disparo |
| Automacao | Alerta | Alerta | Alerta | Alerta | Alerta | Alerta | Alerta | Alerta | Alerta | - |

## 3. Regras de Encadeamento

### Encadeamento Automatico
- Ao criar ticket de **estrategia**, notificar Copywriter e Criativo
- Ao criar ticket de **copy**, notificar Criativo para producao de arte
- Ao criar ticket de **criativo**, notificar Gestor para configuracao
- Ao criar ticket de **relatorio**, notificar Estrategista para revisao
- Ao criar ticket de **crise**, notificar Estrategista imediatamente

### Encadeamento Sob Demanda
- Ao finalizar **campanha**, notificar Analista para gerar relatorio
- Ao detectar **gargalo**, notificar Arquiteto de Funis
- Ao definir **nova jornada**, notificar CRM Marketing
- Ao configurar **automacao**, notificar todos os agentes envolvidos

## 4. Dependencias entre Agentes

| Agente | Depende de | Para |
|--------|-----------|------|
| Copywriter Senior | Estrategista Midia | Briefing de tom e publico |
| Criativo Visual | Copywriter Senior | Texto para arte |
| Gestor Trafego | Criativo Visual | Assets para campanha |
| Social Media | Criativo Visual + Copywriter | Post completo |
| Video Editor IA | Copywriter Senior | Roteiro |
| Analista Metricas | Gestor Trafego | Dados de campanha |
| Arquiteto Funis | Analista Metricas | Dados de conversao |
| CRM Marketing | Arquiteto Funis | Jornada definida |
| Automacao Campanhas | Todos | Eventos para monitorar |
