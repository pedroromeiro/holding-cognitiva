---
tipo: board
hold: board
status: ativo
ultima_revisao: 2026-06-13
---

# Registro de Decisões Estratégicas

## Template para novas decisões

```markdown
---
tipo: decisao
hold: board
status: ativa
impacto: alto
urgencia: 3
data: YYYY-MM-DD
---

## Decisão: [Título]

### Contexto
(O que levou a esta decisão?)

### Opções Consideradas
1. Opção A — Prós/Contras
2. Opção B — Prós/Contras

### Decisão Tomada
(Clara e direta)

### Próximos Passos
- [ ] Ação 1 (Dono: , Prazo: )
- [ ] Ação 2 (Dono: , Prazo: )

### Revisão
Data próxima revisão: YYYY-MM-DD
```

---

## Decisões Registradas

---
tipo: decisao
hold: board
status: ativa
impacto: alto
urgencia: 5
data: 2026-06-13
---

### Decisão: Implementar Arquitetura de Agentes via Obsidian MCP

**Contexto:** Necessidade de reduzir operação humana e maximizar atuação de IA nos 3 produtos da holding.

**Opções Consideradas:**
1. Sistema próprio de agentes — alto custo de desenvolvimento
2. Plataforma terceira — dependência externa
3. **Obsidian + MCP Server — escolhido** — baixo custo, controle total, integração nativa

**Decisão:** Obsidian como fonte de contexto único para todos os agentes de IA. Cada agente é um funcionário com ficha no Obsidian. MCP Server como barramento de comunicação.

**Próximos Passos:**
- [x] Criar estrutura de pastas da holding (OK)
- [x] Criar fichas de funcionários-agentes (OK)
- [x] Instalar plugins essenciais (OK)
- [x] Configurar MCP Server (Em andamento)
- [ ] Primeiro agente operacional (SDR)
- [ ] Ciclo completo SDR → Closer → Fechamento
