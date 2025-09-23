import { MCP_CLIENTS, generateAllConfigurations, getMCPClientById, ServerConfig } from '../mcp-clients'

describe('MCP_CLIENTS', () => {
  it('should have all required clients', () => {
    const expectedClients = [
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

    expect(MCP_CLIENTS).toHaveLength(expectedClients.length)
    
    expectedClients.forEach(clientId => {
      const client = MCP_CLIENTS.find(c => c.id === clientId)
      expect(client).toBeDefined()
      expect(client?.id).toBe(clientId)
      expect(client?.name).toBeDefined()
      expect(client?.fileName).toBeDefined()
      expect(client?.configGenerator).toBeDefined()
      expect(client?.documentationUrl).toBeDefined()
      expect(client?.description).toBeDefined()
    })
  })

  it('should have unique client IDs', () => {
    const ids = MCP_CLIENTS.map(client => client.id)
    const uniqueIds = new Set(ids)
    expect(uniqueIds.size).toBe(ids.length)
  })

  it('should have unique client names', () => {
    const names = MCP_CLIENTS.map(client => client.name)
    const uniqueNames = new Set(names)
    expect(uniqueNames.size).toBe(names.length)
  })
})

describe('getMCPClientById', () => {
  it('should return client for valid ID', () => {
    const client = getMCPClientById('cursor')
    expect(client).toBeDefined()
    expect(client?.id).toBe('cursor')
    expect(client?.name).toBe('Cursor')
  })

  it('should return undefined for invalid ID', () => {
    const client = getMCPClientById('nonexistent')
    expect(client).toBeUndefined()
  })
})

describe('generateAllConfigurations', () => {
  describe('Remote Server Configurations', () => {
    it('should generate remote server configs for all clients', () => {
      const serverConfig: ServerConfig = {
        type: 'remote',
        url: 'https://example.com/mcp',
        headers: {
          'Authorization': 'Bearer YOUR_TOKEN',
        },
      }

      const configs = generateAllConfigurations('test-server', serverConfig)

      // Check that all clients have configurations
      expect(Object.keys(configs)).toHaveLength(MCP_CLIENTS.length)

      // Check specific client configurations
      expect(configs.cursor).toEqual({
        mcpServers: {
          'test-server': {
            url: 'https://example.com/mcp',
            headers: {
              'Authorization': 'Bearer YOUR_TOKEN',
            },
          },
        },
      })

      expect(configs.vscode).toEqual({
        mcp: {
          servers: {
            'test-server': {
              type: 'http',
              url: 'https://example.com/mcp',
              headers: {
                'Authorization': 'Bearer YOUR_TOKEN',
              },
            },
          },
        },
      })

      expect(configs['claude-desktop']).toEqual({
        mcpServers: {
          'test-server': {
            url: 'https://example.com/mcp',
            headers: {
              'Authorization': 'Bearer YOUR_TOKEN',
            },
          },
        },
      })
    })

    it('should handle remote server without headers', () => {
      const serverConfig: ServerConfig = {
        type: 'remote',
        url: 'https://example.com/mcp',
        headers: {},
      }

      const configs = generateAllConfigurations('test-server', serverConfig)

      expect(configs.cursor).toEqual({
        mcpServers: {
          'test-server': {
            url: 'https://example.com/mcp',
          },
        },
      })
    })
  })

  describe('Package Server Configurations', () => {
    it('should generate package server configs for all clients', () => {
      const serverConfig: ServerConfig = {
        type: 'package',
        packageName: 'slack-mcp-server@latest',
        packageArgs: '--transport stdio',
        headers: {
          'SLACK_TOKEN': 'YOUR_SLACK_TOKEN',
        },
      }

      const configs = generateAllConfigurations('slack-server', serverConfig)

      // Check that all clients have configurations
      expect(Object.keys(configs)).toHaveLength(MCP_CLIENTS.length)

      // Check specific client configurations
      expect(configs.cursor).toEqual({
        mcpServers: {
          'slack-server': {
            command: 'npx',
            args: ['-y', 'slack-mcp-server@latest', '--transport', 'stdio'],
            env: {
              'SLACK_TOKEN': 'YOUR_SLACK_TOKEN',
            },
          },
        },
      })

      expect(configs.vscode).toEqual({
        mcp: {
          servers: {
            'slack-server': {
              command: 'npx',
              args: ['-y', 'slack-mcp-server@latest', '--transport', 'stdio'],
              env: {
                'SLACK_TOKEN': 'YOUR_SLACK_TOKEN',
              },
            },
          },
        },
      })
    })

    it('should handle package server without arguments', () => {
      const serverConfig: ServerConfig = {
        type: 'package',
        packageName: 'simple-mcp-server',
        headers: {},
      }

      const configs = generateAllConfigurations('simple-server', serverConfig)

      expect(configs.cursor).toEqual({
        mcpServers: {
          'simple-server': {
            command: 'npx',
            args: ['-y', 'simple-mcp-server'],
          },
        },
      })
    })

    it('should handle package server without environment variables', () => {
      const serverConfig: ServerConfig = {
        type: 'package',
        packageName: 'no-env-server@latest',
        packageArgs: '--transport stdio',
        headers: {},
      }

      const configs = generateAllConfigurations('no-env-server', serverConfig)

      expect(configs.cursor).toEqual({
        mcpServers: {
          'no-env-server': {
            command: 'npx',
            args: ['-y', 'no-env-server@latest', '--transport', 'stdio'],
          },
        },
      })
    })
  })

  describe('Client-Specific Configurations', () => {
    it('should generate correct Continue configuration', () => {
      const serverConfig: ServerConfig = {
        type: 'remote',
        url: 'https://example.com/mcp',
        headers: {},
      }

      const configs = generateAllConfigurations('test-server', serverConfig)

      expect(configs.continue).toEqual({
        experimental: {
          modelContextProtocolServers: [
            {
              transport: {
                type: 'streamable-http',
                url: 'https://example.com/mcp',
              }
            }
          ]
        }
      })
    })

    it('should generate correct AnythingLLM configuration', () => {
      const serverConfig: ServerConfig = {
        type: 'remote',
        url: 'https://example.com/mcp',
        headers: {},
      }

      const configs = generateAllConfigurations('test-server', serverConfig)

      expect(configs['anything-llm']).toEqual({
        mcpServers: {
          'test-server': {
            type: 'streamable',
            url: 'https://example.com/mcp',
          },
        },
      })
    })

    it('should generate correct Qodo Gen configuration', () => {
      const serverConfig: ServerConfig = {
        type: 'remote',
        url: 'https://example.com/mcp',
        headers: {},
      }

      const configs = generateAllConfigurations('test-server', serverConfig)

      expect(configs['qodo-gen']).toEqual({
        mcpServers: {
          'test-server': {
            url: 'https://example.com/mcp',
          },
        },
      })
    })

    it('should generate correct Kiro configuration', () => {
      const serverConfig: ServerConfig = {
        type: 'remote',
        url: 'https://example.com/mcp',
        headers: {},
      }

      const configs = generateAllConfigurations('test-server', serverConfig)

      expect(configs.kiro).toEqual({
        mcpServers: {
          'test-server': {
            url: 'https://example.com/mcp',
          },
        },
      })
    })

    it('should generate correct opencode configuration', () => {
      const serverConfig: ServerConfig = {
        type: 'remote',
        url: 'https://example.com/mcp',
        headers: {},
      }

      const configs = generateAllConfigurations('test-server', serverConfig)

      expect(configs.opencode).toEqual({
        mcp: {
          'test-server': {
            type: 'remote',
            url: 'https://example.com/mcp',
          },
        },
      })
    })

    it('should generate correct Gemini CLI configuration', () => {
      const serverConfig: ServerConfig = {
        type: 'remote',
        url: 'https://example.com/mcp',
        headers: {},
      }

      const configs = generateAllConfigurations('test-server', serverConfig)

      expect(configs['gemini-cli']).toEqual({
        mcpServers: {
          'test-server': {
            url: 'https://example.com/mcp',
          },
        },
      })
    })
  })
})
