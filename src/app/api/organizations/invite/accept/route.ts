import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { transformDbOrganization } from '@/lib/organization';

// POST /api/organizations/invite/accept - Accept invitation
export async function POST(request: Request) {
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

    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invitation token is required' },
        },
        { status: 400 }
      );
    }

    // Check if user already belongs to an organization
    const { data: existingMembership } = await supabase
      .from('organization_members')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (existingMembership) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'ALREADY_IN_ORG',
            message: 'You already belong to an organization',
          },
        },
        { status: 400 }
      );
    }

    // Find invitation by token
    const { data: invitation, error: inviteError } = await supabase
      .from('organization_invitations')
      .select(
        `
        *,
        organizations (*)
      `
      )
      .eq('token', token)
      .is('accepted_at', null)
      .single();

    if (inviteError || !invitation) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'INVALID_TOKEN', message: 'Invalid or expired invitation' },
        },
        { status: 400 }
      );
    }

    // Check if invitation has expired
    if (new Date(invitation.expires_at) < new Date()) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'EXPIRED', message: 'This invitation has expired' },
        },
        { status: 400 }
      );
    }

    // Check if invitation is for this user's email
    if (invitation.email.toLowerCase() !== user.email?.toLowerCase()) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'EMAIL_MISMATCH',
            message: 'This invitation was sent to a different email address',
          },
        },
        { status: 400 }
      );
    }

    // Add user to organization
    const { error: memberError } = await supabase.from('organization_members').insert({
      organization_id: invitation.organization_id,
      user_id: user.id,
      role: invitation.role,
      invited_by: invitation.invited_by,
      invited_at: invitation.created_at,
      joined_at: new Date().toISOString(),
    });

    if (memberError) {
      console.error('[API] Accept invite - add member error:', memberError);
      throw memberError;
    }

    // Mark invitation as accepted
    await supabase
      .from('organization_invitations')
      .update({ accepted_at: new Date().toISOString() })
      .eq('id', invitation.id);

    // Update user's profile with organization_id
    await supabase
      .from('profiles')
      .update({ organization_id: invitation.organization_id })
      .eq('id', user.id);

    const organization = invitation.organizations
      ? transformDbOrganization(invitation.organizations as unknown as import('@/types').DbOrganization)
      : null;

    return NextResponse.json({
      success: true,
      data: {
        organization,
        role: invitation.role,
        message: 'You have successfully joined the organization',
      },
    });
  } catch (error) {
    console.error('[API] Accept invitation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'ACCEPT_ERROR',
          message: error instanceof Error ? error.message : 'Failed to accept invitation',
        },
      },
      { status: 500 }
    );
  }
}

// GET /api/organizations/invite/accept?token=xxx - Get invitation details (for display)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Token is required' },
        },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Find invitation by token (public endpoint - no auth required to view)
    const { data: invitation, error } = await supabase
      .from('organization_invitations')
      .select(
        `
        id,
        email,
        role,
        expires_at,
        accepted_at,
        organizations (
          id,
          name,
          slug,
          logo_url
        )
      `
      )
      .eq('token', token)
      .single();

    if (error || !invitation) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'NOT_FOUND', message: 'Invitation not found' },
        },
        { status: 404 }
      );
    }

    // Check if already accepted
    if (invitation.accepted_at) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'ALREADY_ACCEPTED', message: 'This invitation has already been accepted' },
        },
        { status: 400 }
      );
    }

    // Check if expired
    if (new Date(invitation.expires_at) < new Date()) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'EXPIRED', message: 'This invitation has expired' },
        },
        { status: 400 }
      );
    }

    // Cast organizations to the correct type (Supabase returns it as a single object for FK relations)
    const org = invitation.organizations as unknown as { id: string; name: string; slug: string; logo_url: string | null } | null;

    return NextResponse.json({
      success: true,
      data: {
        email: invitation.email,
        role: invitation.role,
        expiresAt: invitation.expires_at,
        organization: org
          ? {
              id: org.id,
              name: org.name,
              slug: org.slug,
              logoUrl: org.logo_url,
            }
          : null,
      },
    });
  } catch (error) {
    console.error('[API] Get invitation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch invitation',
        },
      },
      { status: 500 }
    );
  }
}
