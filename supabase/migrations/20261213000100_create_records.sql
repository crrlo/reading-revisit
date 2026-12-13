-- S4: 기록 표와 권한. 본인 기록만 보고 만들며, 본인 책에만 붙일 수 있다.

create table public.records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id),
  -- 공백과 줄바꿈만 있는 내용은 저장하지 않는다.
  note text not null check (note ~ '\S'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index records_book_created_idx
  on public.records (book_id, created_at desc);

create trigger records_set_updated_at
  before update on public.records
  for each row execute function public.set_updated_at();

-- 권한(RLS). 고치기와 지우기는 S6에서 연다.
alter table public.records enable row level security;

revoke all on public.records from anon, authenticated;
grant select, insert on public.records to authenticated;

create policy "본인 기록 보기" on public.records
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인 책에 기록 만들기" on public.records
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.books
      where books.id = records.book_id
        and books.user_id = (select auth.uid())
    )
  );
