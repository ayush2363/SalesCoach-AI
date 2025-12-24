'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus, Upload, Lightbulb, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const uploadCallSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  prospectName: z.string().optional(),
  prospectCompany: z.string().optional(),
  transcript: z.string().min(100, 'Transcript must be at least 100 characters'),
});

type UploadCallFormData = z.infer<typeof uploadCallSchema>;

interface UploadCallDialogProps {
  trigger?: React.ReactNode;
}

export function UploadCallDialog({ trigger }: UploadCallDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UploadCallFormData>({
    resolver: zodResolver(uploadCallSchema),
    defaultValues: {
      title: '',
      prospectName: '',
      prospectCompany: '',
      transcript: '',
    },
  });

  const onSubmit = async (data: UploadCallFormData) => {
    try {
      // Create the call
      const createResponse = await fetch('/api/calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          prospectName: data.prospectName,
          prospectCompany: data.prospectCompany,
          transcriptText: data.transcript,
        }),
      });

      const createResult = await createResponse.json();

      if (!createResult.success) {
        throw new Error(createResult.error?.message || 'Failed to create call');
      }

      const callId = createResult.data.id;

      // Close dialog and redirect
      reset();
      setOpen(false);
      toast.success('Call uploaded successfully!');

      // Trigger analysis in background
      setIsAnalyzing(true);
      toast.loading('Analyzing call with AI...', { id: 'analyze' });

      fetch(`/api/calls/${callId}/analyze`, {
        method: 'POST',
      })
        .then((res) => res.json())
        .then((result) => {
          if (result.success) {
            toast.success('AI analysis complete!', { id: 'analyze' });
          } else {
            toast.error('Analysis failed. You can retry from the call page.', { id: 'analyze' });
          }
          router.refresh();
        })
        .catch(() => {
          toast.error('Analysis failed. You can retry from the call page.', { id: 'analyze' });
        })
        .finally(() => {
          setIsAnalyzing(false);
        });

      // Navigate to call page immediately (analysis runs in background)
      router.push(`/dashboard/calls/${callId}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to upload call');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="shadow-sm">
            <Plus className="h-4 w-4 mr-2" />
            Upload Call
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-blue-600" />
            Upload New Call
          </DialogTitle>
          <DialogDescription>
            Paste your call transcript to get AI-powered analysis and coaching insights.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-4">
          {/* Call Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-gray-700">
              Call Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g., Discovery Call - Acme Corp"
              className={cn(
                errors.title && 'border-red-300 focus:border-red-500'
              )}
              {...register('title')}
            />
            {errors.title && (
              <p className="text-sm text-red-500">{errors.title.message}</p>
            )}
          </div>

          {/* Prospect Info Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="prospectName" className="text-gray-700">
                Prospect Name
              </Label>
              <Input
                id="prospectName"
                placeholder="e.g., John Smith"
                {...register('prospectName')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prospectCompany" className="text-gray-700">
                Company
              </Label>
              <Input
                id="prospectCompany"
                placeholder="e.g., Acme Corp"
                {...register('prospectCompany')}
              />
            </div>
          </div>

          {/* Transcript */}
          <div className="space-y-2">
            <Label htmlFor="transcript" className="text-gray-700">
              Transcript <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="transcript"
              placeholder="Paste your call transcript here...

Example format:
Rep: Hi, thanks for taking my call today.
Prospect: No problem, I've been looking forward to learning more.
Rep: Great! Before we dive in, can you tell me about your current process?"
              className={cn(
                'min-h-[200px] font-mono text-sm',
                errors.transcript && 'border-red-300 focus:border-red-500'
              )}
              {...register('transcript')}
            />
            {errors.transcript && (
              <p className="text-sm text-red-500">{errors.transcript.message}</p>
            )}
          </div>

          {/* Tip */}
          <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <Lightbulb className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-medium">Tips for best results:</p>
              <ul className="mt-1 space-y-1 text-blue-700">
                <li>Format as &quot;Speaker: Text&quot; for accurate speaker detection</li>
                <li>Include timestamps if available (e.g., [0:30])</li>
                <li>Longer transcripts provide more detailed analysis</li>
              </ul>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setOpen(false);
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[140px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload & Analyze
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
