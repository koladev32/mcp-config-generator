import { z } from 'zod';

export const EnvironmentVariableSchema = z.object({
  key: z.string().min(1, 'Environment variable key is required'),
  value: z.string().min(1, 'Environment variable value is required'),
  isSecret: z.boolean().default(false),
});

export const MCPServerSchema = z.discriminatedUnion('serverType', [
  z.object({
    serverType: z.literal('remote'),
    serverName: z.string().min(1, 'Server name is required'),
    serverUrl: z.string().url('Must be a valid URL'),
    description: z.string().optional(),
    environmentVariables: z.array(EnvironmentVariableSchema).default([]),
  }),
  z.object({
    serverType: z.literal('package'),
    serverName: z.string().min(1, 'Server name is required'),
    packageName: z.string().min(1, 'Package name is required'),
    packageArgs: z.string().optional(),
    description: z.string().optional(),
    environmentVariables: z.array(EnvironmentVariableSchema).default([]),
  }),
  z.object({
    serverType: z.literal('local'),
    serverName: z.string().min(1, 'Server name is required'),
    scriptPath: z.string().min(1, 'Script path is required'),
    commandArgs: z.string().optional(),
    description: z.string().optional(),
    environmentVariables: z.array(EnvironmentVariableSchema).default([]),
  }),
]);

export type EnvironmentVariable = z.infer<typeof EnvironmentVariableSchema>;
export type MCPServerInput = z.infer<typeof MCPServerSchema>;

// Legacy type for backward compatibility
export type RemoteMCPServerInput = Extract<MCPServerInput, { serverType: 'remote' }>;

export interface MCPClientConfig {
  [clientId: string]: object;
}

export interface ConfigPreviewProps {
  title: string;
  config: object;
  fileName: string;
}
