export interface MCPClient {
  id: string;
  name: string;
  fileName: string;
  configGenerator: (serverKey: string, serverConfig: ServerConfig) => object;
  documentationUrl: string;
  description: string;
}

export interface ServerConfig {
  type: 'remote' | 'package' | 'local';
  url?: string;
  packageName?: string;
  packageArgs?: string;
  scriptPath?: string;
  commandArgs?: string;
  headers: Record<string, string>;
}

export const MCP_CLIENTS: MCPClient[] = [
  {
    id: 'cursor',
    name: 'Cursor',
    fileName: '.cursor/mcp.json',
    configGenerator: (serverKey, serverConfig) => ({
      mcpServers: {
        [serverKey]: serverConfig.type === 'remote' 
          ? {
              url: serverConfig.url,
              ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
            }
          : serverConfig.type === 'package'
          ? {
              command: 'npx',
              args: ['-y', serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            }
          : {
              command: 'node',
              args: [serverConfig.scriptPath, ...(serverConfig.commandArgs ? serverConfig.commandArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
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
    configGenerator: (serverKey, serverConfig) => ({
      mcpServers: {
        [serverKey]: serverConfig.type === 'remote' 
          ? {
              url: serverConfig.url,
              ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
            }
          : serverConfig.type === 'package'
          ? {
              command: 'npx',
              args: ['-y', serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            }
          : {
              command: 'node',
              args: [serverConfig.scriptPath, ...(serverConfig.commandArgs ? serverConfig.commandArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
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
    configGenerator: (serverKey, serverConfig) => ({
      mcp: {
        servers: {
          [serverKey]: serverConfig.type === 'remote' 
            ? {
                type: 'http',
                url: serverConfig.url,
                ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
              }
            : {
                command: 'npx',
                args: ['-y', serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
                ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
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
    configGenerator: (serverKey, serverConfig) => ({
      models: [],
      customCommands: [],
      mcpServers: {
        [serverKey]: serverConfig.type === 'remote' 
          ? {
              url: serverConfig.url,
              ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
            }
          : {
              command: 'npx',
              args: ['-y', serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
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
    configGenerator: (serverKey, serverConfig) => ({
      mcp_servers: {
        [serverKey]: serverConfig.type === 'remote' 
          ? {
              url: serverConfig.url,
              ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
            }
          : {
              command: 'npx',
              args: ['-y', serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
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
    configGenerator: (serverKey, serverConfig) => ({
      mcp_servers: {
        [serverKey]: serverConfig.type === 'remote' 
          ? {
              url: serverConfig.url,
              ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
            }
          : {
              command: 'npx',
              args: ['-y', serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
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
    configGenerator: (serverKey, serverConfig) => ({
      mcp: {
        servers: {
          [serverKey]: serverConfig.type === 'remote' 
            ? {
                url: serverConfig.url,
                ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
              }
            : {
                command: 'npx',
                args: ['-y', serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
                ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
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
  serverConfig: ServerConfig
): Record<string, object> {
  const configs: Record<string, object> = {};
  
  MCP_CLIENTS.forEach(client => {
    configs[client.id] = client.configGenerator(serverKey, serverConfig);
  });
  
  return configs;
}
