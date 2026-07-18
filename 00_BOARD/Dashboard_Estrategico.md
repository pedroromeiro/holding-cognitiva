---
tipo: board
hold: board
status: ativo
ultima_revisao: 2026-06-13
---

# Dashboard Estratégico

## Métricas Mestras

```dataview
TABLE 
    produto,
    status,
    kpi_principal as "KPI Principal",
    prioridade
FROM "/"
WHERE tipo = "produto" AND status != "arquivado"
SORT prioridade ASC
```

## Agentes em Operação

```dataview
TABLE 
    cargo,
    departamento,
    status,
    kpi_principal as "KPI"
FROM "/03_FACTORY_AGENTES"
WHERE tipo = "funcionario_agente" AND status = "ativo"
SORT departamento ASC
```

## Gargalos Operacionais

```dataview
TABLE 
    produto,
    status,
    prioridade
FROM "/01_HOLD_OPERACIONAL"
WHERE status = "bloqueado" OR status = "pendente"
SORT prioridade ASC
```

## Últimas Decisões

```dataview
TABLE 
    impacto,
    urgencia,
    data
FROM "/00_BOARD/Decisoes_Registro"
WHERE tipo = "decisao"
SORT data DESC
LIMIT 5
```

## ROI Cognitivo
`ROI Cognitivo = (Decisoes acertadas × Velocidade de execução) / (Tempo gasto gerenciando)`

Meta: ROI Cognitivo > 3.0 (para cada 1h de gestão, 3h de execução automatizada)
