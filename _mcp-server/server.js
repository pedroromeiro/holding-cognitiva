// ==================== MCP SERVER ====================
// Servidor MCP da Holding SHARK — infraestrutura modularizada
// Modulos: src/utils.js, src/errors.js, src/vault.js, src/tickets.js, src/reports.js, src/agents.js, src/tools/index.js, src/handlers.js

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} = require('@modelcontextprotocol/sdk/types.js');

const { getToolDefinitions } = require('./src/tools/index');
const { handleToolCall } = require('./src/handlers');
const { logError } = require('./src/errors');

// ==================== SERVER ====================

const server = new Server(
  { name: 'holding-shark-mcp', version: '2.0.0' },
  { capabilities: { tools: {} } }
);

// Listar tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: getToolDefinitions(),
}));

// Executar tool
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    const result = await handleToolCall(name, args || {});
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  } catch (error) {
    logError(`tool:${name}`, error);
    return { content: [{ type: 'text', text: JSON.stringify({ erro: error.message, tool: name }, null, 2) }], isError: true };
  }
});

// Iniciar
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Holding SHARK MCP Server v2.0.0 — modularizado e unificado');
}

main().catch((err) => {
  console.error('FATAL:', err);
  process.exit(1);
});
