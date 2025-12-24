import { Suspense } from 'react';
import { SignupForm } from '@/components/auth/SignupForm';
import { Loader2 } from 'lucide-react';

export const metadata = {
  title: 'Sign Up | SalesCoach AI',
  description: 'Create your SalesCoach AI account and start your 14-day free trial.',
};

function SignupFormFallback() {
  return (
    <div className="flex items-center justify-center p-12">
      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<SignupFormFallback />}>
      <SignupForm />
    </Suspense>
  );
}
