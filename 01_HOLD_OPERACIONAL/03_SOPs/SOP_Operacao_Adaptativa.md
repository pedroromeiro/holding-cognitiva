# SOP — Operação Adaptativa

> "Procedimentos que evoluem com o sistema."

## Propósito

Este SOP define como a operação se adapta a mudanças de demanda, falhas e oportunidades sem intervenção humana.

## Gatilhos de Adaptação

### Gatilho 1: Aumento de Demanda

**Condição:** Fila de leads > 10 ou tempo de resposta > 15 min

**Procedimento:**
1. Orquestrador verifica pool de agentes disponíveis
2. Se pool livre > 0, realoca para vendas
3. Se pool livre = 0, ativa SDR-2 do standby
4. Se SDR-2 já ativo e ainda sobrecarregado, notifica humano
5. Registra evento no DataLake

**Tempo estimado:** 30s

### Gatilho 2: Queda de Performance

**Condição:** ROAS < 2x por 48h consecutivas

**Procedimento:**
1. Analista de Métricas gera relatório de campanhas
2. Identifica campanhas com ROAS < 1.5x
3. Pausa automaticamente campanhas abaixo do threshold
4. Estrategista de Mídia propõe nova segmentação
5. Copywriter gera novos criativos
6. Gestor de Tráfego relança campanhas otimizadas
7. Monitora por 24h; se não melhorar, escala para CEO

**Tempo estimado:** 2h

### Gatilho 3: Falha de Agente

**Condição:** Agente retorna erro 3x consecutivas

**Procedimento:**
1. Orquestrador isola o agente (remove do pool ativo)
2. Re-rota tarefas pendentes para agente reserva
3. Analisa logs do agente com falha
4. Se erro de prompt: reconfigura e testa
5. Se erro de API: tenta reconexão
6. Se erro de dados: verifica integridade do DataLake
7. Se resolvido: religa agente ao pool
8. Se não resolvido: notifica humano com diagnóstico

**Tempo estimado:** 5min

### Gatilho 4: Oportunidade de Mercado

**Condição:** Tendência identificada (ex: novo algoritmo do Instagram, sazonalidade)

**Procedimento:**
1. Analista detecta padrão nos dados
2. Gera insight e registra na Treasury
3. Estrategista avalia viabilidade
4. Se viável: cria campanha teste (orçamento: 10% do total)
5. Monitora resultados por 48h
6. Se ROAS > 3x: escala campanha
7. Se ROAS < 1.5x: pausa e registra aprendizado

**Tempo estimado:** 4h

### Gatilho 5: Rebalanceamento de Alocação

**Condição:** Heartbeat a cada 5 minutos

**Procedimento:**
1. Coletar métricas de todos os produtos
2. Calcular demanda relativa:
   ```
   peso_obesidade = leads_obesidade * 1.4
   peso_estetica = leads_estetica * 1.3
   peso_dados = leads_dados * 1.0
   total = peso_obesidade + peso_estetica + peso_dados
   ```
3. Calcular nova alocação:
   ```
   sdr_obesidade = (peso_obesidade / total) * 100
   sdr_estetica = (peso_estetica / total) * 100
   sdr_dados = (peso_dados / total) * 100
   ```
4. Se diferença > 10% da alocação atual, reconfigurar
5. Notificar agentes afetados
6. Registrar nova alocação no DataLake

**Tempo estimado:** Contínuo

## Matriz de Decisão Adaptativa

| Situação | Decisão | Responsável | Tempo |
|----------|---------|-------------|-------|
| Lead score > 70 | Rotear para Closer | Orquestrador | 1s |
| Lead score 40-70 | Rotear para Nutrição | Orquestrador | 1s |
| Lead score < 40 | Nutrição automática | CRM Marketing | 1s |
| Venda fechada | Entregar + up-sell | Automação | 5min |
| Venda perdida | Retarget + análise | CRM + Analista | 1h |
| Campanha com ROAS baixo | Pausar + otimizar | Estrategista | 2h |
| Agente com falha | Isolar + reparar | Orquestrador | 5min |
| Nova tendência | Testar com 10% budget | Estrategista | 4h |
| Lead parado > 7 dias | Sequência re-engajamento | CRM Marketing | 1min |
| Cliente 30 dias sem compra | Oferta especial | CRM Marketing | 1min |

## Loop de Aprendizado Contínuo

Toda adaptação gera aprendizado:

```
Evento → Ação → Resultado → Análise → Insight → Treasury → Playbook
```

### Exemplo
```
Evento: ROAS caiu para 1.5x
Ação: Pausamos campanhas de audience fria
Resultado: ROAS subiu para 3x
Análise: Audience fria estava com CPC alto e baixa conversão
Insight: "Audience fria precisa de criativos mais educativos, não conversivos"
Treasury: Registrado em 04_TREASURY_INTELECTUAL/04_Licoes_Aprendidas/
Playbook: Atualizado Playbook_Midia_Paga.md com nova regra
```

---

`#sop #adaptativo #operacao #procedimento #aprendizado`
