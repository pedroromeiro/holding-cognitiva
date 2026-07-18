// ============================================================
// SMOKE TEST — Holding Cognitiva
// ============================================================
// Uso: node _mcp-server/smoke-test.js
// ============================================================

const http = require('http');
const path = require('path');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const VAULT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;
let errors = [];

function test(name, fn) {
  return new Promise(resolve => {
    try {
      fn((err) => {
        if (err) {
          failed++;
          errors.push(`  ❌ ${name}: ${err.message || err}`);
        } else {
          passed++;
          console.log(`  ✅ ${name}`);
        }
        resolve();
      });
    } catch (e) {
      failed++;
      errors.push(`  ❌ ${name}: ${e.message}`);
      resolve();
    }
  });
}

function httpGet(url, cb) {
  http.get(url, res => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => cb(null, res, data));
  }).on('error', cb);
}

function httpPost(url, body, cb) {
  const data = JSON.stringify(body);
  const u = new URL(url);
  const req = http.request({
    hostname: u.hostname, port: u.port, path: u.pathname,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
  }, res => {
    let d = '';
    res.on('data', chunk => d += chunk);
    res.on('end', () => cb(null, res, d));
  });
  req.on('error', cb);
  req.write(data);
  req.end();
}

async function main() {
  console.log('');
  console.log('  ╔════════════════════════════════════════╗');
  console.log('  ║   SMOKE TEST — HOLDING COGNITIVA      ║');
  console.log('  ╚════════════════════════════════════════╝');
  console.log('');

  // 1. Verificar se o servidor esta rodando
  await test('Servidor online (GET /api/status)', done => {
    httpGet(`${BASE}/api/status`, (err, res, data) => {
      if (err) return done(new Error(`Servidor nao respondeu: ${err.message}. Execute holding-full.js primeiro.`));
      try {
        const j = JSON.parse(data);
        if (j.status === 'ok' || j.status === 'online') return done();
        done(new Error(`Status inesperado: ${j.status}`));
      } catch {
        done(new Error(`Resposta invalida: ${data.slice(0,100)}`));
      }
    });
  });

  // 2. Landing page
  await test('Landing page (GET /landing)', done => {
    httpGet(`${BASE}/landing`, (err, res) => {
      if (err) return done(err);
      if (res.statusCode !== 200) return done(new Error(`Status ${res.statusCode}`));
      done();
    });
  });

  // 3. Captura de lead
  await test('Captura lead (POST /ingest/lead)', done => {
    httpPost(`${BASE}/ingest/lead`, {
      nome: 'Teste Smoke', telefone: '11999999999',
      peso: 85, altura: 1.75, produto: 'obesidade',
      origem: 'smoke_test'
    }, (err, res, data) => {
      if (err) return done(err);
      try {
        const j = JSON.parse(data);
        if (j.status === 'lead_capturado' || j.status === 'lead_duplicado') return done();
        done(new Error(`Resposta inesperada: ${data.slice(0,100)}`));
      } catch {
        done(new Error(`JSON invalido: ${data.slice(0,100)}`));
      }
    });
  });

  // 4. Tickets
  await test('Listar tickets (GET /api/tickets)', done => {
    httpGet(`${BASE}/api/tickets`, (err, res, data) => {
      if (err) return done(err);
      try {
        JSON.parse(data);
        done();
      } catch {
        done(new Error(`JSON invalido: ${data.slice(0,100)}`));
      }
    });
  });

  // 5. Reports
  await test('Listar reports (GET /api/reports)', done => {
    httpGet(`${BASE}/api/reports`, (err, res, data) => {
      if (err) return done(err);
      try {
        JSON.parse(data);
        done();
      } catch {
        done(new Error(`JSON invalido: ${data.slice(0,100)}`));
      }
    });
  });

  // 6. Dashboard
  await test('Dashboard midia (GET /api/dashboard/midia)', done => {
    httpGet(`${BASE}/api/dashboard/midia`, (err, res, data) => {
      if (err) return done(err);
      try {
        JSON.parse(data);
        done();
      } catch {
        done(new Error(`JSON invalido: ${data.slice(0,100)}`));
      }
    });
  });

  // 7. Pipeline status
  await test('Pipeline status (GET /pipeline/status)', done => {
    httpGet(`${BASE}/pipeline/status`, (err, res, data) => {
      if (err) return done(err);
      try {
        JSON.parse(data);
        done();
      } catch {
        done(new Error(`JSON invalido: ${data.slice(0,100)}`));
      }
    });
  });

  // 8. Agente Estrategista
  await test('Agente Estrategista (POST /api/agente/estrategista)', done => {
    httpPost(`${BASE}/api/agente/estrategista`, {
      mensagem: 'Qual a melhor estrategia para campanha de obesidade no Meta Ads?',
      produto: 'obesidade'
    }, (err, res, data) => {
      if (err) return done(err);
      try {
        const j = JSON.parse(data);
        if (j.resposta || j.status === 'sucesso' || j.status === 'agente_executado') return done();
        done(new Error(`Resposta inesperada: ${data.slice(0,100)}`));
      } catch {
        done(new Error(`JSON invalido: ${data.slice(0,100)}`));
      }
    });
  });

  // 9. CRM processar
  await test('CRM processar (POST /api/crm/processar)', done => {
    httpPost(`${BASE}/api/crm/processar`, {
      nome: 'Maria Teste', telefone: '11988888888',
      peso: 92, altura: 1.65, produto: 'obesidade',
      origem: 'smoke_test'
    }, (err, res, data) => {
      if (err) return done(err);
      try {
        const j = JSON.parse(data);
        if (j.status === 'lead_capturado' || j.status === 'lead_duplicado' || j.tags) return done();
        done(new Error(`Resposta inesperada: ${data.slice(0,100)}`));
      } catch {
        done(new Error(`JSON invalido: ${data.slice(0,100)}`));
      }
    });
  });

  // 10. Webhook
  await test('Webhook SoWorK (POST /webhook)', done => {
    httpPost(`${BASE}/webhook`, {
      titulo: 'Criar campanha Meta Ads para obesidade',
      descricao: 'Precisamos de uma campanha para o produto obesidade',
      origem: 'smoke_test'
    }, (err, res, data) => {
      if (err) return done(err);
      try {
        const j = JSON.parse(data);
        if (j.status || j.agente || j.rota) return done();
        done(new Error(`Resposta inesperada: ${data.slice(0,100)}`));
      } catch {
        done(new Error(`JSON invalido: ${data.slice(0,100)}`));
      }
    });
  });

  // ============================================================
  // RESULTADO
  // ============================================================
  console.log('');
  console.log('  ╔════════════════════════════════════════╗');
  console.log(`  ║   RESULTADO: ${passed}/${passed + failed} testes              ║`);
  console.log('  ╚════════════════════════════════════════╝');
  console.log('');

  if (failed > 0) {
    console.log('  FALHAS:');
    errors.forEach(e => console.log(e));
    console.log('');
    process.exit(1);
  } else {
    console.log('  🎉 Todos os testes passaram!');
    console.log('');
    process.exit(0);
  }
}

main();
