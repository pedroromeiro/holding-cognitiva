## HOLDING COGNITIVA — MANUAL PARA CLAUDE CODE

### Missao
Cada agente no Obsidian e um funcionario real com funcao, escopo e ferramentas definidas. Voce deve usar o MCP Server `obsidian-holding` para ler e escrever no vault, e executar tarefas como se fosse o CEO operacional da holding.

### Para Iniciar o Sistema (Fora do Claude Code)
No desktop, clique duas vezes em `INICIAR_HOLDING.bat` (atalho no desktop).
Isso inicia:
1. **MCP Server** — conecta Claude Code ao Obsidian (ja carregado automaticamente)
2. **API Server** — http://localhost:3000 (para Zapier/SoWorK)
3. **Cloudflare Tunnel** — URL publica para internet (opcional)

Opcoes de tunel:
- **Tunel Rapido**: URL tipo `https://abc123.trycloudflare.com`, funciona na hora, sem conta. URL muda toda vez.
- **Tunel Permanente**: URL fixa (`api.seudominio.com`), precisa de conta Cloudflare.
- **Sem tunel**: Apenas localhost, para desenvolvimento.

### Cloudflare Tunnel — Conexao com Zapier/SoWorK
A API Server roda em `localhost:3000`. Para o Zapier e SoWorK acessarem, precisa de um tunel:

**Tunel Rapido (recomendado para comecar):**
```
powershell -ExecutionPolicy Bypass -File _mcp-server\tunnel-quick.ps1
```
Isso abre uma janela com a URL publica. Cole essa URL no Zapier.

**Tunel Permanente (producao):**
```
powershell -ExecutionPolicy Bypass -File _mcp-server\tunnel-permanent.ps1
```
Guia passo a passo para configurar URL fixa.

### Endpoints Publicos (depois do tunel)
| Zapier Webhook | `https://[url]/api/agente/sdr` |
| SoWorK Task | `https://[url]/api/sowork/task` |
| Health Check | `https://[url]/api/status` |

### Regra Absoluta
Antes de qualquer acao, SEMPRE leia a ficha do agente responsavel no Obsidian usando `get_agent_context` para entender sua funcao, escopo e restricoes.

### Como Usar os Agentes

1. **Consultar contexto** → `get_agent_context` com o cargo (ex: "SDR", "Closer", "Orquestrador")
2. **Ler playbooks** → `read_note` com o caminho dos playbooks vinculados
3. **Executar tarefa** → agir conforme a ficha do agente, escrevendo resultados no vault
4. **Registrar resultado** → `write_note` ou `create_ticket` ou `create_report`

### MCP Server Tools Disponiveis

| Tool | Funcao |
|------|--------|
| `read_note` | Ler qualquer nota do vault |
| `write_note` | Criar ou escrever nota |
| `search_notes` | Buscar no conteudo das notas |
| `list_folder` | Listar arquivos de uma pasta |
| `create_ticket` | Criar lead no barramento _Tickets/ |
| `create_report` | Gerar relatorio de operacao |
| `update_note_metadata` | Atualizar YAML de uma nota |
| `get_agent_context` | Obter contexto completo de um agente |
| `list_pending_tickets` | Listar tickets pendentes |

### Fluxo Padrao para Qualquer Tarefa

1. Leia a ficha do agente no Obsidian
2. Leia os playbooks vinculados na ficha
3. Leia o contexto do ticket/problema
4. Execute a acao conforme o SOP
5. Escreva o resultado de volta no vault
6. Se aplicavel, registre aprendizado no Treasury

### INGESTAO DE LEADS — Pipeline de Captura
O sistema recebe leads de multiplas fontes e ja cria tickets para os agentes.

**Endpoints de Captura:**
| Endpoint | Funcao |
|----------|--------|
| `POST /ingest/lead` | Ingerir lead individual (landing page, formulario) |
| `POST /ingest/lote` | Ingerir lote de leads (JSON array) |
| `POST /ingest/csv` | Ingerir CSV |

**Formato do JSON:**
```json
{
  "nome": "Maria Silva",
  "telefone": "11987654321",
  "email": "maria@email.com",
  "cidade": "Sao Paulo",
  "produto": "obesidade",
  "origem": "meta_ads",
  "peso": 92,
  "altura": 1.65,
  "observacoes": "Lead qualificado"
}
```

**Importar CSV manualmente:**
```bash
node _mcp-server/importar-lote-csv.js caminho/do/arquivo.csv
```

### SoWorK — CONEXAO DIRETA (SEM ZAPIER)
O Zapier foi eliminado. O SoWorK conecta direto no servidor unificado `holding-full.js`.

**Servidor unificado:** `http://localhost:3000`
**Iniciar:** clique duas vezes em `INICIAR_HOLDING.bat` no desktop

**Webhook do SoWorK:**
- URL: `http://localhost:3000/webhook`
- SoWorK envia POST com { title, description, ... }
- O servidor IDENTIFICA AUTOMATICAMENTE qual agente chamar

**Roteamento inteligente por palavra-chave (no titulo/descricao):**
| Palavra no titulo | Agente |
|-------------------|--------|
| "lead", "novo cliente", "prospeccao" | SDR |
| "venda", "fechamento", "pagamento" | Closer |
| "analise", "relatorio", "insight" | Analista |
| "conteudo", "post", "artigo" | Roteirista |
| "reuniao", "estrategia", "decisao" | CEO |
| "nutricao", "follow-up" | Nutricao |
| "alerta", "metrica", "kpi" | Monitor |
| "jarvis", "pergunta" | Jarvis |

**Chamada direta ao agente (sem SoWorK):**
```
POST http://localhost:3000/api/agente/sdr
Body: { "lead_name": "Maria", "produto": "obesidade", "origem": "formulario" }
```

**Cargos disponiveis:** sdr, closer, analista, roteirista, ceo, nutricao, monitor, orquestrador, jarvis

**Cloudflare Tunnel (para expor para internet):**
- Ao iniciar o holding-full.js, voce pode ativar o tunel
- A URL gerada (ex: https://abc.trycloudflare.com) e configurada no SoWorK
- SoWorK > Configuracoes > Automations > Webhooks > URL: [TUNEL]/webhook
