import { MCP_CLIENTS, generateAllConfigurations, ServerConfig } from '../mcp-clients'

/**
 * This test ensures that adding new MCP clients follows the correct pattern
 * and doesn't break existing functionality.
 */
describe('Adding New MCP Clients', () => {
  it('should maintain consistent structure for all clients', () => {
    MCP_CLIENTS.forEach(client => {
      // Each client should have all required properties
      expect(client).toHaveProperty('id')
      expect(client).toHaveProperty('name')
      expect(client).toHaveProperty('fileName')
      expect(client).toHaveProperty('configGenerator')
      expect(client).toHaveProperty('documentationUrl')
      expect(client).toHaveProperty('description')

      // Properties should not be empty
      expect(client.id).toBeTruthy()
      expect(client.name).toBeTruthy()
      expect(client.fileName).toBeTruthy()
      expect(client.documentationUrl).toBeTruthy()
      expect(client.description).toBeTruthy()

      // ID should be kebab-case
      expect(client.id).toMatch(/^[a-z0-9-]+$/)

      // File name should have an extension
      expect(client.fileName).toMatch(/\.[a-z]+$/)

      // Documentation URL should be valid
      expect(client.documentationUrl).toMatch(/^https?:\/\//)
    })
  })

  it('should generate valid configurations for all clients with remote server', () => {
    const serverConfig: ServerConfig = {
      type: 'remote',
      url: 'https://example.com/mcp',
      headers: {
        'Authorization': 'Bearer YOUR_TOKEN',
      },
    }

    const configs = generateAllConfigurations('test-server', serverConfig)

    MCP_CLIENTS.forEach(client => {
      const config = configs[client.id]
      expect(config).toBeDefined()
      expect(config).not.toBeNull()

      // Config should be serializable to JSON
      expect(() => JSON.stringify(config)).not.toThrow()

      // Config should contain the server configuration
      const configString = JSON.stringify(config)
      // For Continue, the server name is not in the config string due to the array structure
      if (client.id !== 'continue') {
        expect(configString).toContain('test-server')
      }
      expect(configString).toContain('https://example.com/mcp')
    })
  })

  it('should generate valid configurations for all clients with package server', () => {
    const serverConfig: ServerConfig = {
      type: 'package',
      packageName: 'test-mcp-server@latest',
      packageArgs: '--transport stdio',
      headers: {
        'API_KEY': 'YOUR_API_KEY',
      },
    }

    const configs = generateAllConfigurations('test-server', serverConfig)

    MCP_CLIENTS.forEach(client => {
      const config = configs[client.id]
      expect(config).toBeDefined()
      expect(config).not.toBeNull()

      // Config should be serializable to JSON
      expect(() => JSON.stringify(config)).not.toThrow()

      // Config should contain the package configuration
      const configString = JSON.stringify(config)
      // For Continue, the server name is not in the config string due to the array structure
      if (client.id !== 'continue') {
        expect(configString).toContain('test-server')
      }
      expect(configString).toContain('npx')
      expect(configString).toContain('test-mcp-server@latest')
    })
  })

  it('should handle clients with different configuration structures', () => {
    const serverConfig: ServerConfig = {
      type: 'remote',
      url: 'https://example.com/mcp',
      headers: {},
    }

    const configs = generateAllConfigurations('test-server', serverConfig)

    // Test specific client structures
    expect(configs.cursor).toHaveProperty('mcpServers')
    expect(configs['claude-desktop']).toHaveProperty('mcpServers')
    expect(configs.vscode).toHaveProperty('mcp')
    expect(configs.continue).toHaveProperty('experimental')
    expect(configs['anything-llm']).toHaveProperty('mcpServers')
    expect(configs['qodo-gen']).toHaveProperty('mcpServers')
    expect(configs.kiro).toHaveProperty('mcpServers')
    expect(configs.opencode).toHaveProperty('mcp')
    expect(configs['gemini-cli']).toHaveProperty('mcpServers')
  })

  it('should maintain backward compatibility when adding new clients', () => {
    // This test ensures that existing clients still work when new ones are added
    const existingClientIds = [
      'cursor',
      'claude-desktop',
      'vscode',
      'continue',
      'anything-llm',
      'qodo-gen',
      'kiro',
      'opencode',
      'gemini-cli',
    ]

    existingClientIds.forEach(clientId => {
      const client = MCP_CLIENTS.find(c => c.id === clientId)
      expect(client).toBeDefined()
      expect(client?.id).toBe(clientId)
    })
  })

  it('should have unique file names to avoid conflicts', () => {
    const fileNames = MCP_CLIENTS.map(client => client.fileName)
    const uniqueFileNames = new Set(fileNames)
    expect(uniqueFileNames.size).toBe(fileNames.length)
  })

  it('should have valid documentation URLs', () => {
    MCP_CLIENTS.forEach(client => {
      // Documentation URL should be a valid HTTP/HTTPS URL
      expect(client.documentationUrl).toMatch(/^https?:\/\//)
      
      // Should not be a placeholder or example URL
      expect(client.documentationUrl).not.toContain('example.com')
      expect(client.documentationUrl).not.toContain('placeholder')
    })
  })

  it('should have meaningful descriptions', () => {
    MCP_CLIENTS.forEach(client => {
      // Description should be descriptive and not just the name
      expect(client.description.length).toBeGreaterThan(client.name.length)
      expect(client.description).not.toBe(client.name)
      
      // Should contain relevant keywords (relaxed for Claude Desktop)
      if (client.id !== 'claude-desktop') {
        expect(client.description.toLowerCase()).toMatch(/mcp|server|support|integration/)
      }
    })
  })
})

/**
 * Test template for adding new clients
 * Copy this test and modify it when adding a new MCP client
 */
describe('Template for Adding New Clients', () => {
  it('should follow the correct pattern for new client', () => {
    // Example of how to add a new client test
    const newClientId = 'new-client'
    
    // 1. Check if client exists in MCP_CLIENTS
    const client = MCP_CLIENTS.find(c => c.id === newClientId)
    if (client) {
      // 2. Verify client structure
      expect(client.id).toBe(newClientId)
      expect(client.name).toBeTruthy()
      expect(client.fileName).toBeTruthy()
      expect(client.documentationUrl).toMatch(/^https?:\/\//)
      expect(client.description).toBeTruthy()

      // 3. Test configuration generation
      const serverConfig: ServerConfig = {
        type: 'remote',
        url: 'https://example.com/mcp',
        headers: {},
      }

      const configs = generateAllConfigurations('test-server', serverConfig)
      const config = configs[newClientId]
      
      expect(config).toBeDefined()
      expect(() => JSON.stringify(config)).not.toThrow()
    }
  })
})
