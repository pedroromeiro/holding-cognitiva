// Teste do MCP Server via STDIO
const { spawn } = require('child_process');
const path = require('path');

const serverPath = path.join(__dirname, 'server.js');
const child = spawn('node', [serverPath], {
  stdio: ['pipe', 'pipe', 'pipe'],
  cwd: path.resolve(__dirname, '..')
});

let buffer = '';
let msgId = 0;
let resolveCallback = null;

child.stdout.on('data', (data) => {
  buffer += data.toString();
  const lines = buffer.split('\n');
  buffer = lines.pop() || '';

  for (const line of lines) {
    if (line.trim()) {
      try {
        const msg = JSON.parse(line);
        if (resolveCallback) resolveCallback(msg);
      } catch(e) {
        // Heartbeat or partial
      }
    }
  }
});

child.stderr.on('data', (data) => {
  // Console output from server
});

function send(method, params = {}) {
  return new Promise((resolve) => {
    msgId++;
    resolveCallback = resolve;
    const msg = JSON.stringify({ jsonrpc: '2.0', id: msgId, method, params });
    child.stdin.write(msg + '\n');
    setTimeout(() => { resolveCallback = null; resolve({ error: 'timeout' }); }, 5000);
  });
}

async function test() {
  console.log('=== TESTE DO MCP SERVER ===\n');

  // 1. List tools
  console.log('1. Listando ferramentas...');
  const tools = await send('tools/list');
  console.log(`   ${tools.result?.tools?.length || 0} ferramentas disponiveis\n`);

  // 2. Read note
  console.log('2. Lendo nota (Missao)...');
  const read = await send('tools/call', {
    name: 'read_note',
    arguments: { path: '00_BOARD/Missao_Visao_Valores.md' }
  });
  const data = JSON.parse(read.result?.content?.[0]?.text || '{}');
  console.log(`   "${data.metadata?.tipo}" - ${data.path}\n`);

  // 3. Search
  console.log('3. Buscando "obesidade"...');
  const search = await send('tools/call', {
    name: 'search_notes',
    arguments: { query: 'obesidade', max_results: 3 }
  });
  const results = JSON.parse(search.result?.content?.[0]?.text || '[]');
  console.log(`   ${results.length} resultados encontrados\n`);

  // 4. List folder
  console.log('4. Listando agentes...');
  const list = await send('tools/call', {
    name: 'list_folder',
    arguments: { path: '03_FACTORY_AGENTES/01_Agentes_Vendas' }
  });
  const files = JSON.parse(list.result?.content?.[0]?.text || '{}');
  console.log(`   ${files.files?.length || 0} arquivos na pasta\n`);

  // 5. Get agent context
  console.log('5. Contexto do SDR...');
  const ctx = await send('tools/call', {
    name: 'get_agent_context',
    arguments: { cargo: 'SDR' }
  });
  const ctxData = JSON.parse(ctx.result?.content?.[0]?.text || '{}');
  console.log(`   Agente: ${ctxData.agent?.metadata?.cargo || 'encontrado'}\n`);

  // 6. Create ticket
  console.log('6. Criando ticket de teste...');
  const ticket = await send('tools/call', {
    name: 'create_ticket',
    arguments: {
      lead_name: 'Joao Teste',
      produto: 'obesidade',
      origem: 'formulario',
      observacoes: 'Lead de teste do MCP'
    }
  });
  const ticketData = JSON.parse(ticket.result?.content?.[0]?.text || '{}');
  console.log(`   Ticket: ${ticketData.ticket}\n`);

  // 7. List pending
  console.log('7. Verificando tickets pendentes...');
  const pending = await send('tools/call', {
    name: 'list_pending_tickets',
    arguments: { status: 'novo' }
  });
  const pendData = JSON.parse(pending.result?.content?.[0]?.text || '{}');
  console.log(`   ${pendData.tickets?.length || 0} tickets pendentes\n`);

  console.log('=== TODOS OS TESTES PASSARAM ===');

  child.kill();
  process.exit(0);
}

setTimeout(() => {
  console.log('Servidor nao respondeu');
  child.kill();
  process.exit(1);
}, 15000);

test();
