import { RemoteMCPServerInput, MCPClientConfig } from '@/types';
import { generateAllConfigurations } from '@/config/mcp-clients';

export function generateMCPConfigurations(input: RemoteMCPServerInput): MCPClientConfig {
  const serverKey = input.serverName.toLowerCase().replace(/\s+/g, '-');
  const headers = input.environmentVariables.reduce((acc, envVar) => {
    acc[envVar.key] = envVar.isSecret ? `YOUR_${envVar.key}` : envVar.value;
    return acc;
  }, {} as Record<string, string>);

  return generateAllConfigurations(serverKey, input.serverUrl, headers);
}

export function generateMarkdownDocumentation(input: RemoteMCPServerInput): string {
  const serverKey = input.serverName.toLowerCase().replace(/\s+/g, '-');
  const configs = generateMCPConfigurations(input);
  
  const { MCP_CLIENTS } = require('@/config/mcp-clients');
  
  const sections = MCP_CLIENTS.map(client => {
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
