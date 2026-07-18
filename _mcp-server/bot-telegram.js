// ============================================================
// BOT TELEGRAM — Captura automatica de leads
//
// COMO AS PESSOAS ENCONTRAM O BOT:
//   - Pesquisam "emagrecimento" no Telegram
//   - Encontram seu bot no search
//   - Interagem voluntariamente → viram lead
//
// TOTALMENTE LEGAL: lead OPTA ao enviar mensagem
//
// UNICA COISA QUE VOCE PRECISA FAZER:
//   1. Abrir o Telegram
//   2. Pesquisar @BotFather
//   3. Digitar: /newbot
//   4. Escolher um nome (ex: Diagnóstico Fit Bot)
//   5. Copiar o TOKEN que ele enviar
//   6. Colar no arquivo token.txt que vou criar
//   7. Pronto — bot fica online 24h capturando leads
//
// INICIAR: node _mcp-server/bot-telegram.js
// ============================================================

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const VAULT = path.resolve(__dirname, '..');
const TOKEN_FILE = path.join(__dirname, 'token.txt');
const TUNNEL = "https://divorce-scoop-ultra-troubleshooting.trycloudflare.com";
const API_BASE = `http://localhost:3000`;

function log(msg) {
  const t = new Date().toLocaleTimeString('pt-BR');
  console.log(`  🤖 [${t}] ${msg}`);
}

// ============================================================
// LER TOKEN
// ============================================================
function lerToken() {
  if (fs.existsSync(TOKEN_FILE)) {
    return fs.readFileSync(TOKEN_FILE, 'utf-8').trim();
  }
  return null;
}

// ============================================================
// API DO TELEGRAM
// ============================================================
function telegramApi(method, body) {
  const token = lerToken();
  if (!token) return Promise.reject(new Error('SEM TOKEN'));

  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const options = {
      hostname: 'api.telegram.org',
      path: `/bot${token}/${method}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    };

    const req = https.request(options, (res) => {
      let response = '';
      res.on('data', chunk => response += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(response)); }
        catch (e) { reject(e); }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// ============================================================
// INGERIR LEAD NA HOLDING
// ============================================================
function ingerirLead(dados) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(dados);
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/ingest/lead',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    };

    const req = http.request(options, (res) => {
      let response = '';
      res.on('data', chunk => response += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(response)); }
        catch (e) { resolve({ status: 'erro' }); }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// ============================================================
// PROCESSAR MENSAGENS
// ============================================================
const usuarios = {}; // { chatId: { step, nome, whatsapp, peso, altura, objetivo } }

function processarMensagem(chatId, text, firstName) {
  if (!usuarios[chatId]) {
    usuarios[chatId] = { step: 0, nome: '', whatsapp: '', peso: 0, altura: 0, objetivo: '' };
  }

  const user = usuarios[chatId];

  if (text === '/start') {
    user.step = 0;
    return {
      text: `🔥 *Olá, ${firstName || 'tudo bem'}!* 🔥

Eu sou o assistente virtual de diagnóstico gratuito.

Vou te fazer *3 perguntas rápidas* e enviar um diagnóstico personalizado no seu WhatsApp.

*100% gratuito e sem compromisso.*

Vamos começar? 👇

*Qual seu nome?*`,
      keyboard: false,
    };
  }

  switch (user.step) {
    case 0: // Nome
      user.nome = text;
      user.step = 1;
      return {
        text: `Ótimo, *${user.nome}*! Agora me diz:`,
        keyboard: false,
      };

    case 1: // Pergunta o peso
      user.step = 2;
      return {
        text: `📱 *Qual seu WhatsApp com DDD?*

Exemplo: 11987654321

(Seus dados são sigilosos - LGPD)`,
        keyboard: false,
      };

    case 2: // WhatsApp
      const tel = text.replace(/\D/g, '');
      if (tel.length < 10 || tel.length > 11) {
        return { text: `❌ WhatsApp inválido. Digite apenas números com DDD (ex: 11987654321)`, keyboard: false };
      }
      user.whatsapp = tel;
      user.step = 3;
      return {
        text: `⚖️ *Qual seu peso atual?*

Exemplo: 85 (quilos)`,
        keyboard: false,
      };

    case 3: // Peso
      const peso = parseFloat(text.replace(',', '.'));
      if (isNaN(peso) || peso < 30 || peso > 300) {
        return { text: `❌ Peso inválido. Digite um valor entre 30kg e 300kg.`, keyboard: false };
      }
      user.peso = peso;
      user.step = 4;
      return {
        text: `📏 *Qual sua altura?*

Exemplo: 1.70 (metros)`,
        keyboard: false,
      };

    case 4: // Altura
      const altura = parseFloat(text.replace(',', '.'));
      if (isNaN(altura) || altura < 1 || altura > 2.5) {
        return { text: `❌ Altura inválida. Digite um valor entre 1.0 e 2.5 metros.`, keyboard: false };
      }
      user.altura = altura;
      user.step = 5;
      return {
        text: `🎯 *Qual seu principal objetivo?*

1️⃣ Emagrecer
2️⃣ Definir o corpo
3️⃣ Melhorar a saúde
4️⃣ Estética corporal

Digite o *número* da sua opção:`,
        keyboard: false,
      };

    case 5: { // Objetivo
      const objetivos = { '1': 'emagrecer', '2': 'definir', '3': 'saude', '4': 'estetica' };
      user.objetivo = objetivos[text] || 'emagrecer';

      // Calcular IMC
      const imc = (user.peso / (user.altura * user.altura)).toFixed(1);
      let classificacao = '';
      if (imc < 18.5) classificacao = 'Abaixo do peso';
      else if (imc < 25) classificacao = 'Peso normal';
      else if (imc < 30) classificacao = 'Sobrepeso';
      else if (imc < 35) classificacao = 'Obesidade grau I';
      else if (imc < 40) classificacao = 'Obesidade grau II';
      else classificacao = 'Obesidade grau III';

      // Enviar lead para holding
      ingerirLead({
        nome: user.nome,
        telefone: user.whatsapp,
        peso: user.peso,
        altura: user.altura,
        produto: 'obesidade',
        origem: 'telegram_bot',
        observacoes: `Bot Telegram - Objetivo: ${user.objetivo} - IMC: ${imc} - ${classificacao}`,
        cidade: 'Sao Paulo',
        estado: 'SP',
      }).then(r => {
        log(`Lead capturado: ${user.nome} (${user.whatsapp}) - IMC: ${imc}`);
      }).catch(e => {
        log(`Erro ao capturar lead: ${e.message}`);
      });

      // Limpar usuario
      delete usuarios[chatId];

      return {
        text: `✅ *Diagnóstico concluído, ${user.nome}!* ✅

📊 *Seu resultado:*
• Peso: ${user.peso}kg
• Altura: ${user.altura}m
• IMC: *${imc}* — ${classificacao}
• Objetivo: ${user.objetivo}

⏳ *Em instantes você receberá* uma mensagem no WhatsApp com seu diagnóstico completo e personalizado!

Fique de olho no seu WhatsApp 📱

Posso ajudar mais alguém? Compartilhe este link: ${TUNNEL}/landing`,
        keyboard: false,
      };
    }

    default:
      user.step = 0;
      return { text: `Vamos começar de novo! Qual seu nome?`, keyboard: false };
  }
}

// ============================================================
// ENVIAR MENSAGEM
// ============================================================
async function enviarMensagem(chatId, resposta) {
  await telegramApi('sendMessage', {
    chat_id: chatId,
    text: resposta.text,
    parse_mode: 'Markdown',
    disable_web_page_preview: true,
  });
}

// ============================================================
// POLLING — Verificar novas mensagens
// ============================================================
let lastUpdateId = 0;

async function polling() {
  try {
    const result = await telegramApi('getUpdates', {
      offset: lastUpdateId + 1,
      timeout: 30,
      allowed_updates: ['message'],
    });

    if (result.ok && result.result) {
      for (const update of result.result) {
        lastUpdateId = update.update_id;

        if (update.message && update.message.text) {
          const chatId = update.message.chat.id;
          const text = update.message.text;
          const firstName = update.message.from?.first_name || '';

          log(`Mensagem de ${firstName} (${chatId}): ${text.slice(0, 40)}`);
          const resposta = processarMensagem(chatId, text, firstName);
          await enviarMensagem(chatId, resposta);
        }
      }
    }
  } catch (err) {
    if (err.message !== 'SEM TOKEN') {
      // Ignora erros de timeout/keepalive
    }
  }
}

// ============================================================
// SETAR COMANDOS DO BOT
// ============================================================
async function setCommands() {
  try {
    await telegramApi('setMyCommands', {
      commands: [
        { command: 'start', description: 'Iniciar diagnóstico gratuito' },
      ],
    });
    log('Comandos do bot configurados');
  } catch (e) { /* ignora */ }
}

// ============================================================
// ATUALIZAR NUMERO NO BOT
// ============================================================
function setBotDescription() {
  // Tenta atualizar a descricao do bot (aparece na busca do Telegram)
  telegramApi('setMyDescription', {
    description: `🔥 Diagnóstico gratuito de emagrecimento! Descubra seu IMC, seu peso ideal e receba um plano personalizado no seu WhatsApp. Grátis. Rápido. Seguro.`,
  }).catch(() => {});
  telegramApi('setMyShortDescription', {
    short_description: `🔥 Diagnóstico grátis de emagrecimento via WhatsApp`,
  }).catch(() => {});
}

// ============================================================
// LOOP PRINCIPAL — Roda para sempre
// ============================================================
let botAtivo = false;

async function main() {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║     BOT TELEGRAM — Captura Automatica de Leads        ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('');

  const token = lerToken();

  if (token) {
    botAtivo = true;
    log('Token encontrado! Iniciando bot...');

    try {
      const info = await telegramApi('getMe', {});
      if (info.ok) {
        log(`✅ Bot @${info.result.username} online!`);
        log(`🌐 https://t.me/${info.result.username}`);

        setCommands();
        setBotDescription();

        // Loop de polling
        setInterval(polling, 2000);
        polling();
      } else {
        log('❌ Token invalido. Delete token.txt e cole o token correto.');
        botAtivo = false;
      }
    } catch (e) {
      log(`❌ Erro ao conectar: ${e.message}`);
      botAtivo = false;
    }
  } else {
    log('❌ Nenhum token encontrado.');
    botAtivo = false;
  }

  if (!botAtivo) {
    console.log('');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('');
    console.log('  UNICA COISA QUE VOCE PRECISA FAZER:');
    console.log('');
    console.log('  1. Abra o Telegram');
    console.log('  2. Pesquise por @BotFather');
    console.log('  3. Digite: /newbot');
    console.log('  4. Escolha um nome (ex: Diagnóstico Fit Bot)');
    console.log('  5. Escolha um username (ex: diagnostico_fit_bot)');
    console.log('  6. Copie o TOKEN que ele enviar');
    console.log('  7. Cole no arquivo: _mcp-server/token.txt');
    console.log('  8. Execute este script de novo');
    console.log('');
    console.log('  ⚠️  Leva 30 SEGUNDOS.');
    console.log('');
    console.log('  Depois de configurado, o bot fica ONLINE 24h');
    console.log('  capturando leads automaticamente sem voce fazer nada.');
    console.log('');
  }
}

main().catch(console.error);
