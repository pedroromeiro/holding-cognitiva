---
tipo: datalake
hold: operacional
categoria: clientes
status: ativo
ultima_atualizacao: 2026-06-14
total_leads: 0
total_contatos: 0
meta_diaria_captura: 50
meta_mensal_leads: 1500
estado: SP
segmento: obesidade_estetica
---

# BASE OPERACIONAL DE LEADS — SP

## Estrutura do Banco

```
05_DATALAKE/Clientes/
├── Base_Operacional.md              ← Este arquivo (controle mestre)
├── Captacao/                        ← Leads captados hoje
│   └── [data]/
│       ├── lead_[nome]_[id].md
│       └── ...
├── Segmentos/                       ← Leads organizados por persona
│   ├── Transformadores/
│   ├── Saude_First/
│   └── Esteticos/
├── Qualificados/                    ← Leads prontos para o Closer
├── Nutricao/                        ← Leads em aquecimento
├── Descartados/                     ← Leads sem fit
└── Conversoes/                      ← Leads que viraram clientes
```

## Pipeline de Captura

```
FONTES DE CAPTURA (SP)
│
├── Tráfego Pago (Meta Ads)      → Landing Page → Lead
├── Tráfego Orgânico (TikTok/IG) → Link na bio  → Lead
├── Indicação                     → WhatsApp     → Lead
├── Google Ads                    → Site         → Lead
├── Parcerias (clínicas)          → CRM          → Lead
├── SoWorK (tarefas)              → Webhook      → Lead
│
▼
BARREMENTO CENTRAL (_Tickets/)
│
▼
SDR (CrewAI + DeepSeek) → Qualifica
│
├── Score > 70  → Closer
├── Score 40-70 → Nutrição
└── Score < 40  → Descartado + motivo
```

## Schema de Lead (formato padrao)

```json
{
  "id": "LEAD-20260614-001",
  "nome": "Nome do Lead",
  "telefone": "(11) 9xxxx-xxxx",
  "email": "email@provedor.com",
  "cidade": "Sao Paulo",
  "estado": "SP",
  "idade": 35,
  "peso": 92,
  "altura": 1.65,
  "imc": 33.8,
  "interesse": "emagrecimento",
  "produto": "obesidade",
  "origem": "meta_ads",
  "data_captura": "2026-06-14",
  "score": null,
  "status": "novo"
}
```

## Fluxo de Ingestao

### 1. Captura Automatica (via webhook)
```
POST https://divorce-scoop-ultra-troubleshooting.trycloudflare.com/webhook
Content-Type: application/json

{
  "title": "novo lead de SP - [NOME]",
  "lead_name": "Nome do Lead",
  "telefone": "(11) 9xxxx-xxxx",
  "email": "email@email.com",
  "cidade": "Sao Paulo",
  "produto": "obesidade",
  "origem": "meta_ads",
  "observacoes": "Peso: 92kg, IMC: 33.8, idade: 35"
}
```

### 2. CSV Batch (lote)
```
Formato esperado:
nome,telefone,email,cidade,produto,origem,observacoes
```

### 3. Manual (via tarefa SoWorK)
Criar tarefa no SoWorK com titulo "novo lead" + dados no description

## Segmentacao Geografica SP

| Regiao | Cidades | Potencial | Prioridade |
|--------|---------|-----------|------------|
| Capital | Sao Paulo (todos distritos) | Muito Alto | P0 |
| Grande SP | Guarulhos, Osasco, Santo Andre, Sao Bernardo, Sao Caetano, Diadema | Alto | P0 |
| Interior | Campinas, Ribeirao Preto, Sao Jose dos Campos, Sorocaba, Jundiai | Medio | P1 |
| Litoral | Santos, Sao Vicente, Praia Grande | Medio | P1 |

## Meta Diaria
- **Meta:** 50 leads/dia de SP
- **Canais:** 60% Meta Ads, 20% Google, 10% Indicacao, 10% Organico
- **Distribuicao:** 60% Obesidade, 30% Estetica, 10% Dados/IA
- **Horario:** 08h-22h com pico entre 10h-14h e 18h-21h

## Provedores de Email Comuns em SP
```
@hotmail.com, @gmail.com, @outlook.com, @uol.com.br,
@ig.com.br, @terra.com.br, @bol.com.br, @yahoo.com.br,
@icloud.com
```

## KPIs da Base
- Leads capturados/dia: 0
- Taxa de preenchimento completo: 0%
- Qualificacao em < 5min: 0%
- Leads para Closer: 0
- Leads para Nutricao: 0
