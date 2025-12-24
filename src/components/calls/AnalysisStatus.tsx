'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Sparkles,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface AnalysisStatusProps {
  callId: string;
  status: 'pending' | 'processing' | 'analyzed' | 'error';
  errorMessage?: string;
}

export function AnalysisStatus({ callId, status, errorMessage }: AnalysisStatusProps) {
  const router = useRouter();
  const [isRetrying, setIsRetrying] = useState(false);

  // Poll for status updates when processing
  useEffect(() => {
    if (status !== 'processing') return;

    const interval = setInterval(() => {
      router.refresh();
    }, 3000);

    return () => clearInterval(interval);
  }, [status, router]);

  const handleRetry = async () => {
    setIsRetrying(true);
    toast.loading('Retrying analysis...', { id: 'retry' });

    try {
      const response = await fetch(`/api/calls/${callId}/analyze`, {
        method: 'POST',
      });
      const result = await response.json();

      if (result.success) {
        toast.success('Analysis complete!', { id: 'retry' });
        router.refresh();
      } else {
        toast.error(result.error?.message || 'Analysis failed', { id: 'retry' });
      }
    } catch (error) {
      toast.error('Failed to retry analysis', { id: 'retry' });
    } finally {
      setIsRetrying(false);
    }
  };

  // Don't show anything when analyzed
  if (status === 'analyzed') {
    return null;
  }

  return (
    <Card
      className={cn(
        'transition-all',
        status === 'error'
          ? 'border-red-200 bg-gradient-to-br from-red-50 to-orange-50/50'
          : 'border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50/50'
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {status === 'pending' && (
              <>
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-blue-900">Analysis Pending</p>
                    <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                      Queued
                    </Badge>
                  </div>
                  <p className="text-sm text-blue-700">
                    Your call is queued for AI analysis...
                  </p>
                </div>
              </>
            )}

            {status === 'processing' && (
              <>
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-blue-600 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-blue-900">Analyzing Call</p>
                    <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                  </div>
                  <p className="text-sm text-blue-700">
                    AI is analyzing your call. This may take a minute...
                  </p>
                </div>
              </>
            )}

            {status === 'error' && (
              <>
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-red-900">Analysis Failed</p>
                    <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200">
                      Error
                    </Badge>
                  </div>
                  <p className="text-sm text-red-700">
                    {errorMessage || 'An error occurred during analysis.'}
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {status === 'pending' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRetry}
                disabled={isRetrying}
                className="bg-white"
              >
                {isRetrying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Analyze Now
                  </>
                )}
              </Button>
            )}

            {status === 'error' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRetry}
                disabled={isRetrying}
                className="bg-white border-red-200 hover:bg-red-50"
              >
                {isRetrying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Retry
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
