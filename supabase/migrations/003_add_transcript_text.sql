-- ============================================
-- ADD TRANSCRIPT_TEXT COLUMN
-- ============================================
-- Run this in your Supabase SQL Editor to add the new column
-- https://supabase.com/dashboard/project/_/sql/new

-- Add transcript_text column to store raw transcript
ALTER TABLE public.calls
ADD COLUMN IF NOT EXISTS transcript_text TEXT;

-- Optional: Create index for full-text search on transcript
-- CREATE INDEX IF NOT EXISTS calls_transcript_text_idx ON public.calls USING gin(to_tsvector('english', transcript_text));
