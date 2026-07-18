# Workflow de Implantação Simples

> "Complexidade interna. Simplicidade externa."

## Filosofia

O sistema é internamente complexo (múltiplos agentes, filas, orquestração, DataLake), mas a implantação deve ser trivial: um clique e tudo funciona.

## Matriz de Implantação

| Componente | Complexidade Interna | Implantação | Tempo |
|------------|---------------------|-------------|-------|
| MCP Server | Alta (orquestração, filas, agentes) | 1 comando | 30s |
| Agentes IA | Média (prompts + ferramentas) | Automática | 0s |
| DataLake | Baixa (arquivos .md) | Já existe | 0s |
| API Server | Média (Express + rotas) | 1 comando | 30s |
| Cloudflare Tunnel | Baixa (script PowerShell) | 1 comando | 60s |
| Integrações | Média (webhooks) | Configurar URL | 5min |

## Método de Implantação

### Opção 1: Desktop (Recomendado)
```
Duplo clique em INICIAR_HOLDING.bat
```
Isso inicia automaticamente:
1. MCP Server (node _mcp-server/holding-full.js)
2. API Server (localhost:3000)
3. Cloudflare Tunnel (opcional)

### Opção 2: Terminal
```powershell
powershell -ExecutionPolicy Bypass -File start-holding.ps1
```

### Opção 3: Manual (Para desenvolvimento)
```bash
cd _mcp-server
node holding-full.js
```

## Checklist de Implantação

### Pré-requisitos
- [ ] Node.js 18+ instalado
- [ ] Obsidian instalado
- [ ] Vault clonado/local
- [ ] Git (opcional, para versionamento)

### Passo a Passo
1. [ ] Abrir Obsidian com o vault da holding
2. [ ] Executar `INICIAR_HOLDING.bat`
3. [ ] Verificar `http://localhost:3000/api/status` → `{"status":"ok"}`
4. [ ] (Opcional) Configurar Cloudflare Tunnel para expor API
5. [ ] (Opcional) Conectar Zapier/SoWorK ao webhook

### Verificação Pós-Implantação
- [ ] MCP Server rodando (ver logs)
- [ ] Agentes acessíveis via API
- [ ] DataLake respondendo a consultas
- [ ] Webhooks funcionando (testar com POST)

## Arquitetura de Implantação

```
┌────────────────────────────────────────────────────────────┐
│                    MÁQUINA LOCAL (Desktop)                 │
│                                                            │
│  ┌─────────────────┐  ┌─────────────────┐                 │
│  │    Obsidian      │  │   MCP Server    │                 │
│  │  (Interface)     │◀─┤  (holding-full) │                 │
│  └─────────────────┘  └────────┬────────┘                 │
│                                │                          │
│  ┌─────────────────┐  ┌───────▼────────┐                 │
│  │   API Server    │  │ Cloudflare     │                 │
│  │  (localhost:3000)│─▶│ Tunnel (opcional)│──▶ Internet   │
│  └─────────────────┘  └────────────────┘                 │
│                                                            │
│  ┌────────────────────────────────────────────────────┐   │
│  │              File System (Vault)                   │   │
│  │  00_BOARD | 01_HOLD | 02_PORT | 03_AGENTS | ...   │   │
│  └────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────┘
```

## Zero DevOps

A holding não requer:
- Servidores em nuvem (AWS, GCP, Azure)
- Bancos de dados externos (PostgreSQL, MongoDB)
- Containers (Docker, Kubernetes)
- CI/CD pipelines
- Monitoramento externo
- Equipe de infraestrutura

Tudo roda localmente no Obsidian + Node.js.

## Disaster Recovery

| Cenário | Procedimento | RTO | RPO |
|---------|-------------|-----|-----|
| Perda do vault | Git restore + último backup | 15 min | 1 dia |
| Falha do MCP Server | Reiniciar holding-full.js | 30s | 0 |
| Falha do computador | Clonar vault em outra máquina | 30 min | 1 dia |
| Corrupção de dados | Restaurar de backup | 1 hora | 1 dia |

## Backup Automático

O sistema faz backup automático via:
1. **Git** — Commits diários automáticos
2. **Exportação** — ZIP do vault enviado para cloud (opcional)
3. **DataLake** — Dados de clientes exportados periodicamente

---

`#implantacao #simples #devops #zero #setup`
