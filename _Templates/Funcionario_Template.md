---
tipo: template
hold: factory
status: ativo
ultima_revisao: 2026-06-13
---

# Template: Funcionário Agente

## Uso
Copie este template para criar um novo funcionário-agente em `03_FACTORY_AGENTES/[Departamento]/Funcionario_[Cargo].md`

```yaml
---
tipo: funcionario_agente
cargo: [Cargo]
nivel: [junior|pleno|senior|executivo]
departamento: [vendas|operacoes|dados|conteudo|executivo]
reporta_para: "[[Funcionario_Supervisor]]"
status: [ativo|pausado|treinamento]
escala: 24h7d
modelo_ia: [claude-opus|claude-sonnet|claude-haiku]
fontes_contexto:
  - "[Caminho/para/Nota1.md]"
  - "[Caminho/para/Nota2.md]"
  - "[Caminho/para/Nota3.md]"
ferramentas:
  - "[Ferramenta1]"
  - "[Ferramenta2]"
output_esperado: "[resultado_esperado]"
kpi_principal: "[metrica_de_sucesso]"
ultima_atuacao: {{date:YYYY-MM-DD}}
---

# Funcionário: [Cargo]

## Job Description
[Sou responsável por...]

## Instruções de Execução
1. [Passo 1]
2. [Passo 2]
3. [Passo 3]

## Gatilhos
- [Gatilho 1]
- [Gatilho 2]

## Como me comunicar com outros Agentes
- [Como escreve no barramento]

## Revisão de Performance
[Periodicidade e critério]
```
