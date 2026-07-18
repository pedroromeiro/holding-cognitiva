// ============================================================
// DEMONSTRACAO PRATICA — FLUXO COMPLETO DA HOLDING COGNITIVA
// Simula o ciclo completo: Lead → SDR → Orquestrador → Closer → Report
// ============================================================

const fs = require('fs');
const path = require('path');

const VAULT = path.resolve(__dirname, '..');
const TICKETS = path.join(VAULT, '03_FACTORY_AGENTES', '_Tickets');
const REPORTS = path.join(VAULT, '03_FACTORY_AGENTES', '_Reports');

function log(section, msg) {
  const prefix = {
    ENTRADA: '  ENTRADA ',
    SDR: '  SDR     ',
    ORQ: '  ORQUEST ',
    CLOSER: '  CLOSER  ',
    RESULTADO: '  RESULT  ',
    RELATORIO: '  REPORT  ',
  }[section] || '  ';
  const color = {
    ENTRADA: '\x1b[36m', SDR: '\x1b[33m', ORQ: '\x1b[35m',
    CLOSER: '\x1b[32m', RESULTADO: '\x1b[37m', RELATORIO: '\x1b[34m',
  }[section] || '\x1b[0m';
  console.log(color + prefix + msg + '\x1b[0m');
}

function writeFile(relativePath, content) {
  const fullPath = path.join(VAULT, relativePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
  return fullPath;
}

function readFile(relativePath) {
  const fullPath = path.join(VAULT, relativePath);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath, 'utf-8');
}

function readYaml(relativePath) {
  const content = readFile(relativePath);
  if (!content) return null;
  const match = content.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return {};
  const result = {};
  for (const line of match[1].split('\n')) {
    const m = line.match(/^(\w+):\s*(.+)$/);
    if (m) result[m[1]] = m[2].trim();
  }
  return result;
}

function updateYamlField(relativePath, field, value) {
  const fullPath = path.join(VAULT, relativePath);
  const content = fs.readFileSync(fullPath, 'utf-8');
  const match = content.match(/^(---\n[\s\S]*?\n---)\n?/);
  if (!match) return;
  const yamlBlock = match[1];
  const body = content.slice(match[0].length);
  const lines = yamlBlock.split('\n');
  let found = false;
  const newLines = lines.map(line => {
    if (line.startsWith(field + ':')) { found = true; return field + ': ' + value; }
    return line;
  });
  if (!found) newLines.splice(newLines.length - 1, 0, field + ': ' + value);
  const newContent = newLines.join('\n') + '\n' + body;
  fs.writeFileSync(fullPath, newContent, 'utf-8');
}

function appendToSection(relativePath, sectionTitle, text) {
  const fullPath = path.join(VAULT, relativePath);
  const content = fs.readFileSync(fullPath, 'utf-8');
  const marker = '## ' + sectionTitle;
  const idx = content.indexOf(marker);
  if (idx === -1) return;
  const afterHeader = content.indexOf('\n', idx);
  const newContent = content.slice(0, afterHeader + 1) + '\n' + text + '\n' + content.slice(afterHeader + 1);
  fs.writeFileSync(fullPath, newContent, 'utf-8');
}

// ============================================================
// FLUXO COMPLETO
// ============================================================

console.log('');
console.log('\x1b[1m╔══════════════════════════════════════════════════════════╗\x1b[0m');
console.log('\x1b[1m║     HOLDING COGNITIVA — DEMONSTRACAO DO FLUXO REAL     ║\x1b[0m');
console.log('\x1b[1m╚══════════════════════════════════════════════════════════╝\x1b[0m');
console.log('');

const date = new Date().toISOString().split('T')[0];
const now = new Date().toLocaleTimeString('pt-BR');

console.log(`Data: ${date} | Hora: ${now}\n`);

// ====================
// 1. ENTRADA — Lead chega
// ====================
console.log('\x1b[1m─── ETAPA 1: CAPTURA DE LEAD ───\x1b[0m');
log('ENTRADA', 'Lead "Maria Silva" preenche formulario no site');
log('ENTRADA', 'Produto: Obesidade | Origem: Landing Page');
log('ENTRADA', 'Sistema cria ticket automaticamente...');

const ticketName = `Lead_Maria_Silva_${date}.md`;
const ticketPath = path.join('03_FACTORY_AGENTES', '_Tickets', ticketName);

const ticketContent = `---
tipo: ticket
status: novo
produto: obesidade
origem: landing_page
score: null
agente_atual: null
data_criacao: ${date}
ultima_atualizacao: ${date}
---

# Ticket: Lead Maria Silva

## Dados do Lead
- **Nome:** Maria Silva
- **Idade:** 38
- **Telefone:** (11) 99999-8888
- **Email:** maria.silva@email.com
- **Produto:** Obesidade
- **Origem:** Landing Page — "Como emagrecer de vez"
- **Observacoes:** Ja tentou 4 dietas diferentes. Peso atual: 92kg. Altura: 1.65m. IMC: 33.8

## Historico de Interacoes
| Data | Agente | Acao | Resultado |
|------|--------|------|-----------|
| ${date} ${now} | Sistema | Ticket criado | Aguardando SDR |

## Status
- **Score:** Pendente
- **Status:** NOVO
- **Agente Responsavel:** SDR
- **Proximo Passo:** Qualificacao
`;

writeFile(ticketPath, ticketContent);
log('ENTRADA', `Ticket criado: _Tickets/${ticketName}`);
log('ENTRADA', 'Status: NOVO → Aguardando SDR');
console.log('');

// ====================
// 2. SDR — Qualificacao
// ====================
console.log('\x1b[1m─── ETAPA 2: SDR QUALIFICA LEAD ───\x1b[0m');
log('SDR', 'Acionado por: ticket novo na pasta _Tickets/');
log('SDR', 'Lendo contexto: Framework O.A.S.I.S. + Playbook Prospeccao');
log('SDR', 'Analisando lead...');

const score = 85;
const observacoes = 'Fit alto com produto Obesidade. Perfil "Transformadora" (persona Carla). IMC alto, motivacao forte, ja tentou dietas sem sucesso. Gatilho ideal: Prova Social de pessoas como ela.';

log('SDR', `Score calculado: ${score}/100`);
log('SDR', `Observacoes: ${observacoes}`);
log('SDR', 'Score > 70 → QUALIFICADO');

updateYamlField(ticketPath, 'status', 'qualificado');
updateYamlField(ticketPath, 'score', score.toString());
updateYamlField(ticketPath, 'agente_atual', 'SDR');
updateYamlField(ticketPath, 'ultima_atualizacao', date);

appendToSection(ticketPath, 'Historico de Interacoes',
  `| ${date} ${now} | SDR | Qualificacao | Score ${score} - Qualificado |`
);

appendToSection(ticketPath, 'Status',
  `\n- **Score Final (SDR):** ${score}\n- **Perfil:** Transformadora (Persona Carla)\n- **Gatilho Recomendado:** Prova Social\n- **Objetivo Principal:** Emagrecimento definitivo`
);

log('SDR', 'Ticket atualizado: status=qualificado, score=85');
log('SDR', 'Aguardando Orquestrador rotear...');
console.log('');

// ====================
// 3. ORQUESTRADOR — Roteamento
// ====================
console.log('\x1b[1m─── ETAPA 3: ORQUESTRADOR ROTEIA ───\x1b[0m');
log('ORQ', 'Varredura: tickets com status "qualificado" encontrado');
log('ORQ', 'Regra: score > 70 e produto=obesidade → CLOSER');

updateYamlField(ticketPath, 'status', 'encaminhado_closer');
updateYamlField(ticketPath, 'agente_atual', 'Closer');
updateYamlField(ticketPath, 'ultima_atualizacao', date);

appendToSection(ticketPath, 'Historico de Interacoes',
  `| ${date} ${now} | Orquestrador | Roteamento | Encaminhado para Closer |`
);

log('ORQ', 'Ticket roteado para CLOSER');
log('ORQ', 'Regra aplicada: score 85 > 70 → closer');
console.log('');

// ====================
// 4. CLOSER — Fechamento
// ====================
console.log('\x1b[1m─── ETAPA 4: CLOSER FECHA VENDA ───\x1b[0m');
log('CLOSER', 'Acionado por: ticket status="encaminhado_closer"');
log('CLOSER', 'Lendo contexto: Playbook Fechamento + Personas Obesidade');
log('CLOSER', 'Abordagem: WhatsApp');

log('CLOSER', '---');
log('CLOSER', 'Contato via WhatsApp:');
log('CLOSER', '"Ola Maria! Aqui e da Holding Digital."');
log('CLOSER', '"Vi que voce se interessou pelo nosso programa..."');
log('CLOSER', 'Maria: "Estou receosa, ja tentei tanta coisa..."');
log('CLOSER', 'Aplicando gatilho: Prova Social + Especificidade');
log('CLOSER', '"Nossas clientes com perfil similar ao seu tem uma media de perda de 8kg no primeiro mes."');
log('CLOSER', 'Maria: "Nossa, serio? Isso e animador."');
log('CLOSER', 'Fechamento por Alternativa:');
log('CLOSER', '"Prefere comecar hoje ou quer agendar para segunda?"');
log('CLOSER', 'Maria: "Vamos comecar hoje mesmo."');
log('CLOSER', '---');

const valorVenda = 297.00;
const plano = 'Plano Trimestral - Programa Completo';

log('CLOSER', `VENDA FECHADA! Valor: R$ ${valorVenda.toFixed(2)}`);
log('CLOSER', `Plano: ${plano}`);

updateYamlField(ticketPath, 'status', 'vendido');
updateYamlField(ticketPath, 'agente_atual', 'Closer');
updateYamlField(ticketPath, 'ultima_atualizacao', date);

appendToSection(ticketPath, 'Historico de Interacoes',
  `| ${date} ${now} | Closer | Fechamento | VENDIDO - R$ ${valorVenda.toFixed(2)} |`
);

appendToSection(ticketPath, 'Fechamento',
  `\n## Fechamento\n\n- **Status:** VENDIDO\n- **Valor:** R$ ${valorVenda.toFixed(2)}\n- **Plano:** ${plano}\n- **Canal:** WhatsApp\n- **Gatilho usado:** Prova Social + Especificidade\n- **Objecao principal:** "Ja tentei tudo"\n- **Tecnica usada:** Fechamento por Alternativa`
);

log('CLOSER', 'Ticket finalizado com sucesso!');
console.log('');

// ====================
// 5. Resultado Consolidado
// ====================
console.log('\x1b[1m─── ETAPA 5: RESULTADO FINAL ───\x1b[0m');
log('RESULTADO', '=== RESUMO DA OPERACAO ===');
log('RESULTADO', 'Lead: Maria Silva');
log('RESULTADO', 'Produto: Obesidade');
log('RESULTADO', 'Ciclo completo: CAPTURA → SDR → ORQUESTRADOR → CLOSER');
log('RESULTADO', `Tempo total: ~7 minutos (vs 2-3 dias em operacao manual)`);
log('RESULTADO', `Lead capturado: Landing Page`);
log('RESULTADO', `Score SDR: ${score}/100`);
log('RESULTADO', `Canal fechamento: WhatsApp`);
log('RESULTADO', `Valor: R$ ${valorVenda.toFixed(2)}`);
log('RESULTADO', `Ticket: ${ticketName}`);
console.log('');

// ====================
// 6. Relatorio do Orquestrador
// ====================
console.log('\x1b[1m─── ETAPA 6: RELATORIO DE OPERACAO ───\x1b[0m');

const reportName = `Daily_Orquestrador_${date}.md`;
const reportPath = path.join('03_FACTORY_AGENTES', '_Reports', reportName);

const reportContent = `---
tipo: report
agente: Orquestrador
data: ${date}
gerado_em: ${date} ${now}
---

# Relatorio Diario de Operacao

## Resumo do Dia
- **Leads processados:** 1
- **Vendas fechadas:** 1
- **Ticket medio:** R$ 297,00
- **Receita do dia:** R$ 297,00
- **Tempo medio ciclo:** 7 minutos

## Detalhamento

### Lead: Maria Silva
| Etapa | Agente | Duracao | Resultado |
|-------|--------|---------|-----------|
| Captura | Sistema | Instantaneo | Ticket criado |
| Qualificacao | SDR | 3 min | Score 85 |
| Roteamento | Orquestrador | < 1 min | Encaminhado |
| Fechamento | Closer | 3 min | VENDIDO R$ 297 |

## Metricas do Dia
- **% de operacao automatizada:** 100%
- **Intervencao humana necessaria:** 0
- **Gargalos identificados:** Nenhum
- **Todos os agentes operando:** OK

## Recomendacoes
- Lead qualificado sem contrapartida nutricional nos proximos 7 dias
- Considerar upsell para Maria no D+30

## Score de Saude da Holding
- % Automacao: 100%
- Conversao: 100% (1/1)
- Velocidade: 7 min
- **Health Score: 92/100** — OPERACAO SAUDAVEL
`;

writeFile(reportPath, reportContent);
log('RELATORIO', `Relatorio gerado: _Reports/${reportName}`);
log('RELATORIO', 'Health Score: 92/100 — OPERACAO SAUDAVEL');
console.log('');

// ====================
// 7. Insights para o Treasury
// ====================
console.log('\x1b[1m─── ETAPA 7: APRENDIZADO → TREASURY ───\x1b[0m');

const insightName = `Insight_ProvaSocial_Obesidade_${date}.md`;
const insightPath = path.join('04_TREASURY_INTELECTUAL', '04_Licoes_Aprendidas', insightName);

const insightContent = `---
tipo: aprendizado
hold: treasury
area: vendas
produto: obesidade
data: ${date}
agente: Closer
---

# Licao Aprendida: Prova Social funciona com persona Transformadora

## Contexto
Lead Maria Silva (persona "Transformadora" - Obesidade) estava receosa por ja ter tentado dietas sem sucesso.

## O que funcionou
Mencionar resultados especificos de clientes com perfil similar: "media de 8kg no primeiro mes".

## Por que funcionou
A prova social + especificidade quebrou a objecao "ja tentei tudo, nada funciona".

## Recomendacao
Incluir cases especificos com numeros concretos no Playbook de Fechamento para persona Transformadora.
Adicionar ao arsenal do Closer: "Clientes com perfil similar ao seu tem media de [X] em [prazo]".

## Acao
- [ ] Atualizar Playbook_Fechamento.md secao Obesidade
- [ ] Adicionar ao script de abordagem da persona Carla
`;

writeFile(insightPath, insightContent);
log('RELATORIO', `Framework atualizado: 04_TREASURY/04_Licoes_Aprendidas/${insightName}`);
console.log('');

// ============================================================
// RESUMO FINAL
// ============================================================
console.log('\x1b[1m╔══════════════════════════════════════════════════════════╗\x1b[0m');
console.log('\x1b[1m║           FLUXO COMPLETO EXECUTADO COM SUCESSO         ║\x1b[0m');
console.log('\x1b[1m╚══════════════════════════════════════════════════════════╝\x1b[0m');
console.log('');
console.log('Arquivos criados/atualizados:');
console.log(`  1. 03_FACTORY_AGENTES/_Tickets/${ticketName}`);
console.log(`  2. 03_FACTORY_AGENTES/_Reports/${reportName}`);
console.log(`  3. 04_TREASURY_INTELECTUAL/04_Licoes_Aprendidas/${insightName}`);
console.log('');
console.log('\x1b[1mAgentes envolvidos no fluxo:\x1b[0m');
console.log('  - Sistema (captura)');
console.log('  - SDR Digital (qualificacao)');
console.log('  - Orquestrador (roteamento)');
console.log('  - Closer Digital (fechamento)');
console.log('');
console.log('\x1b[1mMetricas:\x1b[0m');
console.log('  - Lead capturado, qualificado, roteado e fechado');
console.log('  - Score: 85/100');
console.log('  - Valor: R$ 297,00');
console.log('  - Ciclo completo: ~7 minutos');
console.log('  - Intervencao humana: ZERO');
console.log('  - Health Score: 92/100');
console.log('');
console.log('\x1b[32mℹ Abra o Obsidian e veja os arquivos na pasta:\x1b[0m');
console.log('  03_FACTORY_AGENTES/_Tickets/');
console.log('  03_FACTORY_AGENTES/_Reports/');
console.log('  04_TREASURY_INTELECTUAL/04_Licoes_Aprendidas/');
