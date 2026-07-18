---
tipo: playbook
hold: midia_copy
status: ativo
ultima_revisao: 2026-06-16
versao: 1.0
---

# Playbook de Midia Paga

## 1. Estrutura de Campanhas

### Nomenclatura Padrao
```
[Produto]_[Canal]_[Objetivo]_[Publico]_[Data]
Exemplo: OBESIDADE_META_CONVERSAO_LOOKALIKE_20260616
```

### Hierarquia Meta Ads
```
Campanha (objetivo: conversao)
  └── Conjunto de Anuncios (segmentacao)
       └── Anuncio (criativo + copy)
```

### Hierarquia Google Ads
```
Campanha (tipo: search/display/video)
  └── Grupo de Anuncios (palavras-chave/topicos)
       └── Anuncio (headline + descricao + URL)
```

## 2. Configuracao de Campanhas

### Meta Ads — Configuracao Inicial
| Parametro | TOF | MOF | BOF |
|-----------|-----|-----|-----|
| Objetivo | Alcance/Video | Lead | Vendas |
| Orcamento | Diario | Diario | Diario |
| Lances | Lowest Cost | Cost Cap | Lowest Cost |
| Segmentacao | Interesses + Lookalike | Visitantes site | Lista de leads |
| Idade Min | 18 | 25 | 25 |
| Dispositivos | Mobile | Mobile + Desktop | Mobile |

### Google Ads — Configuracao Inicial
| Parametro | Search | Display | YouTube |
|-----------|--------|---------|---------|
| Objetivo | Lead | Alcance | Vendas |
| Rede | Search + Parceiros | Display | YouTube |
| Lances | CPA Target | Target CPM | CPV |
| Palavras-chave | 20-30 por grupo | — | — |
| Topicos | — | Relevantes ao produto | Canais relevantes |

### TikTok Ads — Configuracao Inicial
| Parametro | In-Feed | Spark Ads |
|-----------|---------|-----------|
| Objetivo | Conversao | Engajamento |
| Lances | Bid Cap | Lowest Cost |
| Duracao | 15-30s | 15-60s |
| CTA | "Saiba Mais" | "Inscreva-se" |

## 3. Regras de Otimizacao

### Escala de Campanhas
| ROAS | Acao |
|------|------|
| > 6x | Aumentar budget 30%/dia (max 3x consecutivas) |
| 4x-6x | Manter budget, otimizar segmentacao |
| 2x-4x | Reduzir lances 10%, testar novos criativos |
| < 2x (24h) | Reduzir budget 50%, notificar Estrategista |
| < 2x (48h) | PAUSAR campanha automaticamente |

### Testes A/B
1. Testar 3 variacoes de copy + criativo por campanha
2. Distribuir trafego igualmente (33% cada)
3. Duração: 24h ou 1000 impressoes (o que vier primeiro)
4. Vencedora recebe 80% do budget
5. Perdedoras recebem 20% para confirmacao

## 4. Pixels e Eventos

### Eventos Obrigatorios
| Evento | Plataforma | Disparo |
|--------|-----------|---------|
| PageView | Todas | Ao carregar pagina |
| Lead | Todas | Ao preencher formulario |
| AddToCart | Meta/TikTok | Ao adicionar ao carrinho |
| Purchase | Todas | Ao confirmar compra |
| StartTrial | Google | Ao iniciar trial |

## 5. Budget Management

### Regras de Budget
- Budget total definido pelo Estrategista
- 80% do budget para campanhas comprovadas (ROAS > 4x)
- 20% para testes (novos criativos, segmentacoes)
- Realocacao automatica entre campanhas do mesmo produto
- Realocacao entre produtos requer aprovacao

### Limites de Gastos
| Produto | Budget Diario Max | Budget Mensal Max |
|---------|------------------|------------------|
| Dados/IA | R$ 500 | R$ 15.000 |
| Obesidade | R$ 800 | R$ 24.000 |
| Estetica | R$ 600 | R$ 18.000 |
| Novos Negocios | R$ 300 | R$ 9.000 |
