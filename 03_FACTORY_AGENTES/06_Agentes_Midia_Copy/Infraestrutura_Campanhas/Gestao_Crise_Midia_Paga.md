---
tipo: infraestrutura
categoria: gestao_crise
status: ativo
ultima_revisao: 2026-07-16
responsavel: "[[Funcionario_Gestor_Trafego]]"
supervisor: "[[Funcionario_Estrategista_Midia]]"
produtos:
  - Dados_IA
  - Obesidade
  - Estetica
  - Novos_Negocios
canais:
  - Meta_Ads
  - Google_Ads
  - TikTok_Ads
  - LinkedIn_Ads
nivel_urgencia:
  - critico
  - alto
  - medio
  - baixo
---

# Gestao de Crise — Midia Paga

## 1. Niveis de Urgencia

### Nivel 1 — Critico (Resposta Imediata)
| Gatilho | Acao | Responsavel | Prazo |
|---------|------|-------------|-------|
| CPA > 5x o alvo por 24h | Pausar campanha imediatamente | Gestor Trafego | 5 min |
| Gasto total > 2x budget diario | Pausar todas as campanhas do produto | Gestor Trafego | 5 min |
| CTR < 0.5% por 48h | Pausar criativos e revisar | Gestor Trafego + Criativo Visual | 1h |
| Denuncia/reclamacao no anuncio | Pausar anuncio e investigar | Gestor Trafego + Estrategista | 30 min |
| Erro no pixel/tracking | Pausar campanhas dependentes | Gestor Trafego | 15 min |

### Nivel 2 — Alto (Resposta em 4h)
| Gatilho | Acao | Responsavel | Prazo |
|---------|------|-------------|-------|
| CPA > 3x alvo por 3 dias | Reduzir budget em 50% e otimizar | Gestor Trafego | 4h |
| Frequencia > 5 por usuario | Renovar criativos e segmentacao | Gestor Trafego + Criativo Visual | 4h |
| ROAS < 1.0 por 3 dias | Revisar estrategia de lances | Gestor Trafego | 4h |
| Taxa de rejeicao landing > 80% | Pausar campanha e revisar landing | Gestor Trafego + Copywriter | 4h |

### Nivel 3 — Medio (Resposta em 24h)
| Gatilho | Acao | Responsavel | Prazo |
|---------|------|-------------|-------|
| CPA > 2x alvo por 5 dias | Otimizar segmentacao e criativos | Gestor Trafego | 24h |
| CPM subiu > 30% em 7 dias | Revisar concorrencia e horarios | Gestor Trafego | 24h |
| CTR caindo ha 7 dias | Testar novas headlines/imagems | Copywriter + Criativo Visual | 24h |

### Nivel 4 — Baixo (Resposta em 72h)
| Gatilho | Acao | Responsavel | Prazo |
|---------|------|-------------|-------|
| Share of Voice caindo | Ajustar budget e lances | Gestor Trafego | 72h |
| Concorrente novo agressivo | Analise competitiva e contra-ataque | Estrategista Midia | 72h |
| Sazonalidade inesperada | Realocar budget para canais performaticos | Gestor Trafego | 72h |

## 2. Procedimentos de Emergencia

### Protocolo de Pausa Rapida
```
1. Identificar campanha/produto com problema
2. Pausar campanha no ads manager (nao excluir)
3. Registrar ticket de crise em _Tickets/
4. Notificar Estrategista de Midia via orquestrador
5. Documentar causa raiz e acao tomada
6. Monitorar impacto da pausa por 24h
7. So reativar apos aprovacao do Estrategista
```

### Protocolo de Reativacao
```
1. Causa raiz identificada e corrigida
2. Criativos revisados e aprovados
3. Segmentacao ajustada
4. Budget reduzido em 50% para teste
5. Monitorar 24h com metricas OK
6. Escalar budget gradualmente (25% ao dia)
7. Reportar resultado ao Estrategista
```

## 3. Matriz de Decisao Rapida

| Situacao | Pausar? | Reduzir? | Manter? | Escalar? |
|----------|---------|----------|---------|----------|
| CPA alto mas CTR bom | Nao | Sim (-30%) | Nao | Nao |
| CPA alto e CTR baixo | Sim | Nao | Nao | Nao |
| CPA baixo mas volume baixo | Nao | Nao | Sim | Sim (+20%) |
| CPM subindo geral | Nao | Sim (-20%) | Nao | Nao |
| Concorrente entrando forte | Nao | Nao | Sim | Nao |
| Erro de tracking | Sim | Nao | Nao | Nao |
| Denuncia no anuncio | Sim | Nao | Nao | Nao |

## 4. Documentacao de Incidentes

### Template de Ticket de Crise
```
---
tipo: ticket_crise
status: aberto
urgencia: [critico/alto/medio/baixo]
produto: [produto afetado]
canal: [canal afetado]
data_abertura: YYYY-MM-DD
hora_abertura: HH:MM
responsavel: [nome do responsavel]
---

# Crise: [Titulo descritivo]

## Descricao do Problema
[O que aconteceu, quando, impacto]

## Causa Raiz
[Por que aconteceu]

## Acao Tomada
[O que foi feito para conter]

## Status Atual
[Resolvido / Em andamento / Monitorando]

## Recomendacoes
[O que fazer para evitar recorrencia]

## Anexos
[Links, screenshots, dados]
```

## 5. Prevencao

### Monitoramento Preventivo
| Frequencia | Acao | Responsavel |
|-----------|------|-------------|
| A cada 4h | Verificar metricas de campanhas ativas | Gestor Trafego |
| Diario | Revisar alerts de CPA e CTR | Gestor Trafego |
| Semanal | Analise de tendencias e sazonalidade | Analista Metricas |
| Quinzenal | Teste de tracking e pixels | Gestor Trafego |
| Mensal | Auditoria de contas de anuncio | Gestor Trafego + Estrategista |

### Limites de Seguranca
- **Stop-loss diario**: Gasto maximo 1.5x budget diario por campanha
- **Stop-loss semanal**: Gasto maximo 1.3x budget semanal por produto
- **Alerta de CPA**: Notificar quando CPA > 2x alvo
- **Alerta de frequencia**: Notificar quando frequencia > 4
- **Alerta de CPM**: Notificar quando CPM subir > 20% em 3 dias
