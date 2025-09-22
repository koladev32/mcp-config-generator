import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ConfigPreview from '../ConfigPreview'

// Mock the toast
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}))

describe('ConfigPreview', () => {
  const mockConfig = {
    mcpServers: {
      'test-server': {
        url: 'https://example.com/mcp',
        headers: {
          'Authorization': 'Bearer YOUR_TOKEN',
        },
      },
    },
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render config preview with title and file name', () => {
    render(
      <ConfigPreview
        title="Cursor"
        config={mockConfig}
        fileName=".cursor/mcp.json"
      />
    )

    expect(screen.getByText('Cursor')).toBeInTheDocument()
    expect(screen.getByText('.cursor/mcp.json')).toBeInTheDocument()
  })

  it('should render config preview with description', () => {
    render(
      <ConfigPreview
        title="Cursor"
        config={mockConfig}
        fileName=".cursor/mcp.json"
        description="AI-powered code editor with MCP support"
      />
    )

    expect(screen.getByText('AI-powered code editor with MCP support')).toBeInTheDocument()
  })

  it('should display formatted JSON config', () => {
    render(
      <ConfigPreview
        title="Cursor"
        config={mockConfig}
        fileName=".cursor/mcp.json"
      />
    )

    const configText = screen.getByText(/mcpServers/i)
    expect(configText).toBeInTheDocument()
    expect(configText).toHaveTextContent('https://example.com/mcp')
  })

  it('should copy config to clipboard when copy button is clicked', async () => {
    const user = userEvent.setup()
    const mockWriteText = jest.fn().mockResolvedValue(undefined)
    navigator.clipboard.writeText = mockWriteText

    render(
      <ConfigPreview
        title="Cursor"
        config={mockConfig}
        fileName=".cursor/mcp.json"
      />
    )

    const copyButton = screen.getByText('Copy')
    await user.click(copyButton)

    expect(mockWriteText).toHaveBeenCalledWith(JSON.stringify(mockConfig, null, 2))
  })

  it('should handle clipboard copy error', async () => {
    const user = userEvent.setup()
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
    const mockWriteText = jest.fn().mockRejectedValue(new Error('Clipboard error'))
    navigator.clipboard.writeText = mockWriteText

    render(
      <ConfigPreview
        title="Cursor"
        config={mockConfig}
        fileName=".cursor/mcp.json"
      />
    )

    const copyButton = screen.getByText('Copy')
    await user.click(copyButton)

    expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to copy config:', expect.any(Error))
    
    consoleErrorSpy.mockRestore()
  })

  it('should have consistent card height', () => {
    render(
      <ConfigPreview
        title="Cursor"
        config={mockConfig}
        fileName=".cursor/mcp.json"
      />
    )

    const card = screen.getByText('Cursor').closest('.h-96')
    expect(card).toBeInTheDocument()
  })

  it('should handle long configs with scroll', () => {
    const longConfig = {
      mcpServers: {
        'test-server': {
          url: 'https://example.com/mcp',
          headers: {
            'Authorization': 'Bearer YOUR_TOKEN',
            'X-Custom-Header': 'Very long value that should cause scrolling',
            'Another-Header': 'Another long value',
            'Yet-Another-Header': 'Yet another long value',
          },
        },
      },
    }

    render(
      <ConfigPreview
        title="Cursor"
        config={longConfig}
        fileName=".cursor/mcp.json"
      />
    )

    const preElement = screen.getByText(/mcpServers/i).closest('pre')
    expect(preElement).toHaveClass('overflow-auto')
  })

  it('should handle package server config', () => {
    const packageConfig = {
      mcpServers: {
        'slack-server': {
          command: 'npx',
          args: ['-y', 'slack-mcp-server@latest', '--transport', 'stdio'],
          env: {
            'SLACK_TOKEN': 'YOUR_SLACK_TOKEN',
          },
        },
      },
    }

    render(
      <ConfigPreview
        title="Cursor"
        config={packageConfig}
        fileName=".cursor/mcp.json"
      />
    )

    expect(screen.getByText(/command/i)).toBeInTheDocument()
    expect(screen.getByText(/npx/i)).toBeInTheDocument()
    expect(screen.getByText(/slack-mcp-server@latest/i)).toBeInTheDocument()
  })
})
