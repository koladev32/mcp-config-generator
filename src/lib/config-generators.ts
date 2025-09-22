import { MCPServerInput, MCPClientConfig } from '@/types';
import { generateAllConfigurations, MCP_CLIENTS, ServerConfig } from '@/config/mcp-clients';

export function generateMCPConfigurations(input: MCPServerInput): MCPClientConfig {
  const serverKey = input.serverName.toLowerCase().replace(/\s+/g, '-');
  const headers = input.environmentVariables.reduce((acc, envVar) => {
    acc[envVar.key] = envVar.isSecret ? `YOUR_${envVar.key}` : envVar.value;
    return acc;
  }, {} as Record<string, string>);

  const serverConfig: ServerConfig = {
    type: input.serverType,
    url: input.serverType === 'remote' ? input.serverUrl : undefined,
    packageName: input.serverType === 'package' ? input.packageName : undefined,
    packageArgs: input.serverType === 'package' ? input.packageArgs : undefined,
    scriptPath: input.serverType === 'local' ? input.scriptPath : undefined,
    commandArgs: input.serverType === 'local' ? input.commandArgs : undefined,
    headers,
  };

  return generateAllConfigurations(serverKey, serverConfig);
}

export function generateMarkdownDocumentation(input: MCPServerInput): string {
  const configs = generateMCPConfigurations(input);
  
  // For local command servers, only show Cursor and Claude Desktop
  const clientsToShow = input.serverType === 'local' 
    ? MCP_CLIENTS.filter(client => ['cursor', 'claude-desktop'].includes(client.id))
    : MCP_CLIENTS;
  
  const sections = clientsToShow.map((client) => {
    const config = JSON.stringify(configs[client.id], null, 2);
    return `<details>
<summary><b>Install in ${client.name}</b></summary>

Add this to your ${client.name} config file located at \`${client.fileName}\`:

\`\`\`json
${config}
\`\`\`

</details>`;
  }).join('\n\n');

  return `## Installation Instructions for ${input.serverName}

${input.description ? `**${input.description}**\n` : ''}

${sections}`;
}
