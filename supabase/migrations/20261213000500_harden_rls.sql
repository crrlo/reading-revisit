-- 보안 보강: 화면에서 지키는 규칙을 DB에서도 지킨다. RLS는 켠 채로 둔다.
-- 나중에 칸을 더하면(S5, S6) 아래 grant에도 더해야 한다.

-- 1. 기록을 만들 때는 내용만 넣는다. 고른 상태와 날짜는 넣을 수 없다.
--    (PRD 지킬 것 1: 고르지 않은 기록이 자동으로 간직되지 않는다)
revoke insert on public.records from authenticated;
grant insert (user_id, book_id, note) on public.records to authenticated;

-- 2. 다 읽었거나 중단한 책의 기록만 고른다. (D6)
drop policy "본인 기록 고르기" on public.records;

create policy "본인 기록 고르기" on public.records
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.books
      where books.id = records.book_id
        and books.user_id = (select auth.uid())
        and books.status in ('finished', 'stopped')
    )
  );

-- 3. 고른 시각은 DB가 정한다. 앱 사용자는 날짜를 앞당길 수 없다. (D7)
--    SQL Editor에서 시험용으로 날짜를 바꾸는 것은 그대로 된다.
create function public.set_decided_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' then
    if new.decision is distinct from old.decision then
      new.decided_at = case when new.decision is null then null else now() end;
    else
      new.decided_at = old.decided_at;
    end if;
  end if;
  return new;
end;
$$;

create trigger records_set_decided_at
  before update on public.records
  for each row execute function public.set_decided_at();

-- 4. 다시 만난 기록은 오늘(한국 시간) 것만, 간직한 지 7일 지난 것만 넣는다. (D7)
revoke insert on public.daily_returns from authenticated;
grant insert (user_id, record_id, day) on public.daily_returns to authenticated;

drop policy "본인의 간직한 기록만 돌아오게 하기" on public.daily_returns;

create policy "본인의 간직한 기록만 돌아오게 하기" on public.daily_returns
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and day = (now() at time zone 'Asia/Seoul')::date
    and exists (
      select 1 from public.records
      where records.id = daily_returns.record_id
        and records.user_id = (select auth.uid())
        and records.decision = 'keep'
        and records.decided_at <= now() - interval '7 days'
    )
  );
