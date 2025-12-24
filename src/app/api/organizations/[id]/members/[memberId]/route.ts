import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { transformDbOrganizationMember } from '@/lib/organization';

interface RouteParams {
  params: Promise<{ id: string; memberId: string }>;
}

// PATCH /api/organizations/[id]/members/[memberId] - Update member role
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id, memberId } = await params;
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

    // Check if current user is admin/owner
    const { data: currentMembership } = await supabase
      .from('organization_members')
      .select('role')
      .eq('organization_id', id)
      .eq('user_id', user.id)
      .single();

    if (!currentMembership || !['owner', 'admin'].includes(currentMembership.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'Not authorized' } },
        { status: 403 }
      );
    }

    // Get target member
    const { data: targetMember } = await supabase
      .from('organization_members')
      .select('*')
      .eq('id', memberId)
      .eq('organization_id', id)
      .single();

    if (!targetMember) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Member not found' } },
        { status: 404 }
      );
    }

    // Cannot modify owners
    if (targetMember.role === 'owner') {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'FORBIDDEN', message: 'Cannot modify owner role' },
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { role } = body;

    // Validate role
    if (!['admin', 'member'].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid role. Must be admin or member.' },
        },
        { status: 400 }
      );
    }

    // Update member role
    const { data: updatedMember, error } = await supabase
      .from('organization_members')
      .update({ role })
      .eq('id', memberId)
      .select(
        `
        *,
        profiles:user_id (
          id,
          email,
          full_name,
          avatar_url
        )
      `
      )
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      data: transformDbOrganizationMember(updatedMember),
    });
  } catch (error) {
    console.error('[API] Update member error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UPDATE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to update member',
        },
      },
      { status: 500 }
    );
  }
}

// DELETE /api/organizations/[id]/members/[memberId] - Remove member
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id, memberId } = await params;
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

    // Get target member
    const { data: targetMember } = await supabase
      .from('organization_members')
      .select('*')
      .eq('id', memberId)
      .eq('organization_id', id)
      .single();

    if (!targetMember) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Member not found' } },
        { status: 404 }
      );
    }

    // Check if user is removing themselves or is an admin/owner
    const isRemovingSelf = targetMember.user_id === user.id;

    if (!isRemovingSelf) {
      // Check if current user is admin/owner
      const { data: currentMembership } = await supabase
        .from('organization_members')
        .select('role')
        .eq('organization_id', id)
        .eq('user_id', user.id)
        .single();

      if (!currentMembership || !['owner', 'admin'].includes(currentMembership.role)) {
        return NextResponse.json(
          { success: false, error: { code: 'FORBIDDEN', message: 'Not authorized' } },
          { status: 403 }
        );
      }
    }

    // Cannot remove owners
    if (targetMember.role === 'owner') {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'FORBIDDEN', message: 'Cannot remove the owner' },
        },
        { status: 403 }
      );
    }

    // Remove member
    const { error } = await supabase
      .from('organization_members')
      .delete()
      .eq('id', memberId);

    if (error) {
      throw error;
    }

    // Clear organization_id from user's profile
    await supabase
      .from('profiles')
      .update({ organization_id: null })
      .eq('id', targetMember.user_id);

    return NextResponse.json({
      success: true,
      data: { message: 'Member removed successfully' },
    });
  } catch (error) {
    console.error('[API] Remove member error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'DELETE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to remove member',
        },
      },
      { status: 500 }
    );
  }
}
