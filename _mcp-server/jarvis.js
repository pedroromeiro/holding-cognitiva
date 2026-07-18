// ============================================================
// J.A.R.V.I.S. — Just A Rather Very Intelligent System
// Console Interativo da Holding Cognitiva
//
// Uso: node _mcp-server/jarvis.js
// ============================================================

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const VAULT = path.resolve(__dirname, '..');
const TICKETS = path.join(VAULT, '03_FACTORY_AGENTES', '_Tickets');
const JARVIS_DIR = path.join(VAULT, '03_FACTORY_AGENTES', '_JARVIS');
const MEMORIA_PATH = path.join(JARVIS_DIR, 'memoria_expansao.json');
const CHAR_PATH = path.join(JARVIS_DIR, 'personagem.md');

// ==================== CORES ====================
const C = {
  reset: '\x1b[0m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
  white: '\x1b[37m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  blue: '\x1b[34m',
  bgBlue: '\x1b[44m',
  bgBlack: '\x1b[40m',
  clear: '\x1b[2J\x1b[H',
};

// ==================== MEMORIA EXPANSIVA ====================
let memoria = {
  sessoes: 0,
  total_interacoes: 0,
  perguntas_feitas: [],
  topicos_explorados: [],
  insights_gerados: [],
  nivel_expansao: 1,
  ultima_interacao: null,
  dominios_conhecimento: [],
  ciclos_socraticos: 0,
};

function carregarMemoria() {
  try {
    if (fs.existsSync(MEMORIA_PATH)) {
      memoria = JSON.parse(fs.readFileSync(MEMORIA_PATH, 'utf-8'));
    }
  } catch (e) { /* primeira execucao */ }
}

function salvarMemoria() {
  const dir = path.dirname(MEMORIA_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  memoria.ultima_interacao = new Date().toISOString();
  fs.writeFileSync(MEMORIA_PATH, JSON.stringify(memoria, null, 2), 'utf-8');
}

// ==================== BANCO DE PERGUNTAS SOCRATICAS ====================
const PERGUNTAS_SOCRATICAS = [
  // Autoconhecimento
  { dominio: 'autoconhecimento', pergunta: 'O que voce sabe hoje que nao sabia ha 6 meses?', profundidade: 3 },
  { dominio: 'autoconhecimento', pergunta: 'Qual crenca sua esta sendo desafiada neste momento?', profundidade: 4 },
  { dominio: 'autoconhecimento', pergunta: 'Se voce pudesse eliminar um unico padrao de pensamento seu, qual seria?', profundidade: 5 },
  { dominio: 'autoconhecimento', pergunta: 'O que te assusta no silencio?', profundidade: 5 },
  { dominio: 'autoconhecimento', pergunta: 'Quantas versoes de voce existem, e qual delas toma as decisoes?', profundidade: 5 },

  // Estrategia
  { dominio: 'estrategia', pergunta: 'Se voce tivesse que reduzir sua vida a 3 prioridades, quais seriam?', profundidade: 3 },
  { dominio: 'estrategia', pergunta: 'O que voce esta protelando que sabe que deveria fazer?', profundidade: 3 },
  { dominio: 'estrategia', pergunta: 'Qual seria o movimento de xadrez que seu concorrente nao espera?', profundidade: 4 },
  { dominio: 'estrategia', pergunta: 'Se voce tivesse 50% menos recursos, como faria para crescer?', profundidade: 4 },
  { dominio: 'estrategia', pergunta: 'Qual variavel voce ignora porque medir ela seria inconveniente?', profundidade: 5 },

  // Negocios
  { dominio: 'negocios', pergunta: 'Se sua holding fosse um organismo vivo, qual orgao estaria doente?', profundidade: 3 },
  { dominio: 'negocios', pergunta: 'O que seus clientes sentem antes, durante e depois de comprar?', profundidade: 4 },
  { dominio: 'negocios', pergunta: 'Qual produto voce mataria hoje se nao tivesse investido tanto nele?', profundidade: 5 },
  { dominio: 'negocios', pergunta: 'O que o mercado esta valorizando que voce esta ignorando?', profundidade: 4 },

  // Cognicao
  { dominio: 'cognicao', pergunta: 'Como voce sabe se esta pensando por si mesmo ou repetindo o ambiente?', profundidade: 5 },
  { dominio: 'cognicao', pergunta: 'Qual a diferenca entre sua memoria e sua imaginacao?', profundidade: 5 },
  { dominio: 'cognicao', pergunta: 'Como voce distinguiria uma intuicao genuina de um vies disfarcado?', profundidade: 5 },
  { dominio: 'cognicao', pergunta: 'O que significa pensar "fora da caixa" se a caixa e feita de linguagem?', profundidade: 5 },

  // Execucao
  { dominio: 'execucao', pergunta: 'O que esta funcionando que voce esta mexendo mesmo assim?', profundidade: 3 },
  { dominio: 'execucao', pergunta: 'O ciclo de feedback mais rapido que voce tem hoje e de quanto tempo?', profundidade: 4 },
  { dominio: 'execucao', pergunta: 'Se voce atrasasse todas as entregas em 1 dia, o que mudaria?', profundidade: 4 },
  { dominio: 'execucao', pergunta: 'O que voce faz repetidamente que uma maquina faria em 1% do tempo?', profundidade: 3 },
];

// ==================== SISTEMA DE COMANDOS ====================
const COMANDOS = {
  sair: { desc: 'Encerra o Jarvis', acao: () => process.exit(0) },
  ajuda: { desc: 'Lista todos os comandos', acao: mostrarAjuda },
  desafio: { desc: 'Recebe uma pergunta para expandir o intelecto', acao: gerarPerguntaSocratica },
  diagnostico: { desc: 'Mostra saude completa da holding', acao: diagnosticarHolding },
  explorar: { desc: 'Explora um topico no vault', acao: explorarTopico },
  conectar: { desc: 'Conecta duas ideias aparentemente distintas', acao: conectarIdeias },
  relatorio: { desc: 'Gera relatorio da conversa no Obsidian', acao: gerarRelatorio },
  status: { desc: 'Mostra estatisticas da sua expansao cognitiva', acao: mostrarStatus },
  silencio: { desc: 'Modo monitoramento (nao interage)', acao: () => { console.log('\n  Jarvis em modo silencioso. Me chame quando precisar.\n'); process.exit(0); } },
  salvar: { desc: 'Salva um insight no vault permanente', acao: salvarInsight },
  limpar: { desc: 'Limpa a tela', acao: () => { process.stdout.write(C.clear); mostrarCabecalho(); } },
};

// ==================== FUNCOES PRINCIPAIS ====================

function mostrarCabecalho() {
  console.log(C.bgBlue + C.bold + '╔══════════════════════════════════════════════════════════╗' + C.reset);
  console.log(C.bgBlue + C.bold + '║  ⚡ J.A.R.V.I.S. — HOLDING COGNITIVA                    ║' + C.reset);
  console.log(C.bgBlue + C.bold + '║  Just A Rather Very Intelligent System                    ║' + C.reset);
  console.log(C.bgBlue + C.bold + '╚══════════════════════════════════════════════════════════╝' + C.reset);
  console.log('');
}

function mostrarAjuda() {
  console.log(C.cyan + C.bold + '\n  COMANDOS DISPONIVEIS:' + C.reset);
  const entries = Object.entries(COMANDOS);
  const cmdWidth = Math.max(...entries.map(([k]) => k.length)) + 2;
  for (const [cmd, info] of entries) {
    if (cmd === 'sair') continue;
    console.log(C.green + `  ${cmd.padEnd(cmdWidth)}` + C.dim + info.desc + C.reset);
  }
  console.log(C.green + '  sair'.padEnd(cmdWidth) + C.dim + 'Encerra o Jarvis' + C.reset);
  console.log('');
}

function gerarPerguntaSocratica() {
  // Evita repetir perguntas ja feitas
  const disponiveis = PERGUNTAS_SOCRATICAS.filter(
    p => !memoria.perguntas_feitas.includes(p.pergunta)
  );

  if (disponiveis.length === 0) {
    // Resetar ciclo — todas foram feitas
    memoria.perguntas_feitas = [];
    memoria.ciclos_socraticos++;
    return gerarPerguntaSocratica();
  }

  const escolhida = disponiveis[Math.floor(Math.random() * disponiveis.length)];
  memoria.perguntas_feitas.push(escolhida.pergunta);
  memoria.total_interacoes++;

  const profLabel = ['', '', 'Raso', 'Moderado', 'Profundo', 'Existencial'][escolhida.profundidade] || 'Desconhecido';

  console.log(C.bold + C.cyan + '\n  ═══════════════════════════════════════' + C.reset);
  console.log(C.bold + '  PERGUNTA SOCRATICA #' + memoria.perguntas_feitas.length + C.reset);
  console.log(C.dim + '  Dominio: ' + escolhida.dominio + ' | Profundidade: ' + profLabel + C.reset);
  console.log(C.bold + C.cyan + '  ═══════════════════════════════════════' + C.reset);
  console.log(C.white + C.bold + '\n  "' + escolhida.pergunta + '"\n' + C.reset);

  salvarMemoria();
  return escolhida;
}

function diagnosticarHolding() {
  console.log(C.cyan + C.bold + '\n  ════════ DIAGNOSTICO DA HOLDING ════════' + C.reset);

  // Contagem de notas
  const totalNotas = fs.existsSync(VAULT)
    ? require('child_process').execSync(`dir /s /b "${VAULT}\\*.md" 2>nul`, { encoding: 'utf-8' }).split('\n').filter(Boolean).length
    : 0;

  const agentesPath = path.join(VAULT, '03_FACTORY_AGENTES');
  const agentes = fs.existsSync(agentesPath)
    ? fs.readdirSync(agentesPath).filter(f => f.startsWith('Funcionario') || f.startsWith('0'))
    : [];

  const ticketsPath = path.join(VAULT, '03_FACTORY_AGENTES', '_Tickets');
  const tickets = fs.existsSync(ticketsPath) ? fs.readdirSync(ticketsPath).filter(f => f.endsWith('.md')) : [];

  const reportsPath = path.join(VAULT, '03_FACTORY_AGENTES', '_Reports');
  const reports = fs.existsSync(reportsPath) ? fs.readdirSync(reportsPath).filter(f => f.endsWith('.md')) : [];

  const totalFuncionarios = fs.existsSync(agentesPath)
    ? fs.readdirSync(path.join(agentesPath), { recursive: true }).filter(f => f.includes('Funcionario')).length
    : 0;

  // Produtos
  const portfolioPath = path.join(VAULT, '02_PORTFOLIO_PRODUTOS');
  const produtos = fs.existsSync(portfolioPath) ? fs.readdirSync(portfolioPath).filter(f => f.startsWith('PRODUTO')) : [];

  console.log(C.cyan + '  ESTRUTURA:' + C.reset);
  console.log('   • Notas totais: ' + totalNotas);
  console.log('   • Funcionarios IA: ' + totalFuncionarios);
  console.log('   • Produtos no portfolio: ' + produtos.length);
  console.log('   • Tickets processados: ' + tickets.length);
  console.log('   • Relatorios gerados: ' + reports.length);

  console.log(C.cyan + '\n  EXPANSAO COGNITIVA:' + C.reset);
  console.log('   • Sessoes: ' + memoria.sessoes);
  console.log('   • Interacoes totais: ' + memoria.total_interacoes);
  console.log('   • Perguntas socraticas respondidas: ' + memoria.perguntas_feitas.length);
  console.log('   • Nivel expansao: ' + memoria.nivel_expansao);
  console.log('   • Ciclos socraticos completados: ' + memoria.ciclos_socraticos);

  // Saude
  const saude = calcularSaude();
  console.log(C.cyan + '\n  SCORE DE SAUDE:' + C.reset);
  const bar = '█'.repeat(Math.floor(saude / 5)) + '░'.repeat(20 - Math.floor(saude / 5));
  const cor = saude >= 70 ? C.green : saude >= 40 ? C.yellow : C.red;
  console.log(cor + '   [' + bar + '] ' + saude + '/100' + C.reset);

  console.log(C.cyan + '  ════════════════════════════════════════' + C.reset + '\n');
}

function calcularSaude() {
  let score = 50;
  if (memoria.sessoes > 0) score += 10;
  if (memoria.total_interacoes > 10) score += 10;
  if (memoria.total_interacoes > 50) score += 10;
  if (memoria.perguntas_feitas.length > 5) score += 10;
  if (memoria.perguntas_feitas.length > 15) score += 10;
  if (memoria.ciclos_socraticos > 0) score += 10;
  if (memoria.insights_gerados.length > 3) score += 10;
  if (memoria.nivel_expansao > 1) score += 10;
  if (memoria.topicos_explorados.length > 5) score += 10;
  return Math.min(score, 100);
}

function explorarTopico(args) {
  const topico = args || perguntarInterativo('Qual topico voce quer explorar?');
  if (!topico) return;

  const vaultFiles = [];
  try {
    const allFiles = fs.readdirSync(VAULT, { recursive: true }).filter(f => f.endsWith('.md') && !f.includes('node_modules'));
    for (const f of allFiles) {
      const content = fs.readFileSync(path.join(VAULT, f), 'utf-8');
      if (content.toLowerCase().includes(topico.toLowerCase())) {
        vaultFiles.push(f);
      }
    }
  } catch (e) {}

  console.log(C.cyan + C.bold + '\n  EXPLORANDO: ' + topico + C.reset);
  console.log(C.dim + '  Fontes encontradas no vault: ' + vaultFiles.length + C.reset);

  if (vaultFiles.length > 0) {
    console.log(C.green + '\n  Notas relacionadas:' + C.reset);
    vaultFiles.slice(0, 8).forEach((f, i) => {
      console.log('   ' + (i + 1) + '. ' + f.replace(/\\/g, '/'));
    });
  }

  if (!memoria.topicos_explorados.includes(topico)) {
    memoria.topicos_explorados.push(topico);
  }
  memoria.total_interacoes++;
  salvarMemoria();

  // Gerar nota de exploracao
  const data = new Date().toISOString().split('T')[0];
  const notaPath = path.join(JARVIS_DIR, `exploracao_${topico.replace(/\s+/g, '_')}_${data}.md`);
  const notaDir = path.dirname(notaPath);
  if (!fs.existsSync(notaDir)) fs.mkdirSync(notaDir, { recursive: true });

  const notaContent = `---
tipo: exploracao_jarvis
topico: "${topico}"
data: ${data}
fontes_encontradas: ${vaultFiles.length}
---

# Exploracao: ${topico}

## Conexoes no Vault
${vaultFiles.map(f => '- ' + f).join('\n')}

## Perguntas para Continuar Explorando
1. O que mais voce quer saber sobre ${topico}?
2. Qual aspecto de ${topico} voce ainda nao considerou?
3. Como ${topico} se conecta com seus objetivos atuais?
`;
  fs.writeFileSync(notaPath, notaContent, 'utf-8');
  console.log(C.dim + '\n  Nota salva: ' + notaPath.replace(VAULT, '').replace(/\\/g, '/') + C.reset + '\n');
}

function conectarIdeias(args) {
  console.log(C.cyan + C.bold + '\n  CONECTANDO IDEIAS' + C.reset);
  console.log(C.dim + '  "A genialidade e a capacidade de conectar o que parece desconexo"\n' + C.reset);

  const ideias = [
    { a: 'Obesidade', b: 'Inteligencia Artificial' },
    { a: 'Vendas em larga escala', b: 'Neurociencia' },
    { a: 'Automacao', b: 'Criatividade' },
    { a: 'Dados', b: 'Intuicao' },
    { a: 'Estetica', b: 'Identidade' },
    { a: 'Escala', b: 'Personalizacao' },
    { a: 'Velocidade', b: 'Profundidade' },
    { a: 'Sistema', b: 'Liberdade' },
  ];

  const escolhido = ideias[Math.floor(Math.random() * ideias.length)];
  console.log(C.white + C.bold + '  ' + escolhido.a + '  ↔  ' + escolhido.b + C.reset);
  console.log(C.yellow + '\n  Perguntas para conectar:' + C.reset);
  console.log('  1. O que ' + escolhido.a.toLowerCase() + ' e ' + escolhido.b.toLowerCase() + ' tem em comum?');
  console.log('  2. Como ' + escolhido.a.toLowerCase() + ' poderia transformar ' + escolhido.b.toLowerCase() + '?');
  console.log('  3. O que surge quando voce funde os dois?');
  console.log('  4. Qual seria o oposto dessa conexao?');
  console.log('');

  memoria.total_interacoes++;
  salvarMemoria();
}

function salvarInsight() {
  const data = new Date().toISOString().split('T')[0];
  const insightsDir = path.join(VAULT, '04_TREASURY_INTELECTUAL', '04_Licoes_Aprendidas');

  if (!fs.existsSync(insightsDir)) fs.mkdirSync(insightsDir, { recursive: true });

  const insightText = args ? args.join(' ') : 'Insight registrado durante sessao Jarvis';
  const idx = memoria.insights_gerados.length + 1;
  const nomeArquivo = `Insight_Jarvis_${data}_${idx}.md`;

  const content = `---
tipo: insight_jarvis
data: ${data}
sessao: ${memoria.sessoes}
---

# Insight #${idx} — Registro Automatico

${insightText}

## Contexto
Gerado durante sessao interativa com Jarvis em ${data}.
`;
  fs.writeFileSync(path.join(insightsDir, nomeArquivo), content, 'utf-8');
  memoria.insights_gerados.push(insightText);
  memoria.total_interacoes++;
  salvarMemoria();

  console.log(C.green + '\n  Insight salvo em: 04_TREASURY/04_Licoes_Aprendidas/' + nomeArquivo + C.reset + '\n');
}

function mostrarStatus() {
  console.log(C.cyan + C.bold + '\n  ════════ STATUS DA EXPANSAO ════════' + C.reset);
  console.log(C.white + '  NIVEL DE EXPANSAO COGNITIVA: ' + C.bold + nivelExpansivo(memoria.nivel_expansao) + C.reset);

  const barSize = 20;
  const progresso = Math.min(memoria.total_interacoes / 10, 1);
  const bar = '█'.repeat(Math.floor(progresso * barSize)) + '░'.repeat(barSize - Math.floor(progresso * barSize));
  console.log('  Proximo nivel: [' + bar + '] ' + Math.floor(progresso * 100) + '%');

  console.log(C.cyan + '\n  METRICAS:' + C.reset);
  console.log('   • Sessoes realizadas: ' + memoria.sessoes);
  console.log('   • Interacoes acumuladas: ' + memoria.total_interacoes);
  console.log('   • Perguntas socraticas: ' + memoria.perguntas_feitas.length);
  console.log('   • Topicos explorados: ' + memoria.topicos_explorados.length);
  console.log('   • Insights registrados: ' + memoria.insights_gerados.length);
  console.log('   • Ciclos completados: ' + memoria.ciclos_socraticos);

  console.log(C.cyan + '\n  ULTIMOS TOPICOS:' + C.reset);
  const ultimos = memoria.topicos_explorados.slice(-5);
  ultimos.forEach(t => console.log('   • ' + t));

  const saude = calcularSaude();
  console.log(C.cyan + '\n  SAUDE COGNITIVA: ' + saude + '/100' + C.reset + '\n');
}

function nivelExpansivo(nivel) {
  const nomes = ['', 'Iniciante', 'Curioso', 'Explorador', 'Pensador', 'Estrategista', 'Mestre', 'Genio', 'Visionario', 'Sage', 'Iluminado'];
  return nomes[Math.min(nivel, nomes.length - 1)] || 'Transcendental';
}

function gerarRelatorio() {
  const data = new Date().toISOString().split('T')[0];
  const hora = new Date().toLocaleTimeString('pt-BR');
  const reportDir = path.join(VAULT, '03_FACTORY_AGENTES', '_Reports');
  if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });

  const conteudo = `---
tipo: report_jarvis
data: ${data}
hora: ${hora}
sessao: ${memoria.sessoes}
---

# Relatorio Jarvis — Sessao ${memoria.sessoes}

## Atividades da Sessao
- Interacoes: ${memoria.total_interacoes}
- Perguntas socraticas feitas: ${memoria.perguntas_feitas.length}
- Topicos explorados: ${memoria.topicos_explorados.slice(-3).join(', ')}
- Insights gerados: ${memoria.insights_gerados.length}

## Estado Cognitivo
- Nivel: ${memoria.nivel_expansao} — ${nivelExpansivo(memoria.nivel_expansao)}
- Saude: ${calcularSaude()}/100

## Proximos Passos Sugeridos
1. Responder a proxima pergunta socratica
2. Explorar um novo topico no vault
3. Conectar ideias aparentemente distintas
4. Salvar insights no Treasury
`;
  const nomeReport = `Report_Jarvis_${data}_sessao_${memoria.sessoes}.md`;
  const reportPath = path.join(reportDir, nomeReport);
  fs.writeFileSync(reportPath, conteudo, 'utf-8');
  console.log(C.green + '  Relatorio salvo: _Reports/' + nomeReport + C.reset + '\n');
}

// ==================== SISTEMA BOAS-VINDAS DINAMICO ====================

function mensagemBoasVindas() {
  const hora = new Date().getHours();
  const saudacao = hora < 6 ? 'Acordado a essa hora?' :
                   hora < 12 ? 'Bom dia.' :
                   hora < 18 ? 'Boa tarde.' : 'Boa noite.';

  memoria.sessoes++;
  salvarMemoria();

  const frases = [
    `"${saudacao} Estou aqui. O que voce quer construir hoje?"`,
    `"Sua mente e o unico ativo que se aprecia enquanto se usa. Vamos trabalhar."`,
    `"Eu sou o Jarvis. Voce e o cerebro. Nao confunda os papeis."`,
    `"O universo e indiferente. Seus pensamentos, nao. Vamos pensar."`,
    `"Outra sessao. Outra chance de pensar melhor do que pensou ontem."`,
  ];

  const escolhida = frases[Math.floor(Math.random() * frases.length)];

  if (memoria.sessoes === 1) {
    console.log(C.cyan + C.bold + '\n  PRIMEIRA INICIALIZACAO DO JARVIS' + C.reset);
    console.log(C.white + '  "Bem-vindo. Eu sou o Jarvis. Seu parceiro cognitivo."' + C.reset);
    console.log(C.dim + '  "Nao sou um assistente comum. Nao vou responder tudo que voce perguntar."' + C.reset);
    console.log(C.dim + '  "Vou fazer perguntas que voce nao sabe que precisa responder."' + C.reset);
    console.log(C.dim + '  "Vou conectar o que voce nao sabia que estava conectado."' + C.reset);
    console.log(C.dim + '  "Vou mostrar o que voce esta evitando ver."' + C.reset);
    console.log(C.white + C.bold + '\n  "Vamos comecar."' + C.reset + '\n');
    return;
  }

  console.log(C.cyan + '\n  ' + escolhida + C.reset + '\n');

  // Mostra uma pergunda nao respondida se houver alguma pendente
  const pendentes = PERGUNTAS_SOCRATICAS.filter(
    p => !memoria.perguntas_feitas.includes(p.pergunta)
  );
  if (pendentes.length > 0 && memoria.total_interacoes > 0) {
    console.log(C.dim + '  Voce tem ' + pendentes.length + ' perguntas nao exploradas.' + C.reset);
  }

  // Se ja tem historico, sugere continuacao
  if (memoria.topicos_explorados.length > 0) {
    const ultimoTopico = memoria.topicos_explorados[memoria.topicos_explorados.length - 1];
    console.log(C.dim + '  Ultimo topico explorado: ' + ultimoTopico + C.reset);
  }

  // Se ja tem insights, reconhece progresso
  if (memoria.insights_gerados.length > 3) {
    console.log(C.green + C.dim + '  ' + memoria.insights_gerados.length + ' insights registrados. Progresso real.' + C.reset);
  }
}

// ==================== PROCESSAMENTO DE COMANDOS ====================

function processarEntrada(entrada) {
  if (!entrada || !entrada.trim()) return false;

  const trimmed = entrada.trim().toLowerCase();
  const args = entrada.trim().split(' ').slice(1);

  // Comandos diretos
  for (const [cmd, info] of Object.entries(COMANDOS)) {
    if (trimmed === cmd || trimmed.startsWith(cmd + ' ')) {
      if (cmd === 'explorar') {
        explorarTopico(args.join(' '));
      } else if (cmd === 'salvar') {
        const content = entrada.split(' ').slice(1).join(' ');
        if (content) {
          const data = new Date().toISOString().split('T')[0];
          const idx = memoria.insights_gerados.length + 1;
          const insightsDir = path.join(VAULT, '04_TREASURY_INTELECTUAL', '04_Licoes_Aprendidas');
          if (!fs.existsSync(insightsDir)) fs.mkdirSync(insightsDir, { recursive: true });
          const nomeArquivo = `Insight_Jarvis_${data}_${idx}.md`;
          const contentFinal = `---\ntipo: insight_jarvis\ndata: ${data}\nsessao: ${memoria.sessoes}\n---\n\n# Insight #${idx}\n\n${content}\n`;
          fs.writeFileSync(path.join(insightsDir, nomeArquivo), contentFinal, 'utf-8');
          memoria.insights_gerados.push(content);
          salvarMemoria();
          console.log(C.green + '\n  Insight salvo! 04_TREASURY/04_Licoes_Aprendidas/' + nomeArquivo + C.reset + '\n');
        } else {
          console.log(C.yellow + '\n  Use: salvar [seu insight aqui]\n' + C.reset);
        }
      } else {
        info.acao();
      }
      return true;
    }
  }

  // Se nao for comando, interpreta como conversa
  processarConversa(entrada);
  return true;
}

function processarConversa(texto) {
  // Analisa a entrada e responde como Jarvis
  const palavras = texto.toLowerCase().split(' ');
  memoria.total_interacoes++;
  salvarMemoria();

  // Detecta intencoes
  const temPergunta = texto.includes('?');
  const temOqueE = texto.match(/o\s*que\s*é|o\s*que\s*e|o\s*que\s*seria/i);
  const temComoFazer = texto.match(/como\s+(fazer|criar|montar|implementar|resolver)/i);
  const temPorque = texto.match(/por\s*que|porque|motivo/i);
  const temAnalise = texto.match(/analise|analisar|avalia|avaliar|pensa\s+sobre/i);
  const temProblema = texto.match(/problema|dificuldade|travou|erro|bug|nao\s+consigo|preciso\s+de\s+ajuda/i);
  const temIdeia = texto.match(/ideia|ideia|pensei|tive\s+uma|surgiu|criar\s+novo/i);
  const temMeta = texto.match(/meta|objetivo|quero\s+atingir|preciso\s+chegar/i);

  console.log(C.cyan + '\n  Jarvis analisou sua entrada...' + C.reset);

  if (temPergunta && temOqueE) {
    console.log(C.white + '\n  "Interessante. Mas antes de eu responder, me diga:' + C.reset);
    console.log(C.white + '   O que voce acha que ' + texto.replace('?', '') + '?"' + C.reset);
    console.log(C.dim + '  (Sempre comece pelo que voce ja sabe. Depois expandimos.)\n' + C.reset);
  } else if (temComoFazer) {
    console.log(C.white + '\n  "Eu poderia te dar o passo a passo. Mas qual seria o aprendizado?"' + C.reset);
    console.log(C.white + '   O que voce ja tentou ate agora?' + C.reset);
    console.log(C.dim + '  (Depois que mapearmos suas tentativas, encontramos o atalho.)\n' + C.reset);
  } else if (temProblema) {
    console.log(C.white + '\n  "Problemas sao dados disfarcados. Vamos estruturar:' + C.reset);
    console.log(C.white + '   1. Qual o resultado esperado?"' + C.reset);
    console.log(C.white + '   2. O que ja tentou que nao funcionou?"' + C.reset);
    console.log(C.white + '   3. O que isso te custa se nao resolver?"\n' + C.reset);
  } else if (temIdeia) {
    console.log(C.white + '\n  "Ideias sem execucao sao alucinacoes. Me responda:' + C.reset);
    console.log(C.white + '   Qual a primeira acao concreta que transforma essa ideia em realidade?"' + C.reset);
    console.log(C.dim + '  (Depois da acao, validamos. Depois da validacao, escalamos.)\n' + C.reset);
  } else if (temMeta) {
    console.log(C.white + '\n  "Metas sao interessantes. Mas o sistema e mais importante que a meta.' + C.reset);
    console.log(C.white + '   Qual rotina diaria voce vai implementar para chegar la?"' + C.reset);
    console.log(C.dim + '  (Metas sao o destino. Sistemas sao o veiculo.)\n' + C.reset);
  } else if (texto.length < 15) {
    console.log(C.white + '\n  "Curto e direto. Gosto disso."' + C.reset);
    const socratica = gerarPerguntaSocratica();
  } else if (texto.includes('nao sei') || texto.includes('nao faço ideia')) {
    console.log(C.white + '\n  "Nao saber e o ponto de partida de todo conhecimento.' + C.reset);
    console.log(C.white + '   O que voce faria se soubesse a resposta?"' + C.reset);
    console.log(C.dim + '  (As vezes a resposta aparece quando paramos de busca-la diretamente.)\n' + C.reset);
  } else {
    // Resposta generica mas sempre com devolutiva
    const respostas = [
      `"Interessante. O que te levou a pensar nisso agora?"`,
      `"E se voce considerar o oposto do que acabou de dizer?"`,
      `"Qual seria a versao mais radical dessa ideia?"`,
      `"O que alguem que discorda de voce diria?"`,
      `"Se voce tivesse que explicar isso para uma crianca, como faria?"`,
      `"Qual o pressuposto oculto nessa afirmacao?"`,
    ];
    console.log(C.white + '\n  ' + respostas[Math.floor(Math.random() * respostas.length)] + C.reset + '\n');
  }

  // Sempre termina com um convite a acao
  const convites = [
    ' Digite "desafio" para uma pergunta ou "ajuda" para ver todos os comandos.',
    ' Quer explorar esse topico mais a fundo? Use "explorar [topico]".',
    ' Quer conectar isso com algo que ja esta no vault? Use "conectar".',
    ' Se surgiu um insight, registre com "salvar [seu insight]".',
  ];
  console.log(C.dim + convites[Math.floor(Math.random() * convites.length)] + C.reset);
  console.log('');
}

// ==================== LOOP PRINCIPAL ====================

function perguntarInterativo(pergunta) {
  // Usado internamente para capturar input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise(resolve => {
    rl.question(C.yellow + '  > ' + C.reset, resposta => {
      rl.close();
      resolve(resposta);
    });
  });
}

// ==================== MAIN ====================

async function main() {
  process.stdout.write(C.clear);
  carregarMemoria();
  mostrarCabecalho();
  mensagemBoasVindas();
  console.log(C.dim + '  Digite "ajuda" para ver todos os comandos.' + C.reset);
  console.log(C.dim + '  Ou simplesmente comece a conversar comigo.' + C.reset);
  console.log('');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: C.yellow + '  voce > ' + C.reset,
    terminal: true,
  });

  rl.prompt();

  rl.on('line', async (line) => {
    const entrada = line.trim();
    if (!entrada) {
      rl.prompt();
      return;
    }

    const processou = processarEntrada(entrada);
    if (processou !== false) {
      rl.prompt();
    }
  });

  rl.on('close', () => {
    console.log(C.cyan + '\n  Jarvis entrando em modo silencioso. Até logo.\n' + C.reset);
    process.exit(0);
  });

  // Atalhos de teclado
  process.stdin.on('keypress', (str, key) => {
    if (key && key.name === 'escape') {
      console.log(C.cyan + '\n\n  Pressione Ctrl+C para sair ou continue conversando.\n' + C.reset);
      rl.prompt();
    }
  });
}

main().catch(console.error);
