'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { RefreshCw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface ReAnalyzeButtonProps {
  callId: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export function ReAnalyzeButton({ callId, variant = 'outline', size = 'sm' }: ReAnalyzeButtonProps) {
  const router = useRouter();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleReAnalyze = async () => {
    setIsAnalyzing(true);
    toast.loading('Re-analyzing call...', { id: 'reanalyze' });

    try {
      const response = await fetch(`/api/calls/${callId}/analyze`, {
        method: 'POST',
      });
      const result = await response.json();

      if (result.success) {
        toast.success('Analysis complete!', { id: 'reanalyze' });
        router.refresh();
      } else {
        toast.error(result.error?.message || 'Analysis failed', { id: 'reanalyze' });
      }
    } catch (error) {
      toast.error('Failed to analyze call', { id: 'reanalyze' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleReAnalyze}
      disabled={isAnalyzing}
    >
      {isAnalyzing ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <RefreshCw className="h-4 w-4 mr-2" />
          Re-analyze
        </>
      )}
    </Button>
  );
}
