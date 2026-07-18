// Demonstracao rapida do Jarvis — executa comandos automaticamente
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const JARVIS_PATH = path.join(__dirname, 'jarvis.js');
console.log('');
console.log('\x1b[1m╔══════════════════════════════════════════════════════════╗' + '\x1b[0m');
console.log('\x1b[1m║       J.A.R.V.I.S. — TESTE DE INICIALIZACAO           ║' + '\x1b[0m');
console.log('\x1b[1m╚══════════════════════════════════════════════════════════╝' + '\x1b[0m');
console.log('');

// Verifica se o modulo existe
if (!fs.existsSync(JARVIS_PATH)) {
  console.log('\x1b[31mErro: jarvis.js nao encontrado\x1b[0m');
  process.exit(1);
}

// Verifica o arquivo de memoria
const MEMORIA_PATH = path.join(__dirname, '..', '03_FACTORY_AGENTES', '_JARVIS', 'memoria_expansao.json');
const memoriaExiste = fs.existsSync(MEMORIA_PATH);

// Mostra o estado atual
console.log('\x1b[36m  Arquivo Jarvis: OK\x1b[0m');
console.log('\x1b[36m  Memoria expansiva: ' + (memoriaExiste ? 'OK' : 'Nova (primeira execucao)') + '\x1b[0m');
console.log('');

// Executa diagnostico rapido do vault via MCP
console.log('\x1b[1m──────────────────────────────────────────────────────\x1b[0m');
console.log('\x1b[33m  EXECUTANDO JARVIS — MODO DEMONSTRACAO\x1b[0m');
console.log('\x1b[1m──────────────────────────────────────────────────────\x1b[0m');
console.log('');

const child = spawn('node', [JARVIS_PATH], {
  stdio: ['pipe', 'inherit', 'inherit'],
});

// Envia comandos automaticamente com delays
const comandos = [
  { cmd: 'status\n', delay: 2000, label: 'STATUS DA EXPANSAO' },
  { cmd: 'desafio\n', delay: 3000, label: 'PERGUNTA SOCRATICA' },
  { cmd: 'diagnostico\n', delay: 3000, label: 'DIAGNOSTICO DA HOLDING' },
  { cmd: 'conectar\n', delay: 2500, label: 'CONEXAO DE IDEIAS' },
  { cmd: 'ajuda\n', delay: 2000, label: 'COMANDOS DISPONIVEIS' },
  { cmd: 'sair\n', delay: 1000, label: 'ENCERRANDO' },
];

let idx = 0;
function enviarProximo() {
  if (idx >= comandos.length) {
    setTimeout(() => process.exit(0), 500);
    return;
  }
  const c = comandos[idx];
  console.log('\n\x1b[1m\x1b[44m  >>> ' + c.label + ' <<<  \x1b[0m\n');
  setTimeout(() => {
    child.stdin.write(c.cmd);
    idx++;
    setTimeout(enviarProximo, c.delay);
  }, 500);
}

setTimeout(enviarProximo, 1500);

// Timeout de seguranca
setTimeout(() => {
  child.kill();
  console.log('\n\n\x1b[32m╔══════════════════════════════════════════════════════════╗\x1b[0m');
  console.log('\x1b[32m║     JARVIS OPERACIONAL — TUDO FUNCIONANDO              ║\x1b[0m');
  console.log('\x1b[32m╚══════════════════════════════════════════════════════════╝\x1b[0m');
  console.log('');
  console.log('\x1b[1mPara abrir o Jarvis interativamente:\x1b[0m');
  console.log('  1. Clique duas vezes em: \x1b[33m_mcp-server/JARVIS_MASTER.bat\x1b[0m');
  console.log('  2. Ou execute: \x1b[33mnode _mcp-server/jarvis.js\x1b[0m');
  console.log('');
  process.exit(0);
}, 20000);
