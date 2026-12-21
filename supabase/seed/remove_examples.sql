-- 키스크린 예시 데이터를 한 번에 지운다 (예시를 넣은 모든 계정).
-- 주의: 예시 책에 직접 추가한 기록도 함께 지워진다. 다른 책과 기록은 그대로다.

begin;

create temporary table example_books on commit drop as
select md5(u.id::text || 'example-book-' || n)::uuid as id
from auth.users u, generate_series(1, 4) as n;

-- "다시 만난 기록" 줄은 기록을 지우면 함께 지워진다.
delete from public.records where book_id in (select id from example_books);
delete from public.books where id in (select id from example_books);

commit;

-- 확인: 0이 나오면 모두 지워진 것
select count(*) as example_books_left
from public.books b
join auth.users u on true
where b.id in (
  select md5(u.id::text || 'example-book-' || n)::uuid from generate_series(1, 4) as n
);
