import { z } from 'zod';

export const EnvironmentVariableSchema = z.object({
  key: z.string().min(1, 'Environment variable key is required'),
  value: z.string().min(1, 'Environment variable value is required'),
  isSecret: z.boolean().default(false),
});

export const RemoteMCPServerSchema = z.object({
  serverName: z.string().min(1, 'Server name is required'),
  serverUrl: z.string().url('Must be a valid URL'),
  description: z.string().optional(),
  environmentVariables: z.array(EnvironmentVariableSchema).default([]),
});

export type EnvironmentVariable = z.infer<typeof EnvironmentVariableSchema>;
export type RemoteMCPServerInput = z.infer<typeof RemoteMCPServerSchema>;

export interface MCPClientConfig {
  [clientId: string]: object;
}

export interface ConfigPreviewProps {
  title: string;
  config: object;
  fileName: string;
}
