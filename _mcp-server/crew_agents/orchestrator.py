# Orquestrador do Time de Agentes IA
# Ponte entre a API Node.js e o CrewAI
# Uso: python _mcp-server/crew_agents/orchestrator.py <tipo> <json_dados>
import sys
import json
import os
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
sys.path.insert(0, str(Path(__file__).parent))  # crew_agents dir

# Forcar UTF-8 na saida para evitar erro de emoji no Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
os.environ["PYTHONIOENCODING"] = "utf-8"

def safe_print(obj):
    """Print JSON seguro sem erro de encoding no Windows."""
    try:
        text = json.dumps(obj, ensure_ascii=False)
        # Remove caracteres nao-imprimiveis para cp1252
        text = text.encode('utf-8', errors='replace').decode('utf-8', errors='replace')
        # Forca saida bruta ignorando encoding do console
        sys.stdout.buffer.write(text.encode('utf-8'))
        sys.stdout.buffer.write(b'\n')
        sys.stdout.buffer.flush()
    except:
        try:
            print(str(obj).encode('ascii', errors='replace').decode('ascii'))
        except:
            pass

# ==================== CONFIGURACAO LLM ====================
# DeepSeek, OpenAI ou Anthropic
CONFIG_PATH = Path(__file__).parent / "api_keys.json"
config = {}
if CONFIG_PATH.exists():
    try:
        config = json.loads(CONFIG_PATH.read_text())
    except:
        pass

provider = config.get("llm_provider", "deepseek")
deepseek_key = config.get("deepseek_api_key", "") or os.environ.get("DEEPSEEK_API_KEY", "")
openai_key = config.get("openai_api_key", "") or os.environ.get("OPENAI_API_KEY", "")
anthropic_key = config.get("anthropic_api_key", "") or os.environ.get("ANTHROPIC_API_KEY", "")

def criar_llm():
    if provider == "deepseek" and deepseek_key:
        from crewai import LLM
        return LLM(model="deepseek/deepseek-chat", api_key=deepseek_key, temperature=0.3)
    elif provider == "openai" and openai_key:
        from crewai import LLM
        return LLM(model="gpt-4o", api_key=openai_key, temperature=0.3)
    elif provider == "anthropic" and anthropic_key:
        from crewai import LLM
        return LLM(model="claude-sonnet-4-20250514", api_key=anthropic_key, temperature=0.3)
    else:
        safe_print({"erro": f"Provider '{provider}' sem chave. Configure api_keys.json"})
        sys.exit(1)

# Configurar LLM nos agentes
import agents
agents.LLM = criar_llm()

# Recriar o cache de agentes com o LLM
agents.get_agent._cache = agents.criar_agentes()

from crewai import Crew, Process
from tasks import get_task

# ==================== MAPA DE TAREFAS ====================
MAPA_TAREFAS = {
    "sdr": {"agente": "sdr", "tarefa": "qualificar_lead", "descricao": "qualificar lead"},
    "closer": {"agente": "closer", "tarefa": "fechar_venda", "descricao": "fechar venda"},
    "analista": {"agente": "analista", "tarefa": "analisar_dados", "descricao": "analisar dados"},
    "roteirista": {"agente": "roteirista", "tarefa": "criar_conteudo", "descricao": "criar conteudo"},
    "ceo": {"agente": "ceo", "tarefa": "decisao_estrategica", "descricao": "decisao estrategica"},
    "nutricao": {"agente": "nutricao", "tarefa": "nutrir_lead", "descricao": "nutrir lead"},
    "time_completo": {"agente": ["sdr", "closer", "analista", "roteirista", "ceo"], "tarefa": None, "descricao": "time completo", "process": Process.hierarchical},
}

# Palavras-chave para roteamento automatico
PALAVRAS_CHAVE = [
    (["lead", "prospeccao", "novo cliente", "oportunidade", "prospect"], "sdr"),
    (["venda", "fechamento", "fechar", "pagamento", "comprou", "contrato"], "closer"),
    (["analise", "dados", "insight", "relatorio", "indicador", "kpi", "pesquisa"], "analista"),
    (["conteudo", "post", "artigo", "email", "copy", "roteiro", "instagram", "facebook"], "roteirista"),
    (["estrategia", "decisao", "board", "reuniao", "diretriz", "okr"], "ceo"),
    (["nutricao", "follow", "follow-up", "reengajar", "aquecer", "lead morno"], "nutricao"),
]

def identificar_tipo(titulo, descricao=""):
    texto = f"{titulo or ''} {descricao or ''}".lower()
    for palavras, tipo in PALAVRAS_CHAVE:
        for p in palavras:
            if p in texto:
                return tipo
    return "orquestrador"

def executar_tarefa(tipo, dados):
    config = MAPA_TAREFAS.get(tipo)

    # Se nao encontrou, tenta identificar por palavra-chave
    if not config:
        tipo = identificar_tipo(dados.get("title", ""), dados.get("description", ""))
        config = MAPA_TAREFAS.get(tipo)

    if not config:
        config = {"agente": "ceo", "tarefa": None, "descricao": "diagnostico geral"}

    nomes_agentes = config["agente"] if isinstance(config["agente"], list) else [config["agente"]]
    agentes = [agents.get_agent(n) for n in nomes_agentes]
    agentes = [a for a in agentes if a is not None]

    if not agentes:
        return {"status": "erro", "erro": f"Agente(s) nao encontrados: {nomes_agentes}"}

    dados_str = json.dumps(dados, ensure_ascii=False, indent=2)

    # Criar tarefa
    from crewai import Task

    nome_tarefa = config.get("tarefa")
    tarefa_base = None
    if nome_tarefa:
        tarefa_base = get_task(nome_tarefa)

    if tarefa_base:
        tarefas = [Task(
            description=tarefa_base.description,
            expected_output=tarefa_base.expected_output,
            agent=agentes[0],
        )]
    else:
        tarefas = [Task(
            description=f"""Execute sua funcao como {agentes[0].role}.

Dados recebidos:
{dados_str}

Passos:
1. Busque contexto no Obsidian vault
2. Analise a situacao
3. Execute a acao usando suas ferramentas
4. Registre o resultado no Obsidian
5. Retorne resumo do que foi feito
""",
            expected_output="Resumo com: o que foi analisado, acao executada, onde foi registrado, proximos passos",
            agent=agentes[0],
        )]

    process_type = config.get("process", Process.sequential)
    crew = Crew(agents=agentes, tasks=tarefas, process=process_type, verbose=True)

    try:
        resultado = crew.kickoff(inputs={
            "dados_lead": dados_str,
            "dados_analise": dados_str,
            "dados_conteudo": dados_str,
            "dados_decisao": dados_str,
        })
        return {"status": "sucesso", "agente": tipo, "resultado": str(resultado)}
    except Exception as e:
        return {"status": "erro", "agente": tipo, "erro": str(e)}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        safe_print({
            "status": "erro",
            "erro": "Uso: python orchestrator.py <tipo> [json_dados]",
            "tipos_disponiveis": list(MAPA_TAREFAS.keys()),
        })
        sys.exit(1)

    tipo_tarefa = sys.argv[1]
    dados = {}
    if len(sys.argv) >= 3:
        arg2 = sys.argv[2]
        # Se for um caminho de arquivo, ler o arquivo
        if arg2.endswith('.json') and Path(arg2).exists():
            try:
                dados = json.loads(Path(arg2).read_text())
            except:
                dados = {"texto": arg2}
        else:
            try:
                dados = json.loads(arg2)
            except:
                dados = {"texto": arg2}

    resultado = executar_tarefa(tipo_tarefa, dados)
    # Escreve resultado em arquivo para o Node.js ler
    result_file = Path(__file__).parent.parent.parent / "_crew_result.json"
    with open(result_file, 'w', encoding='utf-8') as f:
        json.dump(resultado, f, ensure_ascii=False)
    # Tambem imprime para compatibilidade
    safe_print(resultado)

