import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ConfigurationForm from '../ConfigurationForm'

// Mock the toast
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}))

describe('ConfigurationForm', () => {
  const mockOnConfigChange = jest.fn()
  const mockOnServerTypeChange = jest.fn()

  beforeEach(() => {
    mockOnConfigChange.mockClear()
    mockOnServerTypeChange.mockClear()
  })

  it('should render all form fields', () => {
    render(<ConfigurationForm onConfigChange={mockOnConfigChange} onServerTypeChange={mockOnServerTypeChange} />)

    expect(screen.getByText(/server type/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/server name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/server url/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByText(/environment variables/i)).toBeInTheDocument()
  })

  it('should show remote server fields by default', () => {
    render(<ConfigurationForm onConfigChange={mockOnConfigChange} onServerTypeChange={mockOnServerTypeChange} />)

    expect(screen.getByLabelText(/server url/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/package name/i)).not.toBeInTheDocument()
  })

  it('should switch to package server fields when package is selected', async () => {
    const user = userEvent.setup()
    render(<ConfigurationForm onConfigChange={mockOnConfigChange} onServerTypeChange={mockOnServerTypeChange} />)

    const packageRadio = screen.getByLabelText(/package server/i)
    await user.click(packageRadio)

    await waitFor(() => {
      expect(screen.getByLabelText(/package name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/package arguments/i)).toBeInTheDocument()
      expect(screen.queryByLabelText(/server url/i)).not.toBeInTheDocument()
    })
  })

  it('should handle form input changes', async () => {
    const user = userEvent.setup()
    render(<ConfigurationForm onConfigChange={mockOnConfigChange} onServerTypeChange={mockOnServerTypeChange} />)

    const serverNameInput = screen.getByLabelText(/server name/i)
    const serverUrlInput = screen.getByLabelText(/server url/i)

    await user.type(serverNameInput, 'Test Server')
    await user.type(serverUrlInput, 'https://example.com/mcp')

    // The form should call onConfigChange with the input data
    expect(mockOnConfigChange).toHaveBeenCalled()
  })

  it('should add and remove environment variables', async () => {
    const user = userEvent.setup()
    render(<ConfigurationForm onConfigChange={mockOnConfigChange} onServerTypeChange={mockOnServerTypeChange} />)

    // Add environment variable
    const addButton = screen.getByText(/add variable/i)
    await user.click(addButton)

    expect(screen.getByPlaceholderText(/variable name/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/variable value/i)).toBeInTheDocument()

    // Remove environment variable
    const removeButton = screen.getByText('×')
    await user.click(removeButton)

    expect(screen.queryByPlaceholderText(/variable name/i)).not.toBeInTheDocument()
  })

  it('should toggle secret checkbox for environment variables', async () => {
    const user = userEvent.setup()
    render(<ConfigurationForm onConfigChange={mockOnConfigChange} onServerTypeChange={mockOnServerTypeChange} />)

    // Add environment variable
    const addButton = screen.getByText(/add variable/i)
    await user.click(addButton)

    const secretCheckbox = screen.getByLabelText(/secret/i)
    const valueInput = screen.getByPlaceholderText(/variable value/i)

    // Initially should be text input
    expect(valueInput).toHaveAttribute('type', 'text')

    // Check secret checkbox
    await user.click(secretCheckbox)

    // Should change to password input
    expect(valueInput).toHaveAttribute('type', 'password')
  })

  it('should call onConfigChange with valid data', async () => {
    const user = userEvent.setup()
    render(<ConfigurationForm onConfigChange={mockOnConfigChange} onServerTypeChange={mockOnServerTypeChange} />)

    const serverNameInput = screen.getByLabelText(/server name/i)
    const serverUrlInput = screen.getByLabelText(/server url/i)
    const descriptionInput = screen.getByLabelText(/description/i)

    await user.type(serverNameInput, 'Test Server')
    await user.type(serverUrlInput, 'https://example.com/mcp')
    await user.type(descriptionInput, 'A test server')

    await waitFor(() => {
      expect(mockOnConfigChange).toHaveBeenCalledWith({
        serverType: 'remote',
        serverName: 'Test Server',
        serverUrl: 'https://example.com/mcp',
        description: 'A test server',
        environmentVariables: [],
      })
    })
  })

  it('should handle package server configuration', async () => {
    const user = userEvent.setup()
    render(<ConfigurationForm onConfigChange={mockOnConfigChange} onServerTypeChange={mockOnServerTypeChange} />)

    // Switch to package type
    const packageRadio = screen.getByLabelText(/package server/i)
    await user.click(packageRadio)

    const serverNameInput = screen.getByLabelText(/server name/i)
    const packageNameInput = screen.getByLabelText(/package name/i)
    const packageArgsInput = screen.getByLabelText(/package arguments/i)

    await user.type(serverNameInput, 'Slack Server')
    await user.type(packageNameInput, 'slack-mcp-server@latest')
    await user.type(packageArgsInput, '--transport stdio')

    // Check that the final call contains the expected data
    const finalCall = mockOnConfigChange.mock.calls[mockOnConfigChange.mock.calls.length - 1][0]
    expect(finalCall).toEqual({
      serverType: 'package',
      serverName: 'Slack Server',
      packageName: 'slack-mcp-server@latest',
      packageArgs: '--transport stdio',
      description: '',
      environmentVariables: [],
    })
  })

  it('should reset fields when switching server types', async () => {
    const user = userEvent.setup()
    render(<ConfigurationForm onConfigChange={mockOnConfigChange} onServerTypeChange={mockOnServerTypeChange} />)

    // Fill in remote server data
    const serverNameInput = screen.getByLabelText(/server name/i)
    const serverUrlInput = screen.getByLabelText(/server url/i)
    
    await user.type(serverNameInput, 'Test Server')
    await user.type(serverUrlInput, 'https://example.com/mcp')

    // Clear mock calls to focus on the type switch
    mockOnConfigChange.mockClear()

    // Switch to package type
    const packageRadio = screen.getByLabelText(/package server/i)
    await user.click(packageRadio)

    // Check that package fields are now visible and remote fields are cleared
    expect(screen.getByLabelText(/package name/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/server url/i)).not.toBeInTheDocument()
    
    // Fill in package name to make validation pass
    const packageNameInput = screen.getByLabelText(/package name/i)
    await user.type(packageNameInput, 'test-package')

    // Check that the form data was reset and then updated with valid data
    // The form data structure only includes fields that are relevant to the current server type
    expect(mockOnConfigChange).toHaveBeenLastCalledWith({
      serverType: 'package',
      serverName: 'Test Server', // Should be preserved
      packageName: 'test-package', // Should be filled
      packageArgs: '', // Should be reset
      description: '', // Should be reset
      environmentVariables: [], // Should be reset
    })

    // Clear mock calls again
    mockOnConfigChange.mockClear()

    // Switch to local type
    const localRadio = screen.getByLabelText(/local command/i)
    await user.click(localRadio)

    // Check that local fields are now visible and package fields are cleared
    expect(screen.getByLabelText(/script path/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/package name/i)).not.toBeInTheDocument()
    
    // Fill in script path to make validation pass
    const scriptPathInput = screen.getByLabelText(/script path/i)
    await user.type(scriptPathInput, 'server.js')

    // Check that the form data was reset and then updated with valid data
    expect(mockOnConfigChange).toHaveBeenLastCalledWith({
      serverType: 'local',
      serverName: 'Test Server', // Should be preserved
      scriptPath: 'server.js', // Should be filled
      commandArgs: '', // Should be reset
      description: '', // Should be reset
      environmentVariables: [], // Should be reset
    })
  })
})
