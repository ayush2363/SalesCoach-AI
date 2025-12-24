import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateInviteToken, validateEmail } from '@/lib/organization';
import type { OrganizationInvitation } from '@/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

function transformInvitation(dbInvite: Record<string, unknown>): OrganizationInvitation {
  return {
    id: dbInvite.id as string,
    organizationId: dbInvite.organization_id as string,
    email: dbInvite.email as string,
    role: dbInvite.role as 'admin' | 'member',
    token: dbInvite.token as string,
    invitedBy: dbInvite.invited_by as string,
    expiresAt: dbInvite.expires_at as string,
    acceptedAt: dbInvite.accepted_at as string | null,
    createdAt: dbInvite.created_at as string,
  };
}

// GET /api/organizations/[id]/invitations - List pending invitations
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

    // Get pending invitations (not accepted)
    const { data: invitations, error } = await supabase
      .from('organization_invitations')
      .select('*')
      .eq('organization_id', id)
      .is('accepted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      data: (invitations || []).map(transformInvitation),
    });
  } catch (error) {
    console.error('[API] Get invitations error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch invitations',
        },
      },
      { status: 500 }
    );
  }
}

// POST /api/organizations/[id]/invitations - Create invitation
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
    const { email, role = 'member' } = body;

    // Validate email
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: emailValidation.error },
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

    // Check if user with this email is already in an organization
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id, organization_id')
      .eq('email', email.toLowerCase())
      .single();

    if (existingProfile?.organization_id) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'ALREADY_IN_ORG',
            message: 'This user already belongs to an organization',
          },
        },
        { status: 400 }
      );
    }

    // Check for existing pending invitation
    const { data: existingInvitation } = await supabase
      .from('organization_invitations')
      .select('id')
      .eq('organization_id', id)
      .eq('email', email.toLowerCase())
      .is('accepted_at', null)
      .single();

    if (existingInvitation) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'ALREADY_INVITED',
            message: 'An invitation has already been sent to this email',
          },
        },
        { status: 400 }
      );
    }

    // Generate invite token
    const token = generateInviteToken();

    // Create invitation
    const { data: invitation, error } = await supabase
      .from('organization_invitations')
      .insert({
        organization_id: id,
        email: email.toLowerCase(),
        role,
        token,
        invited_by: user.id,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        // Unique violation
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'ALREADY_INVITED',
              message: 'An invitation has already been sent to this email',
            },
          },
          { status: 400 }
        );
      }
      throw error;
    }

    // TODO: Send invitation email (can use Supabase's built-in email or Resend)
    // For now, we'll just return the token which can be used to construct the invite link
    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}`;

    return NextResponse.json(
      {
        success: true,
        data: {
          ...transformInvitation(invitation),
          inviteUrl, // Include for development/testing
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API] Create invitation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CREATE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to create invitation',
        },
      },
      { status: 500 }
    );
  }
}
