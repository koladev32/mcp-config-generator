'use client';

import { ConfigPreviewProps } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface ExtendedConfigPreviewProps extends ConfigPreviewProps {
  description?: string;
}

export default function ConfigPreview({ title, config, fileName, description }: ExtendedConfigPreviewProps) {
  const handleCopyConfig = async () => {
    try {
      const configText = JSON.stringify(config, null, 2);
      await navigator.clipboard.writeText(configText);
      toast.success('Configuration copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy config:', error);
      toast.error('Failed to copy configuration');
    }
  };

  return (
    <Card className="h-96 flex flex-col hover:scale-105 transition-all duration-300">
      <CardHeader className="flex-shrink-0 pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <Button
            onClick={handleCopyConfig}
            size="sm"
            className="rounded-full"
          >
            Copy
          </Button>
        </div>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
        <p className="text-sm text-muted-foreground">
          File: <code className="bg-muted text-muted-foreground px-2 py-1 rounded text-xs">{fileName}</code>
        </p>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-4 pt-0">
        <pre className="bg-muted text-foreground p-4 rounded-lg text-xs sm:text-sm h-full overflow-auto border">
          {JSON.stringify(config, null, 2)}
        </pre>
      </CardContent>
    </Card>
  );
}
