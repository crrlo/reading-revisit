-- S12: 하루에 1개, 다시 보여 준 기록을 저장한다.

create table public.daily_returns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  record_id uuid not null references public.records (id) on delete cascade,
  -- 한국 시간 기준 날짜
  day date not null,
  created_at timestamptz not null default now(),
  unique (user_id, day)
);

create index daily_returns_record_idx on public.daily_returns (record_id);

alter table public.daily_returns enable row level security;

revoke all on public.daily_returns from anon, authenticated;
grant select, insert on public.daily_returns to authenticated;

create policy "본인의 돌아온 기록 보기" on public.daily_returns
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인의 간직한 기록만 돌아오게 하기" on public.daily_returns
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.records
      where records.id = daily_returns.record_id
        and records.user_id = (select auth.uid())
        and records.decision = 'keep'
    )
  );
