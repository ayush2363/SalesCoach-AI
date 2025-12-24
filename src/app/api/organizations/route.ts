import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  generateUniqueSlug,
  validateOrganizationName,
  transformDbOrganization,
} from '@/lib/organization';

// GET /api/organizations - Get user's organization
export async function GET() {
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

    // Get user's organization membership with organization data
    const { data: membership, error: membershipError } = await supabase
      .from('organization_members')
      .select(
        `
        *,
        organizations (*)
      `
      )
      .eq('user_id', user.id)
      .single();

    if (membershipError && membershipError.code !== 'PGRST116') {
      console.error('[API] Get organization error:', membershipError);
      throw membershipError;
    }

    if (!membership) {
      return NextResponse.json({
        success: true,
        data: {
          organization: null,
          membership: null,
        },
      });
    }

    const organization = membership.organizations
      ? transformDbOrganization(membership.organizations)
      : null;

    return NextResponse.json({
      success: true,
      data: {
        organization,
        membership: {
          id: membership.id,
          role: membership.role,
          joinedAt: membership.joined_at,
        },
      },
    });
  } catch (error) {
    console.error('[API] Get organization error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch organization',
        },
      },
      { status: 500 }
    );
  }
}

// POST /api/organizations - Create new organization
export async function POST(request: Request) {
  try {
    // Use regular client for auth verification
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

    // Use admin client for database operations (bypasses RLS)
    const adminClient = createAdminClient();

    // Check if user already belongs to an organization
    const { data: existingMembership } = await adminClient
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

    const body = await request.json();
    const { name } = body;

    // Validate name
    const validation = validateOrganizationName(name);
    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: validation.error },
        },
        { status: 400 }
      );
    }

    // Generate unique slug
    const slug = await generateUniqueSlug(name);

    // Create organization using admin client
    const { data: organization, error: orgError } = await adminClient
      .from('organizations')
      .insert({
        name: name.trim(),
        slug,
        settings: {},
      })
      .select()
      .single();

    if (orgError) {
      console.error('[API] Create organization error:', orgError);
      throw orgError;
    }

    // Add user as owner
    const { error: memberError } = await adminClient.from('organization_members').insert({
      organization_id: organization.id,
      user_id: user.id,
      role: 'owner',
      joined_at: new Date().toISOString(),
    });

    if (memberError) {
      console.error('[API] Create membership error:', memberError);
      // Rollback organization creation
      await adminClient.from('organizations').delete().eq('id', organization.id);
      throw memberError;
    }

    // Update user's profile with organization_id
    await adminClient
      .from('profiles')
      .update({ organization_id: organization.id })
      .eq('id', user.id);

    return NextResponse.json(
      {
        success: true,
        data: transformDbOrganization(organization),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API] Create organization error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CREATE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to create organization',
        },
      },
      { status: 500 }
    );
  }
}
