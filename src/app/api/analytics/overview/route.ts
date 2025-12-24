import { NextResponse } from 'next/server';

// GET /api/analytics/overview - Get dashboard metrics
export async function GET() {
  // Will be fully implemented in Phase 4
  return NextResponse.json({
    success: true,
    data: {
      avgScore: 78,
      avgScoreTrend: 5,
      totalCalls: 127,
      avgTalkRatio: 48,
      coachingSessions: 24,
    },
  });
}
