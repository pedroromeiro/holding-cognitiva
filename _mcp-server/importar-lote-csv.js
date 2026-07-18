// ============================================================
// IMPORTADOR DE LEADS EM LOTE
// Le um arquivo CSV e envia para a holding
//
// Formato CSV esperado:
// nome,telefone,email,cidade,produto,origem,peso,altura,idade,observacoes
//
// USO: node _mcp-server/importar-lote-csv.js <caminho_do_csv>
// ============================================================
//
// Exemplo de CSV:
// nome,telefone,email,cidade,produto,origem,peso,altura,idade,observacoes
// Maria Souza,11987654321,maria@email.com,Sao Paulo,obesidade,meta_ads,92,1.65,32,Ja tentou dieta
// Joao Pedro,11911223344,joao@hotmail.com,Guarulhos,obesidade,indicacao,105,1.78,45,Bariátrica
//

const fs = require('fs');
const path = require('path');
const http = require('http');

const SERVER_URL = 'http://localhost:3000';

function parseCSV(texto) {
    const lines = texto.trim().split('\n').filter(l => l.trim());
    if (lines.length < 2) {
        console.log('CSV precisa de cabecalho + pelo menos 1 linha');
        return [];
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const leads = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        if (values.length < 2) continue;

        const lead = {};
        for (let j = 0; j < headers.length; j++) {
            if (j < values.length) {
                lead[headers[j]] = values[j];
            }
        }

        // Mapeia para o formato da holding
        leads.push({
            nome: lead.nome || lead.name || '',
            telefone: lead.telefone || lead.phone || lead.whatsapp || '',
            email: lead.email || '',
            cidade: lead.cidade || 'Sao Paulo',
            estado: lead.estado || 'SP',
            produto: lead.produto || lead.produto_interesse || 'obesidade',
            origem: lead.origem || lead.source || 'importacao_csv',
            peso: parseFloat(lead.peso) || null,
            altura: parseFloat(lead.altura) || null,
            idade: parseInt(lead.idade) || null,
            observacoes: lead.observacoes || lead.obs || '',
        });
    }

    return leads;
}

async function importar(arquivoCSV) {
    console.log('');
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║     IMPORTADOR DE LEADS — Holding Cognitiva           ║');
    console.log('╚══════════════════════════════════════════════════════════╝');
    console.log('');

    if (!fs.existsSync(arquivoCSV)) {
        console.log(`❌ Arquivo nao encontrado: ${arquivoCSV}`);
        process.exit(1);
    }

    const conteudo = fs.readFileSync(arquivoCSV, 'utf-8');
    const leads = parseCSV(conteudo);

    console.log(`📄 Arquivo: ${arquivoCSV}`);
    console.log(`📊 Leads encontrados: ${leads.length}`);
    console.log('');

    if (leads.length === 0) {
        console.log('Nenhum lead para importar. Verifique o formato do CSV.');
        process.exit(1);
    }

    console.log('Leads que serao importados:');
    console.log('──────────────────────────────────────────────────────');
    leads.forEach((l, i) => {
        console.log(`  ${i+1}. ${l.nome} | ${l.telefone} | ${l.cidade} | ${l.produto} | ${l.peso ? l.peso+'kg' : 'N/A'}`);
    });
    console.log('──────────────────────────────────────────────────────');
    console.log('');

    // Enviar para a holding
    const data = JSON.stringify({ leads });
    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/ingest/lote',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data),
        },
    };

    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let responseData = '';
            res.on('data', chunk => responseData += chunk);
            res.on('end', () => {
                try {
                    const result = JSON.parse(responseData);
                    console.log(`✅ ${result.sucesso} leads importados com sucesso!`);
                    if (result.erros > 0) console.log(`⚠️  ${result.erros} leads com erro`);
                    console.log('');
                    console.log('📁 Leads salvos em: 05_DATALAKE/Clientes/Captacao/');
                    console.log('🎫 Tickets criados em: 03_FACTORY_AGENTES/_Tickets/');
                    console.log('');
                    console.log('🤖 SDR (IA) vai qualificar cada lead automaticamente.');
                    resolve(result);
                } catch (e) {
                    console.log(`❌ Erro ao processar resposta: ${e.message}`);
                    reject(e);
                }
            });
        });

        req.on('error', (e) => {
            console.log(`❌ Erro de conexao: ${e.message}`);
            console.log('   Certifique-se de que o servidor esta rodando em localhost:3000');
            reject(e);
        });

        req.write(data);
        req.end();
    });
}

// Main
const args = process.argv.slice(2);
if (args.length === 0) {
    console.log('');
    console.log('Uso: node _mcp-server/importar-lote-csv.js <caminho_do_csv>');
    console.log('');
    console.log('Exemplo:');
    console.log('  node _mcp-server/importar-lote-csv.js C:\\leads.csv');
    console.log('');
    console.log('Formato CSV:');
    console.log('  nome,telefone,email,cidade,produto,origem,peso,altura,idade,observacoes');
    console.log('');
    process.exit(0);
}

importar(path.resolve(args[0])).catch(() => {});
