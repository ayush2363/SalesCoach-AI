import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { analyzeCall } from '@/lib/ai';
import { config } from '@/lib/config';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/calls/[id]/analyze - Trigger AI analysis
export async function POST(request: Request, { params }: RouteParams) {
  const { id } = await params;

  console.log('[API] Analyze call: Starting analysis for call:', id);

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.log('[API] Analyze call: Unauthorized - no user session');
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    console.log('[API] Analyze call: User authenticated:', user.id);

    // Fetch the call
    const { data: call, error: fetchError } = await supabase
      .from('calls')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (fetchError || !call) {
      console.log('[API] Analyze call: Call not found:', { id, fetchError });
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Call not found' } },
        { status: 404 }
      );
    }

    console.log('[API] Analyze call: Found call:', {
      id: call.id,
      title: call.title,
      transcriptTextLength: call.transcript_text?.length || 0,
      status: call.status,
    });

    if (!call.transcript_text || call.transcript_text.trim().length === 0) {
      console.log('[API] Analyze call: No transcript text found for call:', id);
      return NextResponse.json(
        { success: false, error: { code: 'NO_TRANSCRIPT', message: 'Call has no transcript' } },
        { status: 400 }
      );
    }

    // Update status to processing
    console.log('[API] Analyze call: Setting status to processing');
    await supabase.from('calls').update({ status: 'processing' }).eq('id', id);

    try {
      console.log('[API] Analyze call: Starting AI analysis with config:', {
        useMockAI: config.features.useMockAI,
        transcriptLength: call.transcript_text.length,
      });

      // Run AI analysis with raw transcript text (single AI call)
      const analysisResult = await analyzeCall(
        call.transcript_text,
        { useMock: config.features.useMockAI }
      );

      console.log('[API] Analyze call: AI analysis complete:', {
        score: analysisResult.score,
        summaryLength: analysisResult.summary?.length || 0,
        objectionsCount: analysisResult.objections?.length || 0,
      });

      // Update call with results
      const { error: updateError } = await supabase
        .from('calls')
        .update({
          summary: analysisResult.summary,
          score: analysisResult.score,
          score_breakdown: analysisResult.scoreBreakdown,
          metrics: analysisResult.metrics,
          objections: analysisResult.objections,
          coaching_tips: analysisResult.coachingTips,
          status: 'analyzed',
          error_message: null,
        })
        .eq('id', id);

      if (updateError) {
        console.error('[API] Analyze call: Failed to update call with results:', updateError);
        throw updateError;
      }

      console.log('[API] Analyze call: Successfully updated call with analysis results');
      return NextResponse.json({
        success: true,
        data: analysisResult,
      });
    } catch (analysisError) {
      console.error('[API] Analyze call: Analysis failed:', analysisError);

      // Update status to error
      await supabase
        .from('calls')
        .update({
          status: 'error',
          error_message: analysisError instanceof Error ? analysisError.message : 'Analysis failed',
        })
        .eq('id', id);

      throw analysisError;
    }
  } catch (error) {
    console.error('[API] Analyze call: Unhandled error:', error);

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'ANALYSIS_ERROR',
          message: error instanceof Error ? error.message : 'Analysis failed',
        },
      },
      { status: 500 }
    );
  }
}
