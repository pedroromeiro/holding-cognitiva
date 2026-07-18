---
tipo: sop
hold: operacional
status: ativo
ultima_revisao: 2026-06-13
---

# SOP — Onboarding de Novos Agentes

## Passo 1: Criar Ficha do Funcionário
- [ ] Criar arquivo em `03_FACTORY_AGENTES/[Departamento]/Funcionario_[Cargo].md`
- [ ] Usar template `_Templates/Funcionario_Template.md`
- [ ] Preencher TODAS as propriedades YAML
- [ ] Vincular fontes_contexto (no mínimo 3 notas do Obsidian)

## Passo 2: Definir Contexto
- [ ] Mapear quais playbooks o agente precisa ler
- [ ] Mapear quais personas/dados do produto
- [ ] Garantir que as notas vinculadas existem

## Passo 3: Definir Gatilhos
- [ ] O que ativa este agente? (novo ticket, status atualizado, timer)
- [ ] Onde ele monitora? (pasta _Tickets/, tag específica)
- [ ] Como ele sabe que é sua vez?

## Passo 4: Testar em Modo Observação
- [ ] Primeira execução com supervisão do Orquestrador
- [ ] Verificar se leu o contexto correto
- [ ] Verificar se escreveu o resultado no formato esperado
- [ ] Validar KPI de baseline

## Passo 5: Colocar em Produção
- [ ] Status = "ativo"
- [ ] Monitorar primeiras 24h
- [ ] Revisar após 5 execuções
