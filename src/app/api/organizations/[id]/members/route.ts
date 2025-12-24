import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { transformDbOrganizationMember } from '@/lib/organization';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/organizations/[id]/members - List organization members
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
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

    // RLS will enforce that user can only see members of their own org
    const { data: members, error } = await supabase
      .from('organization_members')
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
      .eq('organization_id', id)
      .order('role', { ascending: true })
      .order('joined_at', { ascending: true });

    if (error) {
      throw error;
    }

    const transformedMembers = (members || []).map((member) =>
      transformDbOrganizationMember(member)
    );

    return NextResponse.json({
      success: true,
      data: transformedMembers,
    });
  } catch (error) {
    console.error('[API] Get members error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch members',
        },
      },
      { status: 500 }
    );
  }
}

// POST /api/organizations/[id]/members - Add member directly (for existing users)
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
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

    const body = await request.json();
    const { userId, role = 'member' } = body;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'User ID is required' },
        },
        { status: 400 }
      );
    }

    // Validate role
    if (!['admin', 'member'].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid role' },
        },
        { status: 400 }
      );
    }

    // Check if user exists
    const { data: targetUser } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single();

    if (!targetUser) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'NOT_FOUND', message: 'User not found' },
        },
        { status: 404 }
      );
    }

    // Check if user is already in an organization
    const { data: existingMembership } = await supabase
      .from('organization_members')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existingMembership) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'ALREADY_MEMBER', message: 'User already belongs to an organization' },
        },
        { status: 400 }
      );
    }

    // Add member
    const { data: newMember, error } = await supabase
      .from('organization_members')
      .insert({
        organization_id: id,
        user_id: userId,
        role,
        invited_by: user.id,
        invited_at: new Date().toISOString(),
        joined_at: new Date().toISOString(),
      })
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

    // Update user's profile with organization_id
    await supabase.from('profiles').update({ organization_id: id }).eq('id', userId);

    return NextResponse.json(
      {
        success: true,
        data: transformDbOrganizationMember(newMember),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API] Add member error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CREATE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to add member',
        },
      },
      { status: 500 }
    );
  }
}
