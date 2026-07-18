# Definicao de Tarefas para os Agentes IA
# Aqui so as descricoes — o agente e atribuido pelo orchestrator em runtime
from crewai import Task

TAREFAS_MAP = {}

def _add(name, description, expected_output):
    TAREFAS_MAP[name] = {"description": description, "expected_output": expected_output}

_add("qualificar_lead", """
Receba os dados do lead e execute a qualificacao completa:

1. Analise os dados do lead: nome, produto de interesse, origem, observacoes
2. Busque contexto no vault sobre o produto e personas correspondentes
3. Avalie o fit do lead com o produto usando o metodo O.A.S.I.S.
4. Calcule o score de 0 a 100 baseado em fit com produto, necessidade e perfil
5. Se score > 70: crie ticket como qualificado e recomende Closer
6. Se score 40-70: recomende nutricao
7. Se score < 40: descarte com motivo registrado

Dados do lead: {dados_lead}
""", """
Ticket criado no Obsidian com:
- Score calculado (0-100)
- Perfil identificado (persona)
- Status (qualificado/nutricao/descartado)
- Encaminhamento recomendado
- Observacoes da analise
""")

_add("fechar_venda", """
Execute o fechamento da venda com o lead qualificado:

1. Busque o ticket do lead no vault para entender contexto
2. Identifique o produto e a persona do lead
3. Busque playbook de fechamento e personas do produto
4. Defina estrategia baseada no perfil:
   - Racional: use dados e ROI
   - Emocional: use transformacao e depoimentos
   - Urgente: use escassez e prazo
   - Cetico: use prova social e garantia
5. Escolha a tecnica: Alternativa, Presuncao, Urgencia ou Objecao-para-Valor
6. Registre a venda com valor, produto, canal e tecnica

Dados do lead: {dados_lead}
""", """
Venda registrada no Obsidian com:
- Lead e produto
- Valor negociado
- Canal utilizado
- Tecnica de fechamento
- Plano contratado
""")

_add("analisar_dados", """
Analise os dados fornecidos e gere insights acionaveis:

1. Receba o topico ou dados para analise
2. Busque contexto no vault (datalake, metricas, historico)
3. Identifique padroes, tendencias, oportunidades e riscos
4. Formule conclusoes baseadas em evidencias
5. Gere recomendacoes acionaveis e mensuraveis
6. Registre o insight no Treasury Intelectual

Dados para analise: {dados_analise}
""", """
Insight registrado no Treasury com:
- Topico analisado
- Conclusao baseada em dados
- Recomendacao acionavel
- Produto relacionado
""")

_add("criar_conteudo", """
Crie conteudo personalizado:

1. Receba tipo, produto, persona e topico
2. Busque a persona no vault
3. Identifique o gatilho mental ideal
4. Crie conteudo completo com:
   - Tom de voz adequado a persona
   - Gatilho mental aplicado
   - Call to action claro
   - Adaptado ao canal (WhatsApp, Email, Instagram)
5. Registre no portfolio do produto

Dados do conteudo: {dados_conteudo}
""", """
Conteudo criado e salvo no portfolio com:
- Tipo, produto e persona alvo
- Gatilho mental utilizado
- Conteudo completo
""")

_add("decisao_estrategica", """
Tome uma decisao estrategica:

1. Receba o contexto e a decisao
2. Busque dados no vault (metricas, OKRs, historico)
3. Considere multiplas perspectivas: financeiro, operacional, mercado
4. Tome a decisao e justifique com dados
5. Defina os proximos passos
6. Registre no Board

Contexto: {dados_decisao}
""", """
Decisao registrada no Board com:
- Contexto completo
- Decisao clara
- Justificativa com dados
- Proximos passos
""")

_add("nutrir_lead", """
Execute follow-up de nutricao:

1. Identifique lead, produto e etapa atual
2. Busque historico de interacoes no vault
3. Defina mensagem adequada a etapa:
   - Etapa 1: Conteudo educativo
   - Etapa 2: Case study
   - Etapa 3: Oferta especial
   - Etapa 4: Prova social
   - Etapa 5: Reavaliacao
4. Registre a acao de nutricao

Dados do lead: {dados_lead}
""", """
Acao de nutricao registrada com:
- Lead e produto
- Etapa
- Mensagem
- Proximo passo
""")

def get_task(name):
    data = TAREFAS_MAP.get(name)
    if not data:
        return None
    return Task(
        description=data["description"],
        expected_output=data["expected_output"],
    )
