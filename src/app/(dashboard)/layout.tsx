import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { getUserProfile } from '@/lib/supabase/get-user-profile';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const profile = await getUserProfile();

  if (!profile) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav user={profile} />
      <main className="container mx-auto py-6 px-4 md:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
