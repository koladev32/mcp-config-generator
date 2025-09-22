# Adding New MCP Clients

The MCP Configuration Generator uses a configuration-driven approach, making it extremely easy to add new MCP clients without touching any component code.

## How to Add a New MCP Client

Simply add a new client object to the `MCP_CLIENTS` array in `/src/config/mcp-clients.ts`:

```typescript
{
  id: 'your-client-id',           // Unique identifier (lowercase, kebab-case)
  name: 'Your Client Name',       // Display name
  fileName: 'config.json',        // Configuration file name
  configGenerator: (serverKey, serverUrl, headers) => ({
    // Return the configuration object for this client
    yourClientConfig: {
      [serverKey]: {
        url: serverUrl,
        ...(Object.keys(headers).length > 0 && { headers }),
      },
    },
  }),
  documentationUrl: 'https://docs.example.com/mcp',
  description: 'Brief description of the client',
}
```

## Example: Adding a New Client

Let's say you want to add support for "MyIDE":

```typescript
{
  id: 'myide',
  name: 'MyIDE',
  fileName: '.myide/mcp.json',
  configGenerator: (serverKey, serverUrl, headers) => ({
    mcpServers: {
      [serverKey]: {
        url: serverUrl,
        ...(Object.keys(headers).length > 0 && { headers }),
      },
    },
  }),
  documentationUrl: 'https://myide.com/docs/mcp',
  description: 'MyIDE with MCP server support',
}
```

## Best Practices

1. **Use descriptive IDs**: Use kebab-case for the ID (e.g., "my-awesome-client")
2. **Clear file names**: Include the full path to the config file
3. **Consistent structure**: Follow the same pattern as existing clients
4. **Documentation links**: Provide working links to official MCP documentation
5. **Test thoroughly**: Verify the generated configuration works with the actual client

## Current Clients

The generator currently supports:

- Cursor (`.cursor/mcp.json`)
- Claude Desktop (`claude_desktop_config.json`)
- VS Code (`.vscode/mcp.json`)
- Continue (`config.json`)
- Aider (`.aider-chat.yaml`)
- Open WebUI (`open-webui.json`)
- AnythingLLM (`anythingllm.json`)