import { MCPServerSchema, EnvironmentVariableSchema } from '../index'

describe('MCPServerSchema', () => {
  describe('Remote Server Validation', () => {
    it('should validate a valid remote server', () => {
      const validRemoteServer = {
        serverType: 'remote' as const,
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

      const result = MCPServerSchema.safeParse(validRemoteServer)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.serverType).toBe('remote')
        expect(result.data.serverUrl).toBe('https://example.com/mcp')
      }
    })

    it('should reject remote server without URL', () => {
      const invalidRemoteServer = {
        serverType: 'remote' as const,
        serverName: 'Test Server',
        // Missing serverUrl
        environmentVariables: [],
      }

      const result = MCPServerSchema.safeParse(invalidRemoteServer)
      expect(result.success).toBe(false)
    })

    it('should reject remote server with invalid URL', () => {
      const invalidRemoteServer = {
        serverType: 'remote' as const,
        serverName: 'Test Server',
        serverUrl: 'not-a-valid-url',
        environmentVariables: [],
      }

      const result = MCPServerSchema.safeParse(invalidRemoteServer)
      expect(result.success).toBe(false)
    })
  })

  describe('Package Server Validation', () => {
    it('should validate a valid package server', () => {
      const validPackageServer = {
        serverType: 'package' as const,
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

      const result = MCPServerSchema.safeParse(validPackageServer)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.serverType).toBe('package')
        expect(result.data.packageName).toBe('slack-mcp-server@latest')
        expect(result.data.packageArgs).toBe('--transport stdio')
      }
    })

    it('should reject package server without package name', () => {
      const invalidPackageServer = {
        serverType: 'package' as const,
        serverName: 'Test Server',
        // Missing packageName
        environmentVariables: [],
      }

      const result = MCPServerSchema.safeParse(invalidPackageServer)
      expect(result.success).toBe(false)
    })

    it('should validate package server without args', () => {
      const validPackageServer = {
        serverType: 'package' as const,
        serverName: 'Simple Server',
        packageName: 'simple-mcp-server',
        environmentVariables: [],
      }

      const result = MCPServerSchema.safeParse(validPackageServer)
      expect(result.success).toBe(true)
    })
  })

  describe('Local Command Server Validation', () => {
    it('should validate a valid local command server', () => {
      const validLocalServer = {
        serverType: 'local' as const,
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

      const result = MCPServerSchema.safeParse(validLocalServer)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.serverType).toBe('local')
        expect(result.data.scriptPath).toBe('/absolute/path/to/script.js')
        expect(result.data.commandArgs).toBe('--key=YOUR_API_KEY --sender=email@domain.com')
      }
    })

    it('should reject local server without script path', () => {
      const invalidLocalServer = {
        serverType: 'local' as const,
        serverName: 'Test Server',
        // Missing scriptPath
        environmentVariables: [],
      }

      const result = MCPServerSchema.safeParse(invalidLocalServer)
      expect(result.success).toBe(false)
    })

    it('should validate local server without arguments', () => {
      const validLocalServer = {
        serverType: 'local' as const,
        serverName: 'Simple Server',
        scriptPath: '/path/to/simple.js',
        environmentVariables: [],
      }

      const result = MCPServerSchema.safeParse(validLocalServer)
      expect(result.success).toBe(true)
    })
  })

  describe('Common Validation', () => {
    it('should reject server without name', () => {
      const invalidServer = {
        serverType: 'remote' as const,
        // Missing serverName
        serverUrl: 'https://example.com/mcp',
        environmentVariables: [],
      }

      const result = MCPServerSchema.safeParse(invalidServer)
      expect(result.success).toBe(false)
    })

    it('should reject empty server name', () => {
      const invalidServer = {
        serverType: 'remote' as const,
        serverName: '',
        serverUrl: 'https://example.com/mcp',
        environmentVariables: [],
      }

      const result = MCPServerSchema.safeParse(invalidServer)
      expect(result.success).toBe(false)
    })
  })
})

describe('EnvironmentVariableSchema', () => {
  it('should validate a valid environment variable', () => {
    const validEnvVar = {
      key: 'API_KEY',
      value: 'test-value',
      isSecret: true,
    }

    const result = EnvironmentVariableSchema.safeParse(validEnvVar)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.key).toBe('API_KEY')
      expect(result.data.value).toBe('test-value')
      expect(result.data.isSecret).toBe(true)
    }
  })

  it('should reject environment variable without key', () => {
    const invalidEnvVar = {
      // Missing key
      value: 'test-value',
      isSecret: false,
    }

    const result = EnvironmentVariableSchema.safeParse(invalidEnvVar)
    expect(result.success).toBe(false)
  })

  it('should reject environment variable without value', () => {
    const invalidEnvVar = {
      key: 'API_KEY',
      // Missing value
      isSecret: false,
    }

    const result = EnvironmentVariableSchema.safeParse(invalidEnvVar)
    expect(result.success).toBe(false)
  })

  it('should default isSecret to false', () => {
    const envVar = {
      key: 'API_KEY',
      value: 'test-value',
    }

    const result = EnvironmentVariableSchema.safeParse(envVar)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.isSecret).toBe(false)
    }
  })
})
