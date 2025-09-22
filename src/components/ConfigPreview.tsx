'use client';

import { useState } from 'react';
import { ConfigPreviewProps } from '@/types';

interface ExtendedConfigPreviewProps extends ConfigPreviewProps {
  description?: string;
}

export default function ConfigPreview({ title, config, fileName, description }: ExtendedConfigPreviewProps) {
  const [showCopyToast, setShowCopyToast] = useState(false);

  const handleCopyConfig = async () => {
    try {
      const configText = JSON.stringify(config, null, 2);
      await navigator.clipboard.writeText(configText);
      setShowCopyToast(true);
      setTimeout(() => setShowCopyToast(false), 2000);
    } catch (error) {
      console.error('Failed to copy config:', error);
    }
  };

  return (
    <div className="relative bg-navy-800 border border-navy-600 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 h-96 flex flex-col">
      <div className="mb-4 flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-lg text-white">{title}</h3>
          <button
            onClick={handleCopyConfig}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105 shadow-md"
          >
            📋 Copy
          </button>
        </div>
        {description && (
          <p className="text-sm text-blue-200 mb-2">{description}</p>
        )}
        <p className="text-sm text-blue-300">
          File: <code className="bg-navy-700 text-blue-100 px-2 py-1 rounded text-xs">{fileName}</code>
        </p>
      </div>
      <div className="flex-1 overflow-hidden">
        <pre className="bg-gray-900 text-teal-400 p-4 rounded-lg text-xs sm:text-sm h-full overflow-auto border border-navy-600">
          {JSON.stringify(config, null, 2)}
        </pre>
      </div>
      
      {/* Copy Toast */}
      {showCopyToast && (
        <div className="absolute top-2 right-2 bg-teal-600 text-white px-3 py-1 rounded-full text-xs font-medium animate-bounce z-10">
          ✅ Copied!
        </div>
      )}
    </div>
  );
}
