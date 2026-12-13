-- S9: 기록마다 간직(keep)·넘기기(pass)를 저장한다.

alter table public.records
  add column decision text check (decision in ('keep', 'pass')),
  add column decided_at timestamptz,
  -- 고른 것과 고른 시각은 항상 함께 있다.
  add constraint records_decision_has_time
    check ((decision is null) = (decided_at is null));

-- 본인 기록의 이 두 칸만 바꿀 수 있다. 내용 고치기는 S6에서 연다.
grant update (decision, decided_at) on public.records to authenticated;

create policy "본인 기록 고르기" on public.records
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
