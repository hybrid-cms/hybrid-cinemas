-- HYBRID CINEMAS: per-resolution viewing links.
-- Run once in Supabase SQL Editor before using resolution fields in Admin.
alter table public.movies add column if not exists resolutions jsonb not null default '{}'::jsonb;