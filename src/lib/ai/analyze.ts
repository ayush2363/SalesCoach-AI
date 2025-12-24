/**
 * Call Analysis Service
 *
 * Main entry point for analyzing sales calls.
 * Uses a single AI call to analyze the entire transcript.
 */

import { getAIProvider, isAIConfigured } from './providers';
import { runAnalysisWorkflow } from './graphs';
import type {
  ScoreBreakdown,
  Objection,
  CoachingFeedback,
  CallMetrics,
} from '@/types';

export interface AnalysisResult {
  summary: string;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  objections: Objection[];
  coachingTips: CoachingFeedback;
  metrics: CallMetrics;
}

export interface AnalysisOptions {
  /**
   * Use mock data instead of real AI analysis (for development)
   */
  useMock?: boolean;
}

/**
 * Analyze a sales call transcript
 *
 * This is the main entry point for call analysis.
 * It uses a single AI call to analyze the raw transcript text.
 */
export async function analyzeCall(
  transcriptText: string,
  options?: AnalysisOptions
): Promise<AnalysisResult> {
  // Return mock data if requested or if AI is not configured
  if (options?.useMock || !isAIConfigured()) {
    console.log('[Analysis] Using mock analysis data');
    return getMockAnalysis();
  }

  try {
    const provider = getAIProvider();
    console.log(`[Analysis] Running single-call analysis with ${provider.getProviderName()}`);
    console.log(`[Analysis] Transcript length: ${transcriptText.length} characters`);

    const result = await runAnalysisWorkflow(provider, transcriptText);

    if (result.errors.length > 0) {
      console.warn('[Analysis] Completed with errors:', result.errors);
    }

    return {
      summary: result.summary,
      score: result.score,
      scoreBreakdown: result.scoreBreakdown,
      objections: result.objections,
      coachingTips: result.coachingTips,
      metrics: result.metrics,
    };
  } catch (error) {
    console.error('[Analysis] Failed:', error);
    throw new Error(
      `Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Generate mock analysis for development/testing
 */
function getMockAnalysis(): AnalysisResult {
  return {
    summary:
      'This was a productive discovery call where the rep effectively identified key pain points around scaling coaching efforts. The conversation was well-balanced, and clear next steps were established for a follow-up demo.',
    score: 78,
    scoreBreakdown: {
      overall: 78,
      categories: {
        discovery: {
          score: 85,
          weight: 0.25,
          reasoning: 'Asked excellent discovery questions to understand customer needs.',
        },
        talkRatio: {
          score: 80,
          weight: 0.20,
          actual: 45,
          ideal: [40, 60],
          reasoning: 'Good balance between talking and listening.',
        },
        objectionHandling: {
          score: 70,
          weight: 0.20,
          reasoning: 'Addressed main concerns but could probe deeper.',
        },
        nextSteps: {
          score: 75,
          weight: 0.15,
          hasNextStep: true,
          commitmentStrength: 'moderate',
          reasoning: 'Clear follow-up planned but could be more specific.',
        },
        rapport: {
          score: 80,
          weight: 0.10,
          reasoning: 'Good rapport building, friendly tone throughout.',
        },
        technicalAccuracy: {
          score: 75,
          weight: 0.10,
          reasoning: 'Accurate product knowledge demonstrated.',
        },
      },
    },
    objections: [
      {
        id: 'obj-1',
        text: 'The pricing seems a bit high compared to other solutions.',
        type: 'pricing',
        timestamp: 245,
        addressed: true,
        handling: 'well',
        repResponse:
          'I understand the investment is significant. Let me break down the ROI you can expect...',
      },
    ],
    coachingTips: {
      summary:
        'Strong discovery call with excellent question flow. Focus on strengthening timeline objection handling and being more specific about next steps.',
      strengths: [
        {
          title: 'Strong Discovery Questions',
          description:
            'Asked probing questions that uncovered real pain points around scaling coaching efforts.',
          timestamp: 26,
          quote: "I'd love to understand more about your current sales process.",
        },
        {
          title: 'Active Listening',
          description: 'Demonstrated active listening by summarizing prospect statements accurately.',
          timestamp: 81,
        },
        {
          title: 'Value Connection',
          description: 'Connected product benefits directly to expressed pain points.',
        },
      ],
      improvements: [
        {
          title: 'Timeline Objection Handling',
          description:
            'The timeline objection could have been handled more thoroughly with specific implementation milestones.',
          priority: 'medium',
          timestamp: 380,
          suggestion: 'Offer a phased implementation approach for prospects with tight timelines.',
        },
        {
          title: 'Next Steps Specificity',
          description: 'Next steps were established but could be more concrete.',
          priority: 'low',
          suggestion: 'Always confirm the exact date, time, and agenda for follow-up meetings.',
        },
      ],
      actionItems: [
        {
          task: 'Practice the LACE method for handling timeline objections',
          type: 'practice',
          resource: 'Objection Handling Playbook - Chapter 4',
        },
        {
          task: 'Review competitive positioning deck',
          type: 'study',
          resource: 'Sales Enablement > Competitive Intel',
        },
      ],
    },
    metrics: {
      talkRatio: 45,
      questionCount: 8,
      longestMonologue: 45,
      fillerWordCount: 3,
      sentiment: 'neutral',
      engagementScore: 70,
    },
  };
}

// Re-export utilities
export { getAIProvider, isAIConfigured, getAvailableProviders } from './providers';
