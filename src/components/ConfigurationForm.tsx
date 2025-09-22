'use client';

import { useState } from 'react';
import { RemoteMCPServerInput, EnvironmentVariable } from '@/types';
import { RemoteMCPServerSchema } from '@/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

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
    } catch (error: unknown) {
      const newErrors: Record<string, string> = {};
      if (error && typeof error === 'object' && 'errors' in error) {
        const zodError = error as { errors: Array<{ path: string[]; message: string }> };
        zodError.errors.forEach((err) => {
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
        <Label htmlFor="serverName" className="text-sm font-medium mb-2">
          Server Name *
        </Label>
        <Input
          type="text"
          id="serverName"
          value={formData.serverName}
          onChange={(e) => handleInputChange('serverName', e.target.value)}
          className={errors.serverName ? 'border-destructive' : ''}
          placeholder="e.g., Context7, GitHub Copilot"
        />
        {errors.serverName && (
          <p className="mt-1 text-sm text-destructive">{errors.serverName}</p>
        )}
      </div>

      {/* Server URL */}
      <div>
        <Label htmlFor="serverUrl" className="text-sm font-medium mb-2">
          Server URL *
        </Label>
        <Input
          type="url"
          id="serverUrl"
          value={formData.serverUrl}
          onChange={(e) => handleInputChange('serverUrl', e.target.value)}
          className={errors.serverUrl ? 'border-destructive' : ''}
          placeholder="https://mcp.example.com/mcp"
        />
        {errors.serverUrl && (
          <p className="mt-1 text-sm text-destructive">{errors.serverUrl}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description" className="text-sm font-medium mb-2">
          Description (Optional)
        </Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={3}
          placeholder="Brief description of what this MCP server does..."
        />
      </div>

      {/* Environment Variables */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <Label className="text-sm font-medium">
            Environment Variables
          </Label>
          <Button
            type="button"
            onClick={addEnvironmentVariable}
            size="sm"
            className="rounded-full"
          >
            + Add Variable
          </Button>
        </div>

        {formData.environmentVariables.map((envVar, index) => (
          <div key={index} className="flex gap-3 mb-3 items-end">
            <div className="flex-1">
              <Input
                type="text"
                value={envVar.key}
                onChange={(e) => handleEnvironmentVariableChange(index, 'key', e.target.value)}
                placeholder="Variable name (e.g., API_KEY)"
              />
            </div>
            <div className="flex-1">
              <Input
                type={envVar.isSecret ? 'password' : 'text'}
                value={envVar.value}
                onChange={(e) => handleEnvironmentVariableChange(index, 'value', e.target.value)}
                placeholder={envVar.isSecret ? 'Secret value' : 'Variable value'}
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`secret-${index}`}
                  checked={envVar.isSecret}
                  onCheckedChange={(checked) => handleEnvironmentVariableChange(index, 'isSecret', checked)}
                />
                <Label htmlFor={`secret-${index}`} className="text-sm">
                  Secret
                </Label>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeEnvironmentVariable(index)}
                className="text-destructive hover:text-destructive/80 text-xl font-bold p-1 h-auto"
              >
                ×
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
