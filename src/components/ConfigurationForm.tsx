'use client';

import { useState } from 'react';
import { RemoteMCPServerInput, EnvironmentVariable } from '@/types';
import { RemoteMCPServerSchema } from '@/types';

interface ConfigurationFormProps {
  onConfigChange: (config: RemoteMCPServerInput) => void;
}

export default function ConfigurationForm({ onConfigChange }: ConfigurationFormProps) {
  const [formData, setFormData] = useState<RemoteMCPServerInput>({
    serverName: '',
    serverUrl: '',
    description: '',
    environmentVariables: [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: keyof RemoteMCPServerInput, value: string) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    
    // Clear error for this field
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
    
    // Validate and update config
    validateAndUpdateConfig(newData);
  };

  const handleEnvironmentVariableChange = (index: number, field: keyof EnvironmentVariable, value: string | boolean) => {
    const newEnvVars = [...formData.environmentVariables];
    newEnvVars[index] = { ...newEnvVars[index], [field]: value };
    
    const newData = { ...formData, environmentVariables: newEnvVars };
    setFormData(newData);
    validateAndUpdateConfig(newData);
  };

  const addEnvironmentVariable = () => {
    const newEnvVars = [...formData.environmentVariables, { key: '', value: '', isSecret: false }];
    const newData = { ...formData, environmentVariables: newEnvVars };
    setFormData(newData);
    validateAndUpdateConfig(newData);
  };

  const removeEnvironmentVariable = (index: number) => {
    const newEnvVars = formData.environmentVariables.filter((_, i) => i !== index);
    const newData = { ...formData, environmentVariables: newEnvVars };
    setFormData(newData);
    validateAndUpdateConfig(newData);
  };

  const validateAndUpdateConfig = (data: RemoteMCPServerInput) => {
    try {
      const validatedData = RemoteMCPServerSchema.parse(data);
      setErrors({});
      onConfigChange(validatedData);
    } catch (error: any) {
      const newErrors: Record<string, string> = {};
      if (error.errors) {
        error.errors.forEach((err: any) => {
          newErrors[err.path[0]] = err.message;
        });
      }
      setErrors(newErrors);
    }
  };

  return (
    <div className="space-y-6">
      {/* Server Name */}
      <div>
        <label htmlFor="serverName" className="block text-sm font-medium text-blue-200 mb-2">
          Server Name *
        </label>
        <input
          type="text"
          id="serverName"
          value={formData.serverName}
          onChange={(e) => handleInputChange('serverName', e.target.value)}
          className={`w-full px-4 py-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-navy-700 text-white placeholder-blue-300 ${
            errors.serverName ? 'border-red-500' : 'border-navy-500'
          }`}
          placeholder="e.g., Context7, GitHub Copilot"
        />
        {errors.serverName && (
          <p className="mt-1 text-sm text-red-400">{errors.serverName}</p>
        )}
      </div>

      {/* Server URL */}
      <div>
        <label htmlFor="serverUrl" className="block text-sm font-medium text-blue-200 mb-2">
          Server URL *
        </label>
        <input
          type="url"
          id="serverUrl"
          value={formData.serverUrl}
          onChange={(e) => handleInputChange('serverUrl', e.target.value)}
          className={`w-full px-4 py-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-navy-700 text-white placeholder-blue-300 ${
            errors.serverUrl ? 'border-red-500' : 'border-navy-500'
          }`}
          placeholder="https://mcp.example.com/mcp"
        />
        {errors.serverUrl && (
          <p className="mt-1 text-sm text-red-400">{errors.serverUrl}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-blue-200 mb-2">
          Description (Optional)
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={3}
          className="w-full px-4 py-3 border border-navy-500 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-navy-700 text-white placeholder-blue-300"
          placeholder="Brief description of what this MCP server does..."
        />
      </div>

      {/* Environment Variables */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-medium text-blue-200">
            Environment Variables
          </label>
          <button
            type="button"
            onClick={addEnvironmentVariable}
            className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full transition-all duration-200 font-medium hover:scale-105 shadow-md"
          >
            + Add Variable
          </button>
        </div>

        {formData.environmentVariables.map((envVar, index) => (
          <div key={index} className="flex gap-3 mb-3 items-end">
            <div className="flex-1">
              <input
                type="text"
                value={envVar.key}
                onChange={(e) => handleEnvironmentVariableChange(index, 'key', e.target.value)}
                className="w-full px-4 py-3 border border-navy-500 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-navy-700 text-white placeholder-blue-300"
                placeholder="Variable name (e.g., API_KEY)"
              />
            </div>
            <div className="flex-1">
              <input
                type={envVar.isSecret ? 'password' : 'text'}
                value={envVar.value}
                onChange={(e) => handleEnvironmentVariableChange(index, 'value', e.target.value)}
                className="w-full px-4 py-3 border border-navy-500 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-navy-700 text-white placeholder-blue-300"
                placeholder={envVar.isSecret ? 'Secret value' : 'Variable value'}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center text-sm text-blue-200">
                <input
                  type="checkbox"
                  checked={envVar.isSecret}
                  onChange={(e) => handleEnvironmentVariableChange(index, 'isSecret', e.target.checked)}
                  className="mr-2 w-4 h-4 text-teal-600 bg-navy-700 border-navy-500 rounded focus:ring-teal-500"
                />
                Secret
              </label>
              <button
                type="button"
                onClick={() => removeEnvironmentVariable(index)}
                className="text-red-400 hover:text-red-300 text-xl font-bold transition-colors duration-200"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
