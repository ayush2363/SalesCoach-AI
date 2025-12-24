/**
 * Call Analysis Workflow
 *
 * Single AI call that analyzes the entire sales call transcript
 * and returns comprehensive analysis results.
 */

import { BaseAIProvider, ChatMessage } from '../providers/base';
import type {
  ScoreBreakdown,
  Objection,
  CoachingFeedback,
  CallMetrics,
} from '@/types';

/**
 * Complete analysis result from a single AI call
 */
interface CompleteAnalysisResult {
  summary: string;
  score: number;
  scoreBreakdown: {
    discovery: { score: number; reasoning: string };
    talkRatio: { score: number; reasoning: string };
    objectionHandling: { score: number; reasoning: string };
    nextSteps: { score: number; reasoning: string; hasNextStep: boolean };
    rapport: { score: number; reasoning: string };
    technicalAccuracy: { score: number; reasoning: string };
  };
  objections: Array<{
    text: string;
    type: string;
    addressed: boolean;
    handling: string;
    repResponse?: string;
  }>;
  coaching: {
    summary: string;
    strengths: Array<{
      title: string;
      description: string;
      quote?: string;
    }>;
    improvements: Array<{
      title: string;
      description: string;
      priority: string;
      suggestion: string;
    }>;
    actionItems: Array<{
      task: string;
      type: string;
    }>;
  };
  metrics: {
    estimatedTalkRatio: number;
    questionCount: number;
    sentiment: string;
    engagementLevel: string;
  };
}

/**
 * System prompt for comprehensive call analysis
 */
const ANALYSIS_SYSTEM_PROMPT = `You are an expert sales coach and call analyst. You analyze sales call transcripts to provide actionable insights for sales representatives.

Your analysis should be:
- Specific and actionable
- Based on actual quotes and examples from the transcript
- Constructive and growth-oriented
- Balanced between strengths and areas for improvement`;

/**
 * Generate the analysis prompt
 */
function getAnalysisPrompt(transcript: string): string {
  return `Analyze this sales call transcript and provide a comprehensive analysis.

TRANSCRIPT:
${transcript}

Respond with a JSON object containing:

{
  "summary": "2-3 sentence summary of the call outcome and key points",
  "score": <overall score 0-100>,
  "scoreBreakdown": {
    "discovery": { "score": <0-100>, "reasoning": "brief explanation" },
    "talkRatio": { "score": <0-100>, "reasoning": "brief explanation" },
    "objectionHandling": { "score": <0-100>, "reasoning": "brief explanation" },
    "nextSteps": { "score": <0-100>, "reasoning": "brief explanation", "hasNextStep": <true/false> },
    "rapport": { "score": <0-100>, "reasoning": "brief explanation" },
    "technicalAccuracy": { "score": <0-100>, "reasoning": "brief explanation" }
  },
  "objections": [
    {
      "text": "the objection raised by prospect",
      "type": "pricing|timing|competition|authority|need|trust|other",
      "addressed": <true/false>,
      "handling": "well|partial|poorly|not_addressed",
      "repResponse": "how the rep responded (if addressed)"
    }
  ],
  "coaching": {
    "summary": "Overall coaching feedback in 1-2 sentences",
    "strengths": [
      { "title": "Strength name", "description": "What they did well", "quote": "relevant quote from transcript" }
    ],
    "improvements": [
      { "title": "Area to improve", "description": "What to work on", "priority": "high|medium|low", "suggestion": "Specific advice" }
    ],
    "actionItems": [
      { "task": "Specific action to take", "type": "practice|study|review" }
    ]
  },
  "metrics": {
    "estimatedTalkRatio": <estimated percentage of rep talking 0-100>,
    "questionCount": <number of questions asked by rep>,
    "sentiment": "positive|neutral|negative",
    "engagementLevel": "high|medium|low"
  }
}

Important:
- If the transcript format is unclear, do your best to identify speakers
- Provide at least 2 strengths and 2 improvements
- Be specific with quotes and examples
- Return ONLY valid JSON, no markdown`;
}

/**
 * Run the complete analysis with a single AI call
 */
export async function runAnalysisWorkflow(
  provider: BaseAIProvider,
  transcriptText: string
): Promise<{
  summary: string;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  objections: Objection[];
  coachingTips: CoachingFeedback;
  metrics: CallMetrics;
  errors: string[];
}> {
  const errors: string[] = [];

  console.log(`[Analysis] Starting single-call analysis with ${provider.getProviderName()}`);
  console.log(`[Analysis] Transcript length: ${transcriptText.length} characters`);

  try {
    const messages: ChatMessage[] = [
      { role: 'system', content: ANALYSIS_SYSTEM_PROMPT },
      { role: 'user', content: getAnalysisPrompt(transcriptText) },
    ];

    const result = await provider.completeJSON<CompleteAnalysisResult>(messages, {
      temperature: 0.3,
      maxTokens: 8192,
    });

    console.log('[Analysis] AI analysis complete, processing results');

    // Safely access nested properties with defaults
    const scoreBreakdown = result.scoreBreakdown || {};
    const coaching = result.coaching || {};
    const metrics = result.metrics || {};
    const objections = result.objections || [];

    // Transform the result into our expected format with safe defaults
    return {
      summary: result.summary || 'Analysis completed.',
      score: result.score || 0,
      scoreBreakdown: {
        overall: result.score || 0,
        categories: {
          discovery: {
            score: scoreBreakdown.discovery?.score || 0,
            weight: 0.25,
            reasoning: scoreBreakdown.discovery?.reasoning || 'Unable to analyze',
          },
          talkRatio: {
            score: scoreBreakdown.talkRatio?.score || 0,
            weight: 0.20,
            actual: metrics.estimatedTalkRatio || 50,
            ideal: [40, 60],
            reasoning: scoreBreakdown.talkRatio?.reasoning || 'Unable to analyze',
          },
          objectionHandling: {
            score: scoreBreakdown.objectionHandling?.score || 0,
            weight: 0.20,
            reasoning: scoreBreakdown.objectionHandling?.reasoning || 'Unable to analyze',
          },
          nextSteps: {
            score: scoreBreakdown.nextSteps?.score || 0,
            weight: 0.15,
            hasNextStep: scoreBreakdown.nextSteps?.hasNextStep || false,
            commitmentStrength: scoreBreakdown.nextSteps?.hasNextStep ? 'moderate' : 'weak',
            reasoning: scoreBreakdown.nextSteps?.reasoning || 'Unable to analyze',
          },
          rapport: {
            score: scoreBreakdown.rapport?.score || 0,
            weight: 0.10,
            reasoning: scoreBreakdown.rapport?.reasoning || 'Unable to analyze',
          },
          technicalAccuracy: {
            score: scoreBreakdown.technicalAccuracy?.score || 0,
            weight: 0.10,
            reasoning: scoreBreakdown.technicalAccuracy?.reasoning || 'Unable to analyze',
          },
        },
      },
      objections: objections.map((obj, index) => ({
        id: `obj-${index}`,
        text: obj.text || '',
        type: (obj.type || 'other') as Objection['type'],
        addressed: obj.addressed || false,
        handling: (obj.handling || 'not_addressed') as Objection['handling'],
        repResponse: obj.repResponse,
      })),
      coachingTips: {
        summary: coaching.summary || 'Analysis completed with partial results.',
        strengths: (coaching.strengths || []).map((s) => ({
          title: s.title || 'Strength',
          description: s.description || '',
          quote: s.quote,
        })),
        improvements: (coaching.improvements || []).map((i) => ({
          title: i.title || 'Area for improvement',
          description: i.description || '',
          priority: (i.priority || 'medium') as 'high' | 'medium' | 'low',
          suggestion: i.suggestion || '',
        })),
        actionItems: (coaching.actionItems || []).map((a) => ({
          task: a.task || '',
          type: (a.type || 'review') as 'practice' | 'study' | 'review',
        })),
      },
      metrics: {
        talkRatio: metrics.estimatedTalkRatio || 50,
        questionCount: metrics.questionCount || 0,
        longestMonologue: 0,
        fillerWordCount: 0,
        sentiment: (metrics.sentiment || 'neutral') as 'positive' | 'neutral' | 'negative',
        engagementScore: metrics.engagementLevel === 'high' ? 85 : metrics.engagementLevel === 'medium' ? 60 : 35,
      },
      errors,
    };
  } catch (error) {
    console.error('[Analysis] AI analysis failed:', error);
    errors.push(error instanceof Error ? error.message : 'Analysis failed');

    // Return default values on error
    return {
      summary: 'Unable to analyze call. Please try again.',
      score: 0,
      scoreBreakdown: getDefaultScoreBreakdown(),
      objections: [],
      coachingTips: getDefaultCoaching(),
      metrics: getDefaultMetrics(),
      errors,
    };
  }
}

// Helper functions for defaults
function getDefaultScoreBreakdown(): ScoreBreakdown {
  return {
    overall: 0,
    categories: {
      discovery: { score: 0, weight: 0.25, reasoning: 'Unable to analyze' },
      talkRatio: { score: 0, weight: 0.20, reasoning: 'Unable to analyze', actual: 50, ideal: [40, 60] },
      objectionHandling: { score: 0, weight: 0.20, reasoning: 'Unable to analyze' },
      nextSteps: { score: 0, weight: 0.15, reasoning: 'Unable to analyze', hasNextStep: false, commitmentStrength: 'weak' },
      rapport: { score: 0, weight: 0.10, reasoning: 'Unable to analyze' },
      technicalAccuracy: { score: 0, weight: 0.10, reasoning: 'Unable to analyze' },
    },
  };
}

function getDefaultCoaching(): CoachingFeedback {
  return {
    summary: 'Unable to generate coaching feedback.',
    strengths: [],
    improvements: [],
    actionItems: [],
  };
}

function getDefaultMetrics(): CallMetrics {
  return {
    talkRatio: 50,
    questionCount: 0,
    longestMonologue: 0,
    fillerWordCount: 0,
    sentiment: 'neutral',
    engagementScore: 50,
  };
}

// Legacy export for compatibility
export function formatTranscriptForAI(transcript: Array<{ speaker: string; speakerName: string; startTime: number; text: string }>): string {
  return transcript
    .map((segment) => {
      const mins = Math.floor(segment.startTime / 60);
      const secs = segment.startTime % 60;
      const time = `${mins}:${secs.toString().padStart(2, '0')}`;
      const speaker = segment.speaker === 'rep' ? 'Rep' : 'Prospect';
      return `[${time}] ${speaker} (${segment.speakerName}): ${segment.text}`;
    })
    .join('\n\n');
}
