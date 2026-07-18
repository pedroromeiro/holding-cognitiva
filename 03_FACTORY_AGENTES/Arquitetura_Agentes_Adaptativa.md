# Arquitetura de Agentes Adaptativa Multi-Serviço

## Filosofia

> "Um agente não é um funcionário. É um microsserviço com consciência de contexto."

## Princípios da Arquitetura

1. **Adaptabilidade** — Agentes se reconfiguram conforme demanda. Um SDR pode virar nutrição se o funil está cheio.
2. **Implantaçao Simples** — Cada agente é um prompt + ferramentas. Nada mais.
3. **Multi-Serviço** — Um agente atende múltiplos produtos simultaneamente com alocação variável.
4. **Memória Compartilhada** — Todo agente lê e escreve no DataLake. Nada é retido localmente.
5. **Hierarquia Plana** — Agentes se comunicam entre si. Não há camadas burocráticas.

## Topologia do Sistema

```
                    ┌─────────────────────────┐
                    │    JARVIS (CEO Sintético)│
                    │  Orquestrador Mestre     │
                    └──────────┬──────────────┘
                               │
           ┌───────────────────┼───────────────────┐
           │                   │                   │
    ┌──────▼──────┐    ┌──────▼──────┐    ┌──────▼──────┐
    │  Estrategista│    │    CFO      │    │  Analista   │
    │  de Mídia   │    │  Sintético  │    │  Chefe      │
    └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
           │                   │                   │
    ┌──────┴───────────────────┴───────────────────┴──────┐
    │                 MESSAGE BUS (Eventos)                │
    │  "lead.captured" "venda.fechada" "campanha.iniciada" │
    └──────┬───────────────────┬───────────────────┬──────┘
           │                   │                   │
    ┌──────▼──────┐    ┌──────▼──────┐    ┌──────▼──────┐
    │ Pool Vendas │    │Pool Midia   │    │Pool Dados   │
    │ SDR,Closer  │    │Copy,Criativo│    │Analista,ETL │
    │ Nutricao    │    │Social,Video │    │Clusterizador│
    └─────────────┘    └─────────────┘    └─────────────┘
```

## Matriz de Alocação Adaptativa

A alocação de agentes para produtos é dinâmica, baseada em:

```
alocacao(agente, produto) = demanda(produto) * urgencia(produto) / capacidade(agente)
```

### Estado Atual (Default)

| Agente | Obesidade | Estética | Dados & IA | Pool Livre |
|--------|-----------|----------|------------|------------|
| SDR | 40% | 40% | 20% | 0% |
| Closer | 50% | 30% | 20% | 0% |
| Copywriter | 35% | 35% | 30% | 0% |
| Gestor Mídia | 40% | 40% | 20% | 0% |
| Criativo Visual | 30% | 50% | 20% | 0% |
| Analista Dados | 30% | 30% | 40% | 0% |
| Nutricionista | 100% | 0% | 0% | 0% |

### Reconfiguração Automática

Quando `demanda(produto) > threshold`, JARVIS:
1. Reduz pool livre
2. Realoca de produtos com menor urgência
3. Se pool livre = 0, cria novo agente (escala horizontal)

## Contrato de Comunicação entre Agentes

Todo agente deve implementar:

```
interface Agente {
  id: string
  funcao: string
  especialidade: string[]
  estado: "ocioso" | "ocupado" | "bloqueado"
  
  // Métodos obrigatórios
  async processar(tarefa: Tarefa): Promise<Resultado>
  async escalar(problema: Problema): Promise<void>
  async relatar(): Promise<Relatorio>
  
  // Eventos que escuta
  onEvent(evento: Evento): void
}
```

## Eventos do Sistema (Message Bus)

| Evento | Emissor | Receptores | Ação |
|--------|---------|------------|------|
| `lead.captured` | SDR | CRM, Nutrição, Closer | Iniciar nutrição |
| `lead.qualified` | Nutrição | Closer, CRM | Agendar call |
| `venda.fechada` | Closer | Financeiro, Operações, DataLake | Faturar, entregar |
| `venda.perdida` | Closer | Analista, Copy | Analisar, criar retarget |
| `campanha.iniciada` | Estrategista | Mídia, Copy, Criativo | Executar |
| `campanha.otimizar` | Analista | Mídia | Ajustar bids |
| `insight.gerado` | Analista | JARVIS, Treasury | Registrar ativo |
| `alerta.metrica` | Monitor | JARVIS, Agente relevante | Corrigir rota |

## Ciclo de Vida de um Agente

```
Criação → Configuração → Treinamento (opcional) → Ativo → 
  ↻ (processar → reportar → aprender) ↻
  → Ocioso (pool) → Reciclagem → Arquivo Morto
```

## Escalabilidade Horizontal

Quando um agente está em `estado: "ocupado"` por >70% do tempo por 3 ciclos:

```
JARVIS.executar({
  acao: "clonar_agente",
  origem: "SDR",
  clone: "SDR-2",
  config: { especializacao: "obesidade" }
})
```

---

`#arquitetura #agentes #adaptativo #multi-servico #core`
