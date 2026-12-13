-- S3: 책 표와 권한. 본인 책만 보고, 만들고, 바꿀 수 있다.

create table public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  title text not null check (btrim(title) <> ''),
  status text not null
    check (status in ('reading', 'finished', 'stopped', 'wishlist')),
  -- 읽은 달은 그 달의 1일로 저장한다.
  read_month date check (extract(day from read_month) = 1),
  rating smallint check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index books_user_status_idx
  on public.books (user_id, status, created_at desc);

-- 고칠 때마다 updated_at을 지금 시각으로 바꾼다.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger books_set_updated_at
  before update on public.books
  for each row execute function public.set_updated_at();

-- 권한(RLS). 지우기는 S6에서 연다.
alter table public.books enable row level security;

revoke all on public.books from anon, authenticated;
grant select, insert, update on public.books to authenticated;

create policy "본인 책 보기" on public.books
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인 책 만들기" on public.books
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "본인 책 바꾸기" on public.books
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
