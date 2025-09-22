export interface MCPClient {
  id: string;
  name: string;
  fileName: string;
  configGenerator: (serverKey: string, serverUrl: string, headers: Record<string, string>) => object;
  documentationUrl: string;
  description: string;
}

export const MCP_CLIENTS: MCPClient[] = [
  {
    id: 'cursor',
    name: 'Cursor',
    fileName: '.cursor/mcp.json',
    configGenerator: (serverKey, serverUrl, headers) => ({
      mcpServers: {
        [serverKey]: {
          url: serverUrl,
          ...(Object.keys(headers).length > 0 && { headers }),
        },
      },
    }),
    documentationUrl: 'https://docs.cursor.com/context/model-context-protocol',
    description: 'AI-powered code editor with MCP support',
  },
  {
    id: 'claude-desktop',
    name: 'Claude Desktop',
    fileName: 'claude_desktop_config.json',
    configGenerator: (serverKey, serverUrl, headers) => ({
      mcpServers: {
        [serverKey]: {
          url: serverUrl,
          ...(Object.keys(headers).length > 0 && { headers }),
        },
      },
    }),
    documentationUrl: 'https://modelcontextprotocol.io/quickstart/user',
    description: 'Anthropic\'s Claude Desktop application',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    fileName: '.vscode/mcp.json',
    configGenerator: (serverKey, serverUrl, headers) => ({
      mcp: {
        servers: {
          [serverKey]: {
            type: 'http',
            url: serverUrl,
            ...(Object.keys(headers).length > 0 && { headers }),
          },
        },
      },
    }),
    documentationUrl: 'https://code.visualstudio.com/docs/copilot/chat/mcp-servers',
    description: 'VS Code with GitHub Copilot MCP support',
  },
  // Future clients can be easily added here
  {
    id: 'continue',
    name: 'Continue',
    fileName: 'config.json',
    configGenerator: (serverKey, serverUrl, headers) => ({
      models: [],
      customCommands: [],
      mcpServers: {
        [serverKey]: {
          url: serverUrl,
          ...(Object.keys(headers).length > 0 && { headers }),
        },
      },
    }),
    documentationUrl: 'https://docs.continue.dev/context-providers/mcp',
    description: 'Continue.dev IDE with MCP support',
  },
  {
    id: 'aider',
    name: 'Aider',
    fileName: '.aider-chat.yaml',
    configGenerator: (serverKey, serverUrl, headers) => ({
      mcp_servers: {
        [serverKey]: {
          url: serverUrl,
          ...(Object.keys(headers).length > 0 && { headers }),
        },
      },
    }),
    documentationUrl: 'https://aider.chat/docs/mcp/',
    description: 'Aider AI coding assistant with MCP',
  },
  {
    id: 'open-webui',
    name: 'Open WebUI',
    fileName: 'open-webui.json',
    configGenerator: (serverKey, serverUrl, headers) => ({
      mcp_servers: {
        [serverKey]: {
          url: serverUrl,
          ...(Object.keys(headers).length > 0 && { headers }),
        },
      },
    }),
    documentationUrl: 'https://docs.openwebui.com/features/mcp/',
    description: 'Open WebUI with MCP server support',
  },
  {
    id: 'anything-llm',
    name: 'AnythingLLM',
    fileName: 'anythingllm.json',
    configGenerator: (serverKey, serverUrl, headers) => ({
      mcp: {
        servers: {
          [serverKey]: {
            url: serverUrl,
            ...(Object.keys(headers).length > 0 && { headers }),
          },
        },
      },
    }),
    documentationUrl: 'https://docs.useanything.com/features/mcp/',
    description: 'AnythingLLM with MCP integration',
  },
];

export function getMCPClientById(id: string): MCPClient | undefined {
  return MCP_CLIENTS.find(client => client.id === id);
}

export function generateAllConfigurations(
  serverKey: string, 
  serverUrl: string, 
  headers: Record<string, string>
): Record<string, object> {
  const configs: Record<string, object> = {};
  
  MCP_CLIENTS.forEach(client => {
    configs[client.id] = client.configGenerator(serverKey, serverUrl, headers);
  });
  
  return configs;
}
