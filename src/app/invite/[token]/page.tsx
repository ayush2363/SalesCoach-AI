'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { getSupabaseClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, CheckCircle, XCircle, Loader2, Eye, EyeOff } from 'lucide-react';

interface InvitationData {
  id: string;
  email: string;
  role: string;
  expiresAt: string;
  organizationId: string;
  invitedBy: string;
  organization: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  } | null;
}

export default function AcceptInvitationPage() {
  const params = useParams();
  const token = params.token as string;
  const router = useRouter();

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);

  // Signup form
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Check auth and fetch invitation
  useEffect(() => {
    async function init() {
      const supabase = getSupabaseClient();

      // Check if user is logged in
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setIsLoggedIn(true);
        setCurrentUserEmail(user.email || null);
      }

      // Fetch invitation by token
      const { data: invite, error: inviteError } = await supabase
        .from('organization_invitations')
        .select(`
          id,
          email,
          role,
          expires_at,
          accepted_at,
          organization_id,
          invited_by,
          organizations (
            id,
            name,
            slug,
            logo_url
          )
        `)
        .eq('token', token)
        .single();

      if (inviteError || !invite) {
        setError('Invitation not found');
        setLoading(false);
        return;
      }

      if (invite.accepted_at) {
        setError('This invitation has already been accepted');
        setLoading(false);
        return;
      }

      if (new Date(invite.expires_at) < new Date()) {
        setError('This invitation has expired');
        setLoading(false);
        return;
      }

      const org = invite.organizations as unknown as {
        id: string;
        name: string;
        slug: string;
        logo_url: string | null;
      } | null;

      setInvitation({
        id: invite.id,
        email: invite.email,
        role: invite.role,
        expiresAt: invite.expires_at,
        organizationId: invite.organization_id,
        invitedBy: invite.invited_by,
        organization: org
          ? {
              id: org.id,
              name: org.name,
              slug: org.slug,
              logoUrl: org.logo_url,
            }
          : null,
      });
      setLoading(false);
    }

    init();
  }, [token]);

  // Handle signup and accept invitation
  const handleSignupAndAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitation) return;

    // Validate
    if (!fullName.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setAccepting(true);
    setError(null);

    try {
      const supabase = getSupabaseClient();

      // Create account
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: invitation.email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        setAccepting(false);
        return;
      }

      if (!authData.user) {
        setError('Failed to create account');
        setAccepting(false);
        return;
      }

      // Add user to organization
      const { error: memberError } = await supabase
        .from('organization_members')
        .insert({
          organization_id: invitation.organizationId,
          user_id: authData.user.id,
          role: invitation.role,
          invited_by: invitation.invitedBy,
          invited_at: new Date().toISOString(),
          joined_at: new Date().toISOString(),
        });

      if (memberError) {
        console.error('Add member error:', memberError);
        setError(memberError.message);
        setAccepting(false);
        return;
      }

      // Mark invitation as accepted
      await supabase
        .from('organization_invitations')
        .update({ accepted_at: new Date().toISOString() })
        .eq('id', invitation.id);

      // Update profile with organization_id and full name
      await supabase
        .from('profiles')
        .update({
          organization_id: invitation.organizationId,
          full_name: fullName,
        })
        .eq('id', authData.user.id);

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to create account');
      setAccepting(false);
    }
  };

  // Handle accept for logged-in users
  const handleAccept = async () => {
    if (!invitation) return;

    setAccepting(true);
    setError(null);

    try {
      const supabase = getSupabaseClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError('Please sign up to accept this invitation');
        setAccepting(false);
        return;
      }

      // Check email match
      if (invitation.email.toLowerCase() !== user.email?.toLowerCase()) {
        setError('This invitation was sent to a different email address');
        setAccepting(false);
        return;
      }

      // Check if already in an org
      const { data: existingMembership } = await supabase
        .from('organization_members')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (existingMembership) {
        setError('You already belong to an organization');
        setAccepting(false);
        return;
      }

      // Add to organization
      const { error: memberError } = await supabase
        .from('organization_members')
        .insert({
          organization_id: invitation.organizationId,
          user_id: user.id,
          role: invitation.role,
          invited_by: invitation.invitedBy,
          invited_at: new Date().toISOString(),
          joined_at: new Date().toISOString(),
        });

      if (memberError) {
        setError(memberError.message);
        setAccepting(false);
        return;
      }

      // Mark invitation as accepted
      await supabase
        .from('organization_invitations')
        .update({ accepted_at: new Date().toISOString() })
        .eq('id', invitation.id);

      // Update profile
      await supabase
        .from('profiles')
        .update({ organization_id: invitation.organizationId })
        .eq('id', user.id);

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to accept invitation');
      setAccepting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Loading invitation...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4 text-center">
              <XCircle className="h-12 w-12 text-destructive" />
              <div>
                <h2 className="text-lg font-semibold">Invalid Invitation</h2>
                <p className="text-muted-foreground mt-1">{error}</p>
              </div>
              <Link href="/">
                <Button variant="outline">Go to Home</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4 text-center">
              <CheckCircle className="h-12 w-12 text-green-600" />
              <div>
                <h2 className="text-lg font-semibold">Welcome to {invitation?.organization?.name}!</h2>
                <p className="text-muted-foreground mt-1">
                  You have successfully joined the organization.
                </p>
              </div>
              <p className="text-sm text-muted-foreground">Redirecting to dashboard...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If logged in with matching email, show simple accept button
  if (isLoggedIn && currentUserEmail?.toLowerCase() === invitation?.email.toLowerCase()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Join {invitation?.organization?.name}</CardTitle>
            <CardDescription>
              You&apos;ve been invited to join as a{' '}
              <span className="font-medium">{invitation?.role}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="rounded-lg bg-destructive/10 p-3 text-center text-sm text-destructive">
                {error}
              </div>
            )}
            <Button onClick={handleAccept} disabled={accepting} className="w-full">
              {accepting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Joining...
                </>
              ) : (
                'Accept & Join Organization'
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show signup form for new users
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Building2 className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Join {invitation?.organization?.name}</CardTitle>
          <CardDescription>
            Create your account to join as a{' '}
            <span className="font-medium">{invitation?.role}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignupAndAccept} className="space-y-4">
            <div className="rounded-lg border p-4 bg-muted/50">
              <p className="text-sm text-muted-foreground">Invitation for:</p>
              <p className="font-medium">{invitation?.email}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={accepting}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Create Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={accepting}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={accepting}
                required
              />
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 p-3 text-center text-sm text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" disabled={accepting} className="w-full">
              {accepting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Account & Join'
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              By creating an account, you agree to join this organization.
            </p>

            {isLoggedIn && currentUserEmail !== invitation?.email && (
              <div className="rounded-lg bg-yellow-50 p-3 text-center text-sm text-yellow-800">
                You&apos;re logged in as {currentUserEmail}. This invitation was sent to {invitation?.email}.
                <Link href="/login" className="block mt-1 text-primary hover:underline">
                  Sign in with a different account
                </Link>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
