-- =====================================================================
-- Raportimi i mesazheve private (Google Play dhe App Store e kërkojnë për çdo përmbajtje nga përdoruesit).
--
--  - dm_reports: mesazhi i raportuar, me tekstin e kopjuar në çastin e raportimit (dërguesi mund ta fshijë pastaj).
--    E lexojnë vetëm adminët. Adminët s'marrin qasje te biseda: shohin vetëm mesazhin që u raportua.
--  - report_dm_message(): raporton vetëm kush është në bisedë, dhe vetëm mesazhin e tjetrit.
--  - remove_reported_dm(): admini e fshin mesazhin e raportuar.
--
-- Mund të ekzekutohet dy herë pa dëm. S'prek asnjë tabelë ekzistuese.
-- =====================================================================

create table if not exists public.dm_reports (
  id               uuid primary key default gen_random_uuid(),
  reporter_id      uuid not null references auth.users(id) on delete cascade,
  reported_user_id uuid not null references auth.users(id) on delete cascade,
  message_id       uuid references public.dm_messages(id) on delete set null,
  message_text     text not null,
  message_at       timestamptz not null,
  reason           text not null check (reason in ('spam', 'harassment', 'inappropriate', 'misinformation', 'other')),
  status           text not null default 'open' check (status in ('open', 'reviewed', 'removed', 'dismissed')),
  created_at       timestamptz not null default now(),
  unique (reporter_id, message_id)
);

create index if not exists dm_reports_status_idx on public.dm_reports (status, created_at desc);
create index if not exists dm_reports_message_idx on public.dm_reports (message_id);
create index if not exists dm_reports_reported_user_idx on public.dm_reports (reported_user_id);

alter table public.dm_reports enable row level security;

revoke all on public.dm_reports from anon, authenticated;
grant select, update on public.dm_reports to authenticated;
grant all on public.dm_reports to service_role;

drop policy if exists "dm_reports_admin_read" on public.dm_reports;
create policy "dm_reports_admin_read"
  on public.dm_reports for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "dm_reports_admin_update" on public.dm_reports;
create policy "dm_reports_admin_update"
  on public.dm_reports for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
-- Shkrimi i ri vetëm me report_dm_message().

create or replace function public.report_dm_message(p_message uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := (select auth.uid());
  v_msg public.dm_messages%rowtype;
begin
  if v_me is null then
    raise exception 'not_authenticated';
  end if;
  select * into v_msg from public.dm_messages where id = p_message;
  if not found or v_msg.kind <> 'text' or v_msg.sender_id = v_me or not public.dm_is_member(v_msg.conversation_id) then
    raise exception 'dm_report_not_allowed';
  end if;
  insert into public.dm_reports (reporter_id, reported_user_id, message_id, message_text, message_at, reason)
  values (v_me, v_msg.sender_id, v_msg.id, v_msg.body, v_msg.created_at, p_reason)
  on conflict (reporter_id, message_id) do nothing;
end;
$$;

revoke execute on function public.report_dm_message(uuid, text) from public, anon;
grant execute on function public.report_dm_message(uuid, text) to authenticated;

create or replace function public.remove_reported_dm(p_report uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_message uuid;
begin
  if not coalesce(public.is_admin(), false) then
    raise exception 'not_allowed';
  end if;
  select message_id into v_message from public.dm_reports where id = p_report;
  update public.dm_reports set status = 'removed' where id = p_report or message_id = v_message;
  delete from public.dm_messages where id = v_message;
end;
$$;

revoke execute on function public.remove_reported_dm(uuid) from public, anon;
grant execute on function public.remove_reported_dm(uuid) to authenticated;
