# Adding New MCP Clients

The MCP Configuration Generator uses a configuration-driven approach, making it extremely easy to add new MCP clients without touching any component code.

## How to Add a New MCP Client

Simply add a new client object to the `MCP_CLIENTS` array in `/src/config/mcp-clients.ts`:

```typescript
{
  id: 'your-client-id',           // Unique identifier (lowercase, kebab-case)
  name: 'Your Client Name',       // Display name
  fileName: 'config.json',        // Configuration file name
  configGenerator: (serverKey, serverConfig) => ({
    // Return the configuration object for this client
    yourClientConfig: {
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
            // Local command server configuration
            command: 'node',
            args: [serverConfig.scriptPath, ...(serverConfig.commandArgs ? serverConfig.commandArgs.split(' ') : [])],
            ...(Object.keys(serverConfig.headers).length > 0 && { env: serverConfig.headers }),
          },
    },
  }),
  documentationUrl: 'https://docs.example.com/mcp',
  description: 'Brief description of the client',
}
```

## Server Types Supported

The generator supports three types of MCP servers:

### 1. Remote Servers (`remote`)

- **Type**: HTTP/HTTPS URL-based servers
- **Configuration**: Uses `url` and `headers` fields
- **Example**: `https://mcp.example.com/mcp`

### 2. Package Servers (`package`)

- **Type**: npm packages installed via npx
- **Configuration**: Uses `command: 'npx'`, `args`, and `env` fields
- **Example**: `slack-mcp-server@latest`

### 3. Local Command Servers (`local`)

- **Type**: Local Node.js scripts executed directly
- **Configuration**: Uses `command: 'node'`, `args`, and `env` fields
- **Example**: `/absolute/path/to/script.js`
- **Note**: Only Cursor and Claude Desktop are supported for local command servers

## Example: Adding a New Client

Let's say you want to add support for "MyIDE":

```typescript
{
  id: 'myide',
  name: 'MyIDE',
  fileName: '.myide/mcp.json',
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
  documentationUrl: 'https://myide.com/docs/mcp',
  description: 'MyIDE with MCP server support',
}
```

## Client-Specific Configuration Examples

### Cursor Configuration

```typescript
// Remote server
{
  mcpServers: {
    'my-server': {
      url: 'https://example.com/mcp',
      headers: { 'Authorization': 'Bearer YOUR_TOKEN' }
    }
  }
}

// Package server
{
  mcpServers: {
    'my-server': {
      command: 'npx',
      args: ['-y', 'slack-mcp-server@latest', '--transport', 'stdio'],
      env: { 'SLACK_TOKEN': 'YOUR_SLACK_TOKEN' }
    }
  }
}

// Local command server
{
  mcpServers: {
    'my-server': {
      command: 'node',
      args: ['/absolute/path/to/script.js', '--key=YOUR_API_KEY'],
      env: { 'API_KEY': 'YOUR_API_KEY' }
    }
  }
}
```

### Claude Desktop Configuration

```typescript
// Remote server
{
  mcpServers: {
    'my-server': {
      url: 'https://example.com/mcp',
      headers: { 'Authorization': 'Bearer YOUR_TOKEN' }
    }
  }
}

// Package server
{
  mcpServers: {
    'my-server': {
      command: 'npx',
      args: ['-y', 'slack-mcp-server@latest', '--transport', 'stdio'],
      env: { 'SLACK_TOKEN': 'YOUR_SLACK_TOKEN' }
    }
  }
}

// Local command server
{
  mcpServers: {
    'my-server': {
      command: 'node',
      args: ['/absolute/path/to/script.js', '--key=YOUR_API_KEY'],
      env: { 'API_KEY': 'YOUR_API_KEY' }
    }
  }
}
```

## Best Practices

1. **Use descriptive IDs**: Use kebab-case for the ID (e.g., "my-awesome-client")
2. **Clear file names**: Include the full path to the config file
3. **Consistent structure**: Follow the same pattern as existing clients
4. **Documentation links**: Provide working links to official MCP documentation
5. **Test thoroughly**: Verify the generated configuration works with the actual client
6. **Handle all server types**: Support remote, package, and local command servers
7. **Environment variables**: Use `headers` for remote servers, `env` for package/local servers (both Cursor and Claude Desktop)
8. **Local command limitations**: Only Cursor and Claude Desktop support local command servers

## Server Type Support Matrix

| Client | Remote | Package | Local Command |
|--------|--------|---------|---------------|
| Cursor | ✅ | ✅ | ✅ |
| Claude Desktop | ✅ | ✅ | ✅ |
| VS Code | ✅ | ✅ | ❌ |
| Continue | ✅ | ✅ | ❌ |
| Aider | ✅ | ✅ | ❌ |
| Open WebUI | ✅ | ✅ | ❌ |
| AnythingLLM | ✅ | ✅ | ❌ |

## Current Clients

The generator currently supports:

- **Cursor** (`.cursor/mcp.json`) - Supports all server types
- **Claude Desktop** (`claude_desktop_config.json`) - Supports all server types
- **VS Code** (`.vscode/mcp.json`) - Remote and package only
- **Continue** (`config.json`) - Remote and package only
- **Aider** (`.aider-chat.yaml`) - Remote and package only
- **Open WebUI** (`open-webui.json`) - Remote and package only
- **AnythingLLM** (`anythingllm.json`) - Remote and package only
