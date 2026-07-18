---
tipo: datalake
hold: datalake
categoria: mercado
status: ativo
ultima_revisao: 2026-06-13
---

# Datalake — Mercado

## Estrutura
- `Mercado/[Ano]/[Mes]/[Dia]/` — Coletas diárias
- `Mercado/Tendencias/` — Relatórios de tendências
- `Mercado/Relatorios/` — Sínteses semanais/mensais

## Últimas Coletas

```dataview
TABLE 
    file.name as "Arquivo",
    file.cday as "Data Coleta",
    categoria
FROM "/05_DATALAKE/Mercado"
WHERE tipo = "coleta"
SORT file.cday DESC
LIMIT 10
```

## Fontes Monitoradas
- Google Trends — termos relacionados a obesidade, estética, IA
- IBGE — dados demográficos
- DataSus — dados de saúde pública
- Relatórios setoriais (McKinsey, BCG, Statista)
