---
tipo: infraestrutura
categoria: playbook
subcategoria: crm
status: ativo
ultima_revisao: 2026-07-16
responsavel: "[[Funcionario_CRM_Marketing]]"
produtos:
  - Dados_IA
  - Obesidade
  - Estetica
  - Novos_Negocios
canais:
  - Email
  - WhatsApp
  - SMS
  - Push_Notification
integracao: "[[Funcionario_Arquiteto_Funis]]"
---

# Playbook CRM — Automacao de Relacionamento

## 1. Segmentacao de Base

### Criterios de Segmentacao
| Criterio | Descricao | Exemplo |
|----------|-----------|---------|
| Demografico | Idade, genero, localizacao | 25-40 anos, SP, feminino |
| Comportamental | Historico de compras, engajamento | Comprou curso, abriu email |
| Psicografico | Interesses, valores | Interesse em tecnologia, saude |
| Funil | Estagio da jornada | Topo, meio, fundo |
| Produto | Interesse especifico | Dados, obesidade, estetica |

### Segmentos Prioritarios
1. **Lead Frio** — Sem interacao ha > 30 dias
2. **Lead Morno** — Interagiu nos ultimos 30 dias
3. **Lead Quente** — Solicitou contato ou orcamento
4. **Cliente Novo** — Comprou ha < 90 dias
5. **Cliente Recorrente** — 2+ compras
6. **Cliente Inativo** — Sem compra ha > 180 dias

## 2. Jornadas de CRM

### Jornada de Nutricao (Topo de Funil)
| Dia | Canal | Acao | Gatilho |
|-----|-------|------|---------|
| D+0 | Email | Email boas-vindas + lead magnet | Lead capturado |
| D+3 | WhatsApp | Mensagem de conexao | Abriu email boas-vindas |
| D+7 | Email | Conteudo educativo (blog post) | Engajamento basico |
| D+14 | Email | Case de sucesso | Interagiu com conteudo |
| D+21 | WhatsApp | Convite para webinar/evento | Engajamento continuo |
| D+30 | Email | Oferta especial | Nao respondeu ainda |

### Jornada de Conversao (Meio/Fundo de Funil)
| Dia | Canal | Acao | Gatilho |
|-----|-------|------|---------|
| D+0 | WhatsApp | Contato consultivo | Solicitou orcamento |
| D+1 | Email | Proposta detalhada | Pediu info |
| D+3 | WhatsApp | Follow-up com FAQ | Nao respondeu |
| D+7 | SMS | Lembrete de oferta limitada | Sem resposta apos 7 dias |
| D+14 | Email | Depoimento + CTA final | Ultimo contato |

### Jornada de Retencao (Pos-Venda)
| Dia | Canal | Acao | Gatilho |
|-----|-------|------|---------|
| D+0 | WhatsApp | Agradecimento + proximos passos | Compra confirmada |
| D+7 | Email | Pesquisa de satisfacao (NPS) | Primeira semana |
| D+30 | Email | Conteudo exclusivo para clientes | 30 dias de uso |
| D+60 | WhatsApp | Oferta de upgrade/cross-sell | Engajamento positivo |
| D+90 | Email | Programa de indicacao | 3 meses de cliente |

## 3. Regras de Disparo

### Limites de Contato
| Canal | Maximo/Dia | Intervalo Minimo | Horario |
|-------|-----------|-----------------|---------|
| Email | 2 disparos | 48h entre campanhas | 08h-20h |
| WhatsApp | 1 mensagem | 72h entre contatos | 09h-19h |
| SMS | 1 SMS | 7 dias entre disparos | 10h-18h |
| Push | 2 notificacoes | 24h entre pushes | 08h-22h |

### Regras de Exclusao
- Lead descadastrado: remover imediatamente de todas as listas
- Lead respondeu "nao quero mais contato": bloquear permanentemente
- Lead convertido em cliente: mover para jornada de retencao
- Lead inativo > 180 dias: campanha de reativacao, depois excluir

## 4. Templates de Mensagem

### Template Email — Boas-Vindas
```
Assunto: [Nome], bem-vindo(a) a [Marca]!

Corpo:
Ola [Nome],

Ficamos felizes em ter voce conosco. Aqui esta seu [lead magnet] exclusivo:

[Link para download]

Nos proximos dias, vamos compartilhar conteudos que vao te ajudar a [beneficio principal].

Enquanto isso, que tal conhecer nosso [produto/servico]?

[CTA: Conhecer Agora]

Equipe [Marca]
```

### Template WhatsApp — Follow-up
```
Ola [Nome], tudo bem?

Sou [Nome do Consultor], da [Marca]. Vi que voce se interessou por [produto] e estou aqui para tirar qualquer duvida.

Posso te ajudar com algo especifico?

[Resposta rapida: Sim, quero saber mais]
[Resposta rapida: So estava pesquisando]
```

### Template SMS — Lembrete
```
[Marca] — [Nome], sua oferta especial em [produto] termina em 48h. Garanta agora: [link curto]. Responda SAIR para parar.
```

## 5. Metricas de CRM

| Metrica | Descricao | Alvo | Frequencia |
|---------|-----------|------|-----------|
| Taxa de abertura | % emails abertos | > 25% | Semanal |
| Taxa de clique | % cliques em links | > 5% | Semanal |
| Taxa de conversao | % que realizou acao desejada | > 3% | Mensal |
| Taxa de descadastro | % que saiu da lista | < 0.5% | Mensal |
| NPS | Satisfacao do cliente | > 70 | Trimestral |
| Taxa de reativacao | % inativos reativados | > 5% | Mensal |

## 6. Automacoes

### Gatilhos Automaticos
| Evento | Acao | Delay | Canal |
|--------|------|-------|-------|
| Lead capturado | Enviar lead magnet | Imediato | Email |
| Abriu email 3x | Mover para segmento "quente" | Imediato | - |
| Clicou em link | Disparar sequencia de nutricao | 24h | WhatsApp |
| Nao abriu 5 emails | Mover para "frio" | Imediato | - |
| Comprou produto | Iniciar jornada de retencao | Imediato | WhatsApp |
| NPS < 5 | Disparar alerta para suporte | Imediato | Interno |
