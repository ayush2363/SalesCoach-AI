-- ============================================
-- CALLS TABLE MIGRATION
-- ============================================
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql/new

-- Create calls table
CREATE TABLE IF NOT EXISTS public.calls (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  prospect_name TEXT,
  prospect_company TEXT,
  prospect_role TEXT,
  rep_name TEXT,
  date TIMESTAMPTZ DEFAULT NOW(),
  duration INTEGER DEFAULT 0,
  transcript_text TEXT,
  audio_url TEXT,
  summary TEXT,
  score INTEGER,
  score_breakdown JSONB,
  metrics JSONB,
  objections JSONB DEFAULT '[]'::jsonb,
  coaching_tips JSONB,
  tags TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'analyzed', 'error')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS calls_user_id_idx ON public.calls(user_id);
CREATE INDEX IF NOT EXISTS calls_date_idx ON public.calls(date DESC);
CREATE INDEX IF NOT EXISTS calls_status_idx ON public.calls(status);
CREATE INDEX IF NOT EXISTS calls_score_idx ON public.calls(score);

-- Enable Row Level Security
ALTER TABLE public.calls ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Users can only see their own calls
CREATE POLICY "Users can view own calls"
  ON public.calls
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own calls
CREATE POLICY "Users can create own calls"
  ON public.calls
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own calls
CREATE POLICY "Users can update own calls"
  ON public.calls
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own calls
CREATE POLICY "Users can delete own calls"
  ON public.calls
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS calls_updated_at ON public.calls;
CREATE TRIGGER calls_updated_at
  BEFORE UPDATE ON public.calls
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
