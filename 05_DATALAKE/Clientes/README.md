---
tipo: datalake
hold: datalake
categoria: clientes
status: ativo
ultima_revisao: 2026-06-13
---

# Datalake — Clientes

## Estrutura
- `Clientes/Base_Completa/` — Todos os clientes
- `Clientes/Segmentos/` — Clusters agrupados
- `Clientes/Feedback/` — Pesquisas e avaliações
- `Clientes/Churn/` — Análise de cancelamentos

## Metadados de Cliente
```yaml
id: [ID]
nome: [Nome]
produto: [obesidade|estetica|dados_ia]
segmento: [persona]
aquisicao: [canal]
data_entrada: YYYY-MM-DD
ltv: R$ X
status: [ativo|churn]
nps: [0-10]
```
