'use client';

import { useState } from 'react';
import ConfigurationForm from '@/components/ConfigurationForm';
import ConfigPreview from '@/components/ConfigPreview';
import { generateMCPConfigurations, generateMarkdownDocumentation } from '@/lib/config-generators';
import { RemoteMCPServerInput } from '@/types';
import { MCP_CLIENTS } from '@/config/mcp-clients';

export default function Home() {
  const [config, setConfig] = useState<RemoteMCPServerInput | null>(null);
  const [showToast, setShowToast] = useState(false);

  const handleConfigChange = (newConfig: RemoteMCPServerInput) => {
    setConfig(newConfig);
  };

  const handleCopyMarkdown = async () => {
    if (!config) return;

    try {
      const markdown = generateMarkdownDocumentation(config);
      await navigator.clipboard.writeText(markdown);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const mcpConfigs = config ? generateMCPConfigurations(config) : null;

  return (
    <div className="min-h-screen bg-navy-900 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            MCP Configuration Generator
          </h1>
          <p className="text-lg text-blue-200 max-w-2xl mx-auto">
            Generate installation instructions for your MCP server across {MCP_CLIENTS.length} supported clients
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-navy-800 rounded-xl shadow-xl p-4 sm:p-6 mb-8 border border-navy-600">
          <ConfigurationForm onConfigChange={handleConfigChange} />
        </div>

        {/* Export Button */}
        <div className="flex justify-center mb-8">
          <button
            onClick={handleCopyMarkdown}
            disabled={!config}
            className={`px-8 py-4 rounded-full font-medium flex items-center gap-3 text-sm sm:text-base transition-all duration-200 ${
              config
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            📋 Copy Installation Guide (Markdown)
          </button>
        </div>

        {/* Preview Grid */}
        {mcpConfigs && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
            {MCP_CLIENTS.map(client => (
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

        {/* Toast Notification */}
        {showToast && (
          <div className="fixed bottom-4 right-4 bg-teal-600 text-white px-6 py-3 rounded-full shadow-lg z-50 animate-bounce">
            ✅ Installation guide copied to clipboard!
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-navy-600">
          <div className="text-center">
            <p className="text-blue-200 text-sm">
              Made with ❤️ by <a href="https://koladev.xyz" target="_blank" rel="noopener noreferrer" className="text-teal-400 font-medium hover:text-teal-300 transition-colors duration-200">Koladev</a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}