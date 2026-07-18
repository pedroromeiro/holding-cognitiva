const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const python = "C:\\Users\\SHARK\\AppData\\Local\\Programs\\Python\\Python312\\python.exe";
const orq = "C:\\Users\\SHARK\\Documents\\Obsidian Vault\\_mcp-server\\crew_agents\\orchestrator.py";
const tempFile = "C:\\Users\\SHARK\\Documents\\Obsidian Vault\\_temp_input.json";
const resultFile = "C:\\Users\\SHARK\\Documents\\Obsidian Vault\\_crew_result.json";

fs.writeFileSync(tempFile, JSON.stringify({title:"teste lead", lead_name:"Maria"}), 'utf-8');
try { fs.unlinkSync(resultFile); } catch(e) {}

try {
    console.log("Executando Python...");
    const out = execSync('"' + python + '" "' + orq + '" sdr "' + tempFile + '"', {
        timeout: 120000,
        encoding: 'utf-8',
        cwd: "C:\\Users\\SHARK\\Documents\\Obsidian Vault",
    });
    console.log("OK. stdout length:", out.length);
    
    if (fs.existsSync(resultFile)) {
        const result = JSON.parse(fs.readFileSync(resultFile, 'utf-8'));
        console.log("RESULTADO:", JSON.stringify(result, null, 2));
    } else {
        console.log("SEM ARQUIVO DE RESULTADO");
        console.log("stdout fim:", out.slice(-300));
    }
} catch(err) {
    console.log("ERRO:", err.message);
    if (err.stderr) console.log("stderr:", err.stderr.slice(-300));
}

try { fs.unlinkSync(tempFile); } catch(e) {}
try { fs.unlinkSync(resultFile); } catch(e) {}
