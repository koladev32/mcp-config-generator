import { generateMCPConfigurations, generateMarkdownDocumentation } from '../config-generators'
import { MCPServerInput } from '@/types'

describe('generateMCPConfigurations', () => {
  describe('Remote Server Configurations', () => {
    it('should generate configurations for remote server', () => {
      const remoteServer: MCPServerInput = {
        serverType: 'remote',
        serverName: 'Test Server',
        serverUrl: 'https://example.com/mcp',
        description: 'A test server',
        environmentVariables: [
          {
            key: 'API_KEY',
            value: 'test-key',
            isSecret: true,
          },
        ],
      }

      const configs = generateMCPConfigurations(remoteServer)

      // Check that all clients have configurations
      expect(Object.keys(configs)).toHaveLength(9) // We have 9 MCP clients (added Qodo Gen, Kiro, opencode, Gemini CLI)

      // Check Cursor configuration
      expect(configs.cursor).toEqual({
        mcpServers: {
          'test-server': {
            url: 'https://example.com/mcp',
            headers: {
              API_KEY: 'YOUR_API_KEY',
            },
          },
        },
      })

      // Check VS Code configuration
      expect(configs.vscode).toEqual({
        mcp: {
          servers: {
            'test-server': {
              type: 'http',
              url: 'https://example.com/mcp',
              headers: {
                API_KEY: 'YOUR_API_KEY',
              },
            },
          },
        },
      })
    })

    it('should handle remote server without environment variables', () => {
      const remoteServer: MCPServerInput = {
        serverType: 'remote',
        serverName: 'Simple Server',
        serverUrl: 'https://simple.com/mcp',
        environmentVariables: [],
      }

      const configs = generateMCPConfigurations(remoteServer)

      expect(configs.cursor).toEqual({
        mcpServers: {
          'simple-server': {
            url: 'https://simple.com/mcp',
          },
        },
      })
    })
  })

  describe('Package Server Configurations', () => {
    it('should generate configurations for package server', () => {
      const packageServer: MCPServerInput = {
        serverType: 'package',
        serverName: 'Slack Server',
        packageName: 'slack-mcp-server@latest',
        packageArgs: '--transport stdio',
        description: 'A Slack MCP server',
        environmentVariables: [
          {
            key: 'SLACK_TOKEN',
            value: 'xoxp-...',
            isSecret: true,
          },
        ],
      }

      const configs = generateMCPConfigurations(packageServer)

      // Check Cursor configuration
      expect(configs.cursor).toEqual({
        mcpServers: {
          'slack-server': {
            command: 'npx',
            args: ['-y', 'slack-mcp-server@latest', '--transport', 'stdio'],
            env: {
              SLACK_TOKEN: 'YOUR_SLACK_TOKEN',
            },
          },
        },
      })

      // Check VS Code configuration
      expect(configs.vscode).toEqual({
        mcp: {
          servers: {
            'slack-server': {
              command: 'npx',
              args: ['-y', 'slack-mcp-server@latest', '--transport', 'stdio'],
              env: {
                SLACK_TOKEN: 'YOUR_SLACK_TOKEN',
              },
            },
          },
        },
      })
    })

    it('should handle package server without arguments', () => {
      const packageServer: MCPServerInput = {
        serverType: 'package',
        serverName: 'Simple Package',
        packageName: 'simple-mcp-server',
        environmentVariables: [],
      }

      const configs = generateMCPConfigurations(packageServer)

      expect(configs.cursor).toEqual({
        mcpServers: {
          'simple-package': {
            command: 'npx',
            args: ['-y', 'simple-mcp-server'],
          },
        },
      })
    })

    it('should handle package server with multiple arguments', () => {
      const packageServer: MCPServerInput = {
        serverType: 'package',
        serverName: 'Complex Package',
        packageName: 'complex-mcp-server@latest',
        packageArgs: '--transport stdio --verbose --port 3000',
        environmentVariables: [],
      }

      const configs = generateMCPConfigurations(packageServer)

      expect(configs.cursor).toEqual({
        mcpServers: {
          'complex-package': {
            command: 'npx',
            args: ['-y', 'complex-mcp-server@latest', '--transport', 'stdio', '--verbose', '--port', '3000'],
          },
        },
      })
    })
  })

  describe('Local Command Server Configurations', () => {
    it('should generate configurations for local command server', () => {
      const localServer: MCPServerInput = {
        serverType: 'local',
        serverName: 'Resend Server',
        scriptPath: '/absolute/path/to/script.js',
        commandArgs: '--key=YOUR_API_KEY --sender=email@domain.com',
        description: 'A local Resend email server',
        environmentVariables: [
          {
            key: 'RESEND_API_KEY',
            value: 'test-key',
            isSecret: true,
          },
        ],
      }

      const configs = generateMCPConfigurations(localServer)

      // Check Cursor configuration
      expect(configs.cursor).toEqual({
        mcpServers: {
          'resend-server': {
            command: 'node',
            args: ['/absolute/path/to/script.js', '--key=YOUR_API_KEY', '--sender=email@domain.com'],
            env: {
              RESEND_API_KEY: 'YOUR_RESEND_API_KEY',
            },
          },
        },
      })

      // Check Claude Desktop configuration
      expect(configs['claude-desktop']).toEqual({
        mcpServers: {
          'resend-server': {
            command: 'node',
            args: ['/absolute/path/to/script.js', '--key=YOUR_API_KEY', '--sender=email@domain.com'],
            env: {
              RESEND_API_KEY: 'YOUR_RESEND_API_KEY',
            },
          },
        },
      })
    })

    it('should handle local server without arguments', () => {
      const localServer: MCPServerInput = {
        serverType: 'local',
        serverName: 'Simple Server',
        scriptPath: '/path/to/simple.js',
        environmentVariables: [],
      }

      const configs = generateMCPConfigurations(localServer)

      expect(configs.cursor).toEqual({
        mcpServers: {
          'simple-server': {
            command: 'node',
            args: ['/path/to/simple.js'],
          },
        },
      })

      expect(configs['claude-desktop']).toEqual({
        mcpServers: {
          'simple-server': {
            command: 'node',
            args: ['/path/to/simple.js'],
          },
        },
      })
    })

    it('should handle local server with environment variables', () => {
      const localServer: MCPServerInput = {
        serverType: 'local',
        serverName: 'Env Server',
        scriptPath: '/path/to/env-server.js',
        commandArgs: '--verbose',
        environmentVariables: [
          {
            key: 'API_KEY',
            value: 'secret-key',
            isSecret: true,
          },
          {
            key: 'DEBUG',
            value: 'true',
            isSecret: false,
          },
        ],
      }

      const configs = generateMCPConfigurations(localServer)

      expect(configs['claude-desktop']).toEqual({
        mcpServers: {
          'env-server': {
            command: 'node',
            args: ['/path/to/env-server.js', '--verbose'],
            env: {
              API_KEY: 'YOUR_API_KEY',
              DEBUG: 'true',
            },
          },
        },
      })
    })
  })

  describe('Server Key Generation', () => {
    it('should generate correct server keys', () => {
      const server: MCPServerInput = {
        serverType: 'remote',
        serverName: 'My Awesome Server',
        serverUrl: 'https://example.com/mcp',
        environmentVariables: [],
      }

      const configs = generateMCPConfigurations(server)

      // Server name should be converted to kebab-case
      expect(configs.cursor.mcpServers).toHaveProperty('my-awesome-server')
    })

    it('should handle special characters in server name', () => {
      const server: MCPServerInput = {
        serverType: 'remote',
        serverName: 'Server with Spaces & Special!',
        serverUrl: 'https://example.com/mcp',
        environmentVariables: [],
      }

      const configs = generateMCPConfigurations(server)

      expect(configs.cursor.mcpServers).toHaveProperty('server-with-spaces-&-special!')
    })
  })
})

describe('generateMarkdownDocumentation', () => {
  it('should generate markdown for remote server', () => {
    const remoteServer: MCPServerInput = {
      serverType: 'remote',
      serverName: 'Test Server',
      serverUrl: 'https://example.com/mcp',
      description: 'A test server',
      environmentVariables: [
        {
          key: 'API_KEY',
          value: 'test-key',
          isSecret: true,
        },
      ],
    }

    const markdown = generateMarkdownDocumentation(remoteServer)

    expect(markdown).toContain('# Installation Instructions for Test Server')
    expect(markdown).toContain('**A test server**')
    expect(markdown).toContain('Install in Cursor')
    expect(markdown).toContain('Install in Claude Desktop')
    expect(markdown).toContain('Install in VS Code')
    expect(markdown).toContain('```json')
    expect(markdown).toContain('https://example.com/mcp')
  })

  it('should generate markdown for package server', () => {
    const packageServer: MCPServerInput = {
      serverType: 'package',
      serverName: 'Slack Server',
      packageName: 'slack-mcp-server@latest',
      packageArgs: '--transport stdio',
      environmentVariables: [],
    }

    const markdown = generateMarkdownDocumentation(packageServer)

    expect(markdown).toContain('# Installation Instructions for Slack Server')
    expect(markdown).toContain('"command": "npx"')
    expect(markdown).toContain('"args": [')
    expect(markdown).toContain('"-y"')
    expect(markdown).toContain('"slack-mcp-server@latest"')
    expect(markdown).toContain('"--transport"')
    expect(markdown).toContain('"stdio"')
  })

  it('should generate markdown for local command server', () => {
    const localServer: MCPServerInput = {
      serverType: 'local',
      serverName: 'Resend Server',
      scriptPath: '/absolute/path/to/script.js',
      commandArgs: '--key=YOUR_API_KEY',
      environmentVariables: [],
    }

    const markdown = generateMarkdownDocumentation(localServer)

    expect(markdown).toContain('# Installation Instructions for Resend Server')
    expect(markdown).toContain('Install in Cursor')
    expect(markdown).toContain('Install in Claude Desktop')
    expect(markdown).toContain('"command": "node"')
    expect(markdown).toContain('"/absolute/path/to/script.js"')
    expect(markdown).toContain('--key=YOUR_API_KEY')
    // Should only show Cursor and Claude Desktop for local servers
    expect(markdown).not.toContain('Install in VS Code')
    expect(markdown).not.toContain('Install in Continue')
  })

  it('should generate markdown without description', () => {
    const server: MCPServerInput = {
      serverType: 'remote',
      serverName: 'Simple Server',
      serverUrl: 'https://example.com/mcp',
      environmentVariables: [],
    }

    const markdown = generateMarkdownDocumentation(server)

    expect(markdown).toContain('# Installation Instructions for Simple Server')
    expect(markdown).not.toContain('**')
  })

  it('should remove empty fields from generated configurations', () => {
    const serverWithEmptyFields: MCPServerInput = {
      serverType: 'remote',
      serverName: 'Test Server',
      serverUrl: 'https://example.com/mcp',
      description: '', // Empty description
      environmentVariables: [
        {
          key: 'API_KEY',
          value: '', // Empty value
          isSecret: false,
        },
        {
          key: 'VALID_KEY',
          value: 'valid-value',
          isSecret: false,
        },
      ],
    }

    const configs = generateMCPConfigurations(serverWithEmptyFields)
    const cursorConfig = configs.cursor as Record<string, unknown>

    // Should not include empty description in the config
    expect(cursorConfig).not.toHaveProperty('description')
    
    // Should not include empty environment variables in headers
    expect(cursorConfig.mcpServers['test-server'].headers).not.toHaveProperty('API_KEY')
    expect(cursorConfig.mcpServers['test-server'].headers).toHaveProperty('VALID_KEY')
    
    // Should include valid fields
    expect(cursorConfig.mcpServers['test-server']).toHaveProperty('url')
    expect(cursorConfig.mcpServers['test-server'].url).toBe('https://example.com/mcp')
  })

  it('should remove empty args from package configurations', () => {
    const packageServerWithEmptyArgs: MCPServerInput = {
      serverType: 'package',
      serverName: 'Test Package',
      packageName: 'test-package',
      packageArgs: '', // Empty args
      environmentVariables: [],
    }

    const configs = generateMCPConfigurations(packageServerWithEmptyArgs)
    const cursorConfig = configs.cursor as Record<string, unknown>

    // Should not include empty packageArgs in the args array
    expect(cursorConfig.mcpServers['test-package'].args).toEqual(['-y', 'test-package'])
    expect(cursorConfig.mcpServers['test-package'].args).not.toContain('')
  })
})
