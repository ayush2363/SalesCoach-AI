import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface RouteParams {
  params: Promise<{ id: string; inviteId: string }>;
}

// DELETE /api/organizations/[id]/invitations/[inviteId] - Revoke invitation
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id, inviteId } = await params;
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

    // Check if user is admin/owner
    const { data: membership } = await supabase
      .from('organization_members')
      .select('role')
      .eq('organization_id', id)
      .eq('user_id', user.id)
      .single();

    if (!membership || !['owner', 'admin'].includes(membership.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'Not authorized' } },
        { status: 403 }
      );
    }

    // Check if invitation exists and belongs to this org
    const { data: invitation } = await supabase
      .from('organization_invitations')
      .select('id')
      .eq('id', inviteId)
      .eq('organization_id', id)
      .single();

    if (!invitation) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Invitation not found' } },
        { status: 404 }
      );
    }

    // Delete invitation
    const { error } = await supabase
      .from('organization_invitations')
      .delete()
      .eq('id', inviteId);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      data: { message: 'Invitation revoked successfully' },
    });
  } catch (error) {
    console.error('[API] Revoke invitation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'DELETE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to revoke invitation',
        },
      },
      { status: 500 }
    );
  }
}
