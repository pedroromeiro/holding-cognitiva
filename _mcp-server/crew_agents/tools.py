# Ferramentas dos Agentes — Conexao com Obsidian Vault
import json
import os
import subprocess
from pathlib import Path
from datetime import datetime
from crewai.tools import tool

VAULT = Path(__file__).parent.parent.parent.resolve()  # Obsidian Vault root
TICKETS = VAULT / "03_FACTORY_AGENTES" / "_Tickets"
REPORTS = VAULT / "03_FACTORY_AGENTES" / "_Reports"
TREASURY = VAULT / "04_TREASURY_INTELECTUAL" / "04_Licoes_Aprendidas"
BOARD = VAULT / "00_BOARD"
DATALAKE = VAULT / "05_DATALAKE"

def _agora():
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")

def _hoje():
    return datetime.now().strftime("%Y-%m-%d")

def _write_file(relative_path, content):
    full_path = VAULT / relative_path
    full_path.parent.mkdir(parents=True, exist_ok=True)
    full_path.write_text(content, encoding="utf-8")
    return str(full_path)

def _read_file(relative_path):
    full_path = VAULT / relative_path
    if full_path.exists():
        return full_path.read_text(encoding="utf-8")
    return None

# ──────────────────────────────────────────
# FERRAMENTA 1: Criar ticket de lead no Obsidian
# ──────────────────────────────────────────
@tool("criar_ticket_lead")
def criar_ticket_lead(lead_name: str, produto: str, origem: str, observacoes: str = "") -> str:
    """Cria um ticket de lead no Obsidian vault. Use para registrar novos leads."""
    data = _hoje()
    fn = f"Lead_{lead_name.replace(' ', '_')}_{data}.md"
    tp = f"03_FACTORY_AGENTES/_Tickets/{fn}"
    content = f"""---
tipo: ticket
status: qualificado
produto: {produto}
origem: {origem}
score: null
agente_atual: SDR
data_criacao: {data}
ultima_atualizacao: {data}
---

# Ticket: {lead_name}

**Produto:** {produto} | **Origem:** {origem} | **Data:** {_agora()}

## Analise do SDR
Lead qualificado com fit para o produto {produto}.
Origem: {origem}
Observacoes: {observacoes}

## Status
- **Proximo:** Closer — Abordagem de vendas
"""
    path = _write_file(tp, content)
    return json.dumps({"status": "lead_criado", "ticket": tp, "lead": lead_name, "path": path}, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 2: Registrar venda no Obsidian
# ──────────────────────────────────────────
@tool("registrar_venda")
def registrar_venda(lead_name: str, produto: str, valor: float, canal: str = "whatsapp", tecnica: str = "fechamento_alternativa", plano: str = "") -> str:
    """Registra uma venda fechada no Obsidian vault. Use quando um lead comprar."""
    data = _hoje()
    fn = f"Venda_{lead_name.replace(' ', '_')}_{data}.md"
    rp = f"03_FACTORY_AGENTES/_Reports/{fn}"
    content = f"""---
tipo: venda
origem: sowork
data: {data}
produto: {produto}
valor: {valor}
canal: {canal}
---

# Venda: {lead_name}

**Valor:** R$ {valor:.2f}
**Produto:** {produto}
**Canal:** {canal}
**Tecnica:** {tecnica}
**Data:** {_agora()}
**Plano:** {plano}

## Resumo
Venda fechada com sucesso. Lead {lead_name} adquiriu {produto}.
"""
    path = _write_file(rp, content)
    return json.dumps({"status": "venda_registrada", "relatorio": rp, "valor": valor, "lead": lead_name, "path": path}, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 3: Gerar insight no Treasury
# ──────────────────────────────────────────
@tool("gerar_insight")
def gerar_insight(topico: str, conclusao: str, recomendacao: str, produto: str = "geral") -> str:
    """Gera um insight e salva no Treasury Intelectual do Obsidian. Use para registrar aprendizados."""
    data = _hoje()
    fn = f"Insight_{topico.replace(' ', '_')}_{data}.md"
    ip = f"04_TREASURY_INTELECTUAL/04_Licoes_Aprendidas/{fn}"
    content = f"""---
tipo: insight
agente: Analista
topico: "{topico}"
produto: {produto}
data: {data}
---

# Insight: {topico}

**Data:** {_agora()}
**Produto:** {produto}

## Conclusao
{conclusao}

## Recomendacao
{recomendacao}

## Acionavel
- [ ] Implementar recomendacao
- [ ] Monitorar resultados
- [ ] Atualizar playbook se aplicavel
"""
    path = _write_file(ip, content)
    return json.dumps({"status": "insight_criado", "path": ip, "topico": topico, "path_real": path}, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 4: Criar conteudo no portfolio
# ──────────────────────────────────────────
@tool("criar_conteudo")
def criar_conteudo(tipo: str, produto: str, topico: str, persona: str, conteudo: str) -> str:
    """Cria conteudo de marketing/vendas e salva no portfolio do produto."""
    data = _hoje()
    fn = f"Conteudo_{tipo}_{data}.md"
    produto_upper = produto.upper()
    cp = f"02_PORTFOLIO_PRODUTOS/PRODUTO_{produto_upper}/05_Operacoes_Vendas/{fn}"
    content = f"""---
tipo: conteudo
agente: Roteirista
tipo_conteudo: {tipo}
produto: {produto}
persona: {persona}
topico: "{topico}"
data: {data}
---

# {topico}

**Tipo:** {tipo} | **Persona:** {persona} | **Produto:** {produto}
**Data:** {_agora()}

{conteudo}
"""
    path = _write_file(cp, content)
    return json.dumps({"status": "conteudo_criado", "path": cp, "topico": topico, "path_real": path}, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 5: Registrar decisao no Board
# ──────────────────────────────────────────
@tool("registrar_decisao")
def registrar_decisao(decisao: str, contexto: str, impacto: str = "alto") -> str:
    """Registra uma decisao estrategica no Board da holding."""
    data = _hoje()
    fn = f"Board_Decisao_{data}.md"
    bp = f"00_BOARD/{fn}"
    content = f"""---
tipo: decisao
hold: board
status: ativa
impacto: {impacto}
data: {data}
---

# Decisao Estrategica

**Data:** {_agora()}

## Contexto
{contexto}

## Decisao
{decisao}

## Proximos Passos
1. Implementar decisao
2. Monitorar resultados
3. Revisar em 30 dias
"""
    path = _write_file(bp, content)
    return json.dumps({"status": "decisao_registrada", "path": bp, "decisao": decisao, "path_real": path}, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 6: Buscar contexto no Obsidian
# ──────────────────────────────────────────
@tool("buscar_contexto")
def buscar_contexto(consulta: str) -> str:
    """Busca informacoes no vault do Obsidian. Use para encontrar dados, playbooks, personas, historico."""
    from pathlib import Path
    vault = Path(VAULT)
    resultados = []
    for md_file in vault.rglob("*.md"):
        if "node_modules" in str(md_file) or "_mcp-server" in str(md_file):
            continue
        try:
            content = md_file.read_text(encoding="utf-8", errors="ignore")
            if consulta.lower() in content.lower():
                rel_path = md_file.relative_to(vault)
                snippet = content[:300].replace("\n", " ")
                resultados.append({"path": str(rel_path), "snippet": snippet})
        except:
            pass
        if len(resultados) >= 8:
            break
    return json.dumps(resultados, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 7: Listar agentes disponiveis
# ──────────────────────────────────────────
@tool("listar_agentes")
def listar_agentes() -> str:
    """Lista todos os funcionarios IA disponiveis na holding e suas funcoes."""
    agentes = {
        "SDR": "Qualificar leads e identificar fit com produto",
        "Closer": "Fechar vendas com leads qualificados usando tecnicas de fechamento",
        "Analista": "Analisar dados, gerar insights e recomendar acoes",
        "Roteirista": "Criar conteudo de marketing personalizado por persona e produto",
        "CEO": "Tomar decisoes estrategicas e definir diretrizes da holding",
        "Nutricao": "Nutrir leads nao fechados com follow-ups automatizados",
        "Monitor": "Vigiar metricas e disparar alertas",
        "Orquestrador": "Coordenar os demais agentes e diagnosticar a operacao",
        "CFO": "Gerenciar financas, receitas, custos e margens",
    }
    return json.dumps(agentes, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 8: Registrar follow-up de nutricao
# ──────────────────────────────────────────
@tool("registrar_nutricao")
def registrar_nutricao(lead_name: str, produto: str, etapa: int, mensagem: str) -> str:
    """Registra uma acao de nutricao de lead (follow-up)."""
    data = _hoje()
    fn = f"Nutricao_{lead_name.replace(' ', '_')}_{data}.md"
    np_ = f"03_FACTORY_AGENTES/_Tickets/Nutricao/{fn}"
    content = f"""---
tipo: nutricao
lead: "{lead_name}"
produto: {produto}
etapa: {etapa}
data: {data}
---

# Nutricao: {lead_name}

**Etapa:** {etapa}/5
**Data:** {_agora()}
**Mensagem:** {mensagem}

## Proximo Passo
Reavaliar lead em D+3. Se engajou, encaminhar para Closer.
"""
    path = _write_file(np_, content)
    return json.dumps({"status": "nutricao_registrada", "lead": lead_name, "etapa": etapa}, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 9: Gerar relatorio operacional
# ──────────────────────────────────────────
@tool("gerar_relatorio")
def gerar_relatorio(titulo: str, conteudo: str, agente: str) -> str:
    """Gera um relatorio operacional no Obsidian."""
    data = _hoje()
    fn = f"Report_{agente}_{data}.md"
    rp = f"03_FACTORY_AGENTES/_Reports/{fn}"
    content = f"""---
tipo: report
agente: {agente}
data: {data}
---

# Relatorio: {titulo}

**Agente:** {agente} | **Data:** {_agora()}

{conteudo}
"""
    path = _write_file(rp, content)
    return json.dumps({"status": "relatorio_criado", "path": rp}, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 10: Registrar alerta do Monitor
# ──────────────────────────────────────────
@tool("registrar_alerta")
def registrar_alerta(metrica: str, valor: str, alerta_mensagem: str, nivel: str = "medio") -> str:
    """Registra um alerta de monitoramento no vault."""
    data = _hoje()
    fn = f"Alerta_{data}.md"
    ap = f"03_FACTORY_AGENTES/_Reports/Alertas/{fn}"
    content = f"""---
tipo: alerta
agente: Monitor
metrica: "{metrica}"
nivel: {nivel}
data: {data}
---

# Alerta: {alerta_mensagem}

**Metrica:** {metrica}
**Valor Atual:** {valor}
**Nivel:** {nivel}
**Data:** {_agora()}
"""
    path = _write_file(ap, content)
    return json.dumps({"status": "alerta_registrado", "path": ap, "nivel": nivel}, ensure_ascii=False)

# ──────────────────────────────────────────
# FERRAMENTA 11: Registrar financeiro
# ──────────────────────────────────────────
@tool("registrar_financeiro")
def registrar_financeiro(receita: float, custo: float, ticket_medio: float, periodo: str = "mensal") -> str:
    """Registra dados financeiros da holding no vault."""
    data = _hoje()
    margem = ((receita - custo) / receita * 100) if receita > 0 else 0
    fn = f"Financeiro_{periodo}_{data}.md"
    fp = f"03_FACTORY_AGENTES/_Reports/{fn}"
    content = f"""---
tipo: financeiro
agente: CFO
periodo: {periodo}
data: {data}
receita: {receita}
custo: {custo}
margem: {margem:.1f}
---

# Relatorio Financeiro — {periodo}

**Data:** {_agora()}

## Indicadores
- **Receita:** R$ {receita:.2f}
- **Custo:** R$ {custo:.2f}
- **Margem:** {margem:.1f}%
- **Ticket Medio:** R$ {ticket_medio:.2f}
"""
    path = _write_file(fp, content)
    return json.dumps({"status": "financeiro_registrado", "path": fp, "margem": round(margem, 1)}, ensure_ascii=False)
