import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserOrganization, getOrganizationMembers, isUserOrgAdmin } from '@/lib/organization';

// GET /api/calls - Fetch calls list
export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    // Check for team query param
    const { searchParams } = new URL(request.url);
    const teamView = searchParams.get('team') === 'true';

    let calls;
    let members: { id: string; userId: string; user?: { fullName: string | null; email: string } }[] = [];

    if (teamView) {
      // Check if user is admin of an organization
      const { organization, role } = await getUserOrganization();
      const isAdmin = role === 'owner' || role === 'admin';

      if (organization && isAdmin) {
        // Fetch all team members
        members = await getOrganizationMembers(organization.id);
        const memberIds = members.map((m) => m.userId);

        // Fetch calls for all team members
        const { data, error } = await supabase
          .from('calls')
          .select('*')
          .in('user_id', memberIds)
          .order('created_at', { ascending: false });

        if (error) throw error;
        calls = data;
      } else {
        // Not an admin, just return own calls
        const { data, error } = await supabase
          .from('calls')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        calls = data;
      }
    } else {
      // Regular view - only user's calls
      const { data, error } = await supabase
        .from('calls')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      calls = data;
    }

    return NextResponse.json({
      success: true,
      data: calls || [],
      currentUserId: user.id,
      members: members.map((m) => ({
        id: m.userId,
        name: m.user?.fullName || m.user?.email || 'Unknown',
      })),
      pagination: {
        page: 1,
        pageSize: calls?.length || 0,
        total: calls?.length || 0,
        totalPages: 1,
      },
    });
  } catch (error) {
    console.error('[API] Fetch calls error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch calls',
        },
      },
      { status: 500 }
    );
  }
}

// POST /api/calls - Create new call
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.log('[API] Create call: Unauthorized - no user session');
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    console.log('[API] Create call: User authenticated:', user.id);

    const body = await request.json();
    const { title, prospectName, prospectCompany, transcriptText } = body;

    console.log('[API] Create call: Received data:', {
      title,
      prospectName,
      prospectCompany,
      transcriptTextLength: transcriptText?.length || 0,
      transcriptTextPreview: transcriptText?.substring(0, 200) || 'EMPTY',
    });

    // Validate
    if (!title || !transcriptText) {
      console.log('[API] Create call: Validation failed - missing title or transcript');
      return NextResponse.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Title and transcript are required' },
        },
        { status: 400 }
      );
    }

    // Create call record - save raw transcript text as-is
    const insertData = {
      user_id: user.id,
      title,
      prospect_name: prospectName || null,
      prospect_company: prospectCompany || null,
      date: new Date().toISOString(),
      duration: 0,
      transcript_text: transcriptText,
      status: 'pending',
    };

    console.log('[API] Create call: Inserting into database:', {
      ...insertData,
      transcript_text: `[${transcriptText.length} characters]`,
    });

    const { data: call, error } = await supabase
      .from('calls')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error('[API] Create call: Database error:', error);
      throw error;
    }

    console.log('[API] Create call: Success - created call:', call.id);
    return NextResponse.json({ success: true, data: call }, { status: 201 });
  } catch (error) {
    console.error('[API] Create call error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CREATE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to create call',
        },
      },
      { status: 500 }
    );
  }
}
