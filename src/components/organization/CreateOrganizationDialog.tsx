'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Building2, Plus } from 'lucide-react';

interface CreateOrganizationDialogProps {
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

// Generate URL-friendly slug from name
function generateSlug(name: string): string {
  let slug = name.toLowerCase();
  slug = slug.replace(/[^a-z0-9\s-]/g, '');
  slug = slug.replace(/\s+/g, '-');
  slug = slug.replace(/-+/g, '-');
  slug = slug.replace(/^-|-$/g, '');
  // Add random suffix for uniqueness
  const suffix = Math.random().toString(36).substring(2, 8);
  return `${slug}-${suffix}`;
}

export function CreateOrganizationDialog({ trigger, onSuccess }: CreateOrganizationDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseClient();

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError('You must be logged in');
        return;
      }

      // Check if already in an organization
      const { data: existingMembership } = await supabase
        .from('organization_members')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (existingMembership) {
        setError('You already belong to an organization');
        return;
      }

      // Generate slug and org ID locally (avoid needing SELECT after INSERT)
      const slug = generateSlug(name.trim());
      const orgId = crypto.randomUUID();

      // Create organization (without .select() to avoid RLS SELECT check)
      const { error: orgError } = await supabase
        .from('organizations')
        .insert({
          id: orgId,
          name: name.trim(),
          slug,
          settings: {},
        });

      if (orgError) {
        console.error('Create org error:', orgError);
        setError(orgError.message);
        return;
      }

      // Add user as owner
      const { error: memberError } = await supabase
        .from('organization_members')
        .insert({
          organization_id: orgId,
          user_id: user.id,
          role: 'owner',
          joined_at: new Date().toISOString(),
        });

      if (memberError) {
        console.error('Add member error:', memberError);
        // Rollback org
        await supabase.from('organizations').delete().eq('id', orgId);
        setError(memberError.message);
        return;
      }

      // Update profile with organization_id
      await supabase
        .from('profiles')
        .update({ organization_id: orgId })
        .eq('id', user.id);

      setOpen(false);
      setName('');
      onSuccess?.();
      router.refresh();
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to create organization');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Organization
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center">Create Organization</DialogTitle>
          <DialogDescription className="text-center">
            Create a new organization to collaborate with your team.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Organization Name</Label>
              <Input
                id="name"
                placeholder="e.g., Acme Sales Team"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>
            {error && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !name.trim()}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Organization'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
