import { NextResponse } from 'next/server';

// GET /api/analytics/team - Get team analytics
export async function GET() {
  // Will be fully implemented in Phase 7
  return NextResponse.json({
    success: true,
    data: {
      reps: [],
      commonObjections: [],
      scoreTrend: [],
      coachingFocusAreas: [],
    },
  });
}
