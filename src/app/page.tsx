'use client';

import { useState } from 'react';
import ConfigurationForm from '@/components/ConfigurationForm';
import ConfigPreview from '@/components/ConfigPreview';
import { generateMCPConfigurations, generateMarkdownDocumentation } from '@/lib/config-generators';
import { MCPServerInput } from '@/types';
import { MCP_CLIENTS } from '@/config/mcp-clients';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

export default function Home() {
  const [config, setConfig] = useState<MCPServerInput | null>(null);
  const [previousServerType, setPreviousServerType] = useState<string | null>(null);

  const handleConfigChange = (newConfig: MCPServerInput) => {
    // If server type changed, reset the config completely
    if (previousServerType && previousServerType !== newConfig.serverType) {
      setConfig(null);
      setPreviousServerType(newConfig.serverType);
      return;
    }
    
    setPreviousServerType(newConfig.serverType);
    setConfig(newConfig);
  };

  const handleCopyMarkdown = async () => {
    if (!config) return;

    try {
      const markdown = generateMarkdownDocumentation(config);
      await navigator.clipboard.writeText(markdown);
      toast.success('Installation guide copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      toast.error('Failed to copy installation guide');
    }
  };

  const mcpConfigs = config ? generateMCPConfigurations(config) : null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              MCP Configuration Generator
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Generate installation instructions for your MCP server across {MCP_CLIENTS.length} supported clients
            </p>
          </div>

          {/* Input Form */}
          <Card className="mb-8">
            <CardContent className="p-4 sm:p-6">
              <ConfigurationForm onConfigChange={handleConfigChange} />
            </CardContent>
          </Card>

          {/* Export Button */}
          <div className="flex justify-center mb-8">
            <Button
              onClick={handleCopyMarkdown}
              disabled={!config}
              size="lg"
              className="px-8 py-4 rounded-md font-medium flex items-center gap-3 text-sm sm:text-base"
            >
              Copy Installation Guide (Markdown)
            </Button>
          </div>

          {/* Preview Grid */}
          {mcpConfigs && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
              {(config?.serverType === 'local' 
                ? MCP_CLIENTS.filter(client => ['cursor', 'claude-desktop'].includes(client.id))
                : MCP_CLIENTS
              ).map(client => (
                <ConfigPreview
                  key={client.id}
                  title={client.name}
                  config={mcpConfigs[client.id]}
                  fileName={client.fileName}
                  description={client.description}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-8 pb-6 px-4 sm:px-6 lg:px-8 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <p className="text-muted-foreground text-sm">
              Made with ❤️ by <a href="https://koladev.xyz" target="_blank" rel="noopener noreferrer" className="text-primary font-medium hover:text-primary/80 transition-colors duration-200">Koladev</a>
            </p>
          </div>
        </div>
      </footer>
      
      <Toaster />
    </div>
  );
}