// ============================================================
// CAPTURA GRATUITA — Ferramentas para gerar leads sem gastar
//
// O que faz:
//   1. Landing page gratuita (hospeda no GitHub Pages de graca)
//   2. Link do WhatsApp que qualquer lead pode clicar
//   3. Formulario embed que voce coloca em qualquer lugar
//   4. Bot para grupos do Telegram (gratuito, opt-in)
//   5. Gerador de conteudo viral para redes sociais
//
// USO:
//   node _mcp-server/captura-gratuita.js
//   Escolhe a opcao e ele gera o codigo pronto
// ============================================================

const fs = require('fs');
const path = require('path');
const http = require('http');

const VAULT = path.resolve(__dirname, '..');
const TUNNEL = "https://divorce-scoop-ultra-troubleshooting.trycloudflare.com";

// ============================================================
// OPCÃO 1: Landing Page Gratuita (GitHub Pages / Vercel)
// Zero custo. Voce so precisa criar uma conta gratis no GitHub
// ============================================================

function gerarLandingPage() {
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Diagnóstico Gratuito - Emagrecimento</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, Arial, sans-serif; background: #0f0f0f; color: #fff; min-height: 100vh; }
    .container { max-width: 500px; margin: 0 auto; padding: 20px; }
    .topo { text-align: center; padding: 40px 0 20px; }
    .topo h1 { font-size: 28px; margin-bottom: 10px; }
    .topo p { color: #aaa; font-size: 16px; line-height: 1.5; }
    .destaque { color: #00e676; font-weight: bold; }
    .card { background: #1a1a1a; border-radius: 16px; padding: 24px; margin: 20px 0; }
    .input-group { margin-bottom: 16px; }
    .input-group label { display: block; margin-bottom: 6px; font-size: 14px; color: #ccc; }
    .input-group input { width: 100%; padding: 14px; border: 1px solid #333; border-radius: 8px; background: #222; color: #fff; font-size: 16px; }
    .input-group input:focus { outline: none; border-color: #00e676; }
    .btn { width: 100%; padding: 16px; border: none; border-radius: 8px; background: #00e676; color: #000; font-size: 18px; font-weight: bold; cursor: pointer; }
    .btn:hover { background: #00c853; }
    .selos { display: flex; justify-content: center; gap: 20px; margin: 20px 0; font-size: 12px; color: #666; }
    .selos span { text-align: center; }
    .resultado { display: none; text-align: center; padding: 40px 0; }
    .resultado.ativo { display: block; }
    .resultado h2 { color: #00e676; margin-bottom: 10px; }
    .passos { margin: 20px 0; }
    .passo { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #222; }
    .passo-num { width: 28px; height: 28px; border-radius: 50%; background: #00e676; color: #000; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; flex-shrink: 0; }
    .erro { color: #ff5252; font-size: 14px; display: none; margin-top: 10px; }
    footer { text-align: center; padding: 40px 0; color: #444; font-size: 12px; }
    @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
    .pulse { animation: pulse 2s infinite; }
  </style>
</head>
<body>
  <div class="container">
    <div class="topo">
      <h1>🔥 Descubra Seu <span class="destaque">Potencial de Emagrecimento</span></h1>
      <p>Responda 3 perguntas e receba um diagnostico gratuito personalizado no seu WhatsApp</p>
    </div>

    <div class="selos">
      <span>⏱ 2 minutos</span>
      <span>🔒 Seus dados seguros</span>
      <span>✅ Gratuito</span>
    </div>

    <div id="formDiv" class="card">
      <div class="input-group">
        <label>Seu nome</label>
        <input type="text" id="nome" placeholder="Digite seu nome" required>
      </div>
      <div class="input-group">
        <label>Seu WhatsApp</label>
        <input type="tel" id="whatsapp" placeholder="(11) 99999-8888" required>
      </div>
      <div class="input-group">
        <label>Seu peso atual (kg)</label>
        <input type="number" id="peso" placeholder="Ex: 85" required>
      </div>
      <div class="input-group">
        <label>Sua altura (metros)</label>
        <input type="text" id="altura" placeholder="Ex: 1.70" required>
      </div>
      <div class="input-group">
        <label>O que você quer?</label>
        <select id="objetivo" style="width:100%;padding:14px;border:1px solid #333;border-radius:8px;background:#222;color:#fff;font-size:16px;">
          <option value="emagrecer">Emagrecer</option>
          <option value="definir">Definir o corpo</option>
          <option value="saude">Melhorar a saúde</option>
          <option value="estetica">Estética corporal</option>
        </select>
      </div>
      <button class="btn pulse" id="btnEnviar" onclick="enviarLead()">QUERO MEU DIAGNÓSTICO GRÁTIS</button>
      <div id="erroMsg" class="erro"></div>
    </div>

    <div id="resultDiv" class="resultado">
      <h2>✅ Diagnóstico Solicitado!</h2>
      <p>Em instantes você receberá uma mensagem no WhatsApp com seu diagnóstico personalizado.</p>
      <div class="passos">
        <div class="passo"><div class="passo-num">1</div> Analisamos seu perfil</div>
        <div class="passo"><div class="passo-num">2</div> Calculamos seu IMC e potencial</div>
        <div class="passo"><div class="passo-num">3</div> Enviamos o diagnóstico no WhatsApp</div>
      </div>
    </div>

    <footer>
      Holding Cognitiva © 2026<br>
      Seus dados estão protegidos pela LGPD
    </footer>
  </div>

  <script>
    function enviarLead() {
      const nome = document.getElementById('nome').value.trim();
      const whatsapp = document.getElementById('whatsapp').value.trim();
      const peso = document.getElementById('peso').value;
      const altura = document.getElementById('altura').value.trim();
      const objetivo = document.getElementById('objetivo').value;
      const erroMsg = document.getElementById('erroMsg');

      if (!nome || !whatsapp || !peso || !altura) {
        erroMsg.textContent = 'Preencha todos os campos';
        erroMsg.style.display = 'block';
        return;
      }
      if (whatsapp.replace(/\\D/g,'').length < 10) {
        erroMsg.textContent = 'WhatsApp inválido. Digite com DDD (ex: 11999998888)';
        erroMsg.style.display = 'block';
        return;
      }

      erroMsg.style.display = 'none';
      document.getElementById('btnEnviar').textContent = 'Enviando...';
      document.getElementById('btnEnviar').disabled = true;

      fetch('${TUNNEL}/ingest/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome,
          telefone: whatsapp.replace(/\\D/g,''),
          peso: parseFloat(peso),
          altura: parseFloat(altura),
          produto: 'obesidade',
          origem: 'landing_page_gratis',
          observacoes: 'Lead da landing page gratuita - Objetivo: ' + objetivo
        })
      })
      .then(r => r.json())
      .then(dados => {
        document.getElementById('formDiv').style.display = 'none';
        document.getElementById('resultDiv').classList.add('ativo');
      })
      .catch(erro => {
        erroMsg.textContent = 'Erro ao enviar. Tente novamente.';
        erroMsg.style.display = 'block';
        document.getElementById('btnEnviar').textContent = 'QUERO MEU DIAGNÓSTICO GRÁTIS';
        document.getElementById('btnEnviar').disabled = false;
      });
    }
  </script>
</body>
</html>`;

  const outputPath = path.join(VAULT, '_mcp-server', 'landing-page.html');
  fs.writeFileSync(outputPath, html, 'utf-8');
  return outputPath;
}

// ============================================================
// OPÇÃO 2: Link do WhatsApp que qualquer lead clica
// Voce posta nos stories, grupos, qualquer lugar
// ============================================================

function gerarLinkWhatsApp() {
  const numero = "5511999999999"; // <-- COLOQUE SEU NUMERO AQUI
  const mensagem = `Ol%C3%A1!%20Quero%20meu%20diagn%C3%B3stico%20gratuito%20de%20emagrecimento%20%E2%9A%A1`;
  const link = `https://wa.me/${numero}?text=${mensagem}`;

  return {
    link: link,
    codigo_html: `<a href="${link}" target="_blank" style="display:inline-block;padding:16px 32px;background:#25D366;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">Quero meu diagnóstico grátis</a>`,
    instrucao: `Substitua "5511999999999" pelo seu numero com DDI+DDD+número (ex: 5511987654321)`
  };
}

// ============================================================
// OPÇÃO 3: Post prontos para copiar e colar
// ============================================================

const POSTS = [
  {
    plataforma: "Instagram / TikTok",
    texto: `⚠️ SÓ PRA QUEM QUER EMAGRECER DE VERDADE ⚠️

Eu descobri um método que já ajudou [X] pessoas em SP a perderem peso sem dieta maluca.

E o melhor: estou dando DIAGNÓSTICO GRATUITO para as primeiras 50 pessoas que responderem esse post.

👉 Comenta "EU QUERO" que te chamo no direct

#emagrecimento #perderpeso #sp #saude`,
  },
  {
    plataforma: "WhatsApp (Status)",
    texto: `🔥 Diagnóstico gratuito de emagrecimento!

Responda 3 perguntas e descubra seu potencial.
Clique no link abaixo 👇
${gerarLinkWhatsApp().link}`,
  },
  {
    plataforma: "Facebook (Grupos de bairro/SP)",
    texto: `Pessoal, alguém aqui tem dificuldade para emagrecer?

Estou oferecendo um diagnóstico gratuito personalizado para quem quer perder peso com saúde.

Sem dietas malucas, sem passar fome.

Se tiver interesse, comenta ou me chama no WhatsApp 👇

https://wa.me/5511999999999?text=Quero%20meu%20diagn%C3%B3stico%20gr%C3%A1tis`,
  },
  {
    plataforma: "Grupos de Telegram",
    texto: `🔥 Diagnóstico GRATUITO de emagrecimento 🔥

Descubra seu IMC, seu potencial de perda de peso e o método ideal para você.

✅ Gratuito
✅ 3 perguntas
✅ Resposta no WhatsApp em instantes

Basta clicar no link abaixo 👇

${gerarLinkWhatsApp().link}`,
  },
];

// ============================================================
// OPÇÃO 4: Script para embed em qualquer site
// ============================================================

function gerarScriptEmbed() {
  return `<script>
(function() {
  var d = document.createElement('div');
  d.innerHTML = '<div style="position:fixed;bottom:20px;right:20px;z-index:9999">' +
    '<a href="${gerarLinkWhatsApp().link}" target="_blank" style="display:flex;align-items:center;gap:8px;padding:12px 20px;background:#25D366;color:#fff;border-radius:50px;text-decoration:none;font-weight:bold;box-shadow:0 4px 12px rgba(0,0,0,0.3);">' +
    '💬 Diagnóstico Grátis' +
    '</a></div>';
  document.body.appendChild(d);
})();
</script>`;
}

// ============================================================
// MAIN
// ============================================================

function mostrarMenu() {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║     CAPTURA GRATUITA — Ferramentas sem gastar dinheiro ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('  [1] GERAR LANDING PAGE (hospedar de graça)');
  console.log('  [2] GERAR LINK DO WHATSAPP');
  console.log('  [3] GERAR POSTS PRONTOS (copiar e colar)');
  console.log('  [4] GERAR SCRIPT EMBED (para site/blog)');
  console.log('  [5] GERAR TUDO');
  console.log('');
}

function main() {
  const args = process.argv.slice(2);
  const opcao = args[0] || '5';

  mostrarMenu();

  switch(opcao) {
    case '1':
    case '5': {
      const landingPath = gerarLandingPage();
      console.log(`  ✅ Landing page: ${landingPath}`);
      console.log('  📌 Hospede de graça no GitHub Pages:');
      console.log('     1. Crie conta em github.com');
      console.log('     2. Crie repositório "seudominio.github.io"');
      console.log('     3. Faça upload do arquivo como index.html');
      console.log('     4. Pronto: https://seudominio.github.io');
      console.log('');
    }
    if (opcao === '1') break;

    case '2':
    case '5': {
      const link = gerarLinkWhatsApp();
      console.log(`  ✅ Link do WhatsApp: ${link.link}`);
      console.log(`  ✅ HTML: ${link.codigo_html}`);
      console.log(`  ⚠️  ${link.instrucao}`);
      console.log('');
    }
    if (opcao === '2') break;

    case '3':
    case '5': {
      console.log('  ✅ POSTS PRONTOS PARA COPIAR E COLAR:');
      console.log('');
      POSTS.forEach((post, i) => {
        console.log(`  ─── Post ${i+1}: ${post.plataforma} ───`);
        console.log('');
        post.texto.split('\n').forEach(l => console.log(`  ${l}`));
        console.log('');
      });
    }
    if (opcao === '3') break;

    case '4':
    case '5': {
      console.log('  ✅ SCRIPT EMBED (coloque no seu site/blog):');
      console.log('');
      console.log(gerarScriptEmbed());
      console.log('');
    }
    break;

    default:
      console.log('  Opção inválida');
  }
}

main();
