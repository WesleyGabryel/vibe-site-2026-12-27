-- Execute no SQL Editor do Supabase, uma única vez.
create table if not exists public.momentum_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.momentum_data enable row level security;
revoke all on public.momentum_data from anon;
grant select, insert, update, delete on public.momentum_data to authenticated;
drop policy if exists "owner_select" on public.momentum_data;
drop policy if exists "owner_insert" on public.momentum_data;
drop policy if exists "owner_update" on public.momentum_data;
drop policy if exists "owner_delete" on public.momentum_data;
create policy "owner_select" on public.momentum_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "owner_insert" on public.momentum_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "owner_update" on public.momentum_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner_delete" on public.momentum_data for delete to authenticated using ((select auth.uid()) = user_id);
