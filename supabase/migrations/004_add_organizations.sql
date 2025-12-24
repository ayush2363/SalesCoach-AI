-- ============================================
-- MIGRATION: Add Multi-Tenant Organizations
-- ============================================

-- ============================================
-- 1. CREATE ORGANIZATIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER organizations_updated_at
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- 2. CREATE ORGANIZATION MEMBERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.organization_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  invited_by UUID REFERENCES auth.users(id),
  invited_at TIMESTAMPTZ,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id)
);

ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS org_members_org_id_idx ON public.organization_members(organization_id);
CREATE INDEX IF NOT EXISTS org_members_user_id_idx ON public.organization_members(user_id);

CREATE TRIGGER org_members_updated_at
  BEFORE UPDATE ON public.organization_members
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- 3. CREATE ORGANIZATION INVITATIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.organization_invitations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  token TEXT UNIQUE NOT NULL,
  invited_by UUID REFERENCES auth.users(id) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (organization_id, email)
);

ALTER TABLE public.organization_invitations ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS org_invitations_token_idx ON public.organization_invitations(token);

-- ============================================
-- 4. UPDATE PROFILES TABLE
-- ============================================

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL;

-- ============================================
-- 5. HELPER FUNCTIONS (SECURITY DEFINER to bypass RLS)
-- ============================================

CREATE OR REPLACE FUNCTION public.is_org_admin(org_id UUID, check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM organization_members
    WHERE organization_id = org_id
    AND user_id = check_user_id
    AND role IN ('owner', 'admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.get_user_org_id(check_user_id UUID DEFAULT auth.uid())
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT organization_id FROM organization_members
  WHERE user_id = check_user_id
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.generate_invite_token()
RETURNS TEXT
LANGUAGE sql
AS $$
  SELECT encode(gen_random_bytes(32), 'hex');
$$;

-- ============================================
-- 6. ORGANIZATIONS POLICIES
-- ============================================

-- Anyone authenticated can create an organization
CREATE POLICY "Anyone can create organization"
  ON public.organizations FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Members can view their organization
CREATE POLICY "Members can view organization"
  ON public.organizations FOR SELECT
  USING (id = public.get_user_org_id());

-- Admins/owners can update
CREATE POLICY "Admins can update organization"
  ON public.organizations FOR UPDATE
  USING (public.is_org_admin(id));

-- Owners can delete
CREATE POLICY "Owners can delete organization"
  ON public.organizations FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_id = id
      AND user_id = auth.uid()
      AND role = 'owner'
    )
  );

-- ============================================
-- 7. ORGANIZATION MEMBERS POLICIES
-- ============================================

-- Members can view their org members
CREATE POLICY "Members can view org members"
  ON public.organization_members FOR SELECT
  USING (organization_id = public.get_user_org_id());

-- Users can add themselves (creating org or accepting invite)
CREATE POLICY "Users can add themselves"
  ON public.organization_members FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admins can update roles
CREATE POLICY "Admins can update roles"
  ON public.organization_members FOR UPDATE
  USING (public.is_org_admin(organization_id));

-- Users can leave or admins can remove (not owners)
CREATE POLICY "Users can leave or admins remove"
  ON public.organization_members FOR DELETE
  USING (
    user_id = auth.uid()
    OR (public.is_org_admin(organization_id) AND role != 'owner')
  );

-- ============================================
-- 8. ORGANIZATION INVITATIONS POLICIES
-- ============================================

-- Admins can view invitations, users can view their own
CREATE POLICY "View invitations"
  ON public.organization_invitations FOR SELECT
  USING (
    public.is_org_admin(organization_id)
    OR email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- Admins can create invitations
CREATE POLICY "Admins create invitations"
  ON public.organization_invitations FOR INSERT
  WITH CHECK (public.is_org_admin(organization_id));

-- Admins can update or user accepting their invite
CREATE POLICY "Update invitations"
  ON public.organization_invitations FOR UPDATE
  USING (
    public.is_org_admin(organization_id)
    OR email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- Admins can delete invitations
CREATE POLICY "Admins delete invitations"
  ON public.organization_invitations FOR DELETE
  USING (public.is_org_admin(organization_id));

-- ============================================
-- 9. UPDATE CALLS POLICIES FOR TEAM VIEW
-- ============================================

DROP POLICY IF EXISTS "Users can view own calls" ON public.calls;

CREATE POLICY "Users can view own and team calls"
  ON public.calls FOR SELECT
  USING (
    auth.uid() = user_id
    OR (
      public.is_org_admin(public.get_user_org_id())
      AND user_id IN (
        SELECT om.user_id FROM public.organization_members om
        WHERE om.organization_id = public.get_user_org_id()
      )
    )
  );

-- ============================================
-- 10. UPDATE PROFILES POLICIES FOR TEAM VIEW
-- ============================================

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;

CREATE POLICY "Users can view own and team profiles"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() = id
    OR id IN (
      SELECT om.user_id FROM public.organization_members om
      WHERE om.organization_id = public.get_user_org_id()
    )
  );

-- ============================================
-- DONE
-- ============================================
