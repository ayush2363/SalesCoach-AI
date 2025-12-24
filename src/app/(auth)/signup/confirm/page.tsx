import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Check Your Email | SalesCoach AI',
  description: 'Verify your email to complete your SalesCoach AI registration.',
};

export default function ConfirmEmailPage() {
  return (
    <Card className="border-0 shadow-xl">
      <CardHeader className="text-center pb-2">
        <div className="mx-auto mb-6">
          <div className="relative">
            {/* Animated ring */}
            <div className="absolute inset-0 w-20 h-20 mx-auto rounded-full bg-blue-100 animate-ping opacity-25" />
            {/* Icon container */}
            <div className="relative w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Mail className="w-10 h-10 text-white" />
            </div>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Check your email</h1>
      </CardHeader>
      <CardContent className="text-center space-y-6">
        <p className="text-gray-600 leading-relaxed">
          We&apos;ve sent a confirmation link to your email address. Click the
          link to activate your account and start using SalesCoach AI.
        </p>

        {/* What to expect */}
        <div className="bg-gray-50 rounded-lg p-4 text-left">
          <h3 className="font-medium text-gray-900 mb-3 text-sm">
            What happens next:
          </h3>
          <ul className="space-y-2">
            {[
              'Check your inbox (and spam folder)',
              'Click the confirmation link',
              'Start analyzing your sales calls',
            ].map((step, index) => (
              <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                {step}
              </li>
            ))}
          </ul>
        </div>

        {/* Didn't receive email */}
        <div className="pt-2">
          <p className="text-sm text-gray-500 mb-3">
            Didn&apos;t receive the email?
          </p>
          <Button
            variant="outline"
            className="w-full mb-3"
            disabled
          >
            Resend confirmation email
            <span className="ml-2 text-xs text-gray-400">(Wait 60s)</span>
          </Button>
        </div>

        {/* Back to login */}
        <Link href="/login">
          <Button variant="ghost" className="w-full group">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to sign in
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
