import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Successfully exchanged code for session
      // Redirect to the intended destination with success indicator
      const redirectUrl = new URL(next, origin);
      if (next === '/dashboard' || next.startsWith('/dashboard')) {
        // Coming from email confirmation, add confirmed param
        redirectUrl.searchParams.set('confirmed', 'true');
      }
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Return to login with error
  return NextResponse.redirect(
    new URL('/login?error=auth_callback_error', origin)
  );
}
