'use client';

import React, { useState } from 'react';
import { MCPServerInput, EnvironmentVariable, MCPServerSchema } from '@/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface ConfigurationFormProps {
  onConfigChange: (config: MCPServerInput) => void;
}

export default function ConfigurationForm({ onConfigChange }: ConfigurationFormProps) {
  const [formData, setFormData] = useState<MCPServerInput>({
    serverType: 'remote',
    serverName: '',
    serverUrl: '',
    description: '',
    environmentVariables: [],
  } as MCPServerInput);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string | 'remote' | 'package' | 'local') => {
    let newData = { ...formData, [field]: value } as Record<string, unknown>;
    
    // If server type is changing, reset irrelevant fields
    if (field === 'serverType') {
      newData = {
        ...newData,
        // Reset all server-specific fields
        serverUrl: '',
        packageName: '',
        packageArgs: '',
        scriptPath: '',
        commandArgs: '',
        // Keep common fields
        serverName: newData.serverName,
        description: newData.description,
        environmentVariables: newData.environmentVariables,
      };
    }
    
    setFormData(newData as MCPServerInput);
    
    // Clear errors
    const newErrors = { ...errors };
    if (newErrors[field]) {
      newErrors[field] = '';
    }
    
    // If server type is changing, clear errors for all server-specific fields
    if (field === 'serverType') {
      newErrors.serverUrl = '';
      newErrors.packageName = '';
      newErrors.packageArgs = '';
      newErrors.scriptPath = '';
      newErrors.commandArgs = '';
    }
    
    setErrors(newErrors);
    
    // Validate and update config
    validateAndUpdateConfig(newData as MCPServerInput);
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

  const validateAndUpdateConfig = (data: MCPServerInput) => {
    try {
      const validatedData = MCPServerSchema.parse(data);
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
      
      // Still call onConfigChange even if validation fails, so the UI can update
      // This allows the form to show the current state even with validation errors
      onConfigChange(data);
    }
  };

  return (
    <div className="space-y-6">
      {/* Server Type Selection */}
      <div>
        <Label className="text-sm font-medium mb-3 block">
          Server Type *
        </Label>
        <RadioGroup
          value={formData.serverType}
          onValueChange={(value: 'remote' | 'package' | 'local') => handleInputChange('serverType', value)}
          className="flex gap-6"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="remote" id="remote" />
            <Label htmlFor="remote">Remote Server (URL)</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="package" id="package" />
            <Label htmlFor="package">Package Server (npx)</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="local" id="local" />
            <Label htmlFor="local">Local Command (node)</Label>
          </div>
        </RadioGroup>
      </div>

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

      {/* Conditional Fields based on Server Type */}
      {formData.serverType === 'remote' ? (
        <div>
          <Label htmlFor="serverUrl" className="text-sm font-medium mb-2">
            Server URL *
          </Label>
          <Input
            type="url"
            id="serverUrl"
            value={formData.serverUrl || ''}
            onChange={(e) => handleInputChange('serverUrl', e.target.value)}
            className={errors.serverUrl ? 'border-destructive' : ''}
            placeholder="https://mcp.example.com/mcp"
          />
          {errors.serverUrl && (
            <p className="mt-1 text-sm text-destructive">{errors.serverUrl}</p>
          )}
        </div>
      ) : formData.serverType === 'package' ? (
        <>
          <div>
            <Label htmlFor="packageName" className="text-sm font-medium mb-2">
              Package Name *
            </Label>
            <Input
              type="text"
              id="packageName"
              value={formData.packageName || ''}
              onChange={(e) => handleInputChange('packageName', e.target.value)}
              className={errors.packageName ? 'border-destructive' : ''}
              placeholder="e.g., slack-mcp-server@latest"
            />
            {errors.packageName && (
              <p className="mt-1 text-sm text-destructive">{errors.packageName}</p>
            )}
          </div>
          <div>
            <Label htmlFor="packageArgs" className="text-sm font-medium mb-2">
              Package Arguments (Optional)
            </Label>
            <Input
              type="text"
              id="packageArgs"
              value={formData.packageArgs || ''}
              onChange={(e) => handleInputChange('packageArgs', e.target.value)}
              placeholder="e.g., --transport stdio"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Space-separated arguments to pass to the package
            </p>
          </div>
        </>
      ) : (
        <>
          <div>
            <Label htmlFor="scriptPath" className="text-sm font-medium mb-2">
              Script Path *
            </Label>
            <Input
              type="text"
              id="scriptPath"
              value={formData.scriptPath || ''}
              onChange={(e) => handleInputChange('scriptPath', e.target.value)}
              className={errors.scriptPath ? 'border-destructive' : ''}
              placeholder="/absolute/path/to/your/script.js"
            />
            {errors.scriptPath && (
              <p className="mt-1 text-sm text-destructive">{errors.scriptPath}</p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              Absolute path to your Node.js script file
            </p>
          </div>
          <div>
            <Label htmlFor="commandArgs" className="text-sm font-medium mb-2">
              Command Arguments (Optional)
            </Label>
            <Input
              type="text"
              id="commandArgs"
              value={formData.commandArgs || ''}
              onChange={(e) => handleInputChange('commandArgs', e.target.value)}
              placeholder="e.g., --key=YOUR_API_KEY --sender=email@domain.com"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Space-separated arguments to pass to your script
            </p>
          </div>
        </>
      )}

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
            className="rounded-md"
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
