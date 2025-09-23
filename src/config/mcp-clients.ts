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
      experimental: {
        modelContextProtocolServers: [
          serverConfig.type === 'remote' 
            ? {
                transport: {
                  type: 'streamable-http',
                  url: serverConfig.url,
                  ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
                }
              }
            : serverConfig.type === 'package'
            ? {
                transport: {
                  type: 'stdio',
                  command: 'npx',
                  args: ['-y', serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
                  ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
                }
              }
            : {
                transport: {
                  type: 'stdio',
                  command: 'node',
                  args: [serverConfig.scriptPath, ...(serverConfig.commandArgs ? serverConfig.commandArgs.split(' ') : [])],
                  ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
                }
              }
        ]
      }
    }),
    documentationUrl: 'https://docs.continue.dev/context-providers/mcp',
    description: 'Continue.dev IDE with MCP support',
  },
  {
    id: 'anything-llm',
    name: 'AnythingLLM',
    fileName: 'anythingllm_mcp_servers.json',
    configGenerator: (serverKey, serverConfig) => ({
      mcpServers: {
        [serverKey]: serverConfig.type === 'remote' 
          ? {
              type: 'streamable',
              url: serverConfig.url,
              ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
            }
          : serverConfig.type === 'package'
          ? {
              command: 'npx',
              args: [serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            }
          : {
              command: 'node',
              args: [serverConfig.scriptPath, ...(serverConfig.commandArgs ? serverConfig.commandArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            },
      },
    }),
    documentationUrl: 'https://docs.useanything.com/features/mcp/',
    description: 'AnythingLLM with MCP integration',
  },
  {
    id: 'qodo-gen',
    name: 'Qodo Gen',
    fileName: 'qodo-gen-config.json',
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
              args: [serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            }
          : {
              command: 'node',
              args: [serverConfig.scriptPath, ...(serverConfig.commandArgs ? serverConfig.commandArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            },
      },
    }),
    documentationUrl: 'https://docs.qodo.ai/qodo-documentation/qodo-gen/tools-mcps/',
    description: 'Qodo Gen AI coding assistant with MCP support',
  },
  {
    id: 'kiro',
    name: 'Kiro',
    fileName: '.kiro/settings/mcp.json',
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
              args: [serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            }
          : {
              command: 'node',
              args: [serverConfig.scriptPath, ...(serverConfig.commandArgs ? serverConfig.commandArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            },
      },
    }),
    documentationUrl: 'https://docs.kiro.ai/features/mcp/',
    description: 'Kiro IDE with MCP server support',
  },
  {
    id: 'opencode',
    name: 'Opencode',
    fileName: 'opencode.json',
    configGenerator: (serverKey, serverConfig) => ({
      mcp: {
        [serverKey]: serverConfig.type === 'remote' 
          ? {
              type: 'remote',
              url: serverConfig.url,
              ...(Object.keys(serverConfig.headers).length > 0 && { headers: serverConfig.headers }),
            }
          : serverConfig.type === 'package'
          ? {
              type: 'local',
              command: ['npx', serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { environment: serverConfig.headers }),
            }
          : {
              type: 'local',
              command: ['node', serverConfig.scriptPath, ...(serverConfig.commandArgs ? serverConfig.commandArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { environment: serverConfig.headers }),
            },
      },
    }),
    documentationUrl: 'https://docs.opencode.ai/features/mcp/',
    description: 'opencode AI coding assistant with MCP support',
  },
  {
    id: 'gemini-cli',
    name: 'Gemini CLI',
    fileName: '~/.gemini/settings.json',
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
              args: [serverConfig.packageName, ...(serverConfig.packageArgs ? serverConfig.packageArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            }
          : {
              command: 'node',
              args: [serverConfig.scriptPath, ...(serverConfig.commandArgs ? serverConfig.commandArgs.split(' ') : [])],
              ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
            },
      },
    }),
    documentationUrl: 'https://docs.gemini.google.com/cli/mcp-servers/',
    description: 'Google Gemini CLI with MCP server support',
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
