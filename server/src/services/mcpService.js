import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { createRequire } from "node:module";

let mcpClient;
let mcpTools = [];

export async function connectMcp() {
  const require = createRequire(import.meta.url);
  const mcpServerPath = require.resolve("debridge-mcp");

  const transport = new StdioClientTransport({
    command: "node",
    args: [mcpServerPath],
  });

  mcpClient = new Client({ name: "demo-chat", version: "1.0.0" });
  await mcpClient.connect(transport);

  const { tools } = await mcpClient.listTools();
  mcpTools = tools.map((t) => ({
    name: t.name,
    description: t.description,
    input_schema: t.inputSchema,
  }));

  console.log(
    `MCP connected — ${mcpTools.length} tools: ${mcpTools.map((t) => t.name).join(", ")}`
  );
}

export function getMcpTools() {
  return mcpTools;
}

export async function callMcpTool(name, args) {
  const result = await mcpClient.callTool({ name, arguments: args });
  return result.content
    .map((c) => (c.type === "text" ? c.text : JSON.stringify(c)))
    .join("\n");
}
