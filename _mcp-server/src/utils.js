// ==================== UTILS ====================
// Funcoes utilitarias compartilhadas entre server.js e holding-full.js

const fs = require('fs');
const path = require('path');

const VAULT_ROOT = path.resolve(__dirname, '..', '..');

function hoje() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function agora() {
  const d = new Date();
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

function timestamp() {
  return new Date().toISOString();
}

function readFile(filePath) {
  const fullPath = path.isAbsolute(filePath) ? filePath : path.join(VAULT_ROOT, filePath);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath, 'utf-8');
}

function writeFile(filePath, content) {
  const fullPath = path.isAbsolute(filePath) ? filePath : path.join(VAULT_ROOT, filePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
  return fullPath;
}

function parseFrontmatter(content) {
  if (!content) return { data: {}, body: '' };
  const match = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: content };
  const data = {};
  for (const line of match[1].split('\n')) {
    const kv = line.match(/^(\w[\w_-]*):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].trim();
  }
  return { data, body: match[2] };
}

function validatePath(filePath) {
  const fullPath = path.isAbsolute(filePath) ? filePath : path.join(VAULT_ROOT, filePath);
  const resolved = path.resolve(fullPath);
  const vaultResolved = path.resolve(VAULT_ROOT);
  if (!resolved.startsWith(vaultResolved)) {
    throw new Error(`Path traversal detectado: ${filePath}`);
  }
  return resolved;
}

function listMarkdownFiles(dirPath) {
  const fullPath = path.isAbsolute(dirPath) ? dirPath : path.join(VAULT_ROOT, dirPath);
  if (!fs.existsSync(fullPath)) return [];
  return fs.readdirSync(fullPath).filter(f => f.endsWith('.md'));
}

function writeMarkdownFile(filePath, content) {
  return writeFile(filePath, content);
}

module.exports = {
  VAULT_ROOT,
  hoje,
  agora,
  timestamp,
  readFile,
  writeFile,
  parseFrontmatter,
  validatePath,
  listMarkdownFiles,
  writeMarkdownFile,
};
