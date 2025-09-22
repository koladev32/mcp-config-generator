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
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-4">
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground text-center md:text-left">
                MCP Configuration Generator
              </h1>
              <Button
                variant="outline"
                size="sm"
                className="rounded-md self-center md:self-auto"
                onClick={() => window.open('https://github.com/koladev32/mcp-config-generator', '_blank', 'noopener,noreferrer')}
              >
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
                </svg>
                GitHub
              </Button>
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-center md:text-left md:mx-0">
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
          <div className="flex justify-center md:justify-start mb-8">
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