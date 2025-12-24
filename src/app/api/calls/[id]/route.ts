import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserOrganization, getOrganizationMembers } from '@/lib/organization/get-user-organization';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/calls/[id] - Get single call
export async function GET(request: Request, { params }: RouteParams) {
  const { id } = await params;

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

    // Check organization membership for team access
    const { organization, role } = await getUserOrganization();
    const isAdmin = role === 'owner' || role === 'admin';

    let call = null;
    let error = null;

    if (organization && isAdmin) {
      // Admin can view any team member's call
      const members = await getOrganizationMembers(organization.id);
      const memberIds = members.map((m) => m.userId);

      const result = await supabase
        .from('calls')
        .select('*')
        .eq('id', id)
        .in('user_id', memberIds)
        .single();

      call = result.data;
      error = result.error;
    } else {
      // Regular user can only view their own calls
      const result = await supabase
        .from('calls')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      call = result.data;
      error = result.error;
    }

    if (error || !call) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Call not found' } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: call,
      isOwnCall: call.user_id === user.id,
    });
  } catch (error) {
    console.error('[API] Get call error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch call',
        },
      },
      { status: 500 }
    );
  }
}

// DELETE /api/calls/[id] - Delete call
export async function DELETE(request: Request, { params }: RouteParams) {
  const { id } = await params;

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

    const { error } = await supabase
      .from('calls')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      data: { id },
    });
  } catch (error) {
    console.error('[API] Delete call error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'DELETE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to delete call',
        },
      },
      { status: 500 }
    );
  }
}
