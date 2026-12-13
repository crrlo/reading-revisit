-- S8: 읽은 책에는 읽은 달과 별점이 반드시 있어야 한다.

alter table public.books
  add constraint books_finished_needs_month_and_rating
  check (status <> 'finished' or (read_month is not null and rating is not null));
